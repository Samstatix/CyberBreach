#!/usr/bin/env node
/**
 * Promote the browser catalogue only after the database release gate succeeds.
 * Requires the service-role key in a trusted local administrator shell.
 * Never prints flags, hashes, walkthroughs or credentials.
 */
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in a trusted administrator shell.");
}

const slugs = [
  "web-cookie-boundary", "web-role-matrix",
  "crypto-byte-encoding", "crypto-hash-match",
  "reverse-header-triage", "reverse-branch-trace",
  "pwn-buffer-boundary", "pwn-mitigation-map",
  "forensics-timeline-order", "forensics-integrity-chain",
  "osint-source-provenance", "osint-metadata-context",
];

async function api(path) {
  const response = await fetch(supabaseUrl + "/rest/v1/" + path, {
    headers: {
      apikey: serviceRoleKey,
      Authorization: "Bearer " + serviceRoleKey,
      Accept: "application/json",
    },
  });
  const body = await response.text();
  if (!response.ok) {
    throw new Error("Supabase verification failed (" + response.status + "): " + body.slice(0, 300));
  }
  return JSON.parse(body);
}

const inList = "(" + slugs.map(encodeURIComponent).join(",") + ")";
const challenges = await api("challenges?select=id,slug,status&slug=in." + inList);
if (challenges.length !== slugs.length || new Set(challenges.map((item) => item.slug)).size !== slugs.length) {
  throw new Error("The database does not contain the complete twelve-challenge batch.");
}
for (const slug of slugs) {
  const row = challenges.find((item) => item.slug === slug);
  if (!row || row.status !== "published") {
    throw new Error("Challenge " + slug + " is not published in the database. Run private:load first.");
  }
}

const challengeIds = "(" + challenges.map((item) => item.id).join(",") + ")";
const [secrets, solutions] = await Promise.all([
  api("challenge_secrets?select=challenge_id,release_version,is_active&challenge_id=in." + challengeIds + "&is_active=eq.true"),
  api("challenge_solutions?select=challenge_id&challenge_id=in." + challengeIds),
]);
const secretIds = new Set(secrets.filter((item) => item.release_version >= 2).map((item) => item.challenge_id));
const solutionIds = new Set(solutions.map((item) => item.challenge_id));
for (const row of challenges) {
  if (!secretIds.has(row.id) || !solutionIds.has(row.id)) {
    throw new Error("Challenge " + row.slug + " is missing an active release-2 answer or private walkthrough.");
  }
}

const cataloguePath = resolve("apps/web/src/features/ctf/beginnerChallengeBatch.ts");
let source = await readFile(cataloguePath, "utf8");
const draftCount = (source.match(/status: "draft"/g) || []).length;
if (draftCount !== 12) {
  throw new Error("Expected exactly twelve draft entries in beginnerChallengeBatch.ts; found " + draftCount + ".");
}
source = source.replace(/status: "draft"/g, 'status: "published"');
await writeFile(cataloguePath, source);
console.log("Verified all twelve database releases, active private answers and walkthroughs. Browser catalogue is ready to commit.");
