#!/usr/bin/env node
import { createServer } from "node:http";
import { homedir } from "node:os";
import { join } from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { ApprovalStore, FlagsmithAdmin } from "@twoheads/core";
import { registerTools } from "./tools.ts";

const env = process.env;
const apiUrl = (env.FLAGSMITH_API_URL ?? "https://api.flagsmith.com").replace(/\/+$/, "");
const scoped = `FLAGSMITH_API_KEY_${new URL(apiUrl).hostname.replace(/[^A-Za-z0-9]/g, "_")}${new URL(apiUrl).port ? `_${new URL(apiUrl).port}` : ""}`;
const apiKey = env[scoped] ?? env.FLAGSMITH_API_KEY;
if (!apiKey) {
  process.stderr.write(`Set ${scoped} or FLAGSMITH_API_KEY.\n`);
  process.exit(2);
}
const approvals = new ApprovalStore(env.TWOHEADS_APPROVALS ?? join(homedir(), ".twoheads", "approvals.json"));
const labUrl = env.TWOHEADS_LAB_URL;

function build() {
  const server = new McpServer({ name: "twoheads", version: "0.1.0" });
  registerTools(server, {
    admin: new FlagsmithAdmin({ baseUrl: apiUrl, apiKey: apiKey as string }),
    approvals,
    approveHint: (id) =>
      labUrl
        ? `open ${labUrl}/approve/${id}`
        : `run \`twoheads approve ${id}\` in a terminal (it asks the person to type the experiment id)`,
  });
  return server;
}

if (process.argv.includes("--http")) {
  // Streamable HTTP for a hosted server: the Flagsmith key stays here, agents only get this endpoint.
  const token = env.TWOHEADS_MCP_TOKEN;
  if (!token) {
    process.stderr.write("Set TWOHEADS_MCP_TOKEN for --http.\n");
    process.exit(2);
  }
  const port = Number(env.PORT ?? 8787);
  createServer(async (req, res) => {
    if (req.url !== "/mcp" || req.headers.authorization !== `Bearer ${token}`) {
      res.writeHead(req.url === "/mcp" ? 401 : 404).end();
      return;
    }
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    const server = build();
    res.on("close", () => {
      transport.close();
      server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res);
  }).listen(port, "127.0.0.1");
} else {
  await build().connect(new StdioServerTransport());
}
