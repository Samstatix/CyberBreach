import{describe,it,expect}from"vitest";
import{buildShiftHandover,socCases,socStatuses,socPriorities}from"./socOperations";
describe("advanced SOC operations simulation",()=>{
it("provides a small fictional multi-owner queue",()=>{expect(socCases).toHaveLength(4);expect(new Set(socCases.map(c=>c.id)).size).toBe(4);expect(new Set(socCases.map(c=>c.owner)).size).toBe(4);});
it("uses controlled workflow states and priority levels",()=>{expect(socStatuses).toContain("escalated");expect(socStatuses).toContain("monitoring");expect(socPriorities).toEqual(["P1","P2","P3","P4"]);});
it("builds a handover with case state, priority and owner",()=>{const h=buildShiftHandover({ "SOC-2501":"investigating","SOC-2502":"closed"},{"SOC-2501":"P1"},{"SOC-2501":"SOC Shift Lead"});expect(h).toContain("Open cases: 3 / 4");expect(h).toContain("SOC-2501 | P1 | INVESTIGATING | SOC Shift Lead");expect(h).toContain("SOC-2502 | P1 | CLOSED");});
it("labels the output as synthetic and not an operational record",()=>{const h=buildShiftHandover({}, {}, {});expect(h).toContain("not a live incident or operational record");expect(h).toContain("No real alerts, systems or users are represented.");});
});