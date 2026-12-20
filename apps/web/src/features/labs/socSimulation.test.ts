import { describe, expect, it } from "vitest";
import { alerts, advance, lastMinute, metrics, shiftDebrief, review, startShift, visibleAlerts, type Decision } from "./socSimulation";
const golden:Decision[]=[
  {priority:"low",disposition:"benign",action:"close_verified",citations:["E02","E03"],notes:"Owner confirmed reset."},
  {priority:"high",disposition:"incident",action:"escalate_containment",citations:["E05","E06"],notes:"Unauthorized grant and access confirmed."},
  {priority:"medium",disposition:"investigate",action:"request_context",citations:["E08","E09"],notes:"Maintenance completion and health are unknown."},
  {priority:"high",disposition:"incident",action:"escalate_containment",citations:["E11","E12"],notes:"Owner rejected export and transfer succeeded."},
  {priority:"low",disposition:"benign",action:"close_verified",citations:["E14","E15"],notes:"Independent restore passed and objective confirmed."},
  {priority:"medium",disposition:"investigate",action:"request_context",citations:["E17","E18"],notes:"Schedule missing and owner confirmation pending."}
];
describe("SOC practice shift",()=>{
  it("releases one alert per simulated minute and caps time",()=>{
    let s=startShift();
    for(let minute=0;minute<=lastMinute;minute++){
      expect(s.minute).toBe(minute);expect(visibleAlerts(s)).toHaveLength(minute+1);s=advance(s);
    }
    expect(s.minute).toBe(lastMinute);
  });
  it("blocks future and unknown alerts",()=>{
    expect(()=>review(startShift(),"SOC-02",golden[1])).toThrow();
    expect(()=>review(startShift(),"missing",golden[0])).toThrow();
  });
  it("scores six independently specified decisions and completes only after all reviews",()=>{
    let s=startShift();
    for(let i=0;i<alerts.length;i++){
      expect(metrics(s).complete).toBe(false);
      s=review(s,alerts[i].id,golden[i]);
      expect(s.reviews[alerts[i].id].points).toBe(4);s=advance(s);
    }
    expect(metrics(s)).toEqual({arrived:6,reviewed:6,pending:0,points:24,possible:24,complete:true});
  });
  it("idle time alone cannot complete a shift",()=>{
    let s=startShift();for(let i=0;i<lastMinute;i++)s=advance(s);
    expect(metrics(s)).toMatchObject({pending:6,reviewed:0,complete:false});
  });
  it("locks a decision and preserves previous state",()=>{
    const before=startShift();const after=review(before,"SOC-01",golden[0]);
    expect(before.reviews).toEqual({});
    expect(()=>review(after,"SOC-01",golden[0])).toThrow();
    expect(startShift()).toEqual(before);
  });
  it("checks dimensions independently and accepts citation order",()=>{
    const correct=review(startShift(),"SOC-01",{...golden[0],citations:["E03","E02"]});
    expect(correct.reviews["SOC-01"].points).toBe(4);
    const wrong=review(startShift(),"SOC-01",{...golden[0],priority:"high",citations:["E01","E02","E03"]});
    expect(wrong.reviews["SOC-01"].matches).toEqual({priority:false,disposition:true,action:true,evidence:false});
  });
  it("rejects blank notes, invalid enums, duplicate and foreign citations",()=>{
    for(const d of [{...golden[0],notes:" "},{...golden[0],priority:"invalid" as Decision["priority"]},{...golden[0],citations:["E02","E02"]},{...golden[0],citations:["E04"]},{...golden[0],citations:[]}])
      expect(()=>review(startShift(),"SOC-01",d)).toThrow();
  });
  it("keeps globally unique alert/evidence IDs and internally valid evidence",()=>{
    expect(new Set(alerts.map(a=>a.id)).size).toBe(alerts.length);
    const ids=alerts.flatMap(a=>a.evidence.map(e=>e.id));
    expect(new Set(ids).size).toBe(ids.length);
    for(const a of alerts){
      expect(a.expected.citations.every(id=>a.evidence.some(e=>e.id===id))).toBe(true);
      expect(a.evidence.every(e=>e.minute<=a.minute)).toBe(true);
    }
  });
});

describe("shift debrief",()=>{
  it("does not expose future alerts or count unreviewed alerts as assessed",()=>{
    const d=shiftDebrief(startShift());
    expect(d.meanReviewDelay).toBeNull();
    expect(d.pending.map(a=>a.id)).toEqual(["SOC-01"]);
    expect(d.dimensions).toEqual({priority:0,disposition:0,action:0,evidence:0});
  });
  it("records actual simulated review time and differentiates rubric dimensions",()=>{
    let s=advance(advance(startShift()));
    s=review(s,"SOC-01",{...golden[0],priority:"high"});
    s=review(s,"SOC-02",golden[1]);
    expect(s.reviews["SOC-01"].reviewedMinute).toBe(2);
    expect(shiftDebrief(s)).toMatchObject({
      reviewed:2,meanReviewDelay:1.5,
      dimensions:{priority:1,disposition:2,action:2,evidence:2},
      pending:[{id:"SOC-03",waitingMinutes:0}],incidentReviews:["SOC-02"],contextRequests:[]
    });
  });
});
