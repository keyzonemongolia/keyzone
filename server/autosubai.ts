/**
 * autosubai.com Integration
 *
 * Flow:
 *   1. POST /submit with uniqueCode + sessionData + notes
 *      → Returns "Starting workflow..." spinner HTML (async, not final result)
 *   2. Poll GET /status/{cdkToken} every 3s until final result
 *      → Success: bg-green-* class in response
 *      → Failure: bg-red-* class in response
 *      → Still processing: spinner/loading HTML
 */

const BASE_URL = "https://autosubai.com";
const SUBMIT_URL = `${BASE_URL}/submit`;
const CHECK_URL = `${BASE_URL}/check`;

/**
 * Translate autosubai.com English error messages to Mongolian.
 * Maps known error patterns to clear Mongolian explanations for admin.
 */
export function translateAutosubError(msg: string): string {
  if (!msg) return "Autosubai.com-с тодорхойгүй хариу ирлээ";
  const m = msg.toLowerCase();

  if (m.includes("already has an active subscription") || m.includes("already has active")) {
    return "Энэ аккаунт дээр ChatGPT Plus subscription аль хэдийн идэвхтэй байна. Хэрэглэгч давхар subscription авах шаардлагагүй.";
  }
  if (m.includes("invalid or expired") || m.includes("session token is invalid")) {
    return "Session token хүчингүй эсвэл хугацаа дууссан байна. Хэрэглэгч шинэ session JSON дахин илгээх хэрэгтэй.";
  }
  if (m.includes("invalid session") || m.includes("invalid access token")) {
    return "Session мэдээлэл буруу байна. Хэрэглэгч ChatGPT-ээс дахин нэвтэрч session JSON-г шинэчлэх хэрэгтэй.";
  }
  if (m.includes("invalid code") || m.includes("code not found") || m.includes("unique code")) {
    return "CDK токен буруу эсвэл олдсонгүй. Kinguin-с авсан токеноо шалгана уу.";
  }
  if (m.includes("already been used") || m.includes("already used")) {
    return "Энэ CDK токен аль хэдийн ашиглагдсан байна. Шинэ токен ашиглах хэрэгтэй.";
  }
  if (m.includes("not found")) {
    return "Мэдээлэл олдсонгүй. CDK токен эсвэл захиалгын мэдээлэл буруу байж болно.";
  }
  if (m.includes("timeout") || m.includes("timed out")) {
    return "Autosubai.com хэтэрхий удаан хариу өгсөнгүй. Дараа дахин оролдоно уу.";
  }
  if (m.includes("network error") || m.includes("fetch")) {
    return "Сүлжээний алдаа гарлаа. Интернэт холболтоо шалгаад дахин оролдоно уу.";
  }
  if (m.includes("http 4") || m.includes("http 5")) {
    return `Autosubai.com серверийн алдаа: ${msg}. Дараа дахин оролдоно уу.`;
  }

  // Unknown error — return original with Mongolian prefix
  return `Autosubai.com алдаа: ${msg}`;
}

export interface AutosubResult {
  success: boolean;
  rawHtml: string;
  errorMessage?: string;
  /** Clean text extracted from rawHtml — safe to store in DB and show to users */
  cleanText?: string;
}

/**
 * Submit a CDK token + session JSON to autosubai.com/submit,
 * then poll /status/{cdkToken} until we get a final result.
 *
 * Field names confirmed from live DOM inspection:
 *   uniqueCode  → CDK token (e.g. "JTC3-NDGD-7TJR")
 *   sessionData → full session JSON string from user
 *   notes       → Kinguin ORDER ID for tracking (e.g. "4C10D895029B")
 */
