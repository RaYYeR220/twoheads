import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { checkAppServes, checkBrowserFlush, checkSdkApi } from "../src/checks/live.ts";

const repo = (name: string) => fileURLToPath(new URL(`./fixtures/repos/${name}`, import.meta.url));

function site(pages: Record<string, number | string>) {
  return (async (input: string | URL) => {
    const u = new URL(String(input));
    const v = pages[u.pathname];
    if (v === undefined) throw new Error("connect ECONNREFUSED");
    if (typeof v === "number") return new Response("err", { status: v });
    return new Response(v, { status: 200, headers: { "content-type": "text/html" } });
  }) as unknown as typeof fetch;
}

const page =
  '<html><head><link rel="stylesheet" href="/app.css"><script type="module" src="/main.js"></script><script src="https://cdn.example/x.js"></script></head></html>';

describe("checkAppServes", () => {
  it("passes when the page and its own files load", async () => {
    const r = await checkAppServes(
      "http://localhost:3000/",
      site({ "/": page, "/app.css": "x", "/main.js": "x" }),
    );
    expect(r.status).toBe("pass");
    expect(r.detail).toContain("2 script/style files");
  });
  it("fails a page whose bundle answers 500 (a blank page for every visitor)", async () => {
    const r = await checkAppServes(
      "http://localhost:3000/",
      site({ "/": page, "/app.css": "x", "/main.js": 500 }),
    );
    expect(r.status).toBe("fail");
    expect(r.detail).toContain("/main.js → 500");
  });
  it("fails when nothing answers", async () => {
    const r = await checkAppServes("http://localhost:3000/", site({}));
    expect(r.status).toBe("fail");
    expect(r.fix).toMatch(/start command/);
  });
});

describe("checkSdkApi", () => {
  it("catches browser-SDK calls on the server SDK", () => {
    const r = checkSdkApi(repo("node-init"));
    expect(r.status).toBe("fail");
    expect(r.detail).toContain("flagsmith.init()");
  });
  it("passes a browser-only repo", () => {
    expect(checkSdkApi(repo("wired")).status).toBe("pass");
  });
});

describe("checkBrowserFlush", () => {
  it("warns on the browser SDK's default 10-second buffer", () => {
    const r = checkBrowserFlush(repo("browser-default"));
    expect(r.status).toBe("warn");
    expect(r.detail).toContain("default 10-second event buffer");
    expect(r.fix).toContain("flushInterval: 1000");
  });
  it("passes a short flush interval", () => {
    expect(checkBrowserFlush(repo("browser-flush")).status).toBe("pass");
  });
  it("skips server-only code", () => {
    expect(checkBrowserFlush(repo("node-init")).status).toBe("skip");
  });
});
