export type Env = Record<string, string | undefined>;

export const DEFAULT_API_URL = "https://api.flagsmith.com";

/** Name of the host-scoped key variable, same convention as the Flagsmith CLI: FLAGSMITH_API_KEY_localhost_8000. */
export function scopedKeyName(apiUrl: string): string {
  const u = new URL(apiUrl);
  const host = u.hostname.replace(/[^A-Za-z0-9]/g, "_");
  return `FLAGSMITH_API_KEY_${host}${u.port ? `_${u.port}` : ""}`;
}

export function resolveApiKey(apiUrl: string, env: Env): string | null {
  return env[scopedKeyName(apiUrl)] || env.FLAGSMITH_API_KEY || null;
}

export function resolveApiUrl(flag: string | undefined, env: Env): string {
  return (flag || env.FLAGSMITH_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");
}

export const isFlagsmithCloud = (apiUrl: string) => new URL(apiUrl).hostname.endsWith("flagsmith.com");
