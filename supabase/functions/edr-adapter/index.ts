import {createClient} from "https://esm.sh/@supabase/supabase-js@2.119.2";
import {normalizeEdr,type EdrProvider} from "./normalizers.ts";
const MAX_BODY=64*1024,MAX_SKEW=300,encoder=new TextEncoder();
const json=(body:Record<string,unknown>,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
function equal(a:string,b:string){if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
function hex(bytes:Uint8Array){return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");}
async function verify(secret:string,timestamp:string,body:string,supplied:string){if(!/^sha256=[a-f0-9]{64}$/i.test(supplied))return false;const key=await crypto.subtle.importKey("raw",encoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const signed=new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(timestamp+"."+body)));return equal("sha256="+hex(signed),supplied.toLowerCase());}
async function hash(value:string){return hex(new Uint8Array(await crypto.subtle.digest("SHA-256",encoder.encode(value))));}
Deno.serve(async(req:Request)=>{if(req.method!=="POST")return json({error:"Method not allowed"},405);if(!(req.headers.get("Content-Type")||"").toLowerCase().startsWith("application/json"))return json({error:"Content-Type must be application/json"},415);
 const key=req.headers.get("X-CyberBreach-Key")||"",ts=req.headers.get("X-CyberBreach-Timestamp")||"",sig=req.headers.get("X-CyberBreach-Signature")||"";
 if(!key||key.length>100||!/^\d{10}$/.test(ts))return json({error:"Missing or invalid authentication headers"},401);if(Math.abs(Math.floor(Date.now()/1000)-Number(ts))>MAX_SKEW)return json({error:"Webhook timestamp expired"},401);
 const raw=await req.text();if(encoder.encode(raw).length>MAX_BODY)return json({error:"Request body exceeds 64 KB"},413);if(!await verify(key,ts,raw,sig))return json({error:"Webhook signature verification failed"},401);
 let input:unknown;try{input=JSON.parse(raw);}catch{return json({error:"Invalid JSON"},400);}
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");if(!url||!service)return json({error:"EDR adapter is not configured"},503);
 const client=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});const {data:profile,error}=await client.rpc("get_company_workspace_edr_adapter",{p_api_key:key});if(error||!profile)return json({error:"No active EDR adapter is configured for this source"},401);
 const provider=profile.provider as EdrProvider;if(!["crowdstrike","defender","sentinelone","wazuh"].includes(provider))return json({error:"Unsupported EDR provider"},400);
 let events;try{events=normalizeEdr(provider,input);}catch{return json({error:"Provider payload could not be normalized"},400);}if(!events.length||events.length>100)return json({error:"No supported endpoint events or batch exceeds 100"},400);
 const mapping=profile.mapping_config&&typeof profile.mapping_config==="object"?profile.mapping_config as Record<string,unknown>:{};
 const readPath=(v:unknown,p:string)=>p.split(".").reduce<unknown>((c,k)=>c&&typeof c==="object"?(c as Record<string,unknown>)[k]:undefined,v);
 const fields=["externalId","eventType","severity","title","description","assetTag","occurredAt"] as const;
 events=events.map(e=>{const c={...e};for(const f of fields){const path=mapping[f];if(typeof path!=="string"||!path.trim())continue;const v=readPath(e.payload,path);if(v===undefined||v===null)continue;if(f==="severity"){const n=Number(v),s=String(v).toLowerCase();c.severity=["critical","high","severe","malicious"].includes(s)||Number.isFinite(n)&&n>=80?"p1":["medium","moderate"].includes(s)||Number.isFinite(n)&&n>=50?"p2":s==="low"||Number.isFinite(n)&&n>=20?"p3":"informational";}else if(f==="occurredAt"){const d=new Date(typeof v==="number"&&v<1e12?v*1000:v as string|number);if(Number.isFinite(d.getTime()))c.occurredAt=d.toISOString();}else if(f==="externalId")c.externalId=String(v).slice(0,160);else if(f==="eventType")c.eventType=String(v).slice(0,100);else if(f==="title")c.title=String(v).slice(0,200);else if(f==="description")c.description=String(v).slice(0,3000);else if(f==="assetTag")c.assetTag=String(v).slice(0,100);}return c;});
 const results=[];for(const e of events){const id=/^(defender|crowdstrike|sentinelone|wazuh)-\d+$/.test(e.externalId)?await hash(JSON.stringify(e.payload)):e.externalId;
 const {data,error:insertError}=await client.rpc("ingest_company_workspace_security_event",{p_api_key:key,p_external_id:id,p_event_type:e.eventType,p_severity:e.severity,p_title:e.title,p_description:e.description,p_asset_tag:e.assetTag,p_occurred_at:e.occurredAt,p_payload:{provider,normalized:true,source_payload:e.payload}});
 if(insertError){if(insertError.code==="54000")return json({error:"Event source rate limit exceeded",accepted:results.length},429);return json({error:"An endpoint event could not be stored",accepted:results.length},400);}results.push(data);}
 return json({accepted:results.length,provider,results},202);
});
