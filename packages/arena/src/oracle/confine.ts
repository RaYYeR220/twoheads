import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { BrowserContext } from "playwright";

const FLAGSMITH_PORT = "8000";

/** Normalise an address: strip brackets and a trailing dot; IPv4-mapped / NAT64 IPv6 back to IPv4. */
export function normaliseHost(host: string): string {
  let h = host
    .toLowerCase()
    .replace(/^\[|\]$/g, "")
    .replace(/\.$/, "");
  const mapped = h.match(/^(?:::ffff:|::|64:ff9b::)(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped?.[1]) return mapped[1];
  const hexMapped = h.match(/^(?:::ffff:|64:ff9b::)([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (hexMapped?.[1] && hexMapped[2]) {
    const hi = Number.parseInt(hexMapped[1], 16);
    const lo = Number.parseInt(hexMapped[2], 16);
    h = `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;
  }
  return h;
}

/** Anything that is not a public unicast address counts as private. */
export function isPrivateAddress(host: string): boolean {
  const h = normaliseHost(host);
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal"))
    return true;
  const kind = isIP(h);
  if (kind === 4) {
    const [a = 0, b = 0, c = 0] = h.split(".").map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 0 && (c === 0 || c === 2)) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19)) ||
      (a === 198 && b === 51 && c === 100) ||
      (a === 203 && b === 0 && c === 113)
    );
  }
  if (kind === 6) {
    // Public IPv6 unicast lives in 2000::/3; everything else (loopback, ULA, link-local, mapped, multicast) is not.
    const first = Number.parseInt(h.split(":")[0] || "0", 16);
    return !(first >= 0x2000 && first <= 0x3fff) || h.startsWith("2001:db8");
  }
  return false;
}

/**
 * The oracle's browser runs pages an agent wrote. Let them reach their own app, the arena's Flagsmith
 * on :8000 and the public internet (CDNs, fonts) — never any other local or private address.
 * This is the syntactic check; `confine` also checks what a hostname resolves to.
 */
export function isAllowedRequest(url: string, appOrigin: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  if (u.protocol === "data:" || u.protocol === "blob:") return true;
  if (!["http:", "https:", "ws:", "wss:"].includes(u.protocol)) return false;
  if (u.origin === appOrigin) return true;
  const host = normaliseHost(u.hostname);
  if ((host === "localhost" || host === "127.0.0.1") && u.port === FLAGSMITH_PORT) return true;
  return !isPrivateAddress(host);
}

async function resolvesPublic(url: string, appOrigin: string): Promise<boolean> {
  if (!isAllowedRequest(url, appOrigin)) return false;
  const u = new URL(url);
  if (u.protocol === "data:" || u.protocol === "blob:" || u.origin === appOrigin) return true;
  const host = normaliseHost(u.hostname);
  if (isIP(host)) return true; // already classified above
  if ((host === "localhost" || host === "127.0.0.1") && u.port === FLAGSMITH_PORT) return true;
  try {
    const addrs = await lookup(host, { all: true, verbatim: true });
    return addrs.length > 0 && addrs.every((a) => !isPrivateAddress(a.address));
  } catch {
    return false;
  }
}

export async function confine(ctx: BrowserContext, appUrl: string): Promise<void> {
  const appOrigin = new URL(appUrl).origin;
  await ctx.route("**/*", async (route) =>
    (await resolvesPublic(route.request().url(), appOrigin))
      ? route.continue()
      : route.abort("blockedbyclient"),
  );
  await ctx.routeWebSocket(/.*/, async (ws) => {
    if (await resolvesPublic(ws.url(), appOrigin)) ws.connectToServer();
    else await ws.close();
  });
}
