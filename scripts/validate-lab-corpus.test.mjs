import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const script = new URL("./validate-lab-corpus.mjs", import.meta.url);

async function run(records) {
  const dir = await mkdtemp(join(tmpdir(), "cyberbreach-labs-"));
  const file = join(dir, "labs.jsonl");
  await writeFile(file, records.map((r) => JSON.stringify(r)).join("\n") + "\n");
  const result = spawnSync(process.execPath, [script.pathname, file], { encoding: "utf8" });
  await rm(dir, { recursive: true, force: true });
  return result;
}

const valid = {
  id: "test-lab-001", kind: "guided_lab", title: "Synthetic Investigation Lab",
  learning_objectives: ["Correlate logs", "Write findings"],
  provenance: { source_id: "test", source_url: "https://example.test/source" },
  rights: { license: "CC-BY-4.0", reuse_basis: "original_work", attribution: "Original test", redistribution_allowed: true },
  artifact: {
    files: [{ name: "evidence.csv", content: "time,event\n10:00,login\n10:01,logout\n" }],
    tasks: [{id:"1"},{id:"2"},{id:"3"}],
    rubric: { criteria: ["Evidence", "Reasoning", "Limitations"] },
    hints: ["Inspect fields", "Correlate records"],
    reset: "Restore fixture"
  },
  runtime: { requires_network: false, requires_container: false },
  quality: { status: "needs_review", artifact_verified: false, solution_verified: false, safety_reviewed: true }
};

test("accepts a complete lab candidate without promoting it", async () => {
  const result = await run([valid]);
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.match(result.stdout, /"readyForReview": 1/);
  assert.match(result.stdout, /"approved": 0/);
});

test("rejects labs without evidence and rubric", async () => {
  const broken = structuredClone(valid);
  broken.id = "test-lab-002";
  broken.artifact.files = [];
  broken.artifact.rubric.criteria = [];
  const result = await run([broken]);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /missing_evidence_files/);
  assert.match(result.stdout, /insufficient_rubric/);
});

test("rejects duplicate IDs", async () => {
  const result = await run([valid, valid]);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /duplicate_id/);
});

test("rejects unsafe network runtime without isolation", async () => {
  const unsafe = structuredClone(valid);
  unsafe.id = "test-lab-003";
  unsafe.runtime = { requires_network: true, network_isolated: false };
  const result = await run([unsafe]);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /unsafe_network_runtime/);
});

test("rejects approval before artifact, solution and safety checks", async () => {
  const premature = structuredClone(valid);
  premature.id = "test-lab-004";
  premature.quality.status = "approved";
  const result = await run([premature]);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /approved_without_all_quality_gates/);
});
