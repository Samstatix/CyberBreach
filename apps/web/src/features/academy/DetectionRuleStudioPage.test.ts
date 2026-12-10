import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const source=readFileSync(fileURLToPath(new URL("./DetectionRuleStudioPage.tsx",import.meta.url)),"utf8");
describe("Detection Rule Studio",()=>{
 it("catalogues five Sigma and two YARA rules",()=>{expect((source.match(/type:"SIGMA",domain/g)||[]).length).toBe(5);expect((source.match(/type:"YARA",domain/g)||[]).length).toBe(2);});
 it("includes field-mapping, false-positive and attribution cautions",()=>{for(const x of ["not production detections","false-positive rate","field mappings","SigmaHQ","VirusTotal"])expect(source).toContain(x);});
 it("links to validation tools and harmless fixtures",()=>{for(const x of ["sigma check rule.yml","yara rule.yar fixture.txt","training_marker.txt","training_archive.txt"])expect(source).toContain(x);});
});
