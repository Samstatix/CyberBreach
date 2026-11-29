export type SecurityEvent={id:string;timestamp:string;source:string;host:string;user:string;event:string;severity:"critical"|"high"|"medium"|"low";src_ip:string;destination:string;process:string;details:string;bytes:number;};
export type HuntQueryResult={matches:SecurityEvent[];error?:string;query:string;};
export const huntEvents:SecurityEvent[]=[
{id:"EVT-001",timestamp:"2026-10-14T09:02:11Z",source:"identity",host:"IDP-01",user:"maya.chen",event:"login_failure",severity:"medium",src_ip:"198.51.100.44",destination:"identity-provider",process:"auth-service",details:"Repeated failed sign-in attempts from unfamiliar source",bytes:0},
{id:"EVT-002",timestamp:"2026-10-14T09:03:04Z",source:"identity",host:"IDP-01",user:"maya.chen",event:"login_success",severity:"high",src_ip:"198.51.100.44",destination:"identity-provider",process:"auth-service",details:"Successful login after 19 failures; new device fingerprint",bytes:0},
{id:"EVT-003",timestamp:"2026-10-14T09:04:30Z",source:"identity",host:"IDP-01",user:"maya.chen",event:"mfa_method_added",severity:"critical",src_ip:"198.51.100.44",destination:"identity-provider",process:"identity-api",details:"New recovery method added; approval reference absent",bytes:0},
{id:"EVT-004",timestamp:"2026-10-14T09:08:15Z",source:"endpoint",host:"WS-044",user:"maya.chen",event:"process_start",severity:"high",src_ip:"10.20.4.44",destination:"local",process:"powershell.exe",details:"Encoded command-line indicator in process metadata; execution not reproduced",bytes:0},
{id:"EVT-005",timestamp:"2026-10-14T09:09:01Z",source:"endpoint",host:"WS-044",user:"maya.chen",event:"script_block",severity:"high",src_ip:"10.20.4.44",destination:"local",process:"powershell.exe",details:"Script block contains download cradle keyword in synthetic sample",bytes:0},
{id:"EVT-006",timestamp:"2026-10-14T09:11:43Z",source:"dns",host:"WS-044",user:"maya.chen",event:"dns_query",severity:"medium",src_ip:"10.20.4.44",destination:"cdn-update.example.invalid",process:"browser.exe",details:"Long high-entropy subdomain label; domain is reserved for documentation",bytes:182},
{id:"EVT-007",timestamp:"2026-10-14T09:12:10Z",source:"proxy",host:"WS-044",user:"maya.chen",event:"http_upload",severity:"high",src_ip:"10.20.4.44",destination:"198.51.100.90",process:"browser.exe",details:"Outbound transfer volume above user baseline; transfer content unknown",bytes:8450000},
{id:"EVT-008",timestamp:"2026-10-14T09:15:22Z",source:"cloud",host:"CLOUD-AUDIT",user:"svc-reporting",event:"role_change",severity:"critical",src_ip:"10.20.0.12",destination:"cloud-iam",process:"deployment-agent",details:"Storage administrator role attached without change ticket",bytes:0},
{id:"EVT-009",timestamp:"2026-10-14T09:16:09Z",source:"cloud",host:"CLOUD-AUDIT",user:"svc-reporting",event:"object_read_denied",severity:"medium",src_ip:"10.20.0.12",destination:"archive/restricted",process:"storage-api",details:"Read attempt denied by resource policy",bytes:0},
{id:"EVT-010",timestamp:"2026-10-14T09:20:18Z",source:"network",host:"FW-EDGE-01",user:"unknown",event:"connection_burst",severity:"medium",src_ip:"203.0.113.77",destination:"10.20.8.15:443",process:"firewall",details:"Connection rate exceeded baseline; blocked by edge policy",bytes:0},
{id:"EVT-011",timestamp:"2026-10-14T09:24:42Z",source:"endpoint",host:"WS-017",user:"alex.rivera",event:"process_start",severity:"low",src_ip:"10.20.4.17",destination:"local",process:"notepad.exe",details:"Expected signed application launch",bytes:0},
{id:"EVT-012",timestamp:"2026-10-14T09:27:05Z",source:"mail",host:"MAIL-01",user:"alex.rivera",event:"mail_rule_created",severity:"high",src_ip:"10.20.2.17",destination:"mail-service",process:"mail-api",details:"New external forwarding rule; user confirmation pending",bytes:0}
];
const fields=new Set(["id","timestamp","source","host","user","event","severity","src_ip","destination","process","details","bytes"]);
function getField(e:SecurityEvent,k:string):string|number|undefined{return fields.has(k)?e[k as keyof SecurityEvent] as string|number:undefined;}
export function runHuntQuery(query:string,events:SecurityEvent[]=huntEvents):HuntQueryResult{
 const q=query.trim();if(!q)return {query,matches:[] ,error:"Enter a query to search the training dataset."};
 if(q.length>500)return {query,matches:[],error:"Query is too long (maximum 500 characters)."};
 const parts=q.split(/\s+AND\s+/i);if(parts.length>6)return {query,matches:[],error:"Use up to six conditions joined with AND."};
 const conditions:Array<(e:SecurityEvent)=>boolean>=[];
 for(const part of parts){
  const m=part.trim().match(/^([a-z_]+)\s*(==|!=|contains|>=|<=|>|<)\s*(?:"([^"]*)"|'([^']*)'|(\d+))$/i);
  if(!m)return {query,matches:[],error:`Unsupported condition: ${part}. Use field == "value", field contains "text", or numeric comparisons; join with AND.`};
  const [,field,op,dq,sq,n]=m;if(!fields.has(field))return {query,matches:[],error:`Unknown field: ${field}. Allowed fields: ${[...fields].join(", ")}.`};
  const raw=dq??sq??n;if(raw===undefined)return {query,matches:[],error:"Missing comparison value."};
  const numeric=["bytes"].includes(field);if(numeric&&!/^\d+$/.test(raw))return {query,matches:[],error:`Field ${field} requires a number.`};
  if(!numeric&&[">",">=","<","<="].includes(op))return {query,matches:[],error:`Numeric comparison is only supported for bytes.`};
  if(op==="contains"&&numeric)return {query,matches:[],error:"contains cannot be used with numeric fields."};
  conditions.push(e=>{const value=getField(e,field);if(value===undefined)return false;if(op==="contains")return String(value).toLowerCase().includes(raw.toLowerCase());if(op==="=="||op==="!="){const same=numeric?Number(value)===Number(raw):String(value).toLowerCase()===raw.toLowerCase();return op==="=="?same:!same;}const a=Number(value),b=Number(raw);return op===">"?a>b:op===">="?a>=b:op==="<"?a<b:a<=b;});
 }
 return {query,matches:events.filter(e=>conditions.every(fn=>fn(e)))};
}
export type SigmaRule={title:string;logsource:string;level:string;field:string;operator:"contains"|"equals";value:string;description:string;};
export function parseSigmaRule(source:string):{rule?:SigmaRule;error?:string}{
 if(source.length>4000)return {error:"Rule exceeds 4,000 characters."};
 const read=(key:string)=>{const m=source.match(new RegExp("^\\s*"+key+"\\s*:\\s*(.+?)\\s*$","mi"));return m?.[1]?.replace(/^["']|["']$/g,"").trim();};
 const title=read("title"),logsource=read("product")??read("service")??"any",level=read("level")??"medium",description=read("description")??"Training rule";
 const selection=source.match(/selection\s*:\s*([\s\S]*?)(?:\n\s*condition\s*:|$)/i)?.[1];
 if(!title||!selection)return {error:"Provide a title and a selection block."};
 const pair=selection.match(/^\s*([a-z_]+)(\|contains)?\s*:\s*["']?([^\n"']+)["']?\s*$/im);
 if(!pair)return {error:"This training parser supports one field in selection: field: value or field|contains: value."};
 const field=pair[1],operator=pair[2]?"contains":"equals";if(!fields.has(field))return {error:`Unsupported event field: ${field}.`};
 const value=pair[3].trim();if(!value)return {error:"Selection value cannot be empty."};
 if(!/^(critical|high|medium|low|informational)$/i.test(level))return {error:"Level must be critical, high, medium, low or informational."};
 return {rule:{title,logsource,level,field,operator,value,description}};
}
export function testSigmaRule(rule:SigmaRule,events:SecurityEvent[]=huntEvents):SecurityEvent[]{return events.filter(e=>{const value=getField(e,rule.field);if(value===undefined)return false;return rule.operator==="contains"?String(value).toLowerCase().includes(rule.value.toLowerCase()):String(value).toLowerCase()===rule.value.toLowerCase();});}
export type YaraTrainingRule={name:string;strings:string[];condition:"any"|"all";};
export function parseYaraTrainingRule(source:string):{rule?:YaraTrainingRule;error?:string}{
 if(source.length>3000)return {error:"Rule exceeds 3,000 characters."};
 const name=source.match(/rule\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{/i)?.[1];if(!name)return {error:"Use the training format: rule RuleName { strings: ... condition: any/all }."};
 const strings=[...source.matchAll(/\$[A-Za-z0-9_]+\s*=\s*"([^"]+)"/g)].map(m=>m[1]);if(!strings.length)return {error:"Add at least one quoted string under strings."};
 const condition=source.match(/condition\s*:\s*(any|all)\s+of\s+them/i)?.[1] as "any"|"all"|undefined;if(!condition)return {error:"For this training parser, condition must be 'any of them' or 'all of them'."};
 return {rule:{name,strings,condition}};
}
export function testYaraTrainingRule(rule:YaraTrainingRule,samples:Array<{id:string;content:string}>):string[]{return samples.filter(s=>rule.condition==="any"?rule.strings.some(x=>s.content.includes(x)):rule.strings.every(x=>s.content.includes(x))).map(s=>s.id);}
export const yaraSamples=[
{id:"SAMPLE-01",content:"process=powershell.exe command=encodedcommand source=synthetic"},
{id:"SAMPLE-02",content:"process=notepad.exe publisher=trusted-example"},
{id:"SAMPLE-03",content:"script=download-cradle indicator=synthetic-test-only"},
{id:"SAMPLE-04",content:"process=cmd.exe command=whoami /all"}
];
export const detectionCoverage=[
{technique:"Brute Force",id:"T1110",status:"covered",source:"Identity authentication failures",gap:"Threshold is static; baseline-aware tuning is needed."},
{technique:"Valid Accounts",id:"T1078",status:"partial",source:"Successful login after failure burst",gap:"Needs device, geolocation and user-behaviour context."},
{technique:"Account Manipulation",id:"T1098",status:"covered",source:"Recovery method and role changes",gap:"Approval-system correlation is not yet implemented."},
{technique:"Command and Scripting Interpreter",id:"T1059",status:"partial",source:"Process and script-block telemetry",gap:"Parent process and signer context are missing."},
{technique:"Exfiltration",id:"T1041",status:"gap",source:"Outbound transfer volume",gap:"No content or destination reputation evidence is available."},
{technique:"Cloud Account",id:"T1098.001",status:"covered",source:"Cloud IAM role attachment",gap:"Cloud audit delivery completeness must be validated."}
] as const;
export const huntCases=[
{id:"identity-sequence",title:"Identity sequence correlation",objective:"Find the unusual successful login for maya.chen after authentication failures.",starter:'user == "maya.chen" AND event == "login_success"',expected:["EVT-002"],hint:"Combine user and event fields. The time order is important when you interpret the result.",lesson:"A single successful login is a weak signal. Correlating it with preceding failures and subsequent account changes increases confidence."},
{id:"cloud-role-change",title:"Unapproved cloud privilege change",objective:"Find critical cloud events from the service identity.",starter:'source == "cloud" AND severity == "critical"',expected:["EVT-008"],hint:"Filter by source and severity, then inspect the change-ticket details.",lesson:"An unapproved role change is a high-priority finding. It does not, by itself, prove that protected data was accessed."},
{id:"outbound-transfer",title:"Outbound transfer anomaly",objective:"Find proxy events with transfer volume greater than 1 MB.",starter:'source == "proxy" AND bytes > 1000000',expected:["EVT-007"],hint:"Use the numeric bytes field and a greater-than comparison.",lesson:"Transfer volume above baseline warrants investigation; without content and destination context it is not proof of exfiltration."}
];

export function buildHuntReport(hunt:{title:string;objective:string;lesson:string},query:string,matches:SecurityEvent[],notes:string):string{
 return [`CYBERBREACH THREAT-HUNTING REPORT\nCase: ${hunt.title}`,`OBJECTIVE\n${hunt.objective}`,`QUERY\n${query}`,`MATCHED EVENTS\n${matches.length?matches.map(e=>`${e.id} | ${e.timestamp} | ${e.source} | ${e.event} | ${e.severity} | ${e.details}`).join("\n"):"No matching events"}`,`ANALYST INTERPRETATION\n${notes||"No analyst notes supplied"}`,`ASSESSMENT GUIDANCE\n${hunt.lesson}\n\nThis report is based only on synthetic training records. It does not establish real-world compromise, attribution or data loss.`].join("\n\n");
}
