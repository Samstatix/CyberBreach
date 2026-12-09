import{describe,it,expect}from"vitest";
import{purpleTeamCases,evaluatePurpleTeamCase,summarisePurpleTeamValidation}from"./purpleTeamValidation";
describe("purple team detection validation",()=>{
it("provides safe test fixtures for all three detection rules",()=>{expect(purpleTeamCases).toHaveLength(6);expect(new Set(purpleTeamCases.map(c=>c.id)).size).toBe(6);expect(new Set(purpleTeamCases.map(c=>c.ruleId))).toEqual(new Set(["auth-burst","privilege-change","export-volume"]));});
it("matches the expected outcome for the authentication fixtures",()=>{expect(evaluatePurpleTeamCase(purpleTeamCases[0])?.correct).toBe(true);expect(evaluatePurpleTeamCase(purpleTeamCases[1])?.correct).toBe(true);});
it("exposes a false positive in the approved month-end fixture",()=>{const c=purpleTeamCases.find(x=>x.id==="PT-D1")!;const r=evaluatePurpleTeamCase(c);expect(r?.alert).toBe(false);expect(r?.expectedSignal).toBe(false);expect(r?.correct).toBe(true);});
it("summarises expected detections, false positives and misses",()=>{const s=summarisePurpleTeamValidation(purpleTeamCases);expect(s.total).toBe(6);expect(s.expected).toBe(3);expect(s.detected).toBe(3);expect(s.missed).toBe(0);});
it("supports threshold overrides for controlled what-if review",()=>{const c=purpleTeamCases[1];expect(evaluatePurpleTeamCase(c,15)?.alert).toBe(false);});
});