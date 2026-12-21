// Runs against the compiled build with a mocked fetch: no Miro account needed.
import { test } from "node:test";
import assert from "node:assert/strict";

process.env.MIRO_ACCESS_TOKEN = "test-token";
const { apiPath } = await import("../build/miro-client.js");
const { registerAllTools } = await import("../build/tools/index.js");

function collectTools() {
  const tools = new Map();
  registerAllTools({ registerTool: (name, config, cb) => tools.set(name, { config, cb }) });
  return tools;
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

test("apiPath URL-encodes every interpolated value", () => {
  assert.equal(
    apiPath`/boards/${"uXjVOD4Fo4E="}/items/${"../members?x=1"}`,
    "/boards/uXjVOD4Fo4E%3D/items/..%2Fmembers%3Fx%3D1",
  );
});

test("registers 37 tools, each with safety annotations matching what it does", () => {
  const tools = collectTools();
  assert.equal(tools.size, 37);
  for (const [name, { config }] of tools) {
    const a = config.annotations;
    assert.ok(a, `${name} has no annotations`);
    const verb = name.split("_")[1];
    if (["list", "get"].includes(verb)) assert.equal(a.readOnlyHint, true, name);
    if (["create", "attach", "share"].includes(verb)) assert.equal(a.destructiveHint, false, name);
    if (["update", "delete", "detach"].includes(verb)) assert.equal(a.destructiveHint, true, name);
  }
});

test("a tool call sends an encoded path and the bearer token", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    calls.push({ url, init });
    return jsonResponse({ id: "345" });
  });
  const res = await collectTools()
    .get("miro_get_sticky_note")
    .cb({ board_id: "uXjVOD4Fo4E=", item_id: "345" }, {});
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.miro.com/v2/boards/uXjVOD4Fo4E%3D/sticky_notes/345");
  assert.equal(calls[0].init.method, "GET");
  assert.equal(calls[0].init.headers.Authorization, "Bearer test-token");
  assert.notEqual(res.isError, true);
  assert.match(res.content[0].text, /"345"/);
});

test("a Miro API error comes back as a tool error the model can read", async (t) => {
  t.mock.method(globalThis, "fetch", async () => jsonResponse({ message: "Board not found" }, 404));
  const res = await collectTools().get("miro_get_board").cb({ board_id: "missing" }, {});
  assert.equal(res.isError, true);
  assert.match(res.content[0].text, /404/);
  assert.match(res.content[0].text, /Board not found/);
});

test("delete handles 204 No Content and confirms", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 204 }));
  const res = await collectTools()
    .get("miro_delete_item")
    .cb({ board_id: "b1", item_id: "i1" }, {});
  assert.notEqual(res.isError, true);
  assert.match(res.content[0].text, /deleted/);
});
