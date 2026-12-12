import type { SecurityEvent } from "./socWorkbench";
export type HuntOperator = "contains" | "equals" | "exists";
export type HuntCondition = { field: string; operator: HuntOperator; value?: string };
export type HuntRule = { id:string; title:string; description:string; level:"low"|"medium"|"high"; logic:"all"|"any"; conditions:HuntCondition[]; minCount?:number; groupBy?:string; windowMs?:number; falsePositives:string[]; analystSteps:string[]; attackTags:string[] };
export type HuntFinding = { ruleId:string; ruleTitle:string; level:HuntRule["level"]; description:string; count:number; eventIds:string[]; groupValue?:string; firstSeen?:string; lastSeen?:string; falsePositives:string[]; analystSteps:string[]; attackTags:string[] };
export type HuntResult = { findings:HuntFinding[]; rulesEvaluated:number; eventsEvaluated:number };
const aliases:Record<string,string[]> = {
 "event.action":["event.action","event_type","action","type"],
 "process.command_line":["process.command_line","command_line","command","message"],
 "process.name":["process.name","process_name","image","executable","message"],
 "source.ip":["source.ip","source_ip","src_ip","src","client_ip"],
 "destination.ip":["destination.ip","destination_ip","dest_ip","dst","server_ip"],
 "dns.question.name":["dns.question.name","query","query_name","domain","message"],
 "message":["message","description","event.original","details","reason"]
};
function getValue(event:SecurityEvent,path:string):unknown {
 for(const alias of aliases[path]??[path]){
  let current:unknown=event.raw;
  for(const part of alias.split(".")){
   if(!current||typeof current!=="object"||Array.isArray(current)){current=undefined;break;}
   const record=current as Record<string,unknown>;
   if(Object.prototype.hasOwnProperty.call(record,part))current=record[part];
   else {const wanted=part.toLowerCase().replaceAll("_","").replaceAll("-","");const key=Object.keys(record).find(k=>k.toLowerCase().replaceAll("_","").replaceAll("-","")===wanted);current=key===undefined?undefined:record[key];}
  }
  if(current!==undefined&&current!==null&&current!=="")return current;
 }
 const fallback:Record<string,unknown>={"event.action":event.eventType,"process.command_line":event.message,"process.name":event.message,"source.ip":event.source,"destination.ip":event.destination,"dns.question.name":event.message,"message":event.message};
 return fallback[path];
}
function matches(event:SecurityEvent,condition:HuntCondition):boolean {
 const value=getValue(event,condition.field);
 if(condition.operator==="exists")return value!==undefined&&value!==null&&value!=="";
 if(value===undefined||value===null)return false;
 const actual=String(value).toLowerCase(),expected=(condition.value??"").toLowerCase();
 return condition.operator==="equals"?actual===expected:actual.includes(expected);
}
export const starterHuntRules:HuntRule[]=[
 {id:"CB-HUNT-001",title:"Suspicious PowerShell command indicators",description:"Find process or message records containing common PowerShell execution indicators. A match is a triage lead, not proof of malicious execution.",level:"medium",logic:"any",conditions:[
  {field:"process.command_line",operator:"contains",value:"encodedcommand"},{field:"process.command_line",operator:"contains",value:"-enc "},{field:"process.command_line",operator:"contains",value:"downloadstring"},{field:"process.command_line",operator:"contains",value:"frombase64string"},{field:"process.name",operator:"contains",value:"powershell"}
 ],falsePositives:["Approved administration scripts","Incident-response and software deployment activity","Training logs that mention PowerShell"],analystSteps:["Inspect the full process command line and parent process.","Confirm the initiating user and host.","Check script signature, change ticket and endpoint telemetry.","Correlate with network and authentication events."],attackTags:["attack.execution","attack.t1059.001"]},
 {id:"CB-HUNT-002",title:"Repeated authentication failures",description:"Identify a source address generating multiple failed-login records in one ten-minute window.",level:"medium",logic:"any",conditions:[
  {field:"event.action",operator:"contains",value:"failed_login"},{field:"event.action",operator:"contains",value:"authentication_failure"},{field:"message",operator:"contains",value:"failed login"},{field:"message",operator:"contains",value:"authentication failed"}
 ],minCount:5,groupBy:"source.ip",windowMs:600000,falsePositives:["Mistyped passwords","Expired service credentials","Misconfigured applications or identity integrations"],analystSteps:["Check whether the account is valid and expected to authenticate.","Compare source address and device history using approved tools.","Look for a successful login after the failures.","Check whether multiple accounts were targeted."],attackTags:["attack.credential_access","attack.t1110"]},
 {id:"CB-HUNT-003",title:"Repeated DNS queries to one destination",description:"Group repeated DNS-query events by queried domain within a fifteen-minute window.",level:"low",logic:"any",conditions:[
  {field:"event.action",operator:"contains",value:"dns_query"},{field:"event.action",operator:"contains",value:"dns_request"},{field:"message",operator:"contains",value:"dns query"}
 ],minCount:3,groupBy:"dns.question.name",windowMs:900000,falsePositives:["Normal application polling","Content delivery networks","Software update and telemetry services"],analystSteps:["Identify the requesting host and process.","Check whether the domain is expected for the organisation.","Compare query frequency with the host baseline.","Correlate DNS activity with subsequent network connections."],attackTags:["attack.command_and_control","attack.t1071.004"]},
 {id:"CB-HUNT-004",title:"Outbound connection to an observed destination",description:"Highlight network connection events with a destination address for analyst review. The rule does not determine whether an address is public or malicious.",level:"low",logic:"all",conditions:[
  {field:"event.action",operator:"contains",value:"network_connection"},{field:"destination.ip",operator:"exists"}
 ],falsePositives:["Ordinary web traffic","Approved APIs and SaaS services","Internal application connections"],analystSteps:["Identify the process and host responsible for the connection.","Validate destination ownership and business purpose.","Review connection frequency, ports and surrounding events.","Use approved reputation sources only after validating handling requirements."],attackTags:["attack.command_and_control"]}
];
function bestWindow(events:SecurityEvent[],windowMs:number):SecurityEvent[]{
 const sorted=events.filter(e=>e.timestampMs!==null).sort((a,b)=>(a.timestampMs??0)-(b.timestampMs??0));
 let left=0,bestStart=0,bestEnd=-1;
 for(let right=0;right<sorted.length;right++){
  while(left<right&&(sorted[right].timestampMs??0)-(sorted[left].timestampMs??0)>windowMs)left++;
  if(right-left>bestEnd-bestStart){bestStart=left;bestEnd=right;}
 }
 return bestEnd<0?[]:sorted.slice(bestStart,bestEnd+1);
}
export function runThreatHunt(events:SecurityEvent[],rules:HuntRule[]=starterHuntRules):HuntResult{
 if(rules.length>100)throw new Error("A maximum of 100 detection rules can be evaluated at once.");
 const findings:HuntFinding[]=[];
 for(const rule of rules){
  if(!rule.id||!rule.title||!rule.conditions.length||rule.conditions.length>50)continue;
  const matched=events.filter(event=>rule.logic==="all"?rule.conditions.every(condition=>matches(event,condition)):rule.conditions.some(condition=>matches(event,condition)));
  if(!rule.minCount){
   for(const event of matched.slice(0,500))findings.push({ruleId:rule.id,ruleTitle:rule.title,level:rule.level,description:rule.description,count:1,eventIds:[event.id],falsePositives:rule.falsePositives,analystSteps:rule.analystSteps,attackTags:rule.attackTags});
   continue;
  }
  const groups=new Map<string,SecurityEvent[]>();
  for(const event of matched){const value=rule.groupBy?getValue(event,rule.groupBy):"all-events";if(value===undefined||value===null||value==="")continue;const key=String(value).slice(0,256);const group=groups.get(key)??[];group.push(event);groups.set(key,group);}
  for(const [groupValue,groupEvents] of groups){const window=bestWindow(groupEvents,rule.windowMs??900000);if(window.length<rule.minCount)continue;findings.push({ruleId:rule.id,ruleTitle:rule.title,level:rule.level,description:rule.description,count:window.length,eventIds:window.map(e=>e.id),groupValue,firstSeen:window[0]?.timestamp,lastSeen:window[window.length-1]?.timestamp,falsePositives:rule.falsePositives,analystSteps:rule.analystSteps,attackTags:rule.attackTags});}
 }
 const order={high:0,medium:1,low:2};
 findings.sort((a,b)=>order[a.level]-order[b.level]||b.count-a.count||a.ruleTitle.localeCompare(b.ruleTitle));
 return {findings:findings.slice(0,1000),rulesEvaluated:rules.length,eventsEvaluated:events.length};
}
