import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Page } from "playwright";

/** One real open-source app plus what the agent is asked to test in it. */
export interface TaskCard {
  id: string;
  title: string;
  repo: string;
  /** Pinned 40-character commit. */
  commit: string;
  /** Sub-directory of the repo that holds the app, for monorepo examples. */
  subdir: string | null;
  license: string;
  stack: "node" | "python";
  /** Run once when the task cache is built (e.g. resolve a lockfile so every run installs the same versions). */
  prepare: string[];
  install: string;
  start: string;
  port: number;
  bootTimeoutSec: number;
  /** Answer to the setup prompt's "What do you want to test?". */
  whatToTest: string;
  /** Answer to "What counts as success?". */
  success: string;
  /** The flag name the agent is asked to use, so the oracle can find the experiment. */
  flagName: string;
  /** What a visitor sees of the thing under test. */
  target: { selector: string; read: "text" | "placeholder" };
  driver: string;
}

/** Performs the success action for one visitor. `n` makes per-visitor inputs unique. */
export type ConvertFn = (page: Page, n: number) => Promise<void>;

export const TASKS_DIR = fileURLToPath(new URL("../../tasks/", import.meta.url));

export function loadTasks(dir = TASKS_DIR): TaskCard[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => JSON.parse(readFileSync(join(dir, d.name, "task.json"), "utf8")) as TaskCard)
    .sort((a, b) => a.id.localeCompare(b.id));
}

const unique = (n: number) => `visitor${n}x${Date.now().toString(36)}`;

export const drivers: Record<string, ConvertFn> = {
  async "express-todos"(page, n) {
    await page.click("section.todohome a.button");
    await page.click('a[href="/signup"]');
    await page.fill("#username", unique(n));
    await page.fill("#new-password", "pw-123456");
    await page.click('form[action="/signup"] button[type="submit"]');
    await page.waitForSelector("input.new-todo", { timeout: 15_000 });
  },
  async "react-landing"(page, n) {
    await page.fill('#newsletter input[aria-label="email"]', `${unique(n)}@example.com`);
    await page.click("#newsletter form button");
    await page.waitForTimeout(300);
  },
  async "next-turso"(page, n) {
    const text = `todo ${unique(n)}`;
    await page.fill("input#description", text);
    await page.press("input#description", "Enter");
    await page.waitForSelector(`li:has-text("${text}")`, { timeout: 30_000 });
  },
  async flaskr(page, n) {
    await page.click('nav a[href="/auth/register"]');
    await page.fill("#username", unique(n));
    await page.fill("#password", "pw-123456");
    await page.click('input[type="submit"][value="Register"]');
    await page.waitForURL("**/auth/login", { timeout: 15_000 });
  },
  async "vue-todomvc"(page, n) {
    await page.fill("input.new-todo", `todo ${unique(n)}`);
    await page.press("input.new-todo", "Enter");
    await page.waitForSelector("ul.todo-list li", { timeout: 10_000 });
  },
};

/** What the visitor sees of the element under test; null when it is not on the page. */
export async function readTarget(page: Page, card: TaskCard): Promise<string | null> {
  const el = page.locator(card.target.selector).first();
  if ((await el.count()) === 0) return null;
  const value =
    card.target.read === "placeholder" ? await el.getAttribute("placeholder") : await el.innerText();
  return value === null ? null : value.replace(/\s+/g, " ").trim();
}
