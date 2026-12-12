import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const catalog = await readFile(new URL("../apps/web/src/features/public/publicDatasetCatalog.ts", import.meta.url), "utf8");
const page = await readFile(new URL("../apps/web/src/features/public/PublicDataPage.tsx", import.meta.url), "utf8");
const html = await readFile(new URL("../apps/web/index.html", import.meta.url), "utf8");
const robots = await readFile(new URL("../apps/web/public/robots.txt", import.meta.url), "utf8");
const vite = await readFile(new URL("../apps/web/vite.config.ts", import.meta.url), "utf8");
const app = await readFile(new URL("../apps/web/src/app/App.tsx", import.meta.url), "utf8");
const boundary = await readFile(new URL("../apps/web/src/app/ErrorBoundary.tsx", import.meta.url), "utf8");
const feed = await readFile(new URL("../apps/web/src/features/public/PublicDataFeed.tsx", import.meta.url), "utf8");
const socWorkbench = await readFile(new URL("../apps/web/src/features/public/PublicSocWorkbench.tsx", import.meta.url), "utf8");
const socParser = await readFile(new URL("../apps/web/src/features/public/socWorkbench.ts", import.meta.url), "utf8");

test("public data catalogue has unique source IDs and HTTPS official source links", () => {
  const datasetSection = catalog.split("export const publicDatasetCategories")[0];
  const ids = [...datasetSection.matchAll(/id: "([^"]+)"/g)].map((match) => match[1]);
  const urls = [...datasetSection.matchAll(/url: "(https?:[^"]+)"/g)].map((match) => match[1]);
  assert.ok(ids.length >= 8, "Expected the initial curated source set");
  assert.equal(new Set(ids).size, ids.length, "Dataset IDs must be unique");
  assert.equal(urls.length, ids.length, "Every source needs one official URL");
  assert.ok(urls.every((url) => url.startsWith("https://")), "Public sources must use HTTPS");
  assert.equal((datasetSection.match(/handling: "/g) ?? []).length, ids.length, "Every source needs safe-handling guidance");
  assert.equal((datasetSection.match(/learnerUses: \[/g) ?? []).length, ids.length, "Every source needs learning use cases");
});

test("public HTML metadata describes the public platform without publishing infrastructure configuration", () => {
  assert.match(html, /name="description"/);
  assert.match(html, /property="og:title"/);
  assert.match(html, /name="twitter:card"/);
  for (const sensitive of ["SUPABASE_SERVICE_ROLE_KEY", "CYRO_OLLAMA_API_KEY", "DATABASE_URL", "AWS_SECRET_ACCESS_KEY"]) {
    assert.equal(html.includes(sensitive), false, "Public metadata must not contain " + sensitive);
  }
});

test("unknown routes and render exceptions use visitor-safe custom error experiences", () => {
  assert.match(app, /path="\*" element=\{<NotFoundPage\/>\}/);
  assert.match(app, /<ErrorBoundary>/);
  assert.match(boundary, /UNEXPECTED APPLICATION ERROR/);
  assert.equal(boundary.includes("window.location.href"), false);
  assert.match(feed, /credentials: "omit"/);
  assert.match(feed, /MAX_FEED_BYTES/);
  assert.match(feed, /AbortController/);
});

test("development server is local-only and production source maps are disabled", () => {
  assert.match(vite, /server:.*127\.0\.0\.1/);
  assert.match(vite, /sourcemap: false/);
});

test("robots exclusions are clearly documented as indexing guidance, never security controls", () => {
  assert.match(robots, /Disallow: \/dashboard/);
  assert.match(robots, /NOT access controls/i);
});

test("dataset cards expose reuse terms, formats and update cadence without implying every source is redistributable", () => {
  assert.match(catalog, /licenceStatus\?: "open" \| "review-required" \| "restricted"/);
  assert.match(page, /Reuse terms:/);
  assert.match(page, /Format:/);
  assert.match(page, /Update cycle:/);
  assert.match(catalog, /review-required/);
});

test("public catalogue includes recent BCCC research and the versioned Precinct6 SOC dataset", () => {
  const datasetSection = catalog.split("export const publicDatasetCategories")[0];
  for (const id of ["bccc-iot-apt-2026","bccc-can-ids-2026","bccc-enterprise-cpacket-ids-2026","bccc-mal-netmemlog-2026","witfoo-precinct6-soc"]) {
    assert.ok(datasetSection.includes('id: "' + id + '"'), "Missing dataset source: " + id);
  }
  assert.match(datasetSection, /114 million labelled security events/);
  assert.match(datasetSection, /Apache-2.0/);
});

test("SOC workbench is local-only, bounded and integrated into the public learning page", () => {
  assert.match(page, /<PublicSocWorkbench\/>/);
  assert.match(socParser, /MAX_INPUT_CHARS = 1_000_000/);
  assert.match(socParser, /MAX_EVENTS = 5_000/);
  assert.match(socWorkbench, /LOCAL PROCESSING/);
  assert.match(socWorkbench, /credentials/);
  assert.equal(socWorkbench.includes("fetch("), false);
  assert.equal(socWorkbench.includes("dangerouslySetInnerHTML"), false);
  assert.equal(socWorkbench.includes("localStorage"), false);
});
