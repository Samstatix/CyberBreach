import{describe,it,expect}from"vitest";
import{correlationEvents,correlationRules,correlateEvents}from"./logCorrelation";
describe("advanced log correlation engine",()=>{
it("provides multi-source synthetic events and three rules",()=>{expect(correlationEvents.length).toBeGreaterThan(10);expect(new Set(correlationEvents.map(e=>e.source)).size).toBeGreaterThan(3);expect(correlationRules).toHaveLength(3);});
it("groups repeated authentication failures by identity and time window",()=>{const r=correlateEvents(correlationEvents,correlationRules[0]);expect(r.map(x=>x.entity)).toEqual(["user-demo-01"]);expect(r[0].records).toHaveLength(3);});
it("requires both role assignment and missing approval for the same entity",()=>{const r=correlateEvents(correlationEvents,correlationRules[1]);expect(r.map(x=>x.entity)).toEqual(["service-demo-a"]);});
it("requires export scope mismatch and unverified destination for the same job",()=>{const r=correlateEvents(correlationEvents,correlationRules[2]);expect(r.map(x=>x.entity)).toEqual(["export-demo-a"]);});
it("does not correlate records outside the time window",()=>{const events=[{...correlationEvents[0],minute:0},{...correlationEvents[1],minute:9},{...correlationEvents[2],minute:10}];expect(correlateEvents(events,correlationRules[0])).toHaveLength(0);});
});