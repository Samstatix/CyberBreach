import {describe,expect,it} from "vitest";
import {detectionRules,evaluateDetectionRules,filterHuntEvents,getHuntTimeline,getUniqueHuntEventIds,huntEvents,summarizeHuntEvents} from "./windowsThreatHuntingLogic";
describe("Windows threat hunting and detection",()=>{
 it("provides ten synthetic events and five detection rules",()=>{expect(huntEvents).toHaveLength(10);expect(detectionRules).toHaveLength(5);});
 it("filters events by text, severity and channel",()=>{expect(filterHuntEvents(huntEvents,"powershell").length).toBe(2);expect(filterHuntEvents(huntEvents,"","critical").length).toBe(2);expect(filterHuntEvents(huntEvents,"","all","Sysmon").length).toBe(1);});
 it("evaluates transparent detection rules against matching events",()=>{const hits=evaluateDetectionRules(huntEvents);expect(hits).toHaveLength(5);expect(hits.map(h=>h.rule.id)).toEqual(expect.arrayContaining(["detect-encoded-powershell","detect-new-service","detect-scheduled-task","detect-log-clear","detect-domain-admin-change"]));});
 it("returns events in chronological order without mutating the source",()=>{const timeline=getHuntTimeline([...huntEvents].reverse());expect(timeline[0].id).toBe("h1");expect(huntEvents[0].id).toBe("h1");});
 it("returns unique numeric event IDs",()=>{expect(getUniqueHuntEventIds(huntEvents)).toEqual([3,1102,4104,4624,4625,4672,4698,4728,7045]);});
 it("summarises severity counts",()=>{expect(summarizeHuntEvents(huntEvents)).toEqual({critical:2,high:3,medium:4,low:1,total:10});});
});
