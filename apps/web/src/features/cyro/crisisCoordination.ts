export type CoordinationStakeholder={id:string;name:string;purpose:string;};
export type CrisisScenario={id:string;title:string;priority:"P1"|"P2"|"P3";summary:string;impact:string;stakeholders:CoordinationStakeholder[];};
const common:CoordinationStakeholder[]=[
{id:"soc-lead",name:"SOC shift lead",purpose:"Coordinate triage and maintain the incident record."},
{id:"service-owner",name:"Service owner",purpose:"Confirm service impact, business context and recovery priorities."},
{id:"security-lead",name:"Security lead",purpose:"Approve security escalation and cross-team coordination."},
{id:"communications",name:"Communications liaison",purpose:"Coordinate approved internal updates and message consistency."}
];
export const crisisScenarios:CrisisScenario[]=[
{id:"CR-01",title:"Suspected account compromise",priority:"P2",summary:"Synthetic identity signals suggest possible unauthorised account use; owner confirmation is pending.",impact:"Potential workforce account access concern. Scope and business impact remain unconfirmed.",stakeholders:common},
{id:"CR-02",title:"Cloud privilege governance concern",priority:"P1",summary:"An unusual cloud role assignment lacks a matching approval in the training records.",impact:"Potential privileged access governance issue. Affected resources and operational impact require validation.",stakeholders:common},
{id:"CR-03",title:"Data export scope mismatch",priority:"P1",summary:"A synthetic export manifest differs from its approved job specification.",impact:"Potential data-handling concern. No disclosure or external access is established by this scenario.",stakeholders:common}
];
export function assessCoordination(scenario:CrisisScenario,notified:string[],factsConfirmed:boolean,ownerAssigned:boolean){
 const stakeholderComplete=scenario.stakeholders.every(s=>notified.includes(s.id));
 const checks=[{id:"facts",label:"Known facts and unknowns documented",complete:factsConfirmed},{id:"owner",label:"Incident owner assigned",complete:ownerAssigned},{id:"stakeholders",label:"Required stakeholders notified through approved channels",complete:stakeholderComplete}];
 return {checks,complete:checks.every(c=>c.complete),outstanding:checks.filter(c=>!c.complete).map(c=>c.label)};
}
export function buildCrisisBrief(scenario:CrisisScenario,notified:string[],factsConfirmed:boolean,ownerAssigned:boolean){
 const review=assessCoordination(scenario,notified,factsConfirmed,ownerAssigned);
 return ["# Incident coordination brief — "+scenario.id,"","Training scenario: "+scenario.title,"Priority: "+scenario.priority,"","## Current information",scenario.summary,scenario.impact,"","## Coordination checklist",...review.checks.map(c=>"- ["+(c.complete?"x":" ")+"] "+c.label),"","## Stakeholders",...scenario.stakeholders.map(s=>"- "+s.name+" — "+(notified.includes(s.id)?"marked notified in this simulation":"not yet marked")),"","## Communication guardrails","- Separate verified facts from working hypotheses.","- State what is unknown; do not speculate about scope or attribution.","- Share only through approved organisational channels and need-to-know groups.","- Follow the organisation's incident command and legal/privacy escalation procedures.","","Simulation output only. No notifications have been sent."].join("\n");
}
