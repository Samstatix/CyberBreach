import {describe,expect,it} from "vitest";
import {cloudAuditEvents,cloudAuditQuestions,filterCloudAuditEvents,getCloudAuditCorrelation,getCloudAuditTimeline,isCloudAuditAnswerCorrect,summarizeCloudAudit} from "./cloudAuditLogic";
describe("Cloud audit trail investigation",()=>{
 it("contains eight fictional audit events with a mix of successful and denied actions",()=>{expect(cloudAuditEvents).toHaveLength(8);expect(summarizeCloudAudit()).toEqual({total:8,critical:3,high:2,medium:2,low:1,success:6,denied:2});});
 it("filters by principal, source address, severity and outcome",()=>{expect(filterCloudAuditEvents(cloudAuditEvents,"CloudAdmin").length).toBe(4);expect(filterCloudAuditEvents(cloudAuditEvents,"","critical").length).toBe(3);expect(filterCloudAuditEvents(cloudAuditEvents,"","all","denied").length).toBe(2);expect(filterCloudAuditEvents(cloudAuditEvents,"finance-archive").length).toBe(2);});
 it("orders events chronologically",()=>{const sorted=getCloudAuditTimeline([...cloudAuditEvents].reverse());expect(sorted[0].id).toBe("c1");expect(sorted[7].id).toBe("c8");});
 it("correlates the privileged session, public access, logging stop and key creation",()=>{expect(getCloudAuditCorrelation(cloudAuditEvents)).toEqual({privilegedEvents:4,uniqueSources:4,loggingStopped:true,publicAccessObserved:true,credentialCreated:true});});
 it("includes an explicit benign denied baseline event",()=>{const benign=cloudAuditEvents.find(e=>e.id==="c8");expect(benign?.outcome).toBe("denied");expect(benign?.severity).toBe("low");});
 it("provides five evidence-led knowledge questions",()=>{expect(cloudAuditQuestions).toHaveLength(5);expect(cloudAuditQuestions.every(q=>q.options.length===4)).toBe(true);});
 it("validates answer selections against question keys",()=>{expect(isCloudAuditAnswerCorrect("q1",1)).toBe(true);expect(isCloudAuditAnswerCorrect("q1",0)).toBe(false);expect(isCloudAuditAnswerCorrect("unknown",0)).toBe(false);});
});
