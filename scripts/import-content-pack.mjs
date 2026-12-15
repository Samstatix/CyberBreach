#!/usr/bin/env node
/**
 * Import a public candidate pack and its separate private answer pack.
 *
 * Usage:
 *   npm run content:import -- public-pack.json private-pack.json --dry-run
 *   npm run content:import -- public-pack.json private-pack.json
 *
 * The importer is idempotent, inserts only draft/candidate records, and never
 * publishes content. Plaintext flags and walkthroughs are sent only to private
 * tables using the service-role key; they are never printed or written to public rows.
 */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const files = args.filter((arg) => !arg.startsWith("--"));
if (files.length !== 2) {
  throw new Error("Provide the public pack path and the separate private answer pack path.");
}

const publicPack = JSON.parse(await readFile(resolve(files[0]), "utf8"));
const privatePack = JSON.parse(await readFile(resolve(files[1]), "utf8"));
const registry = JSON.parse(await readFile(resolve("content/sources/registry.json"), "utf8"));
const sourceMap = new Map(registry.sources.map((source) => [source.id, source]));
const allowedCategories = new Set([
  "web-exploitation", "cryptography", "reverse-engineering", "binary-exploitation",
  "forensics", "osint-misc", "network-protocol-analysis",
  "cloud-container-devsecops", "ics-iot-security", "ai-llm-security",
]);
const rightsStatuses = new Set(["independent", "cleared", "pending", "restricted", "permission_required", "noncommercial"]);

function requireText(value, label, maxBytes = 20000) {
  if (typeof value !== "string" || !value.trim()) throw new Error(label + " is missing.");
  if (Buffer.byteLength(value.trim(), "utf8") > maxBytes) throw new Error(label + " is too long.");
  return value.trim();
}

