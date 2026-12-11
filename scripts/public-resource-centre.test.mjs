import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const catalog = await readFile(new URL("../apps/web/src/features/public/securityResourceCatalog.ts", import.meta.url), "utf8");
const datasets = await readFile(new URL("../apps/web/src/features/public/publicDatasetCatalog.ts", import.meta.url), "utf8");
const page = await readFile(new URL("../apps/web/src/features/public/PublicDataPage.tsx", import.meta.url), "utf8");
const component = await readFile(new URL("../apps/web/src/features/public/PublicResourceCentre.tsx", import.meta.url), "utf8");

test("open-source toolbox has a meaningful range of official tools and safety guidance", () => {
  const toolSection = catalog.split("export type LearningBlueprint")[0];
  const blueprintSection = catalog.split("export const learningBlueprints")[1] ?? "";
  const toolIds = [...toolSection.matchAll(/id:"([^"]+)"/g)].map((match) => match[1]);
  const officialUrls = [...toolSection.matchAll(/officialUrl:"(https:\/\/[^"]+)"/g)].map((match) => match[1]);
  const docsUrls = [...toolSection.matchAll(/docsUrl:"(https:\/\/[^"]+)"/g)].map((match) => match[1]);
  const safetyNotes = [...toolSection.matchAll(/safeUse:"([^"]+)"/g)].map((match) => match[1]);
  assert.ok(toolIds.length >= 15);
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
  assert.ok(blueprintIds.length >= 5);
  assert.match(catalog, /estimatedTime:/);
  assert.match(catalog, /objective:/);
  assert.match(catalog, /tools:/);
  assert.match(catalog, /data:/);
  assert.match(catalog, /steps:/);
  assert.match(catalog, /deliverable:/);
  assert.match(catalog, /assessment:/);
  assert.match(component, /item\.assessment/);
  assert.match(component, /OFFICIAL PROJECT/);
});

test("public dataset catalog includes PCAP, forensic and deliberately vulnerable training sources", () => {
  for (const id of ["unsw-nb15","wireshark-samples","suricata-pcaps","nist-cfreds","owasp-juice-shop","cloudgoat","lanl-unified-host-network","llnl-acme-wintap","cyote-ot-insights","jailbreakbench","do-not-answer","mitre-atlas","aws-security-datasets","owasp-benchmark","cybersecurity-dataset-observatory","witfoo-precinct6","bccc-cybersecurity-datasets","splunk-attack-data","sigma-detection-rules","mitre-attack-flow","atomic-red-team","first-epss","osv","github-advisory-database","mitre-cwe","mitre-capec","cisa-vulnrichment","itrust-swat","itrust-wadi","edge-iiotset","ton-iot","ciciot2023"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing public training resource: " + id);
  }
  assert.match(datasets, /never expose an intentionally vulnerable instance to the public internet/i);
  assert.match(datasets, /dedicated disposable cloud account/i);
});

test("malware analysis pathway prioritises metadata and offline analysis with isolated detonation", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /safe-malware-triage-and-network-analysis/);
  assert.match(pathways, /do not download a live malware sample/);
  assert.match(pathways, /no bridged network/);
  for (const id of ["malpedia","malwarebazaar","malware-traffic-analysis","stratosphere-malware-datasets"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing malware research source: " + id);
  }
});

test("post-quantum migration pathway references final NIST standards and local prototype testing", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /post-quantum-crypto-migration/);
  assert.match(pathways, /synthetic keys and certificates/);
  assert.match(pathways, /what is experimental/);
  for (const id of ["nist-fips-203-mlkem","nist-fips-204-mldsa","nist-fips-205-slhdsa","nist-ir-8547-pqc-transition"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing PQC standard: " + id);
  }
});

test("hardware security pathways use public traces and simulation rather than physical targets", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /side-channel-leakage-evaluation/);
  assert.match(pathways, /hardware-root-of-trust-review/);
  assert.match(pathways, /without targeting real devices/);
  for (const id of ["ascad-side-channel","sca-datasets-index","aisy-side-channel","nist-hardware-enabled-security"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing hardware security resource: " + id);
  }
});

test("smart-contract security pathway uses local EVM and test-only funds", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /smart-contract-security-review/);
  assert.match(pathways, /local Anvil/);
  assert.match(pathways, /no real private keys/);
  for (const id of ["owasp-smart-contract-top10-2026","owasp-scwe","smartbugs-curated","ethernaut","damn-vulnerable-defi","defihacklabs","solidity-security-considerations"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing smart-contract resource: " + id);
  }
});

test("automotive CAN pathway requires virtual CAN and no physical vehicle connection", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /vehicle-can-intrusion-detection/);
  assert.match(pathways, /virtual CAN/);
  assert.match(pathways, /physical vehicle/);
  for (const id of ["hcrl-car-hacking","hcrl-otids","hcrl-vehicle-challenge-2019","ornl-road-can","syn-can","tue-automotive-can-v2"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing automotive dataset: " + id);
  }
});

test("Kubernetes hardening pathway requires local scope, benchmark and runtime evidence", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /kubernetes-hardening-runtime-security/);
  assert.match(pathways, /no cloud credentials/);
  assert.match(pathways, /audit mode/);
  for (const id of ["nsa-cisa-kubernetes-hardening","kubernetes-security-checklist","kubernetes-application-security-checklist","kubernetes-goat"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing Kubernetes resource: " + id);
  }
});

test("wireless and 5G pathway requires authorised radio scope and isolated simulators", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /wireless-5g-security-lab/);
  assert.match(pathways, /public radio or third-party network was targeted/);
  for (const id of ["crawdad-wireless","5g-nidd","5g-oran-idd","3gpp-ts-33501","nist-sp800-187"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing wireless/5G resource: " + id);
  }
});