export async function submitToAutosub(
  cdkToken: string,
  sessionJson: string,
  kinguinOrderId: string = ""
): Promise<AutosubResult> {
  // Validate inputs before sending
  if (!cdkToken?.trim()) {
    return { success: false, rawHtml: "", errorMessage: "CDK токен хоосон байна" };
  }
  if (!sessionJson?.trim()) {
    return { success: false, rawHtml: "", errorMessage: "Session JSON хоосон байна" };
  }

  // Validate JSON is parseable
  try {
    JSON.parse(sessionJson.trim());
  } catch {
    return { success: false, rawHtml: "", errorMessage: "Session JSON буруу формат" };
  }

  const params = new URLSearchParams();
  params.set("uniqueCode", cdkToken.trim());
  params.set("sessionData", sessionJson.trim());
  // Pass Kinguin ORDER ID in notes field for tracking on autosubai.com
  params.set("notes", kinguinOrderId.substring(0, 100));

  let rawHtml = "";
  let httpStatus = 0;

  // Step 1: Submit the form
  try {
    const response = await fetch(SUBMIT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        // HTMX headers to match what the browser sends
        "HX-Request": "true",
        "HX-Target": "result",
        "HX-Current-URL": BASE_URL + "/",
      },
      body: params.toString(),
      signal: AbortSignal.timeout(30_000),
    });

    httpStatus = response.status;
    rawHtml = await response.text();

    console.log(`[autosubai] POST /submit → HTTP ${httpStatus}, body length: ${rawHtml.length}`);
    console.log(`[autosubai] Submit response preview: ${rawHtml.substring(0, 300)}`);
  } catch (err: any) {
    const msg = err?.name === "TimeoutError"
      ? "autosubai.com хариу өгөхгүй байна (timeout)"
      : `Network error: ${err?.message ?? String(err)}`;
    console.error(`[autosubai] Fetch error:`, err);
    return { success: false, rawHtml: "", errorMessage: msg };
  }

  if (httpStatus >= 400) {
    return { success: false, rawHtml, errorMessage: `HTTP ${httpStatus} алдаа` };
  }

  // Step 2: Check if submit returned an immediate result (success or failure)
  // If the response contains "Starting workflow..." or a spinner, we need to poll
  const isProcessing = rawHtml.includes("Starting workflow") ||
    rawHtml.includes("animate-spin") ||
    rawHtml.includes("hx-get=\"/status/");

  if (!isProcessing) {
    // Got an immediate result — parse it directly
    console.log(`[autosubai] Got immediate result, parsing...`);
    return parseAutosubResponse(rawHtml, httpStatus);
  }

  // Step 3: Poll /status/{cdkToken} until we get a final result
  console.log(`[autosubai] Workflow started, polling /status/${cdkToken.trim()}...`);
  return await pollStatus(cdkToken.trim());
}

/** Maximum wait time in minutes shown to users */
export const AUTOSUB_MAX_WAIT_MINUTES = 3;

/**
 * Poll /status/{cdkToken} until a final result is returned.
 * autosubai.com polls every 3s in the browser; we do the same server-side.
 * Max wait: 3 minutes (60 attempts x 3s)
 */
async function pollStatus(cdkToken: string): Promise<AutosubResult> {
  const STATUS_URL = `${BASE_URL}/status/${encodeURIComponent(cdkToken)}`;
  const MAX_ATTEMPTS = 60; // 60 x 3s = 180s = 3 minutes
  const POLL_INTERVAL_MS = 3000;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    // Wait before polling (first attempt: 2s to give server time to start, then 3s)
    await new Promise((resolve) => setTimeout(resolve, attempt === 1 ? 2000 : POLL_INTERVAL_MS));

    let rawHtml = "";
    let httpStatus = 0;

    try {
      const response = await fetch(STATUS_URL, {
        method: "GET",
        headers: {
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "HX-Request": "true",
          "HX-Target": "result",
          "HX-Current-URL": BASE_URL + "/",
        },
        signal: AbortSignal.timeout(15_000),
      });

      httpStatus = response.status;
      rawHtml = await response.text();

      console.log(`[autosubai] Poll attempt ${attempt}/${MAX_ATTEMPTS} → HTTP ${httpStatus}, length: ${rawHtml.length}`);
      console.log(`[autosubai] Status preview: ${rawHtml.substring(0, 200)}`);
    } catch (err: any) {
      console.warn(`[autosubai] Poll attempt ${attempt} failed: ${err?.message}`);
      continue; // Retry on network error
    }

    // Check if still processing
    const stillProcessing = rawHtml.includes("animate-spin") ||
      rawHtml.includes("Starting workflow") ||
      rawHtml.includes("hx-trigger=\"every");

    if (stillProcessing) {
      console.log(`[autosubai] Still processing (attempt ${attempt})...`);
      continue;
    }

    // Got a final result — parse it
    const result = parseAutosubResponse(rawHtml, httpStatus);
    console.log(`[autosubai] Final result after ${attempt} poll(s): success=${result.success}`);
    return result;
  }

  // Timed out waiting for result
  console.error(`[autosubai] Polling timed out after ${MAX_ATTEMPTS} attempts`);
  return {
    success: false,
    rawHtml: "",
    errorMessage: "autosubai.com хариу хэтэрхий удаан байна. Дараа дахин оролдоно уу.",
  };
}

