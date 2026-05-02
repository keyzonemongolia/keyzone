import { COOKIE_NAME, SESSION_MAX_AGE_MS } from "@shared/const";
import type { Express, Request, Response, NextFunction } from "express";
import crypto from "crypto";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { ENV } from "./env";

// ── Email validation (RFC 5322 simplified) ──────────────────────────
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function isValidEmail(email: string): boolean {
  return typeof email === "string" && EMAIL_RE.test(email) && email.length <= 320;
}

// ── Password helpers ──────────────────────────────────────────────────
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derivedHash = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(derivedHash, "hex"));
}

// ── Session helper ────────────────────────────────────────────────────
async function issueSession(req: Request, res: Response, openId: string, name: string) {
  const sessionToken = await sdk.createSessionToken(openId, {
    name,
    expiresInMs: SESSION_MAX_AGE_MS,
  });
  const cookieOptions = getSessionCookieOptions(req);
  res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: SESSION_MAX_AGE_MS });
}

// ── OAuth CSRF state management (RFC 6749 §10.12) ───────────────────
const OAUTH_STATE_COOKIE = "oauth_state";
const OAUTH_STATE_MAX_AGE_MS = 10 * 60 * 1000; // 10 minutes

function setOAuthState(res: Response, state: string) {
  res.cookie(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: ENV.isProduction,
    maxAge: OAUTH_STATE_MAX_AGE_MS,
    path: "/",
  });
}

function validateOAuthState(req: Request, res: Response): boolean {
  const stateFromQuery = req.query.state as string | undefined;
  const stateFromCookie = req.cookies?.[OAUTH_STATE_COOKIE];
  res.clearCookie(OAUTH_STATE_COOKIE, { path: "/" });
  if (!stateFromQuery || !stateFromCookie) return false;
  return crypto.timingSafeEqual(
    Buffer.from(stateFromQuery, "utf8"),
    Buffer.from(stateFromCookie, "utf8"),
  );
}

// ── Rate limiter (per-IP, in-memory) ─────────────────────────────────
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX = 10; // 10 attempts per window

function rateLimitAuth(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (entry && entry.resetAt > now) {
    if (entry.count >= RATE_LIMIT_MAX) {
      res.status(429).json({ error: "Хэт олон оролдлого. 15 минутын дараа дахин оролдоно уу." });
      return;
    }
    entry.count++;
  } else {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  }
  next();
}

// Cleanup stale entries every 30 minutes
setInterval(() => {
  const now = Date.now();
  loginAttempts.forEach((entry, ip) => {
    if (entry.resetAt <= now) loginAttempts.delete(ip);
  });
}, 30 * 60 * 1000);

// ── Social login upsert ──────────────────────────────────────────────
function resolveRole(email: string): "admin" | undefined {
  if (ENV.adminEmail && email.toLowerCase() === ENV.adminEmail.toLowerCase()) return "admin";
  return undefined;
}

async function upsertSocialUser(
  email: string,
  name: string,
  loginMethod: string,
): Promise<string> {
  const existing = await db.getUserByEmail(email);
  if (existing) {
    await db.upsertUser({ openId: existing.openId, name, lastSignedIn: new Date() });
    return existing.openId;
  }
  const openId = crypto.randomUUID();
  await db.upsertUser({
    openId,
    name,
    email,
    loginMethod,
    lastSignedIn: new Date(),
    role: resolveRole(email),
  });
  return openId;
}

