import pg from "pg";
import { ARENA_DATABASE_URL } from "../config.ts";
import type { EventRow } from "./types.ts";

let pool: pg.Pool | null = null;
const db = () => (pool ??= new pg.Pool({ connectionString: ARENA_DATABASE_URL, max: 4 }));

/** Every experimentation event an environment received, read straight from the arena's events table. */
export async function readEvents(envKey: string): Promise<EventRow[]> {
  const res = await db().query<{
    event: string;
    feature_name: string | null;
    identifier: string;
    value: string | null;
    ts: string;
  }>(
    `select event, feature_name, identifier, value, (extract(epoch from "timestamp") * 1000)::bigint as ts
       from public.experimentation_sdkexperimentationevent
      where environment_key = $1
      order by "timestamp", id`,
    [envKey],
  );
  return res.rows.map((r) => ({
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
