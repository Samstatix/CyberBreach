import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { buildKevCandidatePack } from "./generate-cisa-kev-candidates.mjs";

const fixture = {
  catalogVersion: "import-ci-fixture-1",
  dateReleased: "2026-12-15",
  vulnerabilities: [
    { cveID: "CVE-2026-20001", vendorProject: "Northwind", product: "Ledger", vulnerabilityName: "Improper access check", dateAdded: "2026-02-01", dueDate: "2026-02-21", knownRansomwareCampaignUse: "Known", cwes: ["CWE-284"], shortDescription: "Synthetic fixture A.", requiredAction: "Apply the fictional patch A." },
    { cveID: "CVE-2026-20002", vendorProject: "Contoso", product: "Mail", vulnerabilityName: "Unsafe parser", dateAdded: "2026-02-02", dueDate: "2026-02-22", knownRansomwareCampaignUse: "Unknown", cwes: ["CWE-20"], shortDescription: "Synthetic fixture B.", requiredAction: "Apply the fictional patch B." },
    { cveID: "CVE-2026-20003", vendorProject: "Fabrikam", product: "Portal", vulnerabilityName: "Missing authorization", dateAdded: "2026-02-03", dueDate: "2026-02-23", knownRansomwareCampaignUse: "Known", cwes: ["CWE-862"], shortDescription: "Synthetic fixture C.", requiredAction: "Apply the fictional patch C." },
    { cveID: "CVE-2026-20004", vendorProject: "AdventureWorks", product: "Inventory", vulnerabilityName: "Path validation flaw", dateAdded: "2026-02-04", dueDate: "2026-02-24", knownRansomwareCampaignUse: "Unknown", cwes: ["CWE-22"], shortDescription: "Synthetic fixture D.", requiredAction: "Apply the fictional patch D." },
    { cveID: "CVE-2026-20005", vendorProject: "Tailspin", product: "Analytics", vulnerabilityName: "Unsafe deserialization", dateAdded: "2026-02-05", dueDate: "2026-02-25", knownRansomwareCampaignUse: "Known", cwes: ["CWE-502"], shortDescription: "Synthetic fixture E.", requiredAction: "Apply the fictional patch E." },
    { cveID: "CVE-2026-20006", vendorProject: "Wingtip", product: "Gateway", vulnerabilityName: "Weak token validation", dateAdded: "2026-02-06", dueDate: "2026-02-26", knownRansomwareCampaignUse: "Unknown", cwes: ["CWE-347"], shortDescription: "Synthetic fixture F.", requiredAction: "Apply the fictional patch F." }
  ]
};

async function runDryRun(directory, publicPack, privatePack) {
  const publicPath = join(directory, "public.json");
  const privatePath = join(directory, "private.json");
  await writeFile(publicPath, JSON.stringify(publicPack));
  await writeFile(privatePath, JSON.stringify(privatePack));
  return spawnSync(process.execPath, [
    resolve("scripts/import-content-pack.mjs"),
    publicPath,
    privatePath,
    "--dry-run",
  ], { cwd: process.cwd(), encoding: "utf8" });
}

test("bulk importer dry-run accepts a rights-verified public-data pack and keeps answers private", async () => {
  const directory = await mkdtemp(join(tmpdir(), "cyberbreach-pack-"));
  try {
    const { publicPack, privatePack } = buildKevCandidatePack(fixture, {
      licenseVerified: true,
      retrievedAt: "2026-12-15T00:00:00.000Z",
    });
    const result = await runDryRun(directory, publicPack, privatePack);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /6 draft CTF candidates and 0 candidate labs/);
    for (const answer of privatePack.challenges) {
      assert.equal(result.stdout.includes(answer.flag), false);
      assert.equal(result.stderr.includes(answer.flag), false);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("bulk importer refuses a cleared KEV pack if the official license check was not verified", async () => {
  const directory = await mkdtemp(join(tmpdir(), "cyberbreach-pack-rights-"));
  try {
    const { publicPack, privatePack } = buildKevCandidatePack(fixture, {
      licenseVerified: false,
      retrievedAt: "2026-12-15T00:00:00.000Z",
    });
    const invalidPack = structuredClone(publicPack);
    invalidPack.challenges.forEach((item) => { item.rights_status = "cleared"; });
    const result = await runDryRun(directory, invalidPack, privatePack);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /official CC0 1\.0 license file/i);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("bulk importer rejects a public artifact whose canonical content hash was altered", async () => {
  const directory = await mkdtemp(join(tmpdir(), "cyberbreach-pack-hash-"));
  try {
    const { publicPack, privatePack } = buildKevCandidatePack(fixture, {
      licenseVerified: true,
      retrievedAt: "2026-12-15T00:00:00.000Z",
    });
    const invalidPack = structuredClone(publicPack);
    invalidPack.challenges[0].canonical_content_hash = "0".repeat(64);
    const result = await runDryRun(directory, invalidPack, privatePack);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /canonical content hash does not match/i);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
