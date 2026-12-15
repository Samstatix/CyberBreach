#!/usr/bin/env node
/**
 * Generate original, metadata-only CTF candidates from the CISA KEV catalogue.
 * The public candidate pack and private answer pack are written separately.
 * No exploit code is downloaded or executed, and no listed URL is contacted.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const KEV_FEED_URL = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";
export const KEV_LICENSE_URL = "https://www.cisa.gov/sites/default/files/licenses/kev/license.txt";
const SOURCE_ID = "cisa-kev";
const BLUEPRINT_ID = "cisa-kev-multifield-triage-v1";

const clueFieldSets = [
  ["vendorProject", "product", "dueDate"],
  ["vendorProject", "product", "dateAdded"],
  ["vendorProject", "vulnerabilityName", "dateAdded"],
  ["product", "vulnerabilityName", "dueDate"],
  ["vendorProject", "product", "knownRansomwareCampaignUse", "dateAdded"],
  ["vendorProject", "product", "cwes", "dueDate"],
  ["vendorProject", "dueDate", "knownRansomwareCampaignUse", "cwes"],
];

const decoyOffsets = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610];

function text(value, fallback = "") {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (Array.isArray(value) && value.length) return value.map(String).join(", ");
  return fallback;
}

function normalizeEntry(entry) {
  const cveID = text(entry.cveID).toUpperCase();
  if (!/^CVE-\d{4}-\d{4,}$/.test(cveID)) return null;
  return {
    cveID,
    vendorProject: text(entry.vendorProject, "Not recorded"),
    product: text(entry.product, "Not recorded"),
    vulnerabilityName: text(entry.vulnerabilityName, "Not recorded"),
    dateAdded: text(entry.dateAdded, "Not recorded"),
    dueDate: text(entry.dueDate, "Not recorded"),
    knownRansomwareCampaignUse: text(entry.knownRansomwareCampaignUse, "Unknown"),
    cwes: Array.isArray(entry.cwes) ? entry.cwes.map((value) => String(value).trim()).filter(Boolean).sort() : [],
    shortDescription: text(entry.shortDescription, "No short description supplied."),
    requiredAction: text(entry.requiredAction, "Consult the vendor's official remediation guidance."),
  };
}

function fieldValue(record, field) {
  if (field === "cwes") return record.cwes.length ? record.cwes.join(", ") : "Not recorded";
  return record[field];
}

function clueKey(record, fields) {
  return JSON.stringify(fields.map((field) => fieldValue(record, field)));
}

function findClueAndDecoys(records, targetIndex) {
  const count = records.length;
  for (let a = 0; a < decoyOffsets.length; a += 1) {
    for (let b = a + 1; b < decoyOffsets.length; b += 1) {
      for (let c = b + 1; c < decoyOffsets.length; c += 1) {
        const indices = [
          (targetIndex + decoyOffsets[a]) % count,
          (targetIndex + decoyOffsets[b]) % count,
          (targetIndex + decoyOffsets[c]) % count,
        ];
        if (new Set(indices).size !== 3 || indices.includes(targetIndex)) continue;
        const group = [records[targetIndex], ...indices.map((index) => records[index])];

        for (const fields of clueFieldSets) {
          const values = fields.map((field) => fieldValue(records[targetIndex], field));
          if (values.some((value) => !value || value === "Not recorded")) continue;
          const targetKey = clueKey(records[targetIndex], fields);
          const matches = group.filter((record) => clueKey(record, fields) === targetKey);
          if (matches.length === 1) return { group, fields, values };
        }
      }
    }
  }
  return null;
}

function stableDigest(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function formatEvidence(group, fields, values, caseNumber) {
  const letters = ["A", "B", "C", "D"];
  const clue = fields.map((field, index) => field + " = " + values[index]).join("\n  ");
  const records = group.map((record, index) => [
    letters[index] + ") CVE: " + record.cveID,
    "   vendor: " + record.vendorProject,
    "   product: " + record.product,
    "   vulnerability: " + record.vulnerabilityName,
    "   dateAdded: " + record.dateAdded,
    "   dueDate: " + record.dueDate,
    "   knownRansomwareCampaignUse: " + record.knownRansomwareCampaignUse,
    "   CWEs: " + (record.cwes.length ? record.cwes.join(", ") : "Not recorded"),
    "   requiredAction: " + record.requiredAction,
  ].join("\n")).join("\n\n");

  const artifact = [
    "VULNERABILITY TRIAGE QUEUE / CASE " + String(caseNumber).padStart(5, "0"),
    "",
    "Investigation clue:",
    "  " + clue.replaceAll("\n", "\n  "),
    "",
    "Candidate records:",
    "",
    records,
    "",
    "Analyst note: this is a metadata exercise. Verify product applicability before making a real remediation decision.",
  ].join("\n");

  const targetKey = JSON.stringify(fields.map((field) => values[fields.indexOf(field)]));
  const target = group.find((record) => clueKey(record, fields) === targetKey);
  if (!target) throw new Error("Could not resolve the unique target record.");
  return { clue, artifact, answer: target.cveID };
}

export function buildKevCandidatePack(feed, options = {}) {
  const retrievedAt = options.retrievedAt || new Date().toISOString();
  const licenseVerified = options.licenseVerified === true;
  const raw = Array.isArray(feed && feed.vulnerabilities) ? feed.vulnerabilities : [];
  if (raw.length < 4) throw new Error("The KEV feed must contain at least four unique CVE records.");

  const byCve = new Map();
  for (const entry of raw) {
    const normalized = normalizeEntry(entry);
    if (normalized && !byCve.has(normalized.cveID)) byCve.set(normalized.cveID, normalized);
  }
  const records = [...byCve.values()].sort((a, b) => a.cveID.localeCompare(b.cveID, "en"));
  if (records.length < 4) throw new Error("At least four unique CVE records are required.");

  const challenges = [];
  const privateAnswers = [];
  let skipped = 0;

  for (let index = 0; index < records.length; index += 1) {
    const selection = findClueAndDecoys(records, index);
    if (!selection) {
      skipped += 1;
      continue;
    }

    const caseNumber = challenges.length + 1;
    const group = selection.group;
    const fields = selection.fields;
    const values = selection.values;
    const evidence = formatEvidence(group, fields, values, caseNumber);
    const answer = evidence.answer;
    const slug = "kev-triage-" + stableDigest(answer).slice(0, 16);
    const objective = "Correlate multiple vulnerability-catalogue fields to identify the single record that matches an analyst's remediation clue.";
    const scenario = "A fictional vulnerability-management team is reviewing a four-record remediation queue derived from public vulnerability metadata. Your job is to identify the exact CVE record that matches the investigation clue.";
    const flagSuffix = stableDigest(answer).slice(0, 12);
    const task = "Identify the one candidate record matching every field below. Then calculate the first 12 lowercase hexadecimal characters of SHA-256 of its exact uppercase CVE identifier. Submit CB{CVE-ID-hashprefix}.\n\n" + evidence.clue;
    const hints = [
      "Do not rely on the vendor or product alone. Compare every clue field against all four records.",
      "A candidate must match the complete combination of fields, including the date and any listed ransomware-use or CWE value.",
      "Only one record matches all clue fields. Hash its exact uppercase CVE identifier with SHA-256 and take the first 12 lowercase hexadecimal characters.",
    ];
    const safety = "Metadata-only vulnerability triage. No exploit code, live target, network request or malware sample is supplied. A KEV listing is a prioritization signal; always confirm affected product versions and exposure before real remediation decisions.";
    const contentPayload = { objective, scenario, artifact: evidence.artifact, task, hints, safety };
    const canonicalContentHash = stableDigest(JSON.stringify(contentPayload));
    const difficulty = fields.length >= 4 ? "medium" : "easy";
    const points = difficulty === "medium" ? 150 : 100;
    const walkthroughMd = [
      "The matching record is " + answer + ".",
      "Compare " + fields.join(", ") + " across the four candidate records.",
      "The target record is the only row matching every supplied clue. Compute SHA-256 of the exact uppercase CVE identifier and take the first 12 lowercase hexadecimal characters. The flag is CB{" + answer + "-" + flagSuffix + "}.",
      "The evidence is derived from the CISA KEV catalogue snapshot identified in the source metadata.",
    ].join("\n\n");

    challenges.push({
      slug,
      category: "osint-misc",
      title: "KEV Triage Case " + String(caseNumber).padStart(5, "0"),
      difficulty,
      points,
      estimated_minutes: fields.length >= 4 ? 20 : 15,
      summary: "Match a multi-field remediation clue to one record in a four-item vulnerability queue.",
      description_md: "## Scenario\n" + scenario + "\n\n## Objective\n" + objective + "\n\n## Evidence\n\n" + evidence.artifact + "\n\n## Task\n" + task,
      tags: ["cisa-kev", "cve", "vulnerability-management", "threat-intelligence", "metadata-triage"],
      prerequisites: ["CVE identifiers", "Vulnerability-management metadata", "Evidence comparison"],
      hints,
      content_blueprint_id: BLUEPRINT_ID,
      content_variant_id: "variant-" + stableDigest(answer + canonicalContentHash).slice(0, 16),
      canonical_content_hash: canonicalContentHash,
      content_payload: contentPayload,
      source_id: SOURCE_ID,
      source_path: "vulnerabilities/record-" + stableDigest(answer).slice(0, 16),
      source_revision: text(feed.catalogVersion, text(feed.dateReleased, "unknown")),
      source_retrieved_at: retrievedAt,
      source_license: "CC0-1.0",
      attribution_text: "Source facts: CISA Known Exploited Vulnerabilities Catalog. This challenge is independently authored by CyberBreach from catalogue metadata. CyberBreach is not endorsed by CISA or DHS.",
      rights_status: licenseVerified ? "cleared" : "pending",
      rights_evidence: licenseVerified ? {
        license_url: KEV_LICENSE_URL,
        reviewed_at: retrievedAt,
        reviewer: "automated-official-license-check",
        scope: "CISA KEV JSON feed; CC0 1.0 verified from the official license file",
      } : {},
      validation_status: "pending",
      status: "draft",
    });

    privateAnswers.push({
      slug,
      flag: "CB{" + answer + "-" + flagSuffix + "}",
      walkthroughMd,
      defensiveNotesMd: "A KEV entry signals known exploitation, but does not by itself prove that a particular organization is vulnerable. Confirm the affected product and version, exposure, compensating controls, vendor guidance and patch availability. Prioritize remediation using business context and verified asset inventory.",
      reflectionQuestion: "Which additional asset, exposure and business-impact details would you need before turning this catalogue clue into a real remediation priority?",
    });
  }

  const packId = "cisa-kev-triage-" + stableDigest(String(feed.catalogVersion || feed.dateReleased || "unknown")).slice(0, 12);
  return {
    publicPack: {
      formatVersion: 1,
      packId,
      generatedAt: retrievedAt,
      source: {
        sourceId: SOURCE_ID,
        sourceUrl: KEV_FEED_URL,
        sourceRevision: text(feed.catalogVersion, text(feed.dateReleased, "unknown")),
        license: "CC0-1.0",
        licenseVerified,
        licenseUrl: KEV_LICENSE_URL,
        attribution: "CISA Known Exploited Vulnerabilities Catalog; no CISA/DHS endorsement is implied.",
      },
      stats: {
        sourceRecords: records.length,
        candidateChallenges: challenges.length,
        skippedRecords: skipped,
        status: "draft",
      },
      challenges,
      labs: [],
    },
    privatePack: {
      formatVersion: 1,
      packId,
      challenges: privateAnswers,
      labs: [],
    },
  };
}

async function readFeed(inputPath) {
  if (inputPath) return JSON.parse(await readFile(resolve(inputPath), "utf8"));
  const response = await fetch(KEV_FEED_URL);
  if (!response.ok) throw new Error("CISA KEV feed download failed with HTTP " + response.status);
  return response.json();
}

async function verifyLicense() {
  const localLicensePath = process.env.CYBERBREACH_KEV_LICENSE_FILE;
  const licenseText = localLicensePath
    ? await readFile(resolve(localLicensePath), "utf8")
    : await (async () => {
        const response = await fetch(KEV_LICENSE_URL);
        if (!response.ok) throw new Error("CISA KEV license verification failed with HTTP " + response.status);
        return response.text();
      })();
  if (!/CC0\s*1\.0|CC0 1\.0 Universal/i.test(licenseText)) {
    throw new Error("The official CISA KEV license file did not confirm CC0 1.0. Rights review is required; no cleared pack was generated.");
  }
  return true;
}

async function main() {
  const inputPath = process.argv[2];
  const feed = await readFeed(inputPath);
  const licenseVerified = await verifyLicense();
  const retrievedAt = new Date().toISOString();
  const result = buildKevCandidatePack(feed, { licenseVerified, retrievedAt });
  const publicPath = resolve(process.env.CYBERBREACH_KEV_PUBLIC_OUT || "content/generated/cisa-kev-ctf-candidates.json");
  const privatePath = resolve(process.env.CYBERBREACH_KEV_PRIVATE_OUT || "supabase/private-content.cisa-kev.json");

  await mkdir(dirname(publicPath), { recursive: true });
  await mkdir(dirname(privatePath), { recursive: true });
  await writeFile(publicPath, JSON.stringify(result.publicPack, null, 2) + "\n");
  await writeFile(privatePath, JSON.stringify(result.privatePack, null, 2) + "\n", { mode: 0o600 });

  process.stdout.write(
    "Generated " + result.publicPack.stats.candidateChallenges + " draft CTF candidates from " +
    result.publicPack.stats.sourceRecords + " unique KEV records; skipped " +
    result.publicPack.stats.skippedRecords + ". Public pack: " + publicPath +
    ". Private answers saved separately; answer values were not printed.\n",
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    process.stderr.write("CISA KEV candidate generation failed: " + error.message + "\n");
    process.exitCode = 1;
  });
}
