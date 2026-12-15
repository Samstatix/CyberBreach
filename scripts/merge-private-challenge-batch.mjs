#!/usr/bin/env node
/**
 * Merge a private challenge batch into the ignored administrator-owned file.
 * This script never prints flags or walkthrough content.
 *
 * Usage:
 *   npm run private:merge:ctf-batch-02 -- /path/to/batch-02-private-content.json
 */
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const privateFile = resolve(
  process.env.CYBERBREACH_PRIVATE_CONTENT_FILE || "supabase/private-content.json",
);
const batchArgument = process.argv[2];
if (!batchArgument) {
  throw new Error("Provide the path to the private challenge batch JSON file.");
}
const batchFile = resolve(batchArgument);

function requireText(value, label, maxBytes = 20000) {
  if (typeof value !== "string" || !value.trim() || /replace[_ -]?me|placeholder|todo/i.test(value)) {
    throw new Error(label + " is missing or still contains a placeholder.");
  }
  if (Buffer.byteLength(value.trim(), "utf8") > maxBytes) {
    throw new Error(label + " exceeds its maximum length.");
  }
  return value.trim();
}

const current = JSON.parse(await readFile(privateFile, "utf8"));
const batch = JSON.parse(await readFile(batchFile, "utf8"));
if (!Array.isArray(current.challenges) || !Array.isArray(batch.challenges)) {
  throw new Error("Both files must contain a challenges array.");
}
if (batch.challenges.length !== 12) {
  throw new Error("Batch 02 must contain exactly twelve challenge entries.");
}

const existing = new Set(current.challenges.map((entry) => entry.slug));
const incoming = new Set();
const batchFlags = new Set();
const catalogueSource = await readFile(
  resolve("apps/web/src/features/ctf/beginnerChallengeBatch.ts"),
  "utf8",
);

for (const entry of batch.challenges) {
  const slug = requireText(entry.slug, "challenge slug", 100);
  if (existing.has(slug)) throw new Error("Challenge already exists in private content: " + slug);
  if (incoming.has(slug)) throw new Error("Batch contains a duplicate challenge slug: " + slug);
  incoming.add(slug);
  if (entry.publishAfterProvision !== true) {
    throw new Error("Challenge " + slug + " must opt into publishAfterProvision.");
  }
  if (!Number.isInteger(Number(entry.releaseVersion)) || Number(entry.releaseVersion) < 2) {
    throw new Error("Challenge " + slug + " must use releaseVersion 2 or higher.");
  }
  const flag = requireText(entry.flag, "flag for " + slug, 256);
  if (Buffer.byteLength(flag, "utf8") < 24) {
    throw new Error("Flag for " + slug + " must be at least 24 bytes.");
  }
  if (batchFlags.has(flag)) throw new Error("Batch contains a duplicate private flag.");
  batchFlags.add(flag);

  const challengeStart = catalogueSource.indexOf('slug: "' + slug + '"');
  const challengeEnd = challengeStart < 0 ? -1 : catalogueSource.indexOf('status: "draft"', challengeStart);
  if (challengeStart < 0 || challengeEnd < 0) {
    throw new Error("Challenge " + slug + " is not present as a draft in the public catalogue.");
  }
  const challengeBlock = catalogueSource.slice(challengeStart, challengeEnd);
  const artifactMatch = challengeBlock.match(/artifact:\\s*("(?:\\\\.|[^"\\\\])*")/s);
  if (!artifactMatch) throw new Error("Challenge " + slug + " has no parseable evidence artifact.");
  const artifact = JSON.parse(artifactMatch[1]);
  if (artifact.includes(flag)) throw new Error("Plaintext flag must not appear in the public evidence artifact.");
  const proofTokens = [...artifact.matchAll(/proof_b64=([A-Za-z0-9+/=]+)/g)].map((match) => match[1]);
  const matchingProofs = proofTokens.filter((token) => Buffer.from(token, "base64").toString("utf8") === flag);
  if (matchingProofs.length !== 1) {
    throw new Error("Private flag for " + slug + " must match exactly one Base64 proof token in its public evidence artifact.");
  }

  requireText(entry.walkthroughMd, "walkthrough for " + slug, 20000);
  requireText(entry.defensiveNotesMd, "defensive notes for " + slug, 20000);
  requireText(entry.reflectionQuestion, "reflection question for " + slug, 1000);
}

current.challenges.push(...batch.challenges);
await writeFile(privateFile, JSON.stringify(current, null, 2) + "\n", { mode: 0o600 });
console.log("Merged " + batch.challenges.length + " private challenge entries. No answer values were printed.");