function sha256(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function assertUnique(items, key, label) {
  const values = items.map((item) => item[key]);
  if (values.some((value) => typeof value !== "string" || !value.trim())) {
    throw new Error(label + " contains a missing " + key + ".");
  }
  if (new Set(values).size !== values.length) throw new Error(label + " contains duplicate " + key + " values.");
}

function validateRights(item, source, packSource) {
  const rights = item.rights_status || "pending";
  if (!rightsStatuses.has(rights)) throw new Error("Invalid rights_status for " + item.slug + ".");
  if (rights !== "cleared") return rights;

  if (!source) throw new Error("A cleared item must reference a known source: " + item.slug);
  if (source.id === "cisa-kev" &&
      (!packSource || packSource.licenseVerified !== true || packSource.license !== "CC0-1.0")) {
    throw new Error("CISA KEV rights are not cleared until the official CC0 1.0 license file is verified.");
  }
  const evidence = item.rights_evidence;
  if (!evidence || typeof evidence !== "object" ||
      !evidence.license_url || !String(evidence.license_url).startsWith("https://") ||
      !evidence.reviewed_at || !evidence.reviewer || !evidence.scope) {
    throw new Error("A cleared source-based item requires license URL, review date, reviewer and scope evidence: " + item.slug);
  }
  if (source.commercialUse === false) {
    throw new Error("Non-commercial source cannot be imported as cleared for a commercial product: " + source.id);
  }

  const mode = String(source.ingestionMode || "").toLowerCase();
  if (/link_only|external_link|metadata_and_links|permission_required/.test(mode)) {
    throw new Error("Link-only or permission-required source cannot be imported as cleared: " + source.id);
  }

  if (source.id === "cisa-kev") return rights;

  if (source.id === "cisa-presidents-cup") {
    const path = String(item.source_path || "");
    const subcollection = (source.subcollections || []).find((entry) => {
      const prefix = entry.path.replace(/ through /g, "|").split("|").map((part) => part.trim());
      return prefix.some((part) => part.endsWith("/") && path.startsWith(part));
    });
    if (!subcollection || !/rehost/i.test(subcollection.mode) || subcollection.commercialUse !== true) {
      throw new Error("CISA challenge does not map to a commercially reusable subcollection: " + item.slug);
    }
    if (/file_review|file_level_provenance/i.test(subcollection.mode) &&
        !String(evidence.scope).includes(path)) {
      throw new Error("CISA file-level rights evidence must name the exact source path: " + item.slug);
    }
    return rights;
  }

  if (source.license === "GPL-3.0" && !item.rights_evidence) {
    throw new Error("GPL-3.0 content requires a recorded compliance review: " + item.slug);
  }

  if (/noassertion|unverified|per_dataset|per_capture|per_application|terms_review|not_blanket|mixed_per_artifact|custom_drl|repository_mit_per_artifact_review/i.test(source.licenseStatus || "") &&
      !item.rights_evidence) {
    throw new Error("Per-item or unverified source needs a recorded rights_evidence review: " + item.slug);
  }

  if (!/verified/i.test(source.licenseStatus || "") && !item.rights_evidence) {
    throw new Error("Source license is not verified for rehosting: " + source.id);
  }
  return rights;
}

function validateChallenge(item, packSource) {
  requireText(item.slug, "challenge slug", 120);
  if (!/^[a-z0-9][a-z0-9-]{2,119}$/.test(item.slug)) throw new Error("Invalid challenge slug: " + item.slug);
  if (!allowedCategories.has(item.category)) throw new Error("Unknown challenge discipline for " + item.slug);
  if (!["easy", "medium", "hard", "expert"].includes(item.difficulty)) throw new Error("Invalid difficulty for " + item.slug);
  if (!Number.isInteger(item.points) || item.points < 1 || item.points > 5000) throw new Error("Invalid points for " + item.slug);
  if (!Number.isInteger(item.estimated_minutes) || item.estimated_minutes < 5 || item.estimated_minutes > 1440) throw new Error("Invalid estimated_minutes for " + item.slug);
  requireText(item.title, "title for " + item.slug, 180);
  requireText(item.summary, "summary for " + item.slug, 1000);
  requireText(item.description_md, "description for " + item.slug, 30000);
  if (!Array.isArray(item.tags) || item.tags.length < 1) throw new Error("Challenge tags are required: " + item.slug);
  if (!Array.isArray(item.prerequisites)) throw new Error("Challenge prerequisites must be an array: " + item.slug);
  if (!Array.isArray(item.hints) || item.hints.length !== 3) throw new Error("Exactly three progressive hints are required: " + item.slug);

  const payload = item.content_payload;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("Structured content_payload is required: " + item.slug);
  for (const field of ["objective", "scenario", "artifact", "task", "safety"]) {
    requireText(payload[field], field + " for " + item.slug, 30000);
  }
  if (!Array.isArray(payload.hints) || payload.hints.length !== 3) throw new Error("content_payload.hints must contain three entries: " + item.slug);
  if (JSON.stringify(payload.hints) !== JSON.stringify(item.hints)) throw new Error("Public hints and structured hints disagree: " + item.slug);

  const canonicalHash = requireText(item.canonical_content_hash, "canonical content hash for " + item.slug, 64);
  if (!/^[0-9a-f]{64}$/.test(canonicalHash) || sha256(JSON.stringify(payload)) !== canonicalHash) {
    throw new Error("Canonical content hash does not match the structured content for " + item.slug);
  }
  if (["flag", "flagHash", "flag_hash", "walkthrough", "walkthroughMd", "solution", "answer"].some((key) => Object.hasOwn(item, key))) {
    throw new Error("Private answer material must not appear in public challenge metadata: " + item.slug);
  }
  const sourceId = item.source_id || packSource?.sourceId;
  const source = sourceMap.get(sourceId);
  if (sourceId && !source) throw new Error("Unknown source_id for " + item.slug + ": " + sourceId);
  const rights = validateRights(item, source, packSource);
  return { sourceId: sourceId || null, rights };
}

function validateLab(item, packSource) {
  requireText(item.slug, "lab slug", 120);
  if (!/^[a-z0-9][a-z0-9-]{2,119}$/.test(item.slug)) throw new Error("Invalid lab slug: " + item.slug);
  requireText(item.title, "lab title for " + item.slug, 180);
  requireText(item.discipline, "lab discipline for " + item.slug, 100);
  if (!["easy", "medium", "hard", "expert"].includes(item.difficulty)) throw new Error("Invalid lab difficulty for " + item.slug);
  requireText(item.summary, "lab summary for " + item.slug, 1000);
  if (!Number.isInteger(item.estimated_minutes) || item.estimated_minutes < 5 || item.estimated_minutes > 1440) throw new Error("Invalid lab estimated_minutes for " + item.slug);
  const payload = item.content_payload;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("Structured lab content_payload is required: " + item.slug);
  for (const field of ["objectives", "environment", "steps", "evidence", "rubric", "resetPlan", "safety"]) {
    if (payload[field] === undefined || payload[field] === null) throw new Error("Lab " + item.slug + " is missing " + field + ".");
  }
  if (!Array.isArray(payload.steps) || payload.steps.length === 0) throw new Error("Lab must contain at least one step: " + item.slug);
  const canonicalHash = requireText(item.canonical_content_hash, "lab canonical hash for " + item.slug, 64);
  if (!/^[0-9a-f]{64}$/.test(canonicalHash) || sha256(JSON.stringify(payload)) !== canonicalHash) {
    throw new Error("Lab canonical content hash does not match: " + item.slug);
  }
  const sourceId = item.source_id || packSource?.sourceId;
  const source = sourceMap.get(sourceId);
  if (sourceId && !source) throw new Error("Unknown lab source_id: " + sourceId);
  const rights = validateRights(item, source, packSource);
  return { sourceId: sourceId || null, rights };
}

function validateContentPacks(publicData, privateData) {
  if (publicData.formatVersion !== 1 || privateData.formatVersion !== 1) throw new Error("Unsupported content pack format version.");
  if (!publicData.packId || publicData.packId !== privateData.packId) throw new Error("Public and private pack IDs do not match.");
  if (!Array.isArray(publicData.challenges) || !Array.isArray(publicData.labs) ||
      !Array.isArray(privateData.challenges) || !Array.isArray(privateData.labs)) {
    throw new Error("Both packs must contain challenges and labs arrays.");
  }
  if (publicData.challenges.length + publicData.labs.length === 0) throw new Error("The public pack is empty.");

  assertUnique(publicData.challenges, "slug", "Public challenges");
  assertUnique(publicData.labs, "slug", "Public labs");
  assertUnique(privateData.challenges, "slug", "Private challenge answers");
  assertUnique(privateData.labs, "slug", "Private lab answers");

  const challengeRights = new Map();
  for (const item of publicData.challenges) challengeRights.set(item.slug, validateChallenge(item, publicData.source));
  const labRights = new Map();
  for (const item of publicData.labs) labRights.set(item.slug, validateLab(item, publicData.source));

  const publicChallengeSlugs = new Set(publicData.challenges.map((item) => item.slug));
  const privateChallengeSlugs = new Set(privateData.challenges.map((item) => item.slug));
  if (publicChallengeSlugs.size !== privateChallengeSlugs.size ||
      [...publicChallengeSlugs].some((slug) => !privateChallengeSlugs.has(slug))) {
    throw new Error("Private challenge answers must match the public challenge slug set exactly.");
  }

  const publicLabSlugs = new Set(publicData.labs.map((item) => item.slug));
  const privateLabSlugs = new Set(privateData.labs.map((item) => item.slug));
  if (publicLabSlugs.size !== privateLabSlugs.size ||
      [...publicLabSlugs].some((slug) => !privateLabSlugs.has(slug))) {
    throw new Error("Private lab answers must match the public lab slug set exactly.");
  }

  for (const answer of privateData.challenges) {
    if (Buffer.byteLength(requireText(answer.flag, "private flag for " + answer.slug, 256), "utf8") < 24) {
      throw new Error("Private flag must be at least 24 bytes: " + answer.slug);
    }
    requireText(answer.walkthroughMd, "walkthrough for " + answer.slug, 20000);
    requireText(answer.defensiveNotesMd, "defensive notes for " + answer.slug, 20000);
    requireText(answer.reflectionQuestion, "reflection question for " + answer.slug, 1000);
  }

  for (const answer of privateData.labs) {
    if (Buffer.byteLength(requireText(answer.answer, "private lab answer for " + answer.slug, 256), "utf8") < 24) {
      throw new Error("Private lab answer must be at least 24 bytes: " + answer.slug);
    }
    requireText(answer.walkthroughMd, "lab walkthrough for " + answer.slug, 20000);
    requireText(answer.defensiveNotesMd, "lab defensive notes for " + answer.slug, 20000);
    requireText(answer.reflectionQuestion, "lab reflection question for " + answer.slug, 1000);
  }

  return { challengeRights, labRights };
}

function sourceRows() {
  return registry.sources.map((source) => ({
    source_id: source.id,
    source_name: source.name,
    source_url: source.url,
    ingestion_mode: source.ingestionMode,
    license_status: source.licenseStatus,
    license_expression: source.license || source.licenseStatus,
    license_url: source.licenseUrl || null,
    attribution_text: source.attribution,
    source_metadata: {
      material: source.material,
      sourceScale: source.sourceScale || null,
      commercialUse: source.commercialUse ?? null,
      redistribution: source.redistribution ?? null,
      safety: source.safety,
      subcollections: source.subcollections || [],
    },
    reviewed_at: registry.reviewedOn,
  }));
}

const validation = validateContentPacks(publicPack, privatePack);
const challengeCount = publicPack.challenges.length;
const labCount = publicPack.labs.length;
if (dryRun) {
  process.stdout.write("Content pack valid: " + challengeCount + " draft CTF candidates and " +
    labCount + " candidate labs. No database writes performed; answers were not printed.\n");
  process.exit(0);
}

const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in a trusted administrator shell.");
}

