import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Replication } from "./agents.ts";
import type { Arm } from "./prompt.ts";
import type { RunRecord } from "./run.ts";

export type RunStatus = "created" | "assigned" | "scored" | "held" | "reported";
export type RunMode = "main" | "aa";

export interface StoredRun {
  id: string;
  replication: Replication;
  task: string;
  mode: RunMode;
  arm: Arm | null;
  status: RunStatus;
  createdAt: string;
  record: RunRecord | null;
  reportedAt: string | null;
}

interface Row {
  id: string;
  replication: string;
  task: string;
  mode: string;
  arm: string | null;
  status: string;
  created_at: string;
  record: string | null;
  reported_at: string | null;
}

const toRun = (r: Row): StoredRun => ({
  id: r.id,
  replication: r.replication as Replication,
  task: r.task,
  mode: r.mode as RunMode,
  arm: r.arm as Arm | null,
  status: r.status as RunStatus,
  createdAt: r.created_at,
  record: r.record ? (JSON.parse(r.record) as RunRecord) : null,
  reportedAt: r.reported_at,
});

/** Every run is written down before Flagsmith assigns it an arm, so none can silently drop out of the study. */
export class Store {
  readonly #db: DatabaseSync;

  constructor(path: string) {
    if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
    this.#db = new DatabaseSync(path);
    this.#db.exec(`create table if not exists runs (
      id text primary key,
      replication text not null,
      task text not null,
      mode text not null,
      arm text,
      status text not null,
      created_at text not null,
      record text,
      reported_at text
    )`);
  }

  create(run: { id: string; replication: Replication; task: string; mode: RunMode }) {
    this.#db
      .prepare(
        "insert into runs (id, replication, task, mode, status, created_at) values (?, ?, ?, ?, 'created', ?)",
      )
      .run(run.id, run.replication, run.task, run.mode, new Date().toISOString());
  }

  assign(id: string, arm: Arm) {
    this.#db
      .prepare("update runs set arm = ?, status = 'assigned' where id = ? and arm is null")
      .run(arm, id);
  }

  score(id: string, record: RunRecord) {
    this.#db
      .prepare("update runs set record = ?, status = 'scored' where id = ?")
      .run(JSON.stringify(record), id);
  }

  reported(id: string) {
    this.#db
      .prepare("update runs set status = 'reported', reported_at = ? where id = ?")
      .run(new Date().toISOString(), id);
  }

  get(id: string): StoredRun | null {
    const r = this.#db.prepare("select * from runs where id = ?").get(id) as Row | undefined;
    return r ? toRun(r) : null;
  }

  list(filter: { replication?: Replication; mode?: RunMode } = {}): StoredRun[] {
    const rows = this.#db.prepare("select * from runs order by created_at, id").all() as unknown as Row[];
    return rows
      .map(toRun)
      .filter(
        (r) =>
          (!filter.replication || r.replication === filter.replication) &&
          (!filter.mode || r.mode === filter.mode),
      );
  }

  /** Held back from Flagsmith because the oracle itself failed; re-score with `arena reoracle`. */
  hold(id: string) {
    this.#db.prepare("update runs set status = 'held' where id = ?").run(id);
  }

  /** Runs that started but never reached Flagsmith with an outcome (held runs wait for a re-score). */
  unfinished(): StoredRun[] {
    return this.list().filter((r) => r.status !== "reported" && r.status !== "held");
  }

  nextSeq(replication: Replication): number {
    const r = this.#db.prepare("select count(*) as n from runs where replication = ?").get(replication) as {
      n: number;
    };
    return Number(r.n) + 1;
  }
}
