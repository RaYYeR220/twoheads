/**
 * Call one tool on the Twoheads MCP server over stdio, the way an agent would.
 *   node --conditions=source packages/mcp/scripts/call.ts <tool> '<json arguments>'
 * The server reads FLAGSMITH_API_URL / FLAGSMITH_API_KEY from the environment.
 */
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const [tool, json = "{}"] = process.argv.slice(2);
if (!tool) {
  console.error("usage: call.ts <tool> '<json arguments>'");
  process.exit(2);
}
const server = fileURLToPath(new URL("../src/server.ts", import.meta.url));
const transport = new StdioClientTransport({
  command: process.execPath,
  args: ["--conditions=source", server],
  env: Object.fromEntries(
    Object.entries(process.env).filter((e): e is [string, string] => e[1] !== undefined),
  ),
});
const client = new Client({ name: "twoheads-call", version: "0.1.0" });
await client.connect(transport);
const res = (await client.callTool({ name: tool, arguments: JSON.parse(json) })) as {
  content: { type: string; text?: string }[];
};
for (const c of res.content) if (c.text) console.log(c.text);
await client.close();
