export type SocCaseStatus="new"|"triaged"|"investigating"|"escalated"|"monitoring"|"closed";
export type SocPriority="P1"|"P2"|"P3"|"P4";
export type SocCase={id:string;title:string;summary:string;source:string;initialPriority:SocPriority;confidence:"low"|"medium"|"high";owner:string;nextStep:string;};
export const socCases:SocCase[]=[
{id:"SOC-2501",title:"Authentication anomaly cluster",summary:"Repeated failures followed by a successful sign-in in the synthetic identity stream.",source:"Identity provider / SIEM",initialPriority:"P2",confidence:"medium",owner:"Identity Operations",nextStep:"Correlate session context with owner confirmation and approved change records."},
{id:"SOC-2502",title:"Unapproved privilege assignment",summary:"A cloud role assignment has no matching approval in the reviewed change register.",source:"Cloud audit / Change register",initialPriority:"P1",confidence:"medium",owner:"Cloud Security",nextStep:"Validate the actor, target role and service-owner context before recommending action."},
{id:"SOC-2503",title:"Export manifest scope mismatch",summary:"The synthetic export manifest includes categories outside the approved job specification.",source:"Data platform / Workflow",initialPriority:"P1",confidence:"high",owner:"Data Security",nextStep:"Preserve minimised manifest metadata and obtain data-owner confirmation of purpose and destination."},
{id:"SOC-2504",title:"Staging response contract mismatch",summary:"A controlled response fixture differs from the versioned API contract.",source:"Application gateway / Release history",initialPriority:"P3",confidence:"medium",owner:"Application Security",nextStep:"Compare the fixture with the approved contract and release record."}
];
export const socStatuses:SocCaseStatus[]=["new","triaged","investigating","escalated","monitoring","closed"];
export const socPriorities:SocPriority[]=["P1","P2","P3","P4"];
export function buildShiftHandover(states:Record<string,SocCaseStatus>,priorities:Record<string,SocPriority>,owners:Record<string,string>){
 const lines=socCases.map(c=>"- "+c.id+" | "+(priorities[c.id]??c.initialPriority)+" | "+(states[c.id]??"new").toUpperCase()+" | "+(owners[c.id]??c.owner)+"\n  "+c.title+" — "+c.nextStep);
 const open=socCases.filter(c=>(states[c.id]??"new")!=="closed").length;
 return ["# SOC Shift Handover","","> Synthetic training queue. This is not a live incident or operational record.","","Open cases: "+open+" / "+socCases.length,"","## Case queue",...lines,"","## Handover reminders","- Confirm evidence source, time window and known limitations.","- Record decisions, accountable owners and approval requirements.","- Keep facts separate from hypotheses and avoid unnecessary personal data.","- Escalate through the organisation's approved incident process.","","No real alerts, systems or users are represented."].join("\n");
}
