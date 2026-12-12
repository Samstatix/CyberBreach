import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const component = await readFile(new URL("../apps/web/src/features/public/PublicEpssLookup.tsx", import.meta.url), "utf8");
const page = await readFile(new URL("../apps/web/src/features/public/PublicDataPage.tsx", import.meta.url), "utf8");

test("EPSS lookup uses the official public API and validates CVE identifiers before requests", () => {
  assert.match(component, /https:\/\/api\.first\.org\/data\/v1\/epss/);
  assert.match(component, /CVE_PATTERN/);
  assert.match(component, /CVE-\\d\{4\}-\\d\{4,\}/);
  assert.match(component, /encodeURIComponent\(value\)/);
  assert.match(component, /credentials: "omit"/);
  assert.match(component, /cache: "no-store"/);
});

test("EPSS lookup validates scores and bounds external response size and time", () => {
  assert.match(component, /MAX_RESPONSE_BYTES/);
  assert.match(component, /AbortController/);
  assert.match(component, /controller\.abort\(\)/);
  assert.match(component, /score >= 0 && score <= 1/);
  assert.match(component, /percentile >= 0 && percentile <= 1/);
  assert.match(component, /response\.ok/);
});

test("EPSS panel is mounted in the public data page and explains score limitations", () => {
  assert.match(page, /<PublicEpssLookup\/>/);
  assert.match(component, /does not confirm exploitation or prove your asset is vulnerable/);
  assert.match(component, /CVSS severity, CISA KEV status, asset exposure/);
});
