import {describe,expect,it} from "vitest";
import {parseSecurityEvents} from "./socWorkbench";
import {runThreatHunt,starterHuntRules} from "./threatHuntEngine";
describe("offline threat-hunting engine",()=>{
 it("detects PowerShell indicators and supplies investigation guidance",()=>{
  const events=parseSecurityEvents(JSON.stringify([{timestamp:"2026-12-12T09:00:00Z",event_type:"process_start",message:"powershell.exe -EncodedCommand ZQBjAGgAbwA="}])).events;
  const result=runThreatHunt(events,starterHuntRules.filter(r=>r.id==="CB-HUNT-001"));
  expect(result.findings).toHaveLength(1);expect(result.findings[0].analystSteps.length).toBeGreaterThan(0);
 });
 it("correlates failed logins by source within ten minutes",()=>{
  const rows=Array.from({length:5},(_,i)=>({timestamp:new Date(Date.parse("2026-12-12T09:00:00Z")+i*60000).toISOString(),event_type:"failed_login",source_ip:"198.51.100.77",message:"Authentication failed"}));
  const result=runThreatHunt(parseSecurityEvents(JSON.stringify(rows)).events,starterHuntRules.filter(r=>r.id==="CB-HUNT-002"));
  expect(result.findings).toHaveLength(1);expect(result.findings[0].count).toBe(5);expect(result.findings[0].groupValue).toBe("198.51.100.77");
 });
 it("does not correlate events outside the window or across source groups",()=>{
  const rows=[...Array.from({length:3},(_,i)=>({timestamp:new Date(Date.parse("2026-12-12T09:00:00Z")+i*60000).toISOString(),event_type:"failed_login",source_ip:"198.51.100.1"})),...Array.from({length:2},(_,i)=>({timestamp:new Date(Date.parse("2026-12-12T10:00:00Z")+i*60000).toISOString(),event_type:"failed_login",source_ip:"198.51.100.2"}))];
  expect(runThreatHunt(parseSecurityEvents(JSON.stringify(rows)).events,starterHuntRules.filter(r=>r.id==="CB-HUNT-002")).findings).toHaveLength(0);
 });
 it("requires a grouping value and valid timestamps for threshold rules",()=>{
  const events=parseSecurityEvents(JSON.stringify(Array.from({length:5},()=>({event_type:"failed_login",message:"Authentication failed"})))).events;
  expect(runThreatHunt(events,starterHuntRules.filter(r=>r.id==="CB-HUNT-002")).findings).toHaveLength(0);
 });
 it("detects repeated DNS activity and network destinations without reputation claims",()=>{
  const events=parseSecurityEvents(JSON.stringify([
   {timestamp:"2026-12-12T09:00:00Z",event_type:"dns_query",message:"DNS query",query:"cdn-update.test"},
   {timestamp:"2026-12-12T09:01:00Z",event_type:"dns_query",message:"DNS query",query:"cdn-update.test"},
   {timestamp:"2026-12-12T09:02:00Z",event_type:"dns_query",message:"DNS query",query:"cdn-update.test"},
   {timestamp:"2026-12-12T09:03:00Z",event_type:"network_connection",destination_ip:"203.0.113.10"}
  ])).events;
  const result=runThreatHunt(events);
  expect(result.findings.some(f=>f.ruleId==="CB-HUNT-003"&&f.count===3)).toBe(true);
  expect(result.findings.some(f=>f.ruleId==="CB-HUNT-004")).toBe(true);
 });
 it("caps rule count and safely skips malformed definitions",()=>{
  const events=parseSecurityEvents(JSON.stringify([{message:"powershell"}])).events;
  expect(()=>runThreatHunt(events,Array.from({length:101},(_,i)=>({...starterHuntRules[0],id:String(i)})))).toThrow(/100 detection rules/);
  expect(runThreatHunt(events,[{...starterHuntRules[0],conditions:[]}])).toMatchObject({findings:[],rulesEvaluated:1});
 });
});
