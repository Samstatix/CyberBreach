import {describe,expect,it} from "vitest";
import {correlateEvents,detectionRules,responsePlaybooks,runDetections,securityEvents,simulatePlaybook} from "./securityAutomationEngine";
describe("Phase 59 security automation engine",()=>{
 it("ships cross-source synthetic events with stable unique IDs",()=>{expect(securityEvents.length).toBeGreaterThanOrEqual(8);expect(new Set(securityEvents.map(e=>e.id)).size).toBe(securityEvents.length);expect(new Set(securityEvents.map(e=>e.source)).size).toBe(4);});
 it("runs deterministic detection rules and creates alerts",()=>{const first=runDetections(),second=runDetections();expect(first).toEqual(second);expect(first.length).toBeGreaterThan(0);expect(first.some(a=>a.severity==="critical")).toBe(true);});
 it("correlates events by user across multiple telemetry sources",()=>{const rows=correlateEvents();const user=rows.find(x=>x.user==="a.rahman");expect(user?.events.length).toBe(6);expect(user?.sources).toContain("cloud");expect(user?.risk).toBe("critical");});
 it("documents ATT&CK mappings for all detection rules",()=>{expect(detectionRules.every(r=>r.mitre.startsWith("T"))).toBe(true);});
 it("keeps disruptive playbook actions approval-gated",()=>{const alert=runDetections()[0];const pb=responsePlaybooks.find(p=>p.steps.some(s=>s.requiresApproval))!;const run=simulatePlaybook(pb.id,alert);expect(run.status).toBe("awaiting-approval");expect(run.steps.some(s=>s.status==="awaiting-approval")).toBe(true);expect(run.steps.find(s=>s.status==="awaiting-approval")?.result).toContain("No containment");});
 it("completes the simulated workflow only after approval",()=>{const alert=runDetections()[0];const pb=responsePlaybooks[0];const step=pb.steps.find(s=>s.requiresApproval)!;const run=simulatePlaybook(pb.id,alert,[step.id]);expect(run.status).toBe("completed");expect(run.steps.find(s=>s.stepId===step.id)?.status).toBe("simulated");});
});
