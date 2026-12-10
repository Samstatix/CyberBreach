import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const edge = await readFile(new URL("../supabase/functions/cyro-assistant/index.ts", import.meta.url), "utf8");
const helpers = await readFile(new URL("../supabase/functions/cyro-assistant/security.ts", import.meta.url), "utf8");

test("CYRO authenticates the caller and consumes a server-side rate limit before expensive model work", () => {
  const auth = edge.indexOf("authClient.auth.getUser()");
  const rate = edge.indexOf('authClient.rpc("consume_cyro_rate_limit")');
  const modelCall = edge.indexOf("fetch(endpoint");
  assert.ok(auth >= 0 && rate > auth && modelCall > rate);
  assert.match(edge, /withinRateLimit !== true/);
  assert.match(edge, /status = 429/);
});

test("CYRO never accepts a model endpoint from learner-controlled request data", () => {
  assert.match(edge, /Deno\.env\.get\("CYRO_OLLAMA_URL"\)/);
  assert.match(edge, /endpointUrl\.protocol !== "https:"/);
  assert.equal(edge.includes("body.endpoint"), false);
  assert.equal(edge.includes("body.url"), false);
});

test("CYRO validates message count, role, length and last-message direction", () => {
  assert.match(edge, /body\.messages\.length > 12/);
  assert.match(edge, /item\.content\.length > 1500/);
  assert.match(edge, /messages\[messages\.length - 1\]\.role !== "user"/);
});

test("CYRO applies bounded streaming body parsing and private response headers", () => {
  assert.match(edge, /readBoundedJson\(request\)/);
  assert.doesNotMatch(edge, /request\.json\(\)/);
  assert.match(helpers, /MAX_CYRO_REQUEST_BYTES = 32_768/);
  assert.match(helpers, /Cache-Control.*no-store/);
  assert.match(helpers, /X-Content-Type-Options.*nosniff/);
});

test("CYRO browser origin checks are exact matches and never use wildcard CORS", () => {
  assert.match(edge, /isAllowedBrowserOrigin\(origin, allowedOrigin\)/);
  assert.match(helpers, /origin === allowedOrigin/);
  assert.doesNotMatch(helpers, /Access-Control-Allow-Origin.*\*/);
});
