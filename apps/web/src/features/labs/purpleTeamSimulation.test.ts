import {describe,expect,it} from "vitest";
import {buildPurpleReport,evaluatePurpleResponse,findPurpleScenario,getPurpleActionSequence,purpleScenarios} from "./purpleTeamSimulation";
describe("purple team simulation",()=>{
 it("contains three isolated scenarios with predefined event sequences",()=>{expect(purpleScenarios).toHaveLength(3);for(const s of purpleScenarios){expect(s.actions).toHaveLength(3);expect(s.responses.filter(r=>r.correct)).toHaveLength(1);expect(s.scope).toMatch(/No |Local|Browser-only|Predefined/);}});
 it("only returns actions explicitly selected from the scenario",()=>{const s=purpleScenarios[0];expect(getPurpleActionSequence(s,["auth-pressure","not-a-real-action"]).map(a=>a.id)).toEqual(["auth-pressure"]);});
 it("evaluates proportionate responses without accepting unknown IDs",()=>{const s=purpleScenarios[1];const good=s.responses.find(r=>r.correct)!;expect(evaluatePurpleResponse(s,good.id)).toBe(true);expect(evaluatePurpleResponse(s,"unknown")).toBe(false);expect(evaluatePurpleResponse(s,s.responses.find(r=>!r.correct)!.id)).toBe(false);});
 it("generates a report with scope, synthetic events and follow-up",()=>{const s=purpleScenarios[2];const report=buildPurpleReport(s,["role-broadening","resource-read"],"contain-review","Data theft is not established");expect(report).toContain("SCOPE");expect(report).toContain("T1098");expect(report).toContain("cloud.storage.result=denied");expect(report).toContain("Data theft is not established");expect(report).toContain("RECOMMENDED FOLLOW-UP");});
 it("returns no scenario for an unknown ID",()=>expect(findPurpleScenario("unknown")).toBeUndefined());
});
