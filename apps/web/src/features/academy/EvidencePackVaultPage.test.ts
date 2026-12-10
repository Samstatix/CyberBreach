import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const source=readFileSync(fileURLToPath(new URL("./EvidencePackVaultPage.tsx",import.meta.url)),"utf8");
describe("Evidence Pack Vault",()=>{
 it("provides seven distinct synthetic investigation packs",()=>{for(const title of ["Authentication Abuse & Account Activity","Web Access & Application Reconnaissance","Cloud Identity & Audit Trail","Windows Process Lineage & Endpoint Triage","Software Supply Chain Inventory","Vulnerability Exposure & Prioritisation","STIX Threat Intelligence Correlation"])expect(source).toContain(title);expect((source.match(/\{id:"/g)||[]).length).toBe(7);});
 it("provides source files, tasks and deliverables for each pack",()=>{expect(source).toContain("DOWNLOAD EVIDENCE");expect(source).toContain("INVESTIGATION TASKS");expect(source).toContain("REQUIRED DELIVERABLES");expect(source).toContain("DATASET_MANIFEST.md");});
 it("states synthetic provenance and evidence handling",()=>{expect(source).toContain("All included records are synthetic");expect(source).toContain("SHA-256");expect(source).toContain("Keep originals read-only");});
});