test("firmware analysis pathway enforces provenance, isolation and NIST IoT baselines", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /firmware-security-static-and-dynamic/);
  assert.match(pathways, /host-only isolated network/);
  for (const id of ["nist-ir-8259a","nist-ir-8259b","nist-iot-capability-catalog"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing IoT security baseline: " + id);
  }
});

test("privacy engineering pathway includes privacy risk and differential privacy safeguards", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /privacy-aware-security-analytics/);
  assert.match(pathways, /differential privacy does not protect raw stored data/);
  for (const id of ["nist-privacy-framework-11","nist-sp800-226","nist-pram","w3c-dpv"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing privacy resource: " + id);
  }
});

test("identity and access pathway includes federation and cross-tenant negative tests", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /secure-identity-federation-access/);
  assert.match(pathways, /cross-tenant access is denied/);
  for (const id of ["nist-800-63-4","oauth-rfc9700","w3c-webauthn","openid-connect-core","scim-rfc7644"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing identity resource: " + id);
  }
});

test("governance and control-evidence pathway requires versioned frameworks and traceable evidence", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /map-security-controls-to-evidence/);
  assert.match(pathways, /current evidence/);
  for (const id of ["nist-csf-2","nist-ssdf","nist-oscal","cis-controls","owasp-samm","cisa-secure-by-design"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing governance resource: " + id);
  }
});

test("OSINT and attack-surface learning pathway enforces passive-first scope and provenance", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /passive-osint-asset-inventory/);
  assert.match(pathways, /passive subdomain discovery sources only/);
  for (const id of ["crtsh-ct","letsencrypt-ct","commoncrawl-index","icann-rdap"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing OSINT resource: " + id);
  }
});

test("cryptography resources and implementation validation pathways are present", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  for (const id of ["crypto-implementation-test-vectors", "tls-protocol-analysis"]) {
    assert.match(pathways, new RegExp('id:"' + id + '"'));
  }
  for (const id of ["project-wycheproof","nist-cavp","rfc8446-tls13","cryptopals"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing cryptography resource: " + id);
  }
  assert.match(catalog, /category:\s*"cryptography"/);
  assert.match(datasets, /id: "cryptography", label: "Cryptography & protocols"/);
});

test("mobile application security resources and assessment pathway are present", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /mobile-app-security-assessment/);
  assert.match(pathways, /OWASP MASTG/);
  for (const id of ["owasp-masvs","owasp-mastg","mastg-reference-apps","androgoat","diva-android","dvia-ios","igoat-swift"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing mobile security resource: " + id);
  }
});

test("web and API security learning pathway includes OWASP verification and negative authorization tests", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /web-api-security-verification/);
  assert.match(pathways, /cross-user or cross-object request/);
  for (const id of ["owasp-wstg","owasp-asvs","owasp-api-top10","owasp-webgoat","owasp-crapi","owasp-wrongsecrets"]) {
    assert.ok(datasets.includes('id: "' + id + '"'), "Missing OWASP resource: " + id);
  }
});

test("OT and ICS learning pathway explicitly includes safety and process context", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  assert.match(pathways, /ics-ot-process-aware-monitoring/);
  assert.match(pathways, /safety, availability/);
  assert.match(pathways, /real plant/);
});

test("vulnerability and threat-intelligence learning pathways are present", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  for (const id of ["vulnerability-prioritisation", "threat-intel-enrichment"]) {
    assert.match(pathways, new RegExp('id:"' + id + '"'));
  }
  assert.match(pathways, /FIRST Exploit Prediction Scoring System/);
  assert.match(pathways, /provenance/i);
});

test("SOC and DFIR learning pathways are present and assessable", () => {
  const pathways = catalog.split("export const learningBlueprints")[1] ?? "";
  for (const id of ["soc-alert-triage", "windows-dfir-timeline"]) {
    assert.match(pathways, new RegExp('id:"' + id + '"'));
  }
  assert.match(pathways, /evidence-linked timeline/);
  assert.match(pathways, /chain of custody/i);
});

test("resource centre is actually mounted on the public data page", () => {
  assert.match(page, /<PublicResourceCentre\/>/);
});

test("toolbox includes dedicated cloud-native and AI security tools", () => {
  const toolSection = catalog.split("export type LearningBlueprint")[0];
  for (const id of ["prowler","kubescape","falco","osv-scanner","syft","cosign","garak","pyrit","promptfoo","modelscan","deepteam","giskard","nemo-guardrails","llamafirewall","velociraptor","timesketch","plaso","volatility3","hayabusa","chainsaw","security-onion","opensearch-security-analytics","attack-navigator","capa","grype","dependency-track","openssf-scorecard","intelowl","caldera","conpot","openplc","nuclei","testssl","mobsf","frida","jadx","apktool","objection","androguard","openssl","libsodium","gnupg","age","amass","subfinder","theharvester","spiderfoot","bbot","openscap","compliance-trestle","defectdojo","keycloak","authentik","openfga","spicedb","open-policy-agent","presidio","opendp","pysyft","arx-deidentifier","binwalk","emba","fact-core","firmae","unblob","qemu","kismet","aircrack-ng","open5gs","ueransim","srsran","kube-bench","kube-hunter","kyverno","tetragon","kubeaudit","icsim","can-utils","savvycan","caringcaribou","slither","mythril","echidna","foundry","medusa","aderyn","chipwhisperer","openocd","renode","opentitan","verilator","liboqs","oqs-provider","pqm4","yara-x","floss","detect-it-easy","cape-sandbox","remnux"]) {
    assert.ok(toolSection.includes('id:"' + id + '"'), "Missing specialist tool: " + id);
  }
  assert.match(toolSection, /"ai-security"/);
});
