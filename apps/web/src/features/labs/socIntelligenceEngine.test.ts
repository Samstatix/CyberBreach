import { describe, expect, it } from "vitest";
import { buildIntelligenceGraph, createInvestigationBundle } from "./socIntelligenceEngine";
import type { CorrelationAlert } from "./alertCorrelationEngine";

const alerts:CorrelationAlert[]=[
{id:"A-1",ruleId:"ID-1",title:"Privileged login",severity:"high",confidence:"medium",assetId:"idp-01",actorId:"analyst-temp",source:"Identity",observedAt:"2026-12-22T09:00:00.000Z"},
{id:"A-2",ruleId:"EDR-1",title:"New process",severity:"high",confidence:"high",assetId:"endpoint-01",actorId:"analyst-temp",source:"Endpoint",observedAt:"2026-12-22T09:08:00.000Z"},
{id:"A-3",ruleId:"IAM-1",title:"Role update",severity:"critical",confidence:"medium",assetId:"idp-01",actorId:"analyst-temp",source:"Cloud identity",observedAt:"2026-12-22T09:14:00.000Z"},
{id:"A-4",ruleId:"MAIL-1",title:"Forwarding rule",severity:"medium",confidence:"low",assetId:"mail-01",actorId:"other-user",source:"Email",observedAt:"2026-12-22T09:16:00.000Z"}
];
const clusterId="COR-A-1-A-2-A-3";
describe("unified SOC intelligence graph",()=>{
 it("builds entity nodes and explainable alert relationships",()=>{
  const graph=buildIntelligenceGraph(alerts,clusterId,30);
  expect(graph.nodes.some(n=>n.id==="actor:analyst-temp")).toBe(true);
  expect(graph.nodes.some(n=>n.id==="asset:endpoint-01")).toBe(true);
  expect(graph.edges.some(e=>e.relation==="same_actor")).toBe(true);
  expect(graph.edges.some(e=>e.relation==="observed_by")).toBe(true);
  expect(graph.cluster.alertIds).toEqual(["A-1","A-2","A-3"]);
 });
 it("rejects a missing cluster and invalid time window",()=>{
  expect(()=>buildIntelligenceGraph(alerts,"missing",30)).toThrow(/valid correlated/);
  expect(()=>buildIntelligenceGraph(alerts,clusterId,0)).toThrow(/window/);
 });
 it("creates an evidence-request-led analyst bundle",()=>{
  const bundle=createInvestigationBundle({caseId:"CASE-01",title:"Identity and endpoint sequence",createdAt:"2026-12-22T10:00:00.000Z",alerts,clusterId,windowMinutes:30,analystAssessment:"The same actor appears in identity and endpoint alerts within fourteen minutes.",alternativeExplanations:"Approved maintenance or shared test credentials may explain the sequence.",evidenceRequests:[{id:"REQ-1",source:"Identity provider",question:"Was this session expected and MFA-verified?",purpose:"Validate actor and session context."}],conclusion:"needs_review"});
  expect(bundle.practiceOnly).toBe(true);
  expect(bundle.alertIds).toHaveLength(3);
  expect(bundle.evidenceRequests).toHaveLength(1);
 });
 it("requires analyst reasoning and unique evidence requests",()=>{
  const input={caseId:"CASE-01",title:"Case",createdAt:"2026-12-22T10:00:00.000Z",alerts,clusterId,windowMinutes:30,analystAssessment:"short",alternativeExplanations:"not enough",evidenceRequests:[{id:"R",source:"Identity",question:"Check session",purpose:"Verify"},{id:"R",source:"Endpoint",question:"Check process",purpose:"Validate"}],conclusion:"inconclusive" as const};
  expect(()=>createInvestigationBundle(input)).toThrow(/assessment/);
  expect(()=>createInvestigationBundle({...input,analystAssessment:"A sufficiently detailed assessment of the correlated alerts."})).toThrow(/unique IDs/);
 });
});
