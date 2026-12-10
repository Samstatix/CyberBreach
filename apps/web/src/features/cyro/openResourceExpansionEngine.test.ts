import {describe,expect,it} from "vitest";
import {advancedTracks,buildResourceCitation,datasetCases,extendedResources,scoreChallenge,validateResourceEntry} from "./openResourceExpansionEngine";
describe("open resource expansion",()=>{
 it("catalogues 40+ public tools and datasets with attribution and licence notes",()=>{expect(extendedResources.length).toBeGreaterThanOrEqual(40);expect(extendedResources.every(x=>x.url.startsWith("https://")&&x.attribution.length>0&&x.licenceNote.length>0)).toBe(true);});
 it("does not label variable dataset terms as universally redistributable",()=>{expect(extendedResources.filter(x=>x.access==="Terms vary").every(x=>/terms|licen[cs]|permission/i.test(x.licenceNote))).toBe(true);});
 it("provides 20+ source-linked investigation cases",()=>{expect(datasetCases.length).toBeGreaterThanOrEqual(20);expect(datasetCases.every(x=>extendedResources.some(r=>r.id===x.sourceId))).toBe(true);});
 it("scores written answers and evidence references",()=>{const c=datasetCases[0];const low=scoreChallenge(c,{challengeId:c.id,answers:{},evidence:[],reflectionReviewed:false});const high=scoreChallenge(c,{challengeId:c.id,answers:Object.fromEntries(c.tasks.map((_,i)=>[String(i),"analysis"])),evidence:c.deliverables,reflectionReviewed:true});expect(high.score).toBeGreaterThan(low.score);expect(high.passed).toBe(true);});
 it("builds source attribution cards and validates required licence caveats",()=>{const r=extendedResources[0];expect(buildResourceCitation(r,"2026-12-09").attribution).toContain("OTRF");expect(validateResourceEntry({...r,attribution:""})).toContain("Attribution information is required.");});
 it("provides eleven specialist learning tracks",()=>expect(advancedTracks).toHaveLength(11));
 it("resolves every resource referenced by every specialist track",()=>{const ids=new Set(extendedResources.map(x=>x.id));expect(advancedTracks.flatMap(track=>track.steps.flatMap(step=>step.resourceIds)).every(id=>ids.has(id))).toBe(true);});
 it("keeps all new public resource cases linked to valid source entries",()=>{for(const id of ["case-yara-01","case-osquery-01","case-trivy-01","case-kube-01","case-ghidra-01","case-afl-01","case-pyrit-01","case-mobile-01","case-iot-01","case-dvap-01"]){const c=datasetCases.find(x=>x.id===id);expect(c).toBeDefined();expect(extendedResources.some(r=>r.id===c?.sourceId)).toBe(true);}});
});
