import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const source=readFileSync(fileURLToPath(new URL("./PythonAutomationStudioPage.tsx",import.meta.url)),"utf8");
describe("Python Security Automation Studio",()=>{
 it("exposes six downloadable defensive utilities",()=>{for(const x of ["pcap_triage.py","jsonl_timeline.py","ioc_match.py","sbom_audit.py","vuln_triage.py","stix_triage.py"])expect(source).toContain(x);});
 it("provides synthetic evidence and an investigation workflow",()=>{for(const x of ["sample_auth_events.jsonl","sample_auth.log","sample_iocs.txt","sample.cdx.json","sample_cloud_audit.jsonl","sample_web_access.log","sample_process_events.jsonl","sample_dns_queries.csv","sample_vuln_findings.csv","sample_stix_bundle.json","stix_triage.py","vuln_triage.py","alternative explanations","does not prove compromise"])expect(source).toContain(x);});
 it("explains offline and local-only processing",()=>{expect(source).toContain("do not scan networks");expect(source).toContain("upload evidence");});
});
