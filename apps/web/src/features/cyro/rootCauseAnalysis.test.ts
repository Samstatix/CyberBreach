import{describe,it,expect}from"vitest";
import{getCauseCandidates,getWhyPrompts}from"./rootCauseAnalysis";
describe("root cause analysis workspace",()=>{
 const ids=["authentication-anomaly","public-test-endpoint","unexpected-data-export"];
 it("provides multiple candidate causes with support, counter-evidence and validation",()=>{for(const id of ids){const items=getCauseCandidates(id);expect(items.length).toBeGreaterThanOrEqual(3);expect(new Set(items.map(x=>x.id)).size).toBe(items.length);for(const c of items){expect(c.possibleMechanism.length).toBeGreaterThan(20);expect(c.supportingEvidence.length).toBeGreaterThan(15);expect(c.counterEvidence.length).toBeGreaterThan(15);expect(c.missingEvidence.length).toBeGreaterThan(15);expect(c.validation.length).toBeGreaterThan(20);}}});
 it("provides bounded why prompts with guardrails",()=>{for(const id of ids){const prompts=getWhyPrompts(id);expect(prompts.length).toBe(4);for(const p of prompts){expect(p.question).toContain("?");expect(p.guardrail.length).toBeGreaterThan(20);}}});
 it("does not assign blame or claim a verified root cause",()=>{const all=JSON.stringify(ids.flatMap(getCauseCandidates));expect(all).not.toMatch(/confirmed root cause|employee fault|definitely caused/i);});
 it("returns empty data for unknown scenarios",()=>{expect(getCauseCandidates("unknown")).toEqual([]);expect(getWhyPrompts("unknown")).toEqual([]);});
});
