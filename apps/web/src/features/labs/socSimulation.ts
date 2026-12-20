export type Severity = "low" | "medium" | "high";
export type Disposition = "benign" | "investigate" | "incident";
export type Action = "close_verified" | "request_context" | "escalate_containment";
export type Alert = {
  id:string; minute:number; title:string; source:string; asset:string; severity:Severity;
  evidence:{id:string; minute:number; source:string; detail:string}[];
  expected:{priority:Severity; disposition:Disposition; action:Action; citations:string[]};
  explanation:string;
};
export type Decision = {priority:Severity; disposition:Disposition; action:Action; citations:string[]; notes:string};
export type Review = {reviewedMinute:number; decision:Decision; points:number; matches:{priority:boolean; disposition:boolean; action:boolean; evidence:boolean}};
export type Shift = {minute:number; reviews:Record<string,Review>};
export const priorities:Severity[] = ["low","medium","high"];
export const dispositions:Disposition[] = ["benign","investigate","incident"];
export const actions:Action[] = ["close_verified","request_context","escalate_containment"];
export const alerts:Alert[] = [
  {id:"SOC-01",minute:0,title:"Multiple rejected sign-ins",source:"Identity",asset:"test-account-a",severity:"high",
    evidence:[
      {id:"E01",minute:0,source:"Identity",detail:"Six denied sign-ins against test-account-a; no accepted session recorded."},
      {id:"E02",minute:0,source:"Service desk",detail:"Ticket DEMO-101 documents an authorized password reset and repeated retries by the account owner."},
      {id:"E03",minute:0,source:"Identity",detail:"Successful reset verification completed; owner confirms retries stopped."}],
    expected:{priority:"low",disposition:"benign",action:"close_verified",citations:["E02","E03"]},
    explanation:"The service-desk record and verified reset explain the alert. Denials alone do not establish account compromise."},
  {id:"SOC-02",minute:1,title:"Unapproved cloud access grant",source:"Cloud audit",asset:"demo-storage-b",severity:"medium",
    evidence:[
      {id:"E04",minute:1,source:"Cloud audit",detail:"A read grant for a fictional shared storage resource was accepted."},
      {id:"E05",minute:1,source:"Change register",detail:"Change owner confirms there is no approved grant for this principal."},
      {id:"E06",minute:1,source:"Cloud access",detail:"The newly granted principal accessed a restricted synthetic document."}],
    expected:{priority:"high",disposition:"incident",action:"escalate_containment",citations:["E05","E06"]},
    explanation:"The owner confirms the grant is unauthorized and the access record shows use. Escalate to the simulated incident lead for containment; do not infer wider compromise."},
  {id:"SOC-03",minute:2,title:"Endpoint telemetry gap",source:"Endpoint",asset:"demo-ws-03",severity:"medium",
    evidence:[
      {id:"E07",minute:2,source:"Endpoint",detail:"Health heartbeats stopped after a scheduled workstation reboot."},
      {id:"E08",minute:2,source:"Change register",detail:"A maintenance window exists, but completion status has not been recorded."},
      {id:"E09",minute:2,source:"Asset inventory",detail:"The workstation remains assigned; no independent health confirmation is available."}],
    expected:{priority:"medium",disposition:"investigate",action:"request_context",citations:["E08","E09"]},
    explanation:"Maintenance is plausible but unconfirmed. Request owner confirmation and telemetry recovery evidence rather than closing or asserting compromise."},
  {id:"SOC-04",minute:3,title:"Sensitive export outside approval",source:"Data protection",asset:"demo-record-service",severity:"high",
    evidence:[
      {id:"E10",minute:3,source:"Data protection",detail:"Export of a synthetic restricted report completed."},
      {id:"E11",minute:3,source:"Approval register",detail:"Data owner rejects the export as unauthorized; no exception exists."},
      {id:"E12",minute:3,source:"Transfer audit",detail:"Completion confirmed for the export to an unapproved fictional destination."}],
    expected:{priority:"high",disposition:"incident",action:"escalate_containment",citations:["E11","E12"]},
    explanation:"Owner confirmation and successful transfer establish an unauthorized export in this exercise. Escalate, preserve records, and coordinate containment through the incident lead."},
  {id:"SOC-05",minute:4,title:"Backup job marked failed",source:"Continuity",asset:"demo-backup-c",severity:"high",
    evidence:[
      {id:"E13",minute:4,source:"Backup jobs",detail:"One scheduled job failed; a subsequent retry completed."},
      {id:"E14",minute:4,source:"Restore verification",detail:"Independent restore test passed for the completed retry."},
      {id:"E15",minute:4,source:"Continuity owner",detail:"Owner confirms this retry meets the defined exercise recovery objective; no other assets implicated."}],
    expected:{priority:"low",disposition:"benign",action:"close_verified",citations:["E14","E15"]},
    explanation:"The retry was independently verified and the owner confirmed the defined objective. Close this alert with evidence, without claiming universal recovery readiness."},
  {id:"SOC-06",minute:5,title:"Unexpected service identity activity",source:"Identity",asset:"demo-service-d",severity:"low",
    evidence:[
      {id:"E16",minute:5,source:"Identity",detail:"A service identity signed in during an unusual window."},
      {id:"E17",minute:5,source:"Inventory",detail:"The identity has an approved purpose but its expected schedule is missing."},
      {id:"E18",minute:5,source:"Resource audit",detail:"Only a routine read was observed; service owner has not yet confirmed the activity."}],
    expected:{priority:"medium",disposition:"investigate",action:"request_context",citations:["E17","E18"]},
    explanation:"The account has an approved purpose but insufficient context explains the timing. Request the owner and schedule records before deciding whether an incident occurred."}
];
export const lastMinute = Math.max(...alerts.map(a=>a.minute));
export function startShift():Shift { return {minute:0,reviews:{}}; }
export function visibleAlerts(shift:Shift):Alert[] { return alerts.filter(a=>a.minute<=shift.minute); }
export function advance(shift:Shift):Shift { return {...shift,minute:Math.min(lastMinute,shift.minute+1)}; }
export function review(shift:Shift,id:string,decision:Decision):Shift {
  const alert=visibleAlerts(shift).find(a=>a.id===id);
  if (!alert || Object.hasOwn(shift.reviews,id)) throw new Error("Alert unavailable or already reviewed");
  if (!priorities.includes(decision.priority) || !dispositions.includes(decision.disposition) || !actions.includes(decision.action) ||
      typeof decision.notes!=="string" || !decision.notes.trim() || decision.notes.length>2000 ||
      !Array.isArray(decision.citations) || !decision.citations.length ||
      new Set(decision.citations).size!==decision.citations.length ||
      decision.citations.some(c=>!alert.evidence.some(e=>e.id===c))) throw new Error("Complete valid decision and evidence");
  const expected=alert.expected;
  const matches={priority:expected.priority===decision.priority,disposition:expected.disposition===decision.disposition,
    action:expected.action===decision.action,evidence:expected.citations.length===decision.citations.length &&
    expected.citations.every(c=>decision.citations.includes(c))};
  const result={reviewedMinute:shift.minute,decision:{...decision,citations:[...decision.citations]},matches,points:Object.values(matches).filter(Boolean).length};
  return {...shift,reviews:{...shift.reviews,[id]:result}};
}
export function metrics(shift:Shift) {
  const visible=visibleAlerts(shift);
  const reviews=visible.flatMap(a=>shift.reviews[a.id]?[shift.reviews[a.id]]:[]);
  return {arrived:visible.length,reviewed:reviews.length,pending:visible.length-reviews.length,
    points:reviews.reduce((sum,r)=>sum+r.points,0),possible:reviews.length*4,
    complete:shift.minute===lastMinute && reviews.length===alerts.length};
}

