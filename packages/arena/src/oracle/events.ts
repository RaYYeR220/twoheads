import pg from "pg";
import { arenaDatabaseUrl } from "../config.ts";
import type { EventRow } from "./types.ts";

let pool: pg.Pool | null = null;
const db = () => (pool ??= new pg.Pool({ connectionString: arenaDatabaseUrl(), max: 4 }));

const TABLE = "public.experimentation_sdkexperimentationevent";

/**
 * Server-side high-water mark: the largest row id stored so far. Rows above it arrived after this
 * moment, whatever timestamp the sender wrote into them.
 */
export async function eventWatermark(): Promise<number> {
  const res = await db().query<{ max: string | null }>(`select max(id) as max from ${TABLE}`);
  return Number(res.rows[0]?.max ?? 0);
}

/** Every experimentation event an environment received, with its server-assigned row id. */
export async function readEvents(envKey: string): Promise<(EventRow & { id: number })[]> {
  const res = await db().query<{
    id: string;
    event: string;
    feature_name: string | null;
    identifier: string;
    value: string | null;
    ts: string;
  }>(
    `select id, event, feature_name, identifier, value, (extract(epoch from "timestamp") * 1000)::bigint as ts
       from ${TABLE}
      where environment_key = $1
      order by id`,
    [envKey],
  );
  return res.rows.map((r) => ({
    id: Number(r.id),
    event: r.event,
    featureName: r.feature_name,
    identifier: r.identifier,
    value: r.value,
    ts: Number(r.ts),
  }));
}

export async function closeEvents() {
  await pool?.end();
  pool = null;
}
