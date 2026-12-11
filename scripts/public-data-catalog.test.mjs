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

test("live public vulnerability lookup uses bounded unauthenticated requests and validates identifiers", async () => {
  const lookup = await readFile(new URL("../apps/web/src/features/public/PublicVulnerabilityLookup.tsx", import.meta.url), "utf8");
  assert.match(lookup, /https:\/\/api\.first\.org\/data\/v1\/epss/);
  assert.match(lookup, /https:\/\/api\.osv\.dev\/v1\/query/);
  assert.match(lookup, /https:\/\/services\.nvd\.nist\.gov\/rest\/json\/cves\/2\.0/);
  assert.match(lookup, /cveIds: value/);
  assert.match(lookup, /cvssMetricV40/);
  assert.match(lookup, /cvssMetricV31/);
  assert.match(lookup, /credentials: "omit"/);
  assert.match(lookup, /MAX_RESPONSE_BYTES/);
  assert.match(lookup, /getReader\(\)/);
  assert.match(lookup, /TextDecoder/);
  assert.match(lookup, /CVE_PATTERN/);
  assert.match(lookup, /AbortController/);
  assert.match(lookup, /Content-Type.*application\/json/);
  assert.match(lookup, /Do not enter private package names/);
  assert.equal(lookup.includes("dangerouslySetInnerHTML"), false);
});

test("public data page mounts the live vulnerability lookup", () => {
  assert.match(page, /<PublicVulnerabilityLookup\/>/);
});

test("cryptography resources are classified in a dedicated public data category", async () => {
  const resourcePage = await readFile(new URL("../apps/web/src/features/public/PublicResourceCentre.tsx", import.meta.url), "utf8");
  const toolbox = await readFile(new URL("../apps/web/src/features/public/securityResourceCatalog.ts", import.meta.url), "utf8");
  assert.match(catalog, /"cryptography"/);
  assert.match(resourcePage, /id:"cryptography",label:"Cryptography & protocols"/);
  assert.match(toolbox, /category:\s*"cryptography"/);
});

test("privacy engineering sources have a dedicated public data category", async () => {
  const resourcePage = await readFile(new URL("../apps/web/src/features/public/PublicResourceCentre.tsx", import.meta.url), "utf8");
  assert.match(catalog, /"privacy"/);
  assert.match(catalog, /id: "privacy", label: "Privacy engineering & PETs"/);
  assert.match(resourcePage, /id:"privacy",label:"Privacy engineering & PETs"/);
});

test("firmware security resources use a dedicated public category", async () => {
  const resourcePage = await readFile(new URL("../apps/web/src/features/public/PublicResourceCentre.tsx", import.meta.url), "utf8");
  assert.match(catalog, /"firmware-iot"/);
  assert.match(catalog, /id: "firmware-iot", label: "Firmware & embedded security"/);
  assert.match(resourcePage, /id:"firmware-iot",label:"Firmware & embedded security"/);
});

test("wireless telecom resources have a dedicated public category", async () => {
  const resourcePage = await readFile(new URL("../apps/web/src/features/public/PublicResourceCentre.tsx", import.meta.url), "utf8");
  assert.match(catalog, /"wireless-telecom"/);
  assert.match(catalog, /id: "wireless-telecom", label: "Wireless, 5G & telecom"/);
  assert.match(resourcePage, /id:"wireless-telecom",label:"Wireless, 5G & telecom"/);
});

test("container and Kubernetes sources have a dedicated public category", async () => {
  const resourcePage = await readFile(new URL("../apps/web/src/features/public/PublicResourceCentre.tsx", import.meta.url), "utf8");
  assert.match(catalog, /"container-kubernetes"/);
  assert.match(catalog, /id: "container-kubernetes", label: "Containers & Kubernetes"/);
  assert.match(resourcePage, /id:"container-kubernetes",label:"Containers & Kubernetes"/);
});

test("automotive security resources have a dedicated public category", async () => {
  const resourcePage = await readFile(new URL("../apps/web/src/features/public/PublicResourceCentre.tsx", import.meta.url), "utf8");
  assert.match(catalog, /"automotive-security"/);
  assert.match(catalog, /id: "automotive-security", label: "Automotive & vehicle security"/);
  assert.match(resourcePage, /id:"automotive-security",label:"Automotive & vehicle security"/);
});

test("blockchain security resources have a dedicated public category", async () => {
  const resourcePage = await readFile(new URL("../apps/web/src/features/public/PublicResourceCentre.tsx", import.meta.url), "utf8");
  assert.match(catalog, /"blockchain-security"/);
  assert.match(catalog, /id: "blockchain-security", label: "Blockchain & smart contracts"/);
  assert.match(resourcePage, /id:"blockchain-security",label:"Blockchain & smart contracts"/);
});

test("hardware security resources have a dedicated public category", async () => {
  const resourcePage = await readFile(new URL("../apps/web/src/features/public/PublicResourceCentre.tsx", import.meta.url), "utf8");
  assert.match(catalog, /"hardware-security"/);
  assert.match(catalog, /id: "hardware-security", label: "Hardware & side-channel security"/);
  assert.match(resourcePage, /id:"hardware-security",label:"Hardware & side-channel security"/);
});

test("post-quantum cryptography resources have a dedicated public category", async () => {
  const resourcePage = await readFile(new URL("../apps/web/src/features/public/PublicResourceCentre.tsx", import.meta.url), "utf8");
  assert.match(catalog, /"post-quantum-crypto"/);
  assert.match(catalog, /id: "post-quantum-crypto", label: "Post-quantum cryptography"/);
  assert.match(resourcePage, /id:"post-quantum-crypto",label:"Post-quantum cryptography"/);
});

test("malware analysis resources have a dedicated public category", async () => {
  const resourcePage = await readFile(new URL("../apps/web/src/features/public/PublicResourceCentre.tsx", import.meta.url), "utf8");
  assert.match(catalog, /"malware-analysis"/);
  assert.match(catalog, /id: "malware-analysis", label: "Malware analysis & research"/);
  assert.match(resourcePage, /id:"malware-analysis",label:"Malware analysis & research"/);
});
