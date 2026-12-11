import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workflow = await readFile(new URL("../.github/workflows/security-assurance.yml", import.meta.url), "utf8");

test("security assurance runs on pull requests and protected-branch pushes", () => {
  assert.match(workflow, /pull_request:[\\s\\S]*branches:\\s*\\[main\\]/);
  assert.match(workflow, /push:[\\s\\S]*branches:\\s*\\[main\\]/);
  assert.match(workflow, /workflow_dispatch:/);
});

test("workflow uses read-only permissions, bounded execution and immutable action SHAs", () => {
  assert.match(workflow, /permissions:[\\s\\S]*contents:\\s*read/);
  assert.match(workflow, /timeout-minutes:\\s*25/);
  assert.match(workflow, /cancel-in-progress:\\s*true/);
  assert.ok(workflow.includes("actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1"));
  assert.ok(workflow.includes("actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02"));
});

test("historical secret findings are redacted, retained, and still block the job", () => {
  assert.match(workflow, /id: gitleaks[\\s\\S]*continue-on-error: true/);
  assert.ok(workflow.includes("ghcr.io/gitleaks/gitleaks@sha256:b5918eb91b8d2473cec722f066abb4352e4ffdc4ec9f4283ec143aba9ec9ebc4"));
  assert.match(workflow, /--report-format json[\\s\\S]*--report-path security-reports\\/gitleaks\\.json[\\s\\S]*--exit-code 1/);
  assert.match(workflow, /Enforce historical secret scan result after retaining reports[\\s\\S]*steps\\.gitleaks\\.outcome == 'failure'[\\s\\S]*exit 1/);
  assert.match(workflow, /npm audit --audit-level=high/);
});

test("SAST and infrastructure scans produce retained reports", () => {
  assert.ok(workflow.includes("semgrep/semgrep"));
  assert.match(workflow, /semgrep\\.json/);
  assert.ok(workflow.includes("aquasec/trivy:0.58.2"));
  assert.match(workflow, /trivy\\.json/);
  assert.match(workflow, /continue-on-error:\\s*true/);
  assert.match(workflow, /npm sbom --sbom-format=cyclonedx/);
  assert.ok(workflow.includes("actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02"));
  assert.match(workflow, /retention-days:\\s*14/);
});
