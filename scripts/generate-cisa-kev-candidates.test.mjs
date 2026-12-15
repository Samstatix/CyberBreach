import test from "node:test";
import assert from "node:assert/strict";
import { buildKevCandidatePack } from "./generate-cisa-kev-candidates.mjs";

const fixture = {
  catalogVersion: "ci-fixture-1",
  dateReleased: "2026-12-15",
  vulnerabilities: [
    { cveID: "CVE-2026-10001", vendorProject: "Northwind", product: "Ledger", vulnerabilityName: "Improper access check", dateAdded: "2026-01-01", dueDate: "2026-01-21", knownRansomwareCampaignUse: "Known", cwes: ["CWE-284"], shortDescription: "Synthetic fixture A.", requiredAction: "Apply the fictional patch A." },
    { cveID: "CVE-2026-10002", vendorProject: "Contoso", product: "Mail", vulnerabilityName: "Unsafe parser", dateAdded: "2026-01-02", dueDate: "2026-01-22", knownRansomwareCampaignUse: "Unknown", cwes: ["CWE-20"], shortDescription: "Synthetic fixture B.", requiredAction: "Apply the fictional patch B." },
    { cveID: "CVE-2026-10003", vendorProject: "Fabrikam", product: "Portal", vulnerabilityName: "Missing authorization", dateAdded: "2026-01-03", dueDate: "2026-01-23", knownRansomwareCampaignUse: "Known", cwes: ["CWE-862"], shortDescription: "Synthetic fixture C.", requiredAction: "Apply the fictional patch C." },
    { cveID: "CVE-2026-10004", vendorProject: "AdventureWorks", product: "Inventory", vulnerabilityName: "Path validation flaw", dateAdded: "2026-01-04", dueDate: "2026-01-24", knownRansomwareCampaignUse: "Unknown", cwes: ["CWE-22"], shortDescription: "Synthetic fixture D.", requiredAction: "Apply the fictional patch D." },
    { cveID: "CVE-2026-10005", vendorProject: "Tailspin", product: "Analytics", vulnerabilityName: "Unsafe deserialization", dateAdded: "2026-01-05", dueDate: "2026-01-25", knownRansomwareCampaignUse: "Known", cwes: ["CWE-502"], shortDescription: "Synthetic fixture E.", requiredAction: "Apply the fictional patch E." },
    { cveID: "CVE-2026-10006", vendorProject: "Wingtip", product: "Gateway", vulnerabilityName: "Weak token validation", dateAdded: "2026-01-06", dueDate: "2026-01-26", knownRansomwareCampaignUse: "Unknown", cwes: ["CWE-347"], shortDescription: "Synthetic fixture F.", requiredAction: "Apply the fictional patch F." }
  ]
};

test("generates one original candidate per unique source CVE without exposing answer keys", () => {
  const { publicPack, privatePack } = buildKevCandidatePack(fixture, {
    licenseVerified: true,
    retrievedAt: "2026-12-15T00:00:00.000Z",
  });

  assert.equal(publicPack.stats.sourceRecords, 6);
  assert.equal(publicPack.stats.candidateChallenges, 6);
  assert.equal(publicPack.stats.skippedRecords, 0);
  assert.equal(publicPack.challenges.length, 6);
  assert.equal(privatePack.challenges.length, 6);

  const publicText = JSON.stringify(publicPack);
  assert.equal(publicText.includes("walkthroughMd"), false);
  for (const answer of privatePack.challenges) assert.equal(publicText.includes(answer.flag), false);
  assert.equal(publicText.includes('"flag"'), false);

  assert.equal(new Set(publicPack.challenges.map((item) => item.slug)).size, 6);
  assert.equal(new Set(publicPack.challenges.map((item) => item.canonical_content_hash)).size, 6);
  assert.equal(new Set(privatePack.challenges.map((item) => item.flag)).size, 6);

  for (const item of publicPack.challenges) {
    assert.equal(item.status, "draft");
    assert.equal(item.rights_status, "cleared");
    assert.equal(item.validation_status, "pending");
    assert.equal(item.hints.length, 3);
    assert.equal(item.content_payload.hints.length, 3);
    assert.equal(item.content_payload.safety.length > 30, true);
    assert.equal(item.slug.includes("cve-"), false);
    assert.equal(item.content_variant_id.includes("CVE-"), false);
    assert.equal(item.source_path.includes("CVE-"), false);
  }

  for (const answer of privatePack.challenges) {
    assert.match(answer.flag, /^CB\{CVE-2026-\d+-[a-f0-9]{12}\}$/);
    assert.equal(Buffer.byteLength(answer.flag, "utf8") >= 24, true);
    assert.equal(answer.walkthroughMd.length > 40, true);
    assert.equal(answer.defensiveNotesMd.length > 40, true);
  }
});

test("keeps rights pending unless the official license has been verified", () => {
  const { publicPack } = buildKevCandidatePack(fixture, { licenseVerified: false });
  assert.equal(publicPack.challenges.every((item) => item.rights_status === "pending"), true);
  assert.equal(publicPack.source.licenseVerified, false);
});

test("deduplicates repeated CVE identifiers", () => {
  const duplicated = {
    ...fixture,
    vulnerabilities: [...fixture.vulnerabilities, fixture.vulnerabilities[0]],
  };
  const { publicPack } = buildKevCandidatePack(duplicated, { licenseVerified: true });
  assert.equal(publicPack.stats.sourceRecords, 6);
  assert.equal(publicPack.challenges.length, 6);
});

test("rejects a feed with fewer than four unique CVE records", () => {
  assert.throws(
    () => buildKevCandidatePack({ vulnerabilities: fixture.vulnerabilities.slice(0, 3) }),
    /at least four unique CVE records/i,
  );
});
