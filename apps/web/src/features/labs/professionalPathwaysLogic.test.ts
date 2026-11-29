import { describe, expect, it } from "vitest";
import { assessTrackAnswer, professionalScenarios, scoreCapstone, type TrackId } from "./professionalPathwaysLogic";

describe("professional cybersecurity pathways", () => {
  it("provides a grounded scenario and learning objective for every final phase", () => {
    const tracks: TrackId[] = ["reverse", "malware", "soc", "bugbounty", "purple", "capstone"];
    expect(Object.keys(professionalScenarios).sort()).toEqual([...tracks].sort());
    for (const track of tracks) {
      expect(professionalScenarios[track].options).toContain(professionalScenarios[track].answer);
      expect(professionalScenarios[track].objective.length).toBeGreaterThan(30);
      expect(professionalScenarios[track].lessons).toHaveLength(3);
    }
  });
  it("marks correct and incorrect scenario decisions", () => {
    expect(assessTrackAnswer("bugbounty", professionalScenarios.bugbounty.answer).correct).toBe(true);
    expect(assessTrackAnswer("malware", "Execute the file on a normal workstation").correct).toBe(false);
  });
  it("scores capstone evidence across all professional dimensions", () => {
    expect(scoreCapstone({ scopeConfirmed:true,evidencePreserved:true,impactValidated:true,detectionConsidered:true,remediationProvided:true,reportClear:true })).toMatchObject({ score:100,status:"CHECKLIST COMPLETE" });
    expect(scoreCapstone({ scopeConfirmed:true,evidencePreserved:true,impactValidated:false,detectionConsidered:false,remediationProvided:false,reportClear:false })).toMatchObject({ score:33,status:"FOUNDATION REQUIRED" });
  });
});
