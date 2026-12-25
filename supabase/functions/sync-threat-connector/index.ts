import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigin = Deno.env.get("CONNECTOR_ALLOWED_ORIGIN") ?? "";
const cors = {
 ...(allowedOrigin ? {"Access-Control-Allow-Origin": allowedOrigin} : {}),
 "Vary": "Origin",
 "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
 "Access-Control-Allow-Methods": "POST, OPTIONS",
 "Cache-Control": "no-store",
 "X-Content-Type-Options": "nosniff",
};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
type Indicator={indicator_type:string;value:string;confidence:number;risk_score:number;tags:string[];source_reference:string;expires_at?:string};
const normalType=(v:string):string|null=>{
 const x=v.toLowerCase().replaceAll("_","-");
 if(["domain","hostname"].includes(x))return "domain";
 if(["url","uri"].includes(x))return "url";
 if(["ipv4","ipv6","ip","ip-address"].includes(x))return "ip";
 if(["sha256","filehash-sha256","sha-256"].includes(x))return "sha256";
 if(["sha1","filehash-sha1","sha-1"].includes(x))return "sha1";
 if(["md5","filehash-md5"].includes(x))return "md5";
 return null;
};
const safeDate=(v:string|undefined)=>{if(!v)return undefined;const d=new Date(v);return Number.isNaN(d.getTime())?undefined:d.toISOString();};
const boundedScore=(value:unknown,fallback:number)=>{
 if(value===null||value===undefined||value==="")return fallback;
 const score=Number(value);
 return Number.isFinite(score)?Math.max(0,Math.min(100,Math.round(score))):fallback;
};
async function fetchJson(url:string,init:RequestInit={}){
 const response=await fetch(url,{...init,redirect:"error",signal:AbortSignal.timeout(20000),headers:{"Accept":"application/json",...(init.headers||{})}});
 if(!response.ok)throw new Error("Provider returned HTTP "+response.status);
 const maxBytes=5*1024*1024;
 const declared=Number(response.headers.get("content-length")||"0");
 if(Number.isFinite(declared)&&declared>maxBytes)throw new Error("Provider response exceeded the 5 MB safety limit.");
 const reader=response.body?.getReader();
 if(!reader)throw new Error("Provider returned an empty response body.");
 const chunks:Uint8Array[]=[];let total=0;
 while(true){
  const {done,value}=await reader.read();if(done)break;
  total+=value.byteLength;
  if(total>maxBytes){await reader.cancel();throw new Error("Provider response exceeded the 5 MB safety limit.");}
  chunks.push(value);
 }
 const bytes=new Uint8Array(total);let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 try{return JSON.parse(new TextDecoder().decode(bytes));}
 catch{throw new Error("Provider returned malformed JSON.");}
}
async function collect(provider:string,trust:number):Promise<Indicator[]>{
 const out:Indicator[]=[];
 if(provider==="otx"){
  const key=Deno.env.get("OTX_API_KEY");if(!key)throw new Error("OTX_API_KEY is not configured in Edge Function secrets.");
  const data=await fetchJson("https://otx.alienvault.com/api/v1/pulses/subscribed?limit=20",{headers:{"X-OTX-API-KEY":key}});
  if(!Array.isArray(data.results))throw new Error("OTX returned an unexpected response.");
  for(const pulse of data.results){
   const pulseId=String(pulse.id||"");
   for(const i of (pulse.indicators||[])){
    const type=normalType(String(i.type||""));const value=String(i.indicator||"").trim();
    if(!type||!value)continue;
    out.push({indicator_type:type,value,confidence:Math.min(trust,70),risk_score:65,tags:Array.isArray(pulse.tags)?pulse.tags.slice(0,12).map(String):["otx"],source_reference:"https://otx.alienvault.com/pulse/"+encodeURIComponent(pulseId),expires_at:safeDate(pulse.expiration)});
    if(out.length>=500)return out;
   }
  }
 }else if(provider==="urlhaus"){
  const key=Deno.env.get("URLHAUS_AUTH_KEY");if(!key)throw new Error("URLHAUS_AUTH_KEY is not configured in Edge Function secrets.");
  const data=await fetchJson("https://urlhaus-api.abuse.ch/v1/urls/recent/",{method:"GET",headers:{"Auth-Key":key}});
  if(data.query_status && !["ok","no_results"].includes(data.query_status))throw new Error("URLhaus provider status: "+String(data.query_status));
  if(data.query_status!=="no_results"&&!Array.isArray(data.urls))throw new Error("URLhaus returned an unexpected response.");
  for(const i of (data.urls||[])){
   const value=String(i.url||"").trim();if(!value)continue;
   out.push({indicator_type:"url",value,confidence:Math.min(trust,75),risk_score:75,tags:["urlhaus",String(i.threat||"malware").toLowerCase(),...(Array.isArray(i.tags)?i.tags.slice(0,8):[])].slice(0,12),source_reference:"https://urlhaus.abuse.ch/url/"+String(i.id||"")});
   if(out.length>=500)return out;
  }
 }else if(provider==="threatfox"){
  const key=Deno.env.get("THREATFOX_AUTH_KEY");if(!key)throw new Error("THREATFOX_AUTH_KEY is not configured in Edge Function secrets.");
  const data=await fetchJson("https://threatfox-api.abuse.ch/api/v1/",{method:"POST",headers:{"Content-Type":"application/json","Auth-Key":key},body:JSON.stringify({query:"get_iocs",days:3})});
  if(data.query_status && !["ok","no_result"].includes(data.query_status))throw new Error("ThreatFox provider status: "+String(data.query_status));
  if(data.query_status!=="no_result"&&!Array.isArray(data.data))throw new Error("ThreatFox returned an unexpected response.");
  for(const i of (data.data||[])){
   const type=normalType(String(i.ioc_type||""));const value=String(i.ioc||"").trim();
   if(!type||!value)continue;
   out.push({indicator_type:type,value,confidence:Math.min(trust,boundedScore(i.confidence_level,60)),risk_score:70,tags:["threatfox",String(i.malware||"malware").toLowerCase(),String(i.threat_type||"")].filter(Boolean).slice(0,12),source_reference:"https://threatfox.abuse.ch/ioc/"+encodeURIComponent(String(i.id||"")),expires_at:safeDate(i.expiration)});
   if(out.length>=500)return out;
  }
 }else throw new Error("Unsupported provider.");
 return out;
}

