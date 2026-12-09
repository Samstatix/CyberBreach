import{describe,it,expect}from"vitest";
import{assessCoordination,buildCrisisBrief,crisisScenarios}from"./crisisCoordination";
describe("incident escalation and crisis coordination",()=>{
it("provides distinct fictional scenarios and stakeholder groups",()=>{expect(crisisScenarios).toHaveLength(3);expect(new Set(crisisScenarios.map(s=>s.id)).size).toBe(3);expect(crisisScenarios[0].stakeholders.length).toBe(4);});
it("keeps coordination incomplete until all required checks are marked",()=>{const s=crisisScenarios[0],r=assessCoordination(s,[],false,false);expect(r.complete).toBe(false);expect(r.outstanding).toHaveLength(3);});
it("marks readiness only when facts, owner and all stakeholders are complete",()=>{const s=crisisScenarios[1],ids=s.stakeholders.map(x=>x.id),r=assessCoordination(s,ids,true,true);expect(r.complete).toBe(true);expect(r.outstanding).toHaveLength(0);});
it("builds a brief that distinguishes simulation from actual notification",()=>{const s=buildCrisisBrief(crisisScenarios[2],[],false,false);expect(s).toContain("Simulation output only. No notifications have been sent.");expect(s).toContain("do not speculate");});
});