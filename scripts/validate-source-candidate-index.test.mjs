import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const validator = new URL("./validate-source-candidate-index.mjs", import.meta.url);
const sample = (id = "pwncollege-0001") => ({
  candidate_id: id,
  source_id: "pwncollege-ctf-archive",
  title: "Sample challenge",
  upstream_path: "event/challenge/REHOST.md",
  source_url: "https://github.com/pwncollege/ctf-archive/blob/main/event/challenge/REHOST.md",
  source_commit: "f".repeat(40),
  retrieved_at: "2026-12-16",
  rights_status: "pending_per_challenge_and_artifact",
  record_status: "discovery_candidate",
  counted_as_cyberbreach_ctf: false,
  counted_as_lab: false
});

async function run(items) {
  const dir = await mkdtemp(join(tmpdir(), "cyberbreach-source-index-"));
  const file = join(dir, "index.jsonl");
  try {
    await writeFile(file, items.map((item) => JSON.stringify(item)).join("\n") + "\n");
    const result = spawnSync(process.execPath, [validator.pathname, file], { encoding: "utf8" });
    return { ...result, report: JSON.parse(result.stdout) };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("accepts unique discovery-only records and keeps them out of content counts", async () => {
  const result = await run([sample(), sample("google-ctf-0001")]);
  assert.equal(result.status, 0);
  assert.equal(result.report.counts.total, 2);
  assert.equal(result.report.uniqueIds, 2);
  assert.equal(result.report.counts.countedAsContent, 0);
});

test("rejects duplicate candidate IDs", async () => {
  const result = await run([sample(), sample()]);
  assert.notEqual(result.status, 0);
  assert.ok(result.report.problems.some((item) => item.issues?.includes("duplicate_candidate_id")));
});

test("rejects candidates marked as published content or with cleared rights", async () => {
  const invalid = sample("google-ctf-0002");
  invalid.counted_as_cyberbreach_ctf = true;
  invalid.rights_status = "approved";
  const result = await run([invalid]);
  assert.notEqual(result.status, 0);
  assert.ok(result.report.problems[0].issues.includes("rights_must_remain_pending"));
  assert.ok(result.report.problems[0].issues.includes("discovery_candidate_must_not_count_as_content"));
});
