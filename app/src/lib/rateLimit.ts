import { checkRateLimit } from "@vercel/firewall";

// Fallback limiter for local and preview runs where the Vercel firewall rule is
// not available. Per instance only; production relies on the firewall rule.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const store = new Map<string, { count: number; resetAt: number }>();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

function isLocallyRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = store.get(ip);
  if (!entry || entry.resetAt < now) {
    store.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS;
}

/** Checks the Vercel firewall rule `ruleId`, falling back to an in-memory limit. */
export async function isRateLimited(
  request: Request,
  ruleId: string,
): Promise<boolean> {
  if (process.env.VERCEL) {
    try {
      const { rateLimited, error } = await checkRateLimit(ruleId, {
        request,
        timeout: 2000,
      });
      if (!error) return rateLimited;
      if (error !== "not-found") return error === "blocked";
    } catch (error) {
      console.error(
        "[rate-limit] firewall check failed:",
        error instanceof Error ? error.message : error,
      );
    }
  }
  return isLocallyRateLimited(getClientIp(request));
}
