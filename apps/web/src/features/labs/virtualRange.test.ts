import { describe, expect, it } from "vitest";
import { missions, startRange, setRule, setIsolation, setLogging, observe, verify, assess, saveSnapshot, restoreSnapshot, compareBaseline, type Rule } from "./virtualRange";
describe("virtual range",()=>{
  it("validates fixture references and unique IDs",()=>{
    expect(new Set(missions.map(m=>m.id)).size).toBe(3);
    for(const m of missions){
      const nodes=m.nodes.map(n=>n.id),flows=m.flows.map(f=>f.id);
      expect(new Set(nodes).size).toBe(nodes.length);
      expect(new Set(flows).size).toBe(flows.length);
      expect(Object.keys(m.initial.rules).sort()).toEqual(flows.sort());
      expect(m.flows.every(f=>nodes.includes(f.from)&&nodes.includes(f.to))).toBe(true);
      expect(new Set(m.objectives.map(o=>o.id)).size).toBe(m.objectives.length);
      expect(m.objectives.every(o=>o.kind==="flow"?flows.includes(o.flow):o.kind==="isolation"?nodes.includes(o.node):true)).toBe(true);
    }
  });
  it("requires verification and fails all initial mission configurations",()=>{
    for(const m of missions){
      const s=startRange(m.id);
      expect(assess(s).fresh).toBe(false);
      expect(assess(s).complete).toBe(false);
      expect(assess(verify(s)).complete).toBe(false);
    }
  });
  it("isolates in both directions while preserving other routes",()=>{
    let s=setIsolation(startRange("containment"),"ws-a",true);
    expect(observe(s,"a-docs")).toMatchObject({outcome:"deny",reason:"Endpoint isolation"});
    expect(observe(s,"docs-a").outcome).toBe("deny");
    expect(observe(s,"b-docs").outcome).toBe("allow");
    s=setLogging(s,true);
    expect(assess(verify(s))).toMatchObject({complete:true,passed:6});
  });
  it("rejects deny-everything strategy in segmentation",()=>{
    let s=startRange("segmentation");
    for(const f of missions[1].flows)s=setRule(s,f.id,"deny");
    expect(assess(verify(s)).complete).toBe(false);
  });
  it("solves segmentation by permitting and denying distinct flows",()=>{
    let s=startRange("segmentation");
    s=setRule(s,"guest-public","allow");s=setRule(s,"guest-records","deny");
    expect(assess(verify(s))).toMatchObject({complete:true,passed:6});
  });
  it("solves recovery without isolating normal employee",()=>{
    let s=startRange("recovery");
    s=setRule(s,"worker-vault","deny");s=setRule(s,"backup-vault","allow");s=setRule(s,"worker-backup","deny");s=setLogging(s,true);
    expect(assess(verify(s))).toMatchObject({complete:true,passed:6});
    expect(assess(verify(setIsolation(s,"worker",true))).complete).toBe(false);
  });
  it("invalidates verification on actual policy change but not a no-op",()=>{
    const s=verify(startRange("segmentation"));
    expect(setRule(s,"guest-records","allow")).toBe(s);
    const changed=setRule(s,"guest-records","deny");
    expect(changed.observations).toEqual([]);
    expect(assess(changed).fresh).toBe(false);
    expect(assess(verify(changed)).fresh).toBe(true);
  });
  it("snapshots are independent and restore requires verification",()=>{
    const initial=startRange("containment");
    const saved=saveSnapshot(initial);
    const modified=setIsolation(setLogging(saved,true),"ws-a",true);
    expect(saved.snapshot).toEqual(initial.config);
    const restored=restoreSnapshot(verify(modified));
    expect(restored.config).toEqual(initial.config);expect(assess(restored).fresh).toBe(false);
    expect(restored.config).not.toBe(saved.snapshot);
  });
  it("logging applies to observations and initial state resets",()=>{
    const s=startRange("recovery");
    expect(verify(s).observations.every(o=>!o.logged)).toBe(true);
    expect(verify(setLogging(s,true)).observations.every(o=>o.logged)).toBe(true);
    expect(startRange("recovery")).toEqual(s);
  });
  it("rejects unknown simulation targets and invalid input",()=>{
    const s=startRange("containment");
    expect(()=>startRange("unknown")).toThrow();
    expect(()=>setRule(s,"unknown","allow")).toThrow();
    expect(()=>setRule(s,"a-docs","other" as Rule)).toThrow();
    expect(()=>setIsolation(s,"unknown",true)).toThrow();
    expect(()=>observe(s,"unknown")).toThrow();
    expect(()=>restoreSnapshot(s)).toThrow();
  });
});

describe("baseline impact",()=>{
  it("separates a configured allow from effective denial by isolation",()=>{
    const s=setIsolation(startRange("containment"),"ws-a",true);
    const delta=compareBaseline(s);
    expect(delta.flows.find(f=>f.id==="a-docs")).toMatchObject({
      configuredBefore:"allow",configuredAfter:"allow",effectiveBefore:"allow",effectiveAfter:"deny",reason:"Endpoint isolation"
    });
    expect(delta.flows.find(f=>f.id==="b-docs")).toMatchObject({effectiveBefore:"allow",effectiveAfter:"allow"});
    expect(delta.isolatedAdded).toEqual(["ws-a"]);
    expect(assess(s).fresh).toBe(false);
  });
  it("keeps the baseline unchanged after edits and snapshot recovery",()=>{
    const saved=saveSnapshot(startRange("segmentation"));
    const modified=setRule(saved,"guest-records","deny");
    expect(compareBaseline(modified).flows.find(f=>f.id==="guest-records")).toMatchObject({configuredBefore:"allow",configuredAfter:"deny"});
    expect(compareBaseline(restoreSnapshot(modified))).toEqual(compareBaseline(saved));
  });
});
