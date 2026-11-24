import { describe, expect, it } from "vitest";
import { VERSION } from "../src/index.ts";

describe("core", () => {
  it("exposes a semver version", () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
