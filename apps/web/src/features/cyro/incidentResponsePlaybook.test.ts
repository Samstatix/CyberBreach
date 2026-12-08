import{describe,it,expect}from"vitest";
import{getIncidentResponsePlaybook}from"./incidentResponsePlaybook";
describe("incident response playbook builder",()=>{
 const ids=["authentication-anomaly","public-test-endpoint","unexpected-data-export"];
 it("provides seven ordered response stages for every scenario",()=>{for(const id of ids){const stages=getIncidentResponsePlaybook(id);expect(stages.map(s=>s.id)).toEqual(["prepare","identify","contain","preserve","eradicate","recover","learn"]);for(const s of stages){expect(s.tasks.length).toBeGreaterThan(0);expect(s.exitGate.length).toBeGreaterThan(20);for(const t of s.tasks){expect(t.owner.length).toBeGreaterThan(2);expect(t.approval.length).toBeGreaterThan(15);expect(t.evidenceOfCompletion.length).toBeGreaterThan(15);expect(t.caution.length).toBeGreaterThan(15);}}}});
 it("keeps task identifiers unique across each playbook",()=>{for(const id of ids){const tasks=getIncidentResponsePlaybook(id).flatMap(s=>s.tasks);expect(new Set(tasks.map(t=>t.id)).size).toBe(tasks.length);}});
 it("requires approvals and preserves evidence before remediation",()=>{for(const id of ids){const stages=getIncidentResponsePlaybook(id);expect(stages.find(s=>s.id==="contain")?.tasks.every(t=>/approval|authori[sz]/i.test(t.approval))).toBe(true);expect(stages.find(s=>s.id==="preserve")?.tasks.length).toBeGreaterThan(0);}});
 it("does not contain execution functions or live-system commands",()=>{const content=JSON.stringify(ids.flatMap(getIncidentResponsePlaybook));expect(content).not.toMatch(/fetch\(|curl\s|nmap|masscan|powershell\s+-|rm\s+-rf/i);});
 it("returns no stages for an unknown scenario",()=>{expect(getIncidentResponsePlaybook("unknown")).toEqual([]);});
});
