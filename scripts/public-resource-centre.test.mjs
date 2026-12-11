import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const catalog = await readFile(new URL("../apps/web/src/features/public/securityResourceCatalog.ts", import.meta.url), "utf8");
const datasets = await readFile(new URL("../apps/web/src/features/public/publicDatasetCatalog.ts", import.meta.url), "utf8");
const page = await readFile(new URL("../apps/web/src/features/public/PublicDataPage.tsx", import.meta.url), "utf8");
const component = await readFile(new URL("../apps/web/src/features/public/PublicResourceCentre.tsx", import.meta.url), "utf8");

test("open-source toolbox has a meaningful range of official tools and safety guidance", () => {
  const toolSection = catalog.split("export type SecurityKnowledgeResource")[0];
  const blueprintSection = catalog.split("export const learningBlueprints")[1] ?? "";
  const toolIds = [...toolSection.matchAll(/id:"([^"]+)"/g)].map((match) => match[1]);
  const officialUrls = [...toolSection.matchAll(/officialUrl:"(https:\/\/[^"]+)"/g)].map((match) => match[1]);
  const docsUrls = [...toolSection.matchAll(/docsUrl:"(https:\/\/[^"]+)"/g)].map((match) => match[1]);
  const safetyNotes = [...toolSection.matchAll(/safeUse:"([^"]+)"/g)].map((match) => match[1]);
  assert.ok(toolIds.length >= 56);
  assert.equal(new Set(toolIds).size, toolIds.length);
  assert.equal(officialUrls.length, toolIds.length);
  assert.equal(docsUrls.length, toolIds.length);
  assert.equal(safetyNotes.length, toolIds.length);
  assert.ok(officialUrls.every((url) => url.startsWith("https://")));
  assert.ok(docsUrls.every((url) => url.startsWith("https://")));
});

test("learning pathways include tools, datasets, ordered steps and assessable deliverables", () => {
  const blueprintSection = catalog.split("export const learningBlueprints")[1] ?? "";
  const blueprintIds = [...blueprintSection.matchAll(/id:"([^"]+)",title:"/g)].map((match) => match[1]);
  assert.ok(blueprintIds.length >= 16);
  assert.match(catalog, /estimatedTime:/);
  assert.match(catalog, /objective:/);
  assert.match(catalog, /tools:/);
  assert.match(catalog, /data:/);
  assert.match(catalog, /steps:/);
  assert.match(catalog, /deliverable:/);
  assert.match(catalog, /assessment:/);
  for (const id of ["mobile-app-security-review","ot-network-monitoring","grc-control-evidence"]) {
    assert.ok(blueprintSection.includes('id:"' + id + '"'), "Missing guided pathway: " + id);
  }
  assert.match(component, /item\.assessment/);
  assert.match(component, /OFFICIAL PROJECT/);
});

test("public dataset catalog includes PCAP, forensic and deliberately vulnerable training sources", () => {
  for (const id of ["unsw-nb15","wireshark-samples","suricata-pcaps","nist-cfreds","owasp-juice-shop","cloudgoat","lanl-unified-host-network","llnl-acme-wintap","cyote-ot-insights","jailbreakbench","do-not-answer","mitre-atlas","aws-security-datasets","owasp-benchmark","agentdojo","cyberseceval","first-epss","osv-database","github-advisories","cwe","capec","sigmahq-rules","elastic-detection-rules","otrf-security-datasets","digital-corpora","ctu-13","ciciot2023","cert-insider-threat","cicddos2019","cicmalmem2022","netresec-pcaps","malware-traffic-analysis","threatfox","cisa-advisories"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing public training resource: " + id);
  }
  assert.match(datasets, /never expose an intentionally vulnerable instance to the public internet/i);
  assert.match(datasets, /dedicated disposable cloud account/i);
  const datasetIds = [...datasets.split("export const publicDatasetCategories")[0].matchAll(/id: "([^"]+)"/g)].map((match) => match[1]);
  assert.ok(datasetIds.length >= 42);
  assert.equal(new Set(datasetIds).size, datasetIds.length);
});

test("resource centre is actually mounted on the public data page", () => {
  assert.match(page, /<PublicResourceCentre\/>/);
});

test("toolbox includes dedicated cloud-native and AI security tools", () => {
  const toolSection = catalog.split("export type SecurityKnowledgeResource")[0];
  for (const id of ["prowler","kubescape","falco","osv-scanner","syft","cosign","garak","pyrit","promptfoo","modelscan","deepteam","giskard","nemo-guardrails","llamafirewall","velociraptor","timesketch","plaso","hayabusa","chainsaw","thehive","dfir-iris","osquery","nuclei","dependency-track","openssf-scorecard","greenbone","security-onion","defectdojo","mobsf","jadx","frida","lynis","openscap","fleetdm","intelowl","shuffle-soar","grype","dockle"]) {
    assert.ok(toolSection.includes('id:"' + id + '"'), "Missing specialist tool: " + id);
  }
  assert.match(toolSection, /"ai-security"/);
  const knowledgeSection = catalog.split("export type SecurityKnowledgeResource")[1]?.split("export type LearningBlueprint")[0] ?? "";
  for (const id of ["nist-csf","nist-nice","nist-sp800-61r3","owasp-wstg","owasp-asvs","owasp-cheatsheets","portswigger-academy","mitre-d3fend","mitre-attack-enterprise","mitre-atlas-knowledge","cisa-secure-by-design","cloud-security-alliance-guidance","nist-ai-rmf","nist-csrc","rfc-editor","owasp-masvs","owasp-mastg","nist-sp800-82r3","cis-controls","nist-free-learning","hacker101","labtainers","roppers-academy","cyberdefenders","cisco-skills-for-all"]) {
    assert.ok(knowledgeSection.includes('id:"' + id + '"'), "Missing knowledge resource: " + id);
  }
  assert.match(component, /securityKnowledgeResources/);
  const knowledgeIds = [...knowledgeSection.matchAll(/id:"([^"]+)",title:"/g)].map((match) => match[1]);
  const knowledgeUrls = [...knowledgeSection.matchAll(/url:"(https:\/\/[^"]+)"/g)].map((match) => match[1]);
  assert.ok(knowledgeIds.length >= 25);
  assert.equal(new Set(knowledgeIds).size, knowledgeIds.length);
  assert.equal(knowledgeUrls.length, knowledgeIds.length);
  assert.match(component, /PUBLIC KNOWLEDGE/);
});