/**
 * Check order status on autosubai.com/check
 *
 * The Check Order Status form uses field: checkCode
 * Pass the Kinguin ORDER ID (e.g. "4C10D895029B") to verify the order is still valid.
 */
export async function checkCdkToken(kinguinOrderId: string): Promise<AutosubResult> {
  const params = new URLSearchParams();
  params.set("checkCode", kinguinOrderId.trim());

  let rawHtml = "";
  try {
    const response = await fetch(CHECK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Accept": "text/html",
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
        "HX-Request": "true",
        "HX-Target": "result",
        "HX-Current-URL": BASE_URL + "/",
      },
      body: params.toString(),
      signal: AbortSignal.timeout(15_000),
    });
    rawHtml = await response.text();
  } catch (err: any) {
    return { success: false, rawHtml: "", errorMessage: `Network error: ${err?.message ?? String(err)}` };
  }

  return parseAutosubResponse(rawHtml, 200);
}

/**
 * Parse the HTML fragment returned by autosubai.com /status/{token}.
 *
 * The response is an HTMX partial — a small HTML snippet.
 * We look for color-coded indicators:
 *
 * SUCCESS patterns:
 *   - bg-green-* / text-green-* / border-green-* classes
 *   - "order submitted successfully" text
 *   - "success" in text content
 *
 * FAILURE patterns:
 *   - bg-red-* / text-red-* / border-red-* classes
 *   - "invalid" / "expired" / "already been used" text
 *
 * STILL PROCESSING:
 *   - animate-spin / "Starting workflow" / hx-trigger="every
 */
function parseAutosubResponse(html: string, httpStatus: number = 200): AutosubResult {
  // Empty response = failure
  if (!html || html.trim().length === 0) {
    return {
      success: false,
      rawHtml: html,
      errorMessage: httpStatus >= 400
        ? `HTTP ${httpStatus} алдаа`
        : "Хоосон хариу ирлээ — autosubai.com боломжгүй байж болно",
    };
  }

  const lower = html.toLowerCase();

  // Success indicators
  const successPatterns = [
    "order submitted successfully",
    "submitted successfully",
    "bg-green-",
    "bg-emerald-",
    "text-green-",
    "text-emerald-",
    "border-green-",
    ">success<",
    "class=\"success",
  ];

  // Failure indicators
  const failurePatterns = [
    "invalid code",
    "invalid session",
    "invalid or expired",
    "already been used",
    "already used",
    "code not found",
    "not found",
    "bg-red-",
    "text-red-",
    "border-red-",
    ">error<",
    "class=\"error",
  ];

  const hasSuccess = successPatterns.some((p) => lower.includes(p.toLowerCase()));
  const hasFailure = failurePatterns.some((p) => lower.includes(p.toLowerCase()));

  // Extract readable text (strip HTML tags)
  const textContent = html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .substring(0, 400);

  if (hasSuccess && !hasFailure) {
    console.log(`[autosubai] Success detected`);
    return { success: true, rawHtml: html, cleanText: textContent };
  }

  // Try to extract a specific error message from red-colored elements
  // Priority: <p> inside red div, then any <p>, then full text
  const redDivContent = html.match(
    /<div[^>]+class="[^"]*(?:bg-red|border-red)[^"]*"[^>]*>[\s\S]*?<p[^>]*>\s*([^<]{5,400})\s*<\/p>/i
  );
  const pTagMatch = html.match(/<p[^>]*>\s*([^<]{5,400})\s*<\/p>/i);
  const redSpanMatch = html.match(
    /<[^>]+class="[^"]*(?:text-red)[^"]*"[^>]*>\s*([^<]{5,300})\s*<\/[^>]+>/i
  );

  const errorMessage =
    redDivContent?.[1]?.trim() ||
    pTagMatch?.[1]?.trim() ||
    redSpanMatch?.[1]?.trim() ||
    textContent ||
    "autosubai.com-с тодорхойгүй хариу ирлээ";

  console.log(`[autosubai] Failure detected. Message: ${errorMessage}`);
  return { success: false, rawHtml: html, errorMessage, cleanText: textContent };
}
