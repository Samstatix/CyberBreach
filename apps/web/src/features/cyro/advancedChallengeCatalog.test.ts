import{describe,it,expect}from"vitest";
import{advancedChallenges,challengeSources}from"./advancedChallengeCatalog";
describe("open-data advanced challenge forge",()=>{
it("publishes ten original, progressively difficult challenges",()=>{expect(advancedChallenges).toHaveLength(10);expect(advancedChallenges[0].id).toBe("CB-161");expect(advancedChallenges[9].id).toBe("CB-170");expect(advancedChallenges.some(c=>c.difficulty==="Master")).toBe(true);});
it("gives every challenge objectives, hints and deliverables",()=>{for(const c of advancedChallenges){expect(c.objectives.length).toBeGreaterThanOrEqual(3);expect(c.hints.length).toBeGreaterThan(0);expect(c.deliverables.length).toBeGreaterThan(0);expect(c.estimatedMinutes).toBeGreaterThan(0);}});
it("records provenance and licensing for every challenge source",()=>{for(const c of advancedChallenges){expect(c.source.url).toMatch(/^https:\/\//);expect(c.source.credit.length).toBeGreaterThan(2);expect(c.source.license.length).toBeGreaterThan(2);}});
it("includes public datasets and free external training platforms",()=>{expect(challengeSources.some(s=>s.name.includes("Splunk"))).toBe(true);expect(challengeSources.some(s=>s.name==="TryHackMe free rooms")).toBe(true);expect(challengeSources.some(s=>s.name==="Hack The Box")).toBe(true);});
});