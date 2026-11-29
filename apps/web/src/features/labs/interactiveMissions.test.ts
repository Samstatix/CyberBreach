import { describe, expect, it } from "vitest";
import { checkMissionAnswer, getMissionHint, getPracticalLabContext, normalizeMissionAnswer, practicalMissions } from "./interactiveMissions";
describe("interactive practical missions",()=>{
 it("provides six distinct browser-safe disciplines",()=>{expect(practicalMissions.map(m=>m.id)).toEqual(["linux","network","web","soc","forensics","python"]);});
 it("keeps IDs unique and every mission has evidence and progressive hints",()=>{expect(new Set(practicalMissions.map(m=>m.id)).size).toBe(practicalMissions.length);for(const m of practicalMissions){expect(m.evidence.length).toBeGreaterThanOrEqual(3);expect(m.hints).toHaveLength(3);expect(m.acceptedAnswers.length).toBeGreaterThan(0);expect(m.explanation.length).toBeGreaterThan(40);}});
 it("accepts normalized valid answers and rejects incorrect answers",()=>{for(const m of practicalMissions){expect(checkMissionAnswer(m,m.acceptedAnswers[0])).toBe(true);expect(checkMissionAnswer(m,"not the answer")).toBe(false);}expect(normalizeMissionAnswer("  Object-Level   Authorization! ")).toBe("object-level authorization");});
 it("returns progressive hints and clamps levels",()=>{const m=practicalMissions[0];expect(getMissionHint(m,0)).toBe(m.hints[0]);expect(getMissionHint(m,2)).toBe(m.hints[2]);expect(getMissionHint(m,99)).toBe(m.hints[2]);});
 it("provides CYRO only the selected mission context without answer keys or hints",()=>{const context=getPracticalLabContext("soc");expect(context?.title).toBe("SOC Alert Correlation");expect(context?.task).toContain("Which account");expect(context).not.toHaveProperty("acceptedAnswers");expect(context).not.toHaveProperty("hints");expect(getPracticalLabContext("unknown")).toBeUndefined();});
});