/** Practice metrics based on released alerts only. Waiting time is simulated, not wall-clock SLA. */
export function shiftDebrief(shift:Shift) {
  const arrived=visibleAlerts(shift);
  const reviewed=arrived.filter(a=>Object.hasOwn(shift.reviews,a.id));
  const pending=arrived.filter(a=>!Object.hasOwn(shift.reviews,a.id));
  const dimensions={priority:0,disposition:0,action:0,evidence:0};
  for(const alert of reviewed){
    const result=shift.reviews[alert.id];
    for(const key of Object.keys(dimensions) as (keyof typeof dimensions)[]) {
      if(result.matches[key]) dimensions[key]++;
    }
  }
  const totalWait=reviewed.reduce((sum,a)=>sum+shift.reviews[a.id].reviewedMinute-a.minute,0);
  return {
    dimensions, reviewed:reviewed.length,
    meanReviewDelay:reviewed.length?totalWait/reviewed.length:null,
    pending:pending.map(a=>({id:a.id,title:a.title,sensorSeverity:a.severity,waitingMinutes:shift.minute-a.minute})),
    incidentReviews:reviewed.filter(a=>shift.reviews[a.id].decision.disposition==="incident").map(a=>a.id),
    contextRequests:reviewed.filter(a=>shift.reviews[a.id].decision.action==="request_context").map(a=>a.id)
  };
}