async function api(path, options = {}) {
  const method = options.method || "GET";
  const headers = {
    apikey: serviceRoleKey,
    Authorization: "Bearer " + serviceRoleKey,
    Accept: "application/json",
  };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.prefer) headers.Prefer = options.prefer;
  const response = await fetch(supabaseUrl + "/rest/v1/" + path, {
    method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const body = await response.text();
  if (!response.ok) {
    throw new Error("Supabase " + method + " request failed (" + response.status + ") at " + path.split("?")[0]);
  }
  if (!body) return null;
  return JSON.parse(body);
}

function inFilter(values) {
  return "in.(" + values.map((value) => '"' + String(value).replaceAll('"', '\\"') + '"').join(",") + ")";
}

function chunks(items, size = 100) {
  const result = [];
  for (let index = 0; index < items.length; index += size) result.push(items.slice(index, index + size));
  return result;
}

async function getRows(table, select, column, values) {
  const rows = [];
  for (const batch of chunks(values, 100)) {
    const path = table + "?select=" + encodeURIComponent(select) + "&" + column + "=" + encodeURIComponent(inFilter(batch));
    const result = await api(path);
    if (Array.isArray(result)) rows.push(...result);
  }
  return rows;
}

async function postRows(table, rows, onConflict) {
  for (const batch of chunks(rows, 100)) {
    const query = onConflict ? "?on_conflict=" + encodeURIComponent(onConflict) : "";
    await api(table + query, {
      method: "POST",
      body: batch,
      prefer: "resolution=merge-duplicates,return=minimal",
    });
  }
}

await postRows("content_source_catalog", sourceRows(), "source_id");

const categories = await api("challenge_categories?select=id,slug");
const categoryIds = new Map((categories || []).map((item) => [item.slug, item.id]));

if (challengeCount > 0) {
  const challengeSlugs = publicPack.challenges.map((item) => item.slug);
  const existingChallenges = await getRows("challenges", "id,slug,canonical_content_hash", "slug", challengeSlugs);
  const existingChallengeMap = new Map(existingChallenges.map((item) => [item.slug, item]));
  const newChallengeRows = [];

  for (const item of publicPack.challenges) {
    const existing = existingChallengeMap.get(item.slug);
    if (existing) {
      if (existing.canonical_content_hash !== item.canonical_content_hash) {
        throw new Error("Existing challenge slug has different content; create a reviewed new version: " + item.slug);
      }
      continue;
    }
    const categoryId = categoryIds.get(item.category);
    if (!categoryId) throw new Error("Database is missing challenge category " + item.category);
    const rights = validation.challengeRights.get(item.slug).rights;
    newChallengeRows.push({
      category_id: categoryId,
      slug: item.slug,
      title: item.title,
      summary: item.summary,
      description_md: item.description_md,
      difficulty: item.difficulty,
      points: item.points,
      estimated_minutes: item.estimated_minutes,
      tags: item.tags,
      prerequisites: item.prerequisites,
      hints: item.hints,
      status: "draft",
      content_payload: item.content_payload,
      content_blueprint_id: item.content_blueprint_id,
      content_variant_id: item.content_variant_id,
      canonical_content_hash: item.canonical_content_hash,
      source_id: item.source_id || publicPack.source?.sourceId || null,
      source_path: item.source_path || null,
      source_revision: item.source_revision || null,
      source_retrieved_at: item.source_retrieved_at || null,
      source_license: item.source_license || null,
      attribution_text: item.attribution_text || null,
      rights_evidence: item.rights_evidence || {},
      rights_status: rights,
      validation_status: "pending",
    });
  }
  await postRows("challenges", newChallengeRows);

  const challengeRows = await getRows("challenges", "id,slug,canonical_content_hash", "slug", challengeSlugs);
  const challengeIdBySlug = new Map(challengeRows.map((item) => [item.slug, item.id]));
  if (challengeIdBySlug.size !== challengeSlugs.length) throw new Error("Not all challenge records could be verified after import.");

  const challengeIds = challengeSlugs.map((slug) => challengeIdBySlug.get(slug));
  const [existingSecrets, existingSolutions] = await Promise.all([
    getRows("challenge_secrets", "challenge_id,release_version,flag_hash,is_active", "challenge_id", challengeIds),
    getRows("challenge_solutions", "challenge_id,walkthrough_md,defensive_notes_md,reflection_question", "challenge_id", challengeIds),
  ]);
  const secretRows = [];
  const solutionRows = [];

  for (const answer of privatePack.challenges) {
    const challengeId = challengeIdBySlug.get(answer.slug);
    const flagHash = sha256(answer.flag);
    const secrets = existingSecrets.filter((item) => item.challenge_id === challengeId);
    const active = secrets.filter((item) => item.is_active);
    if (active.length > 1) throw new Error("More than one active secret exists for " + answer.slug);
    if (active.length === 1) {
      if (active[0].flag_hash !== flagHash) throw new Error("Active private answer conflicts with the existing release for " + answer.slug);
    } else {
      const releaseVersion = Math.max(0, ...secrets.map((item) => Number(item.release_version) || 0)) + 1;
      secretRows.push({
        challenge_id: challengeId,
        release_version: releaseVersion,
        flag_hash: flagHash,
        is_active: true,
      });
    }

    const solution = existingSolutions.find((item) => item.challenge_id === challengeId);
    if (solution) {
      if (solution.walkthrough_md !== answer.walkthroughMd ||
          solution.defensive_notes_md !== answer.defensiveNotesMd ||
          solution.reflection_question !== answer.reflectionQuestion) {
        throw new Error("Private walkthrough conflicts with the existing solution for " + answer.slug);
      }
    } else {
      solutionRows.push({
        challenge_id: challengeId,
        walkthrough_md: answer.walkthroughMd,
        defensive_notes_md: answer.defensiveNotesMd,
        reflection_question: answer.reflectionQuestion,
      });
    }
  }
  await postRows("challenge_secrets", secretRows, "challenge_id,release_version");
  await postRows("challenge_solutions", solutionRows, "challenge_id");


}

const labSlugs = publicPack.labs.map((item) => item.slug);
if (labSlugs.length) {
  const existingLabs = await getRows("lab_experience_catalog", "id,slug,canonical_content_hash", "slug", labSlugs);
  const existingLabMap = new Map(existingLabs.map((item) => [item.slug, item]));
  const newLabRows = [];

  for (const item of publicPack.labs) {
    const existing = existingLabMap.get(item.slug);
    if (existing) {
      if (existing.canonical_content_hash !== item.canonical_content_hash) {
        throw new Error("Existing lab slug has different content; create a reviewed new version: " + item.slug);
      }
      continue;
    }
    const rights = validation.labRights.get(item.slug).rights;
    newLabRows.push({
      slug: item.slug,
      title: item.title,
      discipline: item.discipline,
      difficulty: item.difficulty,
      summary: item.summary,
      estimated_minutes: item.estimated_minutes,
      xp_reward: item.xp_reward || 100,
      content_payload: item.content_payload,
      content_blueprint_id: item.content_blueprint_id || null,
      content_variant_id: item.content_variant_id || null,
      canonical_content_hash: item.canonical_content_hash,
      source_id: item.source_id || publicPack.source?.sourceId || null,
      source_path: item.source_path || null,
      source_revision: item.source_revision || null,
      source_retrieved_at: item.source_retrieved_at || null,
      source_license: item.source_license || null,
      attribution_text: item.attribution_text || null,
      rights_evidence: item.rights_evidence || {},
      rights_status: rights,
      validation_status: "pending",
      status: "candidate",
    });
  }
  await postRows("lab_experience_catalog", newLabRows);

  const labRows = await getRows("lab_experience_catalog", "id,slug,canonical_content_hash", "slug", labSlugs);
  const labIdBySlug = new Map(labRows.map((item) => [item.slug, item.id]));
  if (labIdBySlug.size !== labSlugs.length) throw new Error("Not all lab records could be verified after import.");

  const labIds = labSlugs.map((slug) => labIdBySlug.get(slug));
  const [existingLabSecrets, existingLabSolutions] = await Promise.all([
    getRows("lab_experience_secrets", "lab_id,answer_hash,is_active", "lab_id", labIds),
    getRows("lab_experience_solutions", "lab_id,walkthrough_md,defensive_notes_md,reflection_question", "lab_id", labIds),
  ]);
  const labSecretRows = [];
  const labSolutionRows = [];

  for (const answer of privatePack.labs) {
    const labId = labIdBySlug.get(answer.slug);
    const answerHash = sha256(answer.answer);
    const secret = existingLabSecrets.find((item) => item.lab_id === labId);
    if (secret) {
      if (secret.answer_hash !== answerHash) throw new Error("Private answer conflicts with the existing lab release for " + answer.slug);
    } else {
      labSecretRows.push({ lab_id: labId, answer_hash: answerHash, is_active: true });
    }

    const solution = existingLabSolutions.find((item) => item.lab_id === labId);
    if (solution) {
      if (solution.walkthrough_md !== answer.walkthroughMd ||
          solution.defensive_notes_md !== answer.defensiveNotesMd ||
          solution.reflection_question !== answer.reflectionQuestion) {
        throw new Error("Private walkthrough conflicts with the existing lab solution for " + answer.slug);
      }
    } else {
      labSolutionRows.push({
        lab_id: labId,
        walkthrough_md: answer.walkthroughMd,
        defensive_notes_md: answer.defensiveNotesMd,
        reflection_question: answer.reflectionQuestion,
      });
    }
  }

  await postRows("lab_experience_secrets", labSecretRows);
  await postRows("lab_experience_solutions", labSolutionRows);
}

process.stdout.write(
  "Imported " + challengeCount + " CTF candidate records and " + labCount +
  " lab candidates. All remain unpublished; private answers were stored separately and were not printed.\n",
);
