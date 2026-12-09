import{describe,it,expect}from"vitest";
import{guardianPerspectiveScenarios}from"./guardianPerspectiveLab";
import{buildCapstoneChecklistMarkdown,getCapstoneMilestones}from"./incidentCapstone";
describe("integrated incident capstone",()=>{
it("provides six end-to-end milestones for each scenario",()=>{for(const s of guardianPerspectiveScenarios){const m=getCapstoneMilestones(s);expect(m).toHaveLength(6);expect(new Set(m.map(x=>x.id)).size).toBe(6);for(const x of m){expect(x.objective.length).toBeGreaterThan(15);expect(x.deliverable.length).toBeGreaterThan(15);expect(x.acceptance.length).toBeGreaterThan(15);}}});
it("builds a Markdown checklist with explicit learning-only status",()=>{const s=guardianPerspectiveScenarios[0],m=getCapstoneMilestones(s);const out=buildCapstoneChecklistMarkdown(s,[m[0].id,m[2].id]);expect(out).toContain("[x] **1. Establish scope and facts**");expect(out).toContain("[ ] **2. Correlate and preserve evidence**");expect(out).toContain("Fictional learning exercise");expect(out).toContain("2 of 6 milestones marked reviewed.");});
it("keeps all milestones scenario agnostic while using supplied scenario content",()=>{const a=getCapstoneMilestones(guardianPerspectiveScenarios[0]),b=getCapstoneMilestones(guardianPerspectiveScenarios[1]);expect(a.map(x=>x.id)).toEqual(b.map(x=>x.id));});
it("does not describe completion as a certification or real incident closure",()=>{const out=buildCapstoneChecklistMarkdown(guardianPerspectiveScenarios[2],[]);expect(out).not.toMatch(/certified|incident closed|breach confirmed/i);});
});