export interface ServedFlag {
  enabled: boolean;
  value: unknown;
}

/** What one identity is served, via the SDK identities endpoint (client or server environment key). */
export async function identityFlags(opts: {
  baseUrl: string;
  envKey: string;
  identifier: string;
}): Promise<Record<string, ServedFlag>> {
  const res = await fetch(`${opts.baseUrl.replace(/\/+$/, "")}/api/v1/identities/`, {
    method: "POST",
    headers: { "x-environment-key": opts.envKey, "content-type": "application/json" },
    body: JSON.stringify({ identifier: opts.identifier, traits: [] }),
  });
  if (!res.ok) throw new Error(`identities request failed with ${res.status}`);
  const data = (await res.json()) as {
    flags: { feature: { name: string }; enabled: boolean; feature_state_value: unknown }[];
  };
  const out: Record<string, ServedFlag> = {};
  for (const f of data.flags) out[f.feature.name] = { enabled: f.enabled, value: f.feature_state_value };
  return out;
}
