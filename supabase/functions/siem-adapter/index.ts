import { createClient } from "https://esm.sh/@supabase/supabase-js@2.119.2";
import { normalize, type Provider } from "./normalizers.ts";
const MAX_BODY_BYTES=64*1024;const MAX_CLOCK_SKEW_SECONDS=300;const encoder=new TextEncoder();
const json=(body:Record<string,unknown>,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
function equal(a:string,b:string){if(a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
function hex(bytes:Uint8Array){return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");}
async function signature(secret:string,timestamp:string,body:string,supplied:string){if(!/^sha256=[a-f0-9]{64}$/i.test(supplied))return false;const key=await crypto.subtle.importKey("raw",encoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const digest=new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(timestamp+"."+body)));return equal("sha256="+hex(digest),supplied.toLowerCase());}
async function digest(value:string){return hex(new Uint8Array(await crypto.subtle.digest("SHA-256",encoder.encode(value))));}
Deno.serve(async(request:Request)=>{
 if(request.method!=="POST")return json({error:"Method not allowed"},405);
 if(!(request.headers.get("Content-Type")||"").toLowerCase().startsWith("application/json"))return json({error:"Content-Type must be application/json"},415);
 const secret=request.headers.get("X-CyberBreach-Key")||"",timestamp=request.headers.get("X-CyberBreach-Timestamp")||"",sig=request.headers.get("X-CyberBreach-Signature")||"";
 if(!secret||secret.length>100||!/^\d{10}$/.test(timestamp))return json({error:"Missing or invalid authentication headers"},401);
 if(Math.abs(Math.floor(Date.now()/1000)-Number(timestamp))>MAX_CLOCK_SKEW_SECONDS)return json({error:"Webhook timestamp expired"},401);
 const raw=await request.text();if(encoder.encode(raw).length>MAX_BODY_BYTES)return json({error:"Request body exceeds 64 KB"},413);
 if(!await signature(secret,timestamp,raw,sig))return json({error:"Webhook signature verification failed"},401);
 let input:unknown;try{input=JSON.parse(raw);}catch{return json({error:"Invalid JSON"},400);}
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");if(!url||!service)return json({error:"SIEM adapter is not configured"},503);
 const client=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:profile,error:profileError}=await client.rpc("get_company_workspace_siem_adapter",{p_api_key:secret});
 if(profileError||!profile)return json({error:"No active SIEM adapter is configured for this source"},401);
 const provider=profile.provider as Provider;if(!["splunk","sentinel","elastic","wazuh"].includes(provider))return json({error:"Unsupported SIEM provider"},400);
 let events;try{events=normalize(provider,input);}catch{return json({error:"Provider payload could not be normalized"},400);}
 if(!events.length||events.length>100)return json({error:"No supported events found or batch exceeds 100 events"},400);
 const mapping=profile.mapping_config&&typeof profile.mapping_config==="object"?profile.mapping_config as Record<string,unknown>:{};
 const readPath=(value:unknown,path:string):unknown=>path.split(".").reduce<unknown>((current,key)=>current&&typeof current==="object"?(current as Record<string,unknown>)[key]:undefined,value);
 const fields=["externalId","eventType","severity","title","description","assetTag","occurredAt"] as const;
 events=events.map(event=>{const copy={...event};for(const field of fields){const path=mapping[field];if(typeof path!=="string"||!path.trim())continue;const value=readPath(event.payload,path);if(value===undefined||value===null)continue;if(field==="severity"){const v=String(value).toLowerCase();const n=Number(value);copy.severity=["critical","fatal","high","error"].includes(v)||Number.isFinite(n)&&n>=12?"p1":["medium","moderate","warning"].includes(v)||Number.isFinite(n)&&n>=8?"p2":v==="low"||Number.isFinite(n)&&n>=4?"p3":Number.isFinite(n)&&n>0?"p4":"informational";}else if(field==="occurredAt"){const date=new Date(typeof value==="number"&&value<1e12?value*1000:value as string|number);if(Number.isFinite(date.getTime()))copy.occurredAt=date.toISOString();}else if(field==="externalId")copy.externalId=String(value).slice(0,160);else if(field==="eventType")copy.eventType=String(value).slice(0,100);else if(field==="title")copy.title=String(value).slice(0,200);else if(field==="description")copy.description=String(value).slice(0,3000);else if(field==="assetTag")copy.assetTag=String(value).slice(0,100);}return copy;});
 const results=[];for(const event of events){
  const {data,error}=await client.rpc("ingest_company_workspace_security_event",{p_api_key:secret,p_external_id:/^(splunk|sentinel|elastic)-\d+$/.test(event.externalId)||event.externalId==="wazuh-event"?await digest(JSON.stringify(event.payload)):event.externalId,p_event_type:event.eventType,p_severity:event.severity,p_title:event.title,p_description:event.description,p_asset_tag:event.assetTag,p_occurred_at:event.occurredAt,p_payload:{provider,normalized:true,source_payload:event.payload}});
  if(error){if(error.code==="54000")return json({error:"Event source rate limit exceeded",accepted:results.length},429);return json({error:"A normalized event could not be stored",accepted:results.length},400);}
  results.push(data);
 }
 return json({accepted:results.length,provider,results},202);
});
