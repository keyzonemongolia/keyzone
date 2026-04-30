import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import crypto from "crypto";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { ENV } from "./env";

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
    expiresInMs: ONE_YEAR_MS,
  });
  const cookieOptions = getSessionCookieOptions(req);
  res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
}

// ── Social login upsert ──────────────────────────────────────────────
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
  const isOwner = ENV.ownerOpenId && openId === ENV.ownerOpenId;
  await db.upsertUser({
    openId,
    name,
    email,
    loginMethod,
    lastSignedIn: new Date(),
    role: isOwner ? "admin" : undefined,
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
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    const { email, password, name } = req.body ?? {};

    if (!email || !password || !name) {
      res.status(400).json({ error: "email, password, name бүгд шаардлагатай" });
      return;
    }
    if (typeof password !== "string" || password.length < 6) {
      res.status(400).json({ error: "Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой" });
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
      const isOwner = ENV.ownerOpenId && openId === ENV.ownerOpenId;

      await db.upsertUser({
        openId,
        name,
        email,
        passwordHash,
        loginMethod: "email",
        lastSignedIn: new Date(),
        role: isOwner ? "admin" : undefined,
      });

      await issueSession(req, res, openId, name);
      res.json({ success: true });
    } catch (error) {
      console.error("[Auth] Register failed", error);
      res.status(500).json({ error: "Бүртгэл амжилтгүй боллоо" });
    }
  });

  // ── Email/Password Login ────────────────────────────────────────────
  app.post("/api/auth/login", async (req: Request, res: Response) => {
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
  //  GOOGLE OAUTH
  // ══════════════════════════════════════════════════════════════════════

  app.get("/api/auth/google", (req: Request, res: Response) => {
    if (!ENV.googleClientId || !ENV.googleClientSecret) {
      res.status(404).json({ error: "Google нэвтрэлт тохируулагдаагүй байна" });
      return;
    }
    const redirectUri = `${ENV.baseUrl}/api/auth/google/callback`;
    const state = crypto.randomBytes(16).toString("hex");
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
    if (!code) {
      res.redirect("/login?error=google_failed");
      return;
    }

    try {
      const redirectUri = `${ENV.baseUrl}/api/auth/google/callback`;
      // Exchange code for tokens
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

      // Get user info
      const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });

      if (!userRes.ok) {
        res.redirect("/login?error=google_failed");
        return;
      }

      const userInfo = (await userRes.json()) as { email: string; name: string };
      const openId = await upsertSocialUser(userInfo.email, userInfo.name, "google");
      await issueSession(req, res, openId, userInfo.name);

      const returnPath = req.query.state as string | undefined;
      res.redirect(returnPath && returnPath !== "null" ? returnPath : "/");
    } catch (error) {
      console.error("[Auth] Google OAuth error", error);
      res.redirect("/login?error=google_failed");
    }
  });

  // ══════════════════════════════════════════════════════════════════════
  //  FACEBOOK OAUTH
  // ══════════════════════════════════════════════════════════════════════

  app.get("/api/auth/facebook", (req: Request, res: Response) => {
    if (!ENV.facebookAppId || !ENV.facebookAppSecret) {
      res.status(404).json({ error: "Facebook нэвтрэлт тохируулагдаагүй байна" });
      return;
    }
    const redirectUri = `${ENV.baseUrl}/api/auth/facebook/callback`;
    const state = crypto.randomBytes(16).toString("hex");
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
    if (!code) {
      res.redirect("/login?error=facebook_failed");
      return;
    }

    try {
      const redirectUri = `${ENV.baseUrl}/api/auth/facebook/callback`;
      // Exchange code for access token
      const tokenParams = new URLSearchParams({
        client_id: ENV.facebookAppId,
        client_secret: ENV.facebookAppSecret,
        redirect_uri: redirectUri,
        code,
      });
      const tokenRes = await fetch(
        `https://graph.facebook.com/v19.0/oauth/access_token?${tokenParams}`
      );

      if (!tokenRes.ok) {
        console.error("[Auth] Facebook token exchange failed", await tokenRes.text());
        res.redirect("/login?error=facebook_failed");
        return;
      }

      const tokenData = (await tokenRes.json()) as { access_token: string };

      // Get user info
      const userRes = await fetch(
        `https://graph.facebook.com/me?fields=id,name,email&access_token=${tokenData.access_token}`
      );

      if (!userRes.ok) {
        res.redirect("/login?error=facebook_failed");
        return;
      }

      const userInfo = (await userRes.json()) as { id: string; name: string; email?: string };
      const email = userInfo.email || `fb_${userInfo.id}@facebook.local`;
      const openId = await upsertSocialUser(email, userInfo.name, "facebook");
      await issueSession(req, res, openId, userInfo.name);

      res.redirect("/");
    } catch (error) {
      console.error("[Auth] Facebook OAuth error", error);
      res.redirect("/login?error=facebook_failed");
    }
  });
}