Deno.serve(async(req)=>{
 const origin=req.headers.get("Origin");
 if(origin&&(!allowedOrigin||origin!==allowedOrigin))return new Response("Origin not allowed",{status:403});
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 const auth=req.headers.get("Authorization")||"";
 const bearer=auth.match(/^Bearer\s+(\S+)$/i);
 if(!bearer)return json({error:"Authentication required"},401);
 const token=bearer[1];
 const url=Deno.env.get("SUPABASE_URL");const serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!serviceKey)return json({error:"Connector service is not configured."},500);
 const userClient=createClient(url,Deno.env.get("SUPABASE_ANON_KEY")||serviceKey,{global:{headers:{Authorization:"Bearer "+token}}});
 const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
 const scheduledCall=token===serviceKey;
 const {data:userData,error:userError}=scheduledCall?{data:{user:null},error:null}:await userClient.auth.getUser(token);
 if(!scheduledCall&&(userError||!userData.user))return json({error:"Invalid session."},401);
 const contentType=(req.headers.get("Content-Type")||"").split(";")[0].trim().toLowerCase();
 if(contentType!=="application/json")return json({error:"Content-Type must be application/json."},415);
 const contentLength=Number(req.headers.get("Content-Length")||"0");
 if(Number.isFinite(contentLength)&&contentLength>4096)return json({error:"Request body exceeds 4 KB."},413);
 const bodyReader=req.body?.getReader();
 if(!bodyReader)return json({error:"A JSON request body is required."},400);
 const bodyChunks:Uint8Array[]=[];let bodyBytes=0;
 while(true){
  const {done,value}=await bodyReader.read();if(done)break;
  bodyBytes+=value.byteLength;
  if(bodyBytes>4096){await bodyReader.cancel();return json({error:"Request body exceeds 4 KB."},413);}
  bodyChunks.push(value);
 }
 const bodyBuffer=new Uint8Array(bodyBytes);let bodyOffset=0;
 for(const chunk of bodyChunks){bodyBuffer.set(chunk,bodyOffset);bodyOffset+=chunk.byteLength;}
 const rawBody=new TextDecoder().decode(bodyBuffer);
 let body:{connector_id?:string};
 try{body=JSON.parse(rawBody);}catch{return json({error:"Invalid JSON body."},400);}
 if(!body||typeof body!=="object"||Array.isArray(body)||Object.keys(body).some(k=>k!=="connector_id")||typeof body.connector_id!=="string"||! /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.connector_id))
  return json({error:"A valid connector_id is required."},400);
 const {data:connector,error:connectorError}=await admin.from("company_workspace_threat_connectors").select("id,workspace_id,provider,enabled,source_id,created_by,consecutive_failures").eq("id",body.connector_id).maybeSingle();
 if(connectorError||!connector||!connector.enabled)return json({error:"Enabled connector not found."},404);
 const actorId=scheduledCall?connector.created_by:userData.user!.id;
 const {data:membership,error:membershipError}=await admin.from("company_workspace_members").select("role").eq("workspace_id",connector.workspace_id).eq("user_id",actorId).maybeSingle();
 if(membershipError||!membership||!["owner","admin","security_lead"].includes(membership.role)){
  await admin.from("company_workspace_threat_connectors").update({
   consecutive_failures:Math.min(20,(connector.consecutive_failures||0)+1),last_sync_status:"failed",last_attempt_at:new Date().toISOString(),
   next_sync_at:new Date(Date.now()+15*60*1000).toISOString(),updated_at:new Date().toISOString()
  }).eq("id",connector.id);
  return json({error:"Connector creator no longer has workspace governance permission."},403);
 }
 const {data:source,error:sourceError}=await admin.from("company_workspace_threat_sources").select("trust_score,enabled").eq("workspace_id",connector.workspace_id).eq("id",connector.source_id).maybeSingle();
 if(sourceError||!source||!source.enabled){
  const failures=Math.min(20,(connector.consecutive_failures||0)+1);
  const delayMinutes=Math.min(1440,5*Math.pow(2,Math.min(failures-1,8)));
  await admin.from("company_workspace_threat_connectors").update({
   last_sync_status:"failed",last_attempt_at:new Date().toISOString(),consecutive_failures:failures,
   next_sync_at:new Date(Date.now()+delayMinutes*60*1000).toISOString(),updated_at:new Date().toISOString()
  }).eq("id",connector.id);
  return json({error:"Connector source is disabled or unavailable."},409);
 }
 try{
  const records=await collect(connector.provider,source.trust_score);
  const {data:result,error}=await admin.rpc("stage_company_workspace_connector_batch",{
   p_workspace_id:connector.workspace_id,p_connector_id:connector.id,p_actor_id:actorId,p_records:records
  });
  if(error)throw new Error("Secure ingestion failed: "+error.message);
  return json(result);
 }catch(e){
  const message=e instanceof Error?e.message:"Connector sync failed.";
  await admin.from("company_workspace_threat_connector_runs").insert({
   workspace_id:connector.workspace_id,connector_id:connector.id,provider:connector.provider,
   status:"failed",records_received:0,records_created_or_updated:0,records_rejected:0,
   error_summary:message.slice(0,2900),initiated_by:actorId,finished_at:new Date().toISOString()
  });
  await admin.from("company_workspace_threat_connectors").update({
   last_sync_status:"failed",last_attempt_at:new Date().toISOString(),
   consecutive_failures:Math.min(20,(connector.consecutive_failures||0)+1),
   next_sync_at:new Date(Date.now()+Math.min(24*60,5*Math.pow(2,Math.min(connector.consecutive_failures||0,8)))*60*1000).toISOString(),
   updated_at:new Date().toISOString()
  }).eq("id",connector.id);
  return json({error:message},502);
 }
});
