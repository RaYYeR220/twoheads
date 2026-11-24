import type { BrowserContext } from "playwright";

const FLAGSMITH_PORT = "8000";

function isPrivateHost(host: string): boolean {
  const h = host.replace(/^\[|\]$/g, "").toLowerCase();
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal"))
    return true;
  if (h === "::1" || h === "::" || h.startsWith("fc") || h.startsWith("fd") || h.startsWith("fe80"))
    return true;
  const m = h.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127)
  );
}

/**
 * The oracle's browser runs pages an agent wrote. Let them reach their own app, the arena's Flagsmith
 * on :8000 and the public internet (CDNs, fonts) — never any other local or private address
 * (other services on the host, cloud metadata endpoints).
 */
export function isAllowedRequest(url: string, appOrigin: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  if (u.protocol === "data:" || u.protocol === "blob:") return true;
  if (u.protocol !== "http:" && u.protocol !== "https:" && u.protocol !== "ws:" && u.protocol !== "wss:")
    return false;
  if (u.origin === appOrigin) return true;
  const host = u.hostname.toLowerCase();
  if ((host === "localhost" || host === "127.0.0.1") && u.port === FLAGSMITH_PORT) return true;
  return !isPrivateHost(host);
}

export async function confine(ctx: BrowserContext, appUrl: string): Promise<void> {
  const appOrigin = new URL(appUrl).origin;
  await ctx.route("**/*", (route) =>
    isAllowedRequest(route.request().url(), appOrigin) ? route.continue() : route.abort("blockedbyclient"),
  );
}
