import{describe,it,expect}from"vitest";
import{assessUeba,uebaEntities}from"./uebaAnalytics";
describe("UEBA behaviour analytics",()=>{
it("provides distinct synthetic user and service entities",()=>{expect(uebaEntities).toHaveLength(4);expect(new Set(uebaEntities.map(e=>e.id)).size).toBe(4);expect(uebaEntities.some(e=>e.role==="Automation identity")).toBe(true);});
it("flags only signals meeting the selected ratio threshold",()=>{const r=assessUeba(uebaEntities,2);expect(r.find(e=>e.id==="UE-02")?.flagged).toBe(2);expect(r.find(e=>e.id==="UE-01")?.flagged).toBe(0);});
it("changes sensitivity when the threshold is raised",()=>{const low=assessUeba(uebaEntities,1.5),high=assessUeba(uebaEntities,3.5);expect(low.reduce((n,e)=>n+e.flagged,0)).toBeGreaterThan(high.reduce((n,e)=>n+e.flagged,0));});
it("keeps baseline comparisons interpretable",()=>{const e=assessUeba(uebaEntities,2).find(x=>x.id==="UE-04");expect(e?.signals.find(s=>s.id==="devices")?.ratio).toBe(3);expect(e?.score).toBe(33);});
it("does not label deviations as confirmed compromise",()=>{expect(assessUeba(uebaEntities,1.2).every(e=>!e.posture.toLowerCase().includes("compromise"))).toBe(true);});
});