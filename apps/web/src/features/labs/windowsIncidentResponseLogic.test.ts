import {describe,expect,it} from "vitest";
import {custodyEvents,evaluateResponseChoice,evidenceItems,getIncidentTimeline,getPendingEvidence,incidentEvents,isKnownEvidenceItem,responseChoices,summarizeEvidence} from "./windowsIncidentResponseLogic";
describe("Windows incident response and evidence handling",()=>{
 it("provides six evidence items, four custody records and six incident events",()=>{expect(evidenceItems).toHaveLength(6);expect(custodyEvents).toHaveLength(4);expect(incidentEvents).toHaveLength(6);});
 it("summarises evidence review progress",()=>{expect(summarizeEvidence()).toEqual({total:6,reviewed:0,pending:6,categories:4});expect(getPendingEvidence().length).toBe(6);});
 it("returns the incident timeline chronologically without mutating the source",()=>{expect(getIncidentTimeline()[0].id).toBe("i1");expect(incidentEvents[0].id).toBe("i1");});
 it("recommends network isolation while preserving powered state",()=>{expect(evaluateResponseChoice("network-isolate").safe).toBe(true);});
 it("flags shutdown and wipe as evidence-risk decisions",()=>{expect(evaluateResponseChoice("power-off").safe).toBe(false);expect(evaluateResponseChoice("wipe-device").safe).toBe(false);});
 it("validates evidence identifiers and provides three response options",()=>{expect(isKnownEvidenceItem("ev1")).toBe(true);expect(isKnownEvidenceItem("unknown")).toBe(false);expect(responseChoices).toHaveLength(3);});
});
