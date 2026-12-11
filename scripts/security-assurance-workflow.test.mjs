import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workflow = await readFile(new URL("../.github/workflows/security-assurance.yml", import.meta.url), "utf8");

test("security assurance runs on pull requests and protected-branch pushes", () => {
  assert.ok(workflow.includes("pull_request:"));
  assert.ok(workflow.includes("push:"));
  assert.ok(workflow.includes("branches: [main, phase-707-security-assurance-pipeline]"));
  assert.ok(workflow.includes("workflow_dispatch:"));
});

test("workflow uses read-only permissions, bounded execution and immutable action SHAs", () => {
  assert.ok(workflow.includes("contents: read"));
  assert.ok(workflow.includes("timeout-minutes: 25"));
  assert.ok(workflow.includes("cancel-in-progress: true"));
  assert.ok(workflow.includes("actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1"));
  assert.ok(workflow.includes("actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02"));
});

test("historical secret findings are redacted, retained, and still block the job", () => {
  assert.ok(workflow.includes("id: gitleaks"));
  assert.ok(workflow.includes("continue-on-error: true"));
  assert.ok(workflow.includes("ghcr.io/gitleaks/gitleaks@sha256:b5918eb91b8d2473cec722f066abb4352e4ffdc4ec9f4283ec143aba9ec9ebc4"));
  assert.ok(workflow.includes("--report-format json"));
  assert.ok(workflow.includes("--report-path security-reports/gitleaks.json"));
  assert.ok(workflow.includes("--exit-code 1"));
  assert.ok(workflow.includes("steps.gitleaks.outcome == 'failure'"));
  assert.ok(workflow.includes("npm audit --audit-level=high"));
});

test("SAST and infrastructure scans produce retained reports", () => {
  assert.ok(workflow.includes("semgrep/semgrep@sha256:6b9720fe4840fd9469f9189ce61a8cfa5ff6200c786e7ef5a822c3ec58f880c8"));
  assert.ok(workflow.includes("semgrep.json"));
  assert.ok(workflow.includes("aquasec/trivy@sha256:665030f4d33a82c1e8d9d5e0453365842236723c1ee5cc3becca698268e66a56"));
  assert.ok(workflow.includes("trivy.json"));
  assert.ok(workflow.includes("npm sbom --sbom-format=cyclonedx"));
  assert.ok(workflow.includes("retention-days: 14"));
});
