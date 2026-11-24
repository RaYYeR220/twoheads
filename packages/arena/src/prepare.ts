import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { paths } from "./config.ts";
import { runToCompletion } from "./docker.ts";
import type { TaskCard } from "./tasks/index.ts";

const git = (cwd: string, ...args: string[]) =>
  execFileSync("git", args, {
    cwd,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, MSYS_NO_PATHCONV: "1" },
  })
    .toString()
    .trim();

export const taskAppDir = (card: TaskCard) => join(paths.tasks, card.id, "app");

/**
 * Check out the pinned commit, keep only the app's directory, resolve its dependencies once (in the
 * same Linux image the agents use, so every run installs identical versions) and commit that as the
 * baseline every run starts from. Idempotent.
 */
export async function prepareTask(card: TaskCard): Promise<string> {
  const appDir = taskAppDir(card);
  const marker = join(paths.tasks, card.id, `.prepared-${card.commit}`);
  if (existsSync(marker)) return appDir;

  const tmp = mkdtempSync(join(tmpdir(), `th-${card.id}-`));
  try {
    git(tmp, "init", "-q");
    git(tmp, "remote", "add", "origin", card.repo);
    if (card.subdir) {
      git(tmp, "config", "core.sparseCheckout", "true");
      git(tmp, "sparse-checkout", "set", "--no-cone", `/${card.subdir}/`);
    }
    git(tmp, "fetch", "-q", "--depth", "1", "--filter=blob:none", "origin", card.commit);
    git(tmp, "checkout", "-q", "FETCH_HEAD");
    if (git(tmp, "rev-parse", "HEAD") !== card.commit) throw new Error(`${card.id}: commit mismatch`);

    rmSync(join(paths.tasks, card.id), { recursive: true, force: true });
    mkdirSync(appDir, { recursive: true });
    cpSync(card.subdir ? join(tmp, card.subdir) : tmp, appDir, {
      recursive: true,
      filter: (src) => !src.split(/[\\/]/).includes(".git"),
    });
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }

  for (const [i, command] of card.prepare.entries()) {
    const res = await runToCompletion(
      {
        image: "twoheads/arena-base:latest",
        name: `th-prepare-${card.id}-${i}-${Date.now()}`,
        cmd: ["bash", "-lc", command],
        binds: { [appDir]: "/work" },
      },
      10 * 60_000,
      join(paths.tasks, card.id, "prepare.log"),
    );
    if (res.exitCode !== 0) throw new Error(`${card.id}: prepare step failed (${command})`);
  }

  git(appDir, "init", "-q", "-b", "main");
  git(appDir, "add", "-A");
  git(
    appDir,
    "-c",
    "user.name=arena",
    "-c",
    "user.email=arena@twoheads.local",
    "commit",
    "-q",
    "-m",
    `baseline ${card.repo}@${card.commit}`,
  );
  writeFileSync(marker, new Date().toISOString());
  return appDir;
}