export function registerAuthRoutes(app: Express) {
  // ── Which social logins are enabled ─────────────────────────────────
  app.get("/api/auth/providers", (_req: Request, res: Response) => {
    res.json({
      google: Boolean(ENV.googleClientId && ENV.googleClientSecret),
      facebook: Boolean(ENV.facebookAppId && ENV.facebookAppSecret),
    });
  });

  // ── Email/Password Register ─────────────────────────────────────────
  app.post("/api/auth/register", rateLimitAuth, async (req: Request, res: Response) => {
    const { email, password, name } = req.body ?? {};

    if (!email || !password || !name) {
      res.status(400).json({ error: "email, password, name бүгд шаардлагатай" });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: "Имэйл хаягийн формат буруу байна" });
      return;
    }
    if (typeof password !== "string" || password.length < 8) {
      res.status(400).json({ error: "Нууц үг хамгийн багадаа 8 тэмдэгт байх ёстой" });
      return;
    }
    if (typeof name !== "string" || name.trim().length === 0 || name.length > 100) {
      res.status(400).json({ error: "Нэр 1-100 тэмдэгтийн хооронд байх ёстой" });
      return;
    }

    try {
      const existing = await db.getUserByEmail(email);
      if (existing) {
        res.status(409).json({ error: "Энэ имэйл хаяг аль хэдийн бүртгэгдсэн байна" });
        return;
      }

      const openId = crypto.randomUUID();
      const passwordHash = hashPassword(password);
      const normalizedEmail = email.toLowerCase().trim();

      await db.upsertUser({
        openId,
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        loginMethod: "email",
        lastSignedIn: new Date(),
        role: resolveRole(normalizedEmail),
      });

      await issueSession(req, res, openId, name.trim());
      res.status(201).json({ success: true });
    } catch (error) {
      console.error("[Auth] Register failed", error);
      res.status(500).json({ error: "Бүртгэл амжилтгүй боллоо" });
    }
  });

  // ── Email/Password Login ────────────────────────────────────────────
  app.post("/api/auth/login", rateLimitAuth, async (req: Request, res: Response) => {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      res.status(400).json({ error: "Имэйл болон нууц үг шаардлагатай" });
      return;
    }

    try {
      const user = await db.getUserByEmail(email);
      if (!user || !user.passwordHash) {
        res.status(401).json({ error: "Имэйл эсвэл нууц үг буруу байна" });
        return;
      }
      if (!verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: "Имэйл эсвэл нууц үг буруу байна" });
        return;
      }

      await db.upsertUser({ openId: user.openId, lastSignedIn: new Date() });
      await issueSession(req, res, user.openId, user.name || "");
      res.json({ success: true });
    } catch (error) {
      console.error("[Auth] Login failed", error);
      res.status(500).json({ error: "Нэвтрэлт амжилтгүй боллоо" });
    }
  });

  // ══════════════════════════════════════════════════════════════════════
  //  GOOGLE OAUTH (RFC 6749)
  // ══════════════════════════════════════════════════════════════════════

  app.get("/api/auth/google", (req: Request, res: Response) => {
    if (!ENV.googleClientId || !ENV.googleClientSecret) {
      res.status(404).json({ error: "Google нэвтрэлт тохируулагдаагүй байна" });
      return;
    }
    const redirectUri = `${ENV.baseUrl}/api/auth/google/callback`;
    const state = crypto.randomBytes(32).toString("hex");
    setOAuthState(res, state);

    const params = new URLSearchParams({
      client_id: ENV.googleClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      access_type: "offline",
      prompt: "select_account",
    });
    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  });

  app.get("/api/auth/google/callback", async (req: Request, res: Response) => {
    const code = req.query.code as string | undefined;
    const error = req.query.error as string | undefined;

    if (error || !code) {
      res.redirect("/login?error=google_failed");
      return;
    }

    // Validate CSRF state (RFC 6749 §10.12)
    if (!validateOAuthState(req, res)) {
      res.redirect("/login?error=google_failed");
      return;
    }

    try {
      const redirectUri = `${ENV.baseUrl}/api/auth/google/callback`;
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: ENV.googleClientId,
          client_secret: ENV.googleClientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
      });

      if (!tokenRes.ok) {
        console.error("[Auth] Google token exchange failed", await tokenRes.text());
        res.redirect("/login?error=google_failed");
        return;
      }

      const tokenData = (await tokenRes.json()) as { access_token: string };

      const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });

      if (!userRes.ok) {
        res.redirect("/login?error=google_failed");
        return;
      }

      const userInfo = (await userRes.json()) as { email: string; name: string };

      if (!userInfo.email) {
        res.redirect("/login?error=google_failed");
        return;
      }

      const openId = await upsertSocialUser(userInfo.email, userInfo.name || userInfo.email, "google");
      await issueSession(req, res, openId, userInfo.name || userInfo.email);
      res.redirect("/");
    } catch (error) {
      console.error("[Auth] Google OAuth error", error);
      res.redirect("/login?error=google_failed");
    }
  });

  // ══════════════════════════════════════════════════════════════════════
  //  FACEBOOK OAUTH (RFC 6749)
  // ══════════════════════════════════════════════════════════════════════

  app.get("/api/auth/facebook", (req: Request, res: Response) => {
    if (!ENV.facebookAppId || !ENV.facebookAppSecret) {
      res.status(404).json({ error: "Facebook нэвтрэлт тохируулагдаагүй байна" });
      return;
    }
    const redirectUri = `${ENV.baseUrl}/api/auth/facebook/callback`;
    const state = crypto.randomBytes(32).toString("hex");
    setOAuthState(res, state);

    const params = new URLSearchParams({
      client_id: ENV.facebookAppId,
      redirect_uri: redirectUri,
      state,
      scope: "email,public_profile",
    });
    res.redirect(`https://www.facebook.com/v19.0/dialog/oauth?${params}`);
  });

  app.get("/api/auth/facebook/callback", async (req: Request, res: Response) => {
    const code = req.query.code as string | undefined;
    const error = req.query.error as string | undefined;

    if (error || !code) {
      res.redirect("/login?error=facebook_failed");
      return;
    }

    // Validate CSRF state (RFC 6749 §10.12)
    if (!validateOAuthState(req, res)) {
      res.redirect("/login?error=facebook_failed");
      return;
    }

    try {
      const redirectUri = `${ENV.baseUrl}/api/auth/facebook/callback`;
      // Exchange code for access token (POST method per RFC 6749 §4.1.3)
      const tokenRes = await fetch("https://graph.facebook.com/v19.0/oauth/access_token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: ENV.facebookAppId,
          client_secret: ENV.facebookAppSecret,
          redirect_uri: redirectUri,
          code,
        }),
      });

      if (!tokenRes.ok) {
        console.error("[Auth] Facebook token exchange failed", await tokenRes.text());
        res.redirect("/login?error=facebook_failed");
        return;
      }

      const tokenData = (await tokenRes.json()) as { access_token: string };

      // Use Authorization header instead of query string for access token
      const userRes = await fetch(
        "https://graph.facebook.com/me?fields=id,name,email",
        { headers: { Authorization: `Bearer ${tokenData.access_token}` } },
      );

      if (!userRes.ok) {
        res.redirect("/login?error=facebook_failed");
        return;
      }

      const userInfo = (await userRes.json()) as { id: string; name: string; email?: string };

      if (!userInfo.email) {
        res.redirect("/login?error=facebook_no_email");
        return;
      }

      const openId = await upsertSocialUser(userInfo.email, userInfo.name || userInfo.email, "facebook");
      await issueSession(req, res, openId, userInfo.name || userInfo.email);
      res.redirect("/");
    } catch (error) {
      console.error("[Auth] Facebook OAuth error", error);
      res.redirect("/login?error=facebook_failed");
    }
  });
}
