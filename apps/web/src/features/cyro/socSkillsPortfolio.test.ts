import{describe,it,expect}from"vitest";
import{socSkills,skillStages}from"./socSkillsPortfolio";
describe("SOC analyst skills portfolio",()=>{
it("covers eight practical SOC competencies",()=>{expect(socSkills).toHaveLength(8);expect(new Set(socSkills.map(s=>s.id)).size).toBe(8);for(const s of socSkills){expect(s.description.length).toBeGreaterThan(20);expect(s.practiceEvidence.length).toBeGreaterThan(10);expect(s.reflectionPrompt).toContain("?");}});
it("uses descriptive self-assessment stages rather than scores",()=>{expect(skillStages).toEqual(["introduced","practiced","can-explain","needs-practice"]);});
it("does not claim certification or professional experience",()=>{const data=JSON.stringify(socSkills);expect(data).not.toMatch(/certified|years of experience|job-ready guarantee/i);});
});