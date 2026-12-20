export type Rule = "allow" | "deny";
export type Node = {id:string; name:string; zone:string; role:string};
export type Flow = {id:string; from:string; to:string; service:string; description:string};
export type Config = {rules:Record<string,Rule>; isolated:string[]; logging:boolean};
export type Objective =
  | {id:string; text:string; kind:"flow"; flow:string; expected:Rule}
  | {id:string; text:string; kind:"isolation"; node:string; expected:boolean}
  | {id:string; text:string; kind:"logging"; expected:boolean};
export type Mission = {id:string; title:string; situation:string; nodes:Node[]; flows:Flow[]; initial:Config; objectives:Objective[]};
export type Observation = {flow:string; outcome:Rule; reason:string; logged:boolean};
export type RangeState = {missionId:string; config:Config; snapshot:Config|null; observations:Observation[]; revision:number; verifiedRevision:number|null; audit:string[]};

export const missions:Mission[] = [
  {id:"containment",title:"Contain a compromised training workstation",situation:"The fictional incident lead has confirmed workstation A requires isolation. Preserve unrelated employee access to the document service and collect simulated traffic records.",
    nodes:[{id:"ws-a",name:"Workstation A",zone:"Employee",role:"Affected endpoint"},{id:"ws-b",name:"Workstation B",zone:"Employee",role:"Unaffected endpoint"},{id:"docs",name:"Document service",zone:"Services",role:"Business service"},{id:"mon",name:"Monitoring",zone:"Operations",role:"Health checks"}],
    flows:[{id:"a-docs",from:"ws-a",to:"docs",service:"documents",description:"Affected endpoint reads documents"},{id:"docs-a",from:"docs",to:"ws-a",service:"notification",description:"Document service reaches affected endpoint"},{id:"b-docs",from:"ws-b",to:"docs",service:"documents",description:"Unaffected employee reads documents"},{id:"mon-docs",from:"mon",to:"docs",service:"health",description:"Monitoring checks service availability"}],
    initial:{rules:{"a-docs":"allow","docs-a":"allow","b-docs":"allow","mon-docs":"allow"},isolated:[],logging:false},
    objectives:[{id:"o1",text:"Isolate workstation A.",kind:"isolation",node:"ws-a",expected:true},{id:"o2",text:"Verify workstation A cannot reach documents.",kind:"flow",flow:"a-docs",expected:"deny"},{id:"o3",text:"Verify documents cannot reach workstation A.",kind:"flow",flow:"docs-a",expected:"deny"},{id:"o4",text:"Keep unaffected employee document access available.",kind:"flow",flow:"b-docs",expected:"allow"},{id:"o5",text:"Keep monitoring service checks available.",kind:"flow",flow:"mon-docs",expected:"allow"},{id:"o6",text:"Enable traffic audit logging.",kind:"logging",expected:true}]},
  {id:"segmentation",title:"Separate guest and internal services",situation:"A fictional office network has a faulty access policy. Guests may read public notices but must not reach internal records. Employees and monitoring still require approved access.",
    nodes:[{id:"guest",name:"Guest device",zone:"Guest",role:"Visitor"},{id:"employee",name:"Employee device",zone:"Employee",role:"Staff"},{id:"public",name:"Public notices",zone:"DMZ",role:"Public service"},{id:"records",name:"Internal records",zone:"Restricted",role:"Internal service"},{id:"mon",name:"Monitoring",zone:"Operations",role:"Health checks"}],
    flows:[{id:"guest-public",from:"guest",to:"public",service:"notices",description:"Visitor reads public notices"},{id:"guest-records",from:"guest",to:"records",service:"records",description:"Visitor tries internal records"},{id:"employee-records",from:"employee",to:"records",service:"records",description:"Authorized employee reads records"},{id:"mon-public",from:"mon",to:"public",service:"health",description:"Monitoring checks notices"}],
    initial:{rules:{"guest-public":"deny","guest-records":"allow","employee-records":"allow","mon-public":"allow"},isolated:[],logging:true},
    objectives:[{id:"o1",text:"Restore guest access to public notices.",kind:"flow",flow:"guest-public",expected:"allow"},{id:"o2",text:"Deny guest access to internal records.",kind:"flow",flow:"guest-records",expected:"deny"},{id:"o3",text:"Preserve employee records access.",kind:"flow",flow:"employee-records",expected:"allow"},{id:"o4",text:"Preserve monitoring checks.",kind:"flow",flow:"mon-public",expected:"allow"},{id:"o5",text:"Keep the guest device online.",kind:"isolation",node:"guest",expected:false},{id:"o6",text:"Keep audit logging enabled.",kind:"logging",expected:true}]},
  {id:"recovery",title:"Protect the backup service and restore verification",situation:"The fictional recovery team finds an overly permissive workstation rule and a blocked backup flow. Restore only the approved backup and verification paths.",
    nodes:[{id:"worker",name:"Employee device",zone:"Employee",role:"Standard workstation"},{id:"backup",name:"Backup agent",zone:"Operations",role:"Authorized backup"},{id:"vault",name:"Backup vault",zone:"Restricted",role:"Recovery storage"},{id:"verify",name:"Restore verifier",zone:"Operations",role:"Verification service"}],
    flows:[{id:"worker-vault",from:"worker",to:"vault",service:"storage",description:"Unapproved workstation storage access"},{id:"backup-vault",from:"backup",to:"vault",service:"backup",description:"Scheduled backup writes"},{id:"verify-vault",from:"verify",to:"vault",service:"restore-check",description:"Authorized restore verification"},{id:"worker-backup",from:"worker",to:"backup",service:"management",description:"Unapproved workstation management access"}],
    initial:{rules:{"worker-vault":"allow","backup-vault":"deny","verify-vault":"allow","worker-backup":"allow"},isolated:[],logging:false},
    objectives:[{id:"o1",text:"Block unapproved workstation vault access.",kind:"flow",flow:"worker-vault",expected:"deny"},{id:"o2",text:"Restore the approved backup path.",kind:"flow",flow:"backup-vault",expected:"allow"},{id:"o3",text:"Preserve restore verification.",kind:"flow",flow:"verify-vault",expected:"allow"},{id:"o4",text:"Deny workstation management access.",kind:"flow",flow:"worker-backup",expected:"deny"},{id:"o5",text:"Keep the employee device online.",kind:"isolation",node:"worker",expected:false},{id:"o6",text:"Enable audit logging.",kind:"logging",expected:true}]}
];
function copy(c:Config):Config{return {rules:{...c.rules},isolated:[...c.isolated],logging:c.logging};}
function mission(id:string):Mission {
  const m=missions.find(m=>m.id===id);if(!m)throw new Error("Unknown mission");return m;
}
export function startRange(id:string):RangeState {
  const m=mission(id);return {missionId:id,config:copy(m.initial),snapshot:null,observations:[],revision:0,verifiedRevision:null,audit:["Mission started"]};
}
function append(s:RangeState,entry:string):string[]{return [...s.audit,entry].slice(-100);}
function changed(s:RangeState,c:Config,entry:string):RangeState{
  return {...s,config:c,revision:s.revision+1,observations:[],verifiedRevision:null,audit:append(s,entry)};
}
export function setRule(s:RangeState,id:string,rule:Rule):RangeState {
  if (!mission(s.missionId).flows.some(f=>f.id===id)||!["allow","deny"].includes(rule))throw new Error("Unknown flow or rule");
  if (s.config.rules[id]===rule)return s;
  return changed(s,{...copy(s.config),rules:{...s.config.rules,[id]:rule}},id+" rule: "+rule);
}
export function setIsolation(s:RangeState,id:string,isolated:boolean):RangeState {
  if(!mission(s.missionId).nodes.some(n=>n.id===id)||typeof isolated!=="boolean")throw new Error("Unknown node or state");
  if(s.config.isolated.includes(id)===isolated)return s;
  return changed(s,{...copy(s.config),isolated:isolated?[...s.config.isolated,id]:s.config.isolated.filter(n=>n!==id)},id+(isolated?" isolated":" reconnected"));
}
export function setLogging(s:RangeState,enabled:boolean):RangeState {
  if(typeof enabled!=="boolean")throw new Error("Invalid logging state");
  return s.config.logging===enabled?s:changed(s,{...copy(s.config),logging:enabled},"Audit logging "+(enabled?"enabled":"disabled"));
}
export function saveSnapshot(s:RangeState):RangeState{return {...s,snapshot:copy(s.config),audit:append(s,"Configuration snapshot saved")};}
export function restoreSnapshot(s:RangeState):RangeState{
  if(!s.snapshot)throw new Error("No snapshot");
  return changed(s,copy(s.snapshot),"Snapshot restored; verify again");
}
export function observe(s:RangeState,id:string):Observation {
  const f=mission(s.missionId).flows.find(f=>f.id===id);if(!f)throw new Error("Unknown flow");
  const isolated=s.config.isolated.includes(f.from)||s.config.isolated.includes(f.to);
  const outcome=isolated?"deny":s.config.rules[id]==="allow"?"allow":"deny";
  return {flow:id,outcome,reason:isolated?"Endpoint isolation":outcome==="allow"?"Explicit permitted flow":"Denied by policy",logged:s.config.logging};
}
export function verify(s:RangeState):RangeState {
  const observations=mission(s.missionId).flows.map(f=>observe(s,f.id));
  return {...s,observations,verifiedRevision:s.revision,audit:append(s,"Simulated verification: "+observations.map(o=>o.flow+"="+o.outcome).join(", "))};
}
export function assess(s:RangeState) {
  const m=mission(s.missionId);
  const fresh=s.verifiedRevision===s.revision && s.observations.length===m.flows.length;
  const checks=m.objectives.map(o=>({id:o.id,text:o.text,passed:o.kind==="flow"?
    fresh && s.observations.some(r=>r.flow===o.flow&&r.outcome===o.expected):
    o.kind==="isolation"?s.config.isolated.includes(o.node)===o.expected:s.config.logging===o.expected}));
  return {fresh,checks,passed:checks.filter(c=>c.passed).length,total:checks.length,complete:fresh&&checks.every(c=>c.passed)};
}

/** Show effective policy changes against the mission baseline, including indirect isolation effects. */
export function compareBaseline(s:RangeState) {
  const initial=startRange(s.missionId);
  const m=mission(s.missionId);
  return {
    flows:m.flows.map(f=>{
      const before=observe(initial,f.id);const after=observe(s,f.id);
      return {id:f.id,configuredBefore:initial.config.rules[f.id],configuredAfter:s.config.rules[f.id],
        effectiveBefore:before.outcome,effectiveAfter:after.outcome,reason:after.reason};
    }),
    isolatedAdded:s.config.isolated.filter(id=>!initial.config.isolated.includes(id)),
    isolatedRemoved:initial.config.isolated.filter(id=>!s.config.isolated.includes(id)),
    loggingBefore:initial.config.logging,loggingAfter:s.config.logging
  };
}
