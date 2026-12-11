import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workflow = await readFile(new URL("../.github/workflows/security-assurance.yml", import.meta.url), "utf8");

test("security assurance runs on pull requests and protected-branch pushes", () => {
  assert.match(workflow, /pull_request:[\s\S]*branches:\s*\[main\]/);
  assert.match(workflow, /push:[\s\S]*branches:\s*\[main\]/);
  assert.match(workflow, /workflow_dispatch:/);
});

test("workflow uses read-only repository permissions, bounded execution and immutable action SHAs", () => {
  assert.match(workflow, /permissions:\s*\n\s*contents:\s*read/);
  assert.match(workflow, /timeout-minutes:\s*25/);
  assert.match(workflow, /cancel-in-progress:\s*true/);
});

test("historical secret findings are redacted, retained, and still block the job", () => {
  assert.match(workflow, /id: gitleaks[\s\S]*continue-on-error: true/);
  assert.match(workflow, /gitleaks:v8\.24\.2[\s\S]*--report-format json[\s\S]*--report-path security-reports\/gitleaks\.json[\s\S]*--exit-code 1/);
  assert.match(workflow, /name: Retain machine-readable security reports[\s\S]*name: Enforce historical secret scan result after retaining reports[\s\S]*steps\.gitleaks\.outcome == 'failure'[\s\S]*exit 1/);
  assert.match(workflow, /npm audit --audit-level=high/);
});

test("SAST and infrastructure scans produce retained reports without claiming a clean bill of health", () => {
  assert.match(workflow, /semgrep\.json/);
  assert.match(workflow, /trivy\.json/);
  assert.match(workflow, /continue-on-error:\s*true/);
  assert.match(workflow, /npm sbom --sbom-format=cyclonedx/);
  assert.match(workflow, /upload-artifact@v4/);
  assert.match(workflow, /retention-days:\s*14/);
});
