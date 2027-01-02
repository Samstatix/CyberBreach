import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const validator = new URL("./validate-content-corpus.mjs", import.meta.url);

function record(overrides = {}) {
  return {
    id: "test-ctf-001",
    kind: "ctf_task",
    title: "Synthetic log triage task",
    discipline: "blue_team",
    difficulty: "beginner",
    summary: "Identify the anomalous event in a fictional log.",
    estimated_minutes: 8,
    learning_objectives: ["Read and correlate synthetic event logs"],
    artifact: { type:"text_puzzle", prompt:"Identify the result.", evidence:"event=login\nresult=failed", answer_format:"One word", hints:["Look at result","Read the value"], answer_storage:"private_answer_key_required_before_scoring" },
    provenance: {
      source_id: "cyberbreach-original",
      source_url: "https://cyberbreach.example/tasks/test-ctf-001",
      source_type: "original",
      source_commit: null,
      upstream_id: null,
      author: "CyberBreach",
      retrieved_at: "2026-12-15T00:00:00.000Z"
    },
    rights: {
      license: "CC-BY-4.0",
      reuse_basis: "original_work",
      attribution: "CyberBreach",
      redistribution_allowed: true,
      evidence_url: null
    },
    quality: {
      status: "approved",
      artifact_verified: true,
      solution_verified: true,
      safety_reviewed: true,
      duplicate_group: null,
      reviewer: "automated-test"
    },
    ...overrides
  };
}

async function runValidator(records) {
  const dir = await mkdtemp(join(tmpdir(), "cyberbreach-corpus-"));
  const file = join(dir, "corpus.jsonl");
  try {
    await writeFile(file, records.map((item) => JSON.stringify(item)).join("\n") + "\n");
    const result = spawnSync(process.execPath, [validator.pathname, file], { encoding: "utf8" });
    return { ...result, report: JSON.parse(result.stdout) };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("counts only approved hosted tasks and substantial labs", async () => {
  const lab = record({
    id: "lab-001",
    kind: "guided_lab",
    title: "Synthetic endpoint timeline lab",
    discipline: "forensics",
    rights: { license: "CC-BY-4.0", reuse_basis: "original_work", attribution: "CyberBreach", redistribution_allowed: true, evidence_url: null }
  });
  const result = await runValidator([record(), lab]);
  assert.equal(result.status, 0);
  assert.equal(result.report.counts.hostedTasks, 1);
  assert.equal(result.report.counts.hostedChallengesAndLabs, 1);
  assert.equal(result.report.counts.approved, 2);
});

test("keeps reference-only resources out of hosted counts", async () => {
  const reference = record({
    id: "ref-001",
    kind: "reference",
    rights: { license: null, reuse_basis: "link_only", attribution: "Original publisher", redistribution_allowed: false, evidence_url: null }
  });
  const result = await runValidator([reference]);
  assert.equal(result.status, 0);
  assert.equal(result.report.counts.hostedTasks, 0);
  assert.equal(result.report.counts.hostedChallengesAndLabs, 0);
  assert.equal(result.report.counts.referenceOnly, 1);
});

test("rejects an approved task without answer and safety verification", async () => {
  const item = record({ quality: { status: "approved", artifact_verified: true, solution_verified: false, safety_reviewed: false, duplicate_group: null } });
  const result = await runValidator([item]);
  assert.notEqual(result.status, 0);
  assert.ok(result.report.problems[0].issues.includes("approved_without_quality_gates"));
});

test("rejects duplicate IDs and duplicate content fingerprints", async () => {
  const first = record();
  const second = record({ id: "test-ctf-002" });
  const result = await runValidator([first, second]);
  assert.notEqual(result.status, 0);
  assert.ok(result.report.problems[0].issues.includes("duplicate_fingerprint"));
});

test("rejects shifted artifact fields and null hints", async () => {
  const item=record(); item.artifact={...item.artifact,evidence:"Submit an account name.",hints:["Check the log",null]};
  const result=await runValidator([item]);
  assert.notEqual(result.status,0);
  assert.ok(result.report.problems[0].issues.includes("invalid_original_task_artifact"));
  assert.ok(result.report.problems[0].issues.includes("evidence_looks_like_submission_instruction"));
});
