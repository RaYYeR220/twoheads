import { describe, expect, it } from "vitest";
import { isAllowedRequest, isPrivateAddress, normaliseHost } from "../src/oracle/confine.ts";

const app = "http://127.0.0.1:49170";

describe("oracle browser confinement", () => {
  it("allows the app, the arena Flagsmith and the public internet", () => {
    for (const url of [
      "http://127.0.0.1:49170/",
      "http://127.0.0.1:49170/assets/app.js",
      "http://localhost:8000/api/v1/identities/",
      "http://127.0.0.1:8000/api/v1/events",
      "https://cdn.jsdelivr.net/npm/@flagsmith/flagsmith/index.js",
      "https://fonts.googleapis.com/css2?family=Inter",
      "data:image/png;base64,AAAA",
    ])
      expect(isAllowedRequest(url, app), url).toBe(true);
  });

  it("blocks every other local or private address", () => {
    for (const url of [
      "http://127.0.0.1:55432/",
      "http://localhost:9011/",
      "http://169.254.169.254/computeMetadata/v1/instance/service-accounts/default/token",
      "http://metadata.google.internal/computeMetadata/v1/",
      "http://10.0.0.5/",
      "http://172.17.0.1:2375/containers/json",
      "http://192.168.1.1/",
      "http://[::1]:8080/",
      "http://host.docker.internal:80/",
      "http://localhost.:9011/",
      "http://metadata.google.internal./",
      "http://[::ffff:127.0.0.1]:9011/",
      "http://[::ffff:7f00:1]:9011/",
      "http://[64:ff9b::a9fe:a9fe]/",
      "http://[fd00::1]/",
      "http://0.0.0.0:9011/",
      "http://224.0.0.1/",
      "file:///etc/passwd",
      "not a url",
    ])
      expect(isAllowedRequest(url, app), url).toBe(false);
  });

  it("classifies addresses after normalisation", () => {
    expect(normaliseHost("[::ffff:7f00:1]")).toBe("127.0.0.1");
    expect(normaliseHost("Example.COM.")).toBe("example.com");
    expect(isPrivateAddress("8.8.8.8")).toBe(false);
    expect(isPrivateAddress("2606:4700::1111")).toBe(false);
    expect(isPrivateAddress("::1")).toBe(true);
  });
});
