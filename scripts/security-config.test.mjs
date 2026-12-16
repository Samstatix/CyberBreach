import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
const route = config.headers?.find((item) => item.source === "/(.*)");
const headers = new Map((route?.headers ?? []).map(({ key, value }) => [key.toLowerCase(), value]));
test("every Vercel route receives baseline browser security headers", () => {
 assert.equal(headers.get("strict-transport-security"), "max-age=31536000; includeSubDomains");
 assert.equal(headers.get("x-content-type-options"), "nosniff");
 assert.equal(headers.get("referrer-policy"), "strict-origin-when-cross-origin");
 assert.equal(headers.get("x-frame-options"), "SAMEORIGIN");
 assert.match(headers.get("permissions-policy") ?? "", /camera=\(\)/);
 assert.match(headers.get("permissions-policy") ?? "", /microphone=\(\)/);
 assert.equal(headers.get("cross-origin-opener-policy"), "same-origin-allow-popups");
});
test("a report-only CSP establishes a reviewable baseline without silently breaking integrations", () => {
 const csp = headers.get("content-security-policy-report-only") ?? "";
 assert.ok(csp.length > 0);
 for (const directive of ["default-src 'self'","base-uri 'self'","object-src 'none'","frame-ancestors 'self'","form-action 'self'","script-src","connect-src","worker-src","upgrade-insecure-requests"]) assert.ok(csp.includes(directive), "Missing CSP directive: " + directive);
 assert.equal(headers.has("content-security-policy"), false, "Do not enforce CSP until browser reports and all integrations have been reviewed.");
});
test("security headers are configured alongside the SPA rewrite fallback", () => {
 assert.ok(Array.isArray(config.headers) && config.headers.length > 0);
 assert.ok(Array.isArray(config.rewrites) && config.rewrites.some((item) => item.destination === "/index.html"));
});
