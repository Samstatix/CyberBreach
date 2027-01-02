import {describe,expect,it} from "vitest";
import {correlateIncidentEvents,getIncidentScore,incidentArtifacts,incidentEvents,incidentQuestions,validateIncidentAnswers} from "./linuxIncidentResponseLogic";
describe("Linux incident response and forensic evidence",()=>{
 it("provides five log artefacts and eight chronological events",()=>{expect(incidentArtifacts).toHaveLength(5);expect(incidentEvents).toHaveLength(8);expect(incidentEvents.map(e=>e.time)).toEqual([...incidentEvents].map(e=>e.time).sort());});
 it("correlates the unfamiliar source without treating every event as malicious",()=>{expect(correlateIncidentEvents(incidentEvents)).toEqual({externalSourceEvents:3,sshEvents:5,privilegedEvents:1,sourceIp:"198.51.100.23"});expect(incidentEvents.find(e=>e.id==="ev6")?.severity).toBe("low");});
 it("contains four knowledge questions with a deterministic score",()=>{expect(incidentQuestions).toHaveLength(4);expect(getIncidentScore({"initial-access":0,privilege:1,evidence:1,containment:1})).toBe(4);});
 it("validates answer identifiers and option ranges",()=>{expect(validateIncidentAnswers({"initial-access":0,privilege:1})).toBe(true);expect(validateIncidentAnswers({"unknown":0})).toBe(false);expect(validateIncidentAnswers({"initial-access":9})).toBe(false);});
 it("uses reserved documentation IPv4 addresses in its evidence",()=>{expect(incidentEvents.every(e=>!e.detail.includes("8.8.8.8"))).toBe(true);expect(incidentEvents.some(e=>e.tags.includes("198.51.100.23"))).toBe(true);});
});
