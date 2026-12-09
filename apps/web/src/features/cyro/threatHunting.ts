export type EvidenceState="supports"|"weakens"|"unknown";
export type HuntEvidence={id:string;statement:string;source:string;whyItMatters:string;};
export type HuntHypothesis={id:string;title:string;question:string;evidence:HuntEvidence[];alternative:string;};
export const huntHypotheses:HuntHypothesis[]=[
{id:"identity-misuse",title:"Possible identity misuse",question:"Do the synthetic authentication records support activity outside the expected account baseline?",alternative:"A password reset, user error or service reconnect may explain the event sequence.",evidence:[
{id:"id-failures",statement:"Repeated failures exceed the account's normal baseline.",source:"Identity provider events",whyItMatters:"A burst may warrant review, but can also follow legitimate credential changes."},
{id:"id-success",statement:"A successful sign-in follows the failure sequence.",source:"Identity provider events",whyItMatters:"Review session and account-owner context; success does not prove or disprove misuse."},
{id:"id-owner",statement:"The account owner confirms the activity was not expected.",source:"Owner confirmation",whyItMatters:"Independent owner context can strengthen or weaken the initial hypothesis."},
{id:"id-change",statement:"A planned password reset or service change overlaps the event window.",source:"Change and support records",whyItMatters:"A documented change may provide a benign alternative explanation."}]},
{id:"privilege-drift",title:"Possible unauthorised privilege change",question:"Is the unusual role assignment inconsistent with the approved change record?",alternative:"A planned deployment or approved emergency change may explain the assignment.",evidence:[
{id:"role-audit",statement:"A role assignment appears in the cloud audit record.",source:"Cloud audit log",whyItMatters:"Establishes that a change was recorded, not whether it was authorised."},
{id:"role-ticket",statement:"No matching approval is found in the reviewed change record.",source:"Change-management register",whyItMatters:"A missing record raises a governance question but may reflect incomplete record coverage."},
{id:"role-release",statement:"A deployment occurred in the same review window.",source:"Release history",whyItMatters:"Temporal proximity offers a lead to validate, not proof of causation."},
{id:"role-owner",statement:"The service owner confirms the change was unexpected.",source:"Service-owner confirmation",whyItMatters:"Owner context helps determine whether the change aligns with intended operations."}]},
{id:"export-scope-drift",title:"Possible export scope drift",question:"Does the export manifest differ from the approved data purpose and destination?",alternative:"A scheduled backfill or month-end workload may explain an increase if it was approved.",evidence:[
{id:"export-manifest",statement:"The run manifest includes categories outside the approved specification.",source:"Minimised export manifest",whyItMatters:"A scope mismatch warrants owner review even when no data disclosure is established."},
{id:"export-volume",statement:"The run volume exceeds the expected workload band.",source:"Workflow metrics",whyItMatters:"Volume is a signal to investigate, not proof of exfiltration."},
{id:"export-backfill",statement:"An approved backfill or month-end change covers the run window.",source:"Job schedule and change history",whyItMatters:"A documented business process may explain unusual volume."},
{id:"export-destination",statement:"Destination ownership or access approval remains unconfirmed.",source:"Destination registry",whyItMatters:"An unresolved destination boundary should remain an explicit unknown."}]}
];
export function summariseHuntEvidence(hypothesis:HuntHypothesis,states:Record<string,EvidenceState>){
 const supports=hypothesis.evidence.filter(e=>states[e.id]==="supports").length;
 const weakens=hypothesis.evidence.filter(e=>states[e.id]==="weakens").length;
 const unknown=hypothesis.evidence.filter(e=>!states[e.id]||states[e.id]==="unknown").length;
 let posture="Insufficient evidence";
 if(supports>0&&weakens>0)posture="Mixed evidence";
 else if(supports>0)posture="Evidence supports further investigation";
 else if(weakens>0)posture="Evidence weakens the current hypothesis";
 return {supports,weakens,unknown,posture};
}
