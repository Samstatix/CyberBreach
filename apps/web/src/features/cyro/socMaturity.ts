export type MaturityDomain={id:string;name:string;question:string;description:string;improvement:string;};
export const maturityLevels=["Not established","Ad hoc","Developing","Defined","Measured & improving"] as const;
export const maturityDomains:MaturityDomain[]=[
{id:"governance",name:"Governance & ownership",question:"Are SOC responsibilities, decision rights and escalation paths documented?",description:"Clear ownership helps teams make consistent decisions under pressure.",improvement:"Document service ownership, incident roles, decision authority and escalation contacts."},
{id:"visibility",name:"Telemetry & visibility",question:"Are critical identity, endpoint, cloud, network and application sources covered?",description:"Useful visibility depends on relevant, reliable and appropriately governed telemetry.",improvement:"Prioritise critical assets and onboard the highest-value missing telemetry sources."},
{id:"detection",name:"Detection engineering",question:"Are detection rules tested, tuned and reviewed for false positives and missed signals?",description:"Detection quality improves through validation, context and controlled tuning.",improvement:"Create a detection test catalogue, assign rule owners and review precision and coverage."},
{id:"response",name:"Incident response",question:"Are playbooks, stakeholder coordination and handovers practised?",description:"Prepared teams know how to coordinate, communicate and preserve decision context.",improvement:"Exercise response playbooks, clarify stakeholder roles and standardise shift handovers."},
{id:"learning",name:"Measurement & continuous improvement",question:"Does the SOC review outcomes, lessons learned and improvement actions?",description:"A learning loop turns incidents and exercises into measurable improvements.",improvement:"Introduce a regular review cadence, action owners and outcome-based measures."}
];
export function assessSocMaturity(scores:Record<string,number>){
 const values=maturityDomains.map(d=>Math.max(0,Math.min(4,scores[d.id]??0)));
 const average=values.reduce((a,b)=>a+b,0)/maturityDomains.length;
 const score=Math.round(average/4*100);
 const level=average<0.75?"Initial":average<1.5?"Developing":average<2.5?"Defined":average<3.5?"Managed":"Optimised";
 const priorities=maturityDomains.filter(d=>(scores[d.id]??0)<=1).map(d=>({id:d.id,name:d.name,action:d.improvement,score:scores[d.id]??0}));
 return {score,average:Number(average.toFixed(2)),level,priorities,completed:maturityDomains.filter(d=>scores[d.id]!==undefined).length};
}
export function buildMaturityReport(scores:Record<string,number>){
 const result=assessSocMaturity(scores);
 return ["# SOC capability maturity review","","> Self-assessment training exercise. Not an audited certification or benchmark.","","Overall indicative score: "+result.score+"/100","Indicative maturity level: "+result.level,"Domains assessed: "+result.completed+"/"+maturityDomains.length,"","## Domain ratings",...maturityDomains.map(d=>"- "+d.name+": "+(scores[d.id]===undefined?"Not rated":maturityLevels[scores[d.id]]+" ("+scores[d.id]+"/4)")+"\n  "+d.description),"","## Suggested improvement priorities",...(result.priorities.length?result.priorities.map(p=>"- "+p.name+": "+p.action):["- No domain is currently rated at the two lowest levels. Review evidence and identify the next improvement opportunity."]),"","## Review notes","- Validate each rating against documented evidence and stakeholder interviews.","- Assign an accountable owner and target date to each improvement action.","- Reassess periodically; do not compare this informal score with external certification schemes."].join("\n");
}
