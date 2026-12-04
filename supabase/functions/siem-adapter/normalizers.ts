export type NormalizedEvent={externalId:string;eventType:string;severity:"p1"|"p2"|"p3"|"p4"|"informational";title:string;description:string;assetTag:string;occurredAt:string;payload:Record<string,unknown>};
export type Provider="splunk"|"sentinel"|"elastic"|"wazuh";
const obj=(v:unknown):Record<string,unknown>=>v&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:{};
const str=(...values:unknown[]):string=>{for(const v of values)if(typeof v==="string"&&v.trim())return v.trim().slice(0,3000);return "";};
const num=(v:unknown):number=>typeof v==="number"?v:Number(v);
const severity=(v:unknown):NormalizedEvent["severity"]=>{const s=String(v??"").toLowerCase();if(["critical","fatal","p1","high","error"].includes(s)||num(v)>=12)return "p1";if(["p2","medium","moderate","warning"].includes(s)||num(v)>=8)return "p2";if(["p3","low"].includes(s)||num(v)>=4)return "p3";if(["p4","informational","info","notice"].includes(s)||num(v)>0)return "p4";return "informational";};
const iso=(v:unknown):string=>{if(typeof v==="number"&&Number.isFinite(v))return new Date(v<1e12?v*1000:v).toISOString();const d=new Date(String(v??""));return Number.isFinite(d.getTime())?d.toISOString():new Date().toISOString();};
const bounded=(v:unknown)=>{const value=obj(v);const serialized=JSON.stringify(value);if(new TextEncoder().encode(serialized).length<=11000)return JSON.parse(serialized) as Record<string,unknown>;return {truncated:true,original_bytes:new TextEncoder().encode(serialized).length,preview:serialized.slice(0,9000)};};
function common(id:string,type:string,sev:unknown,title:string,description:string,asset:string,time:unknown,raw:Record<string,unknown>):NormalizedEvent{
 return {externalId:id.slice(0,160),eventType:(type||"security_event").slice(0,100),severity:severity(sev),title:(title||"Security event").slice(0,200),description:description.slice(0,3000),assetTag:asset.slice(0,100),occurredAt:iso(time),payload:bounded(raw)};
}
export function normalizeSplunk(input:unknown):NormalizedEvent[]{
 const root=obj(input);const entries=Array.isArray(root.events)?root.events:[root];
 return entries.slice(0,100).map((entry,index)=>{const wrap=obj(entry);const ev=obj(wrap.event??wrap);const host=obj(wrap.host);return common(str(ev.event_id,ev.id,wrap._cd,wrap.id,root.sid,"splunk-"+index),str(ev.event_type,ev.action,ev.signature,wrap.sourcetype,wrap.source,"splunk_event"),ev.severity??ev.urgency??ev.priority,str(ev.title,ev.name,ev.signature,ev.message,wrap.source,"Splunk security event"),str(ev.description,ev.message,wrap._raw),str(ev.asset_tag,ev.host,host.name,wrap.host),wrap.time??ev.timestamp??ev["@timestamp"],wrap);});
}
export function normalizeSentinel(input:unknown):NormalizedEvent[]{
 const root=obj(input);const entries=Array.isArray(root.value)?root.value:Array.isArray(root.records)?root.records:[root];
 return entries.slice(0,100).map((entry,index)=>{const row=obj(entry);const props=obj(row.properties);const ext=obj(props.ExtendedProperties);const entities=Array.isArray(props.Entities)?props.Entities:[];const first=obj(entities[0]);return common(str(row.SystemAlertId,row.id,props.SystemAlertId,props.AlertId,"sentinel-"+index),str(row.Type,props.AlertType,props.ProductName,"sentinel_alert"),props.Severity??row.Severity,str(props.AlertDisplayName,props.DisplayName,props.Title,row.AlertName,"Microsoft Sentinel alert"),str(props.Description,props.CompromisedEntity,JSON.stringify(ext)),str(props.CompromisedEntity,first.HostName,first.Address,first.Name),props.TimeGenerated??row.TimeGenerated??props.StartTime,row);});
}
export function normalizeElastic(input:unknown):NormalizedEvent[]{
 const root=obj(input);const hitContainer=obj(root.hits);const list=Array.isArray(hitContainer.hits)?hitContainer.hits:Array.isArray(root.events)?root.events:[root];
 return list.slice(0,100).map((entry,index)=>{const row=obj(entry);const ev=obj(row._source??row.event??row);const rule=obj(ev.rule);const host=obj(ev.host);const event=obj(ev.event);const agent=obj(ev.agent);return common(str(event.id,row._id,ev.id,"elastic-"+index),str(event.category,event.type,rule.category,"elastic_event"),ev["event.severity"]??event.severity??rule.severity,str(rule.name,ev.message,event.action,"Elastic security event"),str(ev.message,rule.description,ev.reason),str(host.name,host.hostname,agent.name,ev["host.name"]),ev["@timestamp"]??event.created??event.start,row);});
}
export function normalizeWazuh(input:unknown):NormalizedEvent[]{
 const root=obj(input);const alert=obj(root.alert??obj(root.data).alert??root);const rule=obj(alert.rule);const agent=obj(root.agent??alert.agent);const data=obj(alert.data);return [common(str(alert.id,root.id,rule.id,"wazuh-"+String(alert.timestamp??"event")),str(rule.groups,rule.mitre,rule.id,"wazuh_alert"),rule.level,str(rule.description,alert.description,"Wazuh security alert"),str(alert.full_log,alert.description,JSON.stringify(data)),str(agent.name,agent.id,alert.location),alert.timestamp??root.timestamp,root)]; 
}
export function normalize(provider:Provider,input:unknown):NormalizedEvent[]{
 switch(provider){case "splunk":return normalizeSplunk(input);case "sentinel":return normalizeSentinel(input);case "elastic":return normalizeElastic(input);case "wazuh":return normalizeWazuh(input);}
}
