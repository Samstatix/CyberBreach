import {createClient} from "https://esm.sh/@supabase/supabase-js@2";

const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json"}});
Deno.serve(async(req)=>{
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 const url=Deno.env.get("SUPABASE_URL");
 const serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 const token=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
 if(!url||!serviceKey)return json({error:"Scheduler service is not configured."},500);
 if(!token||token!==serviceKey)return json({error:"Service role authentication required."},401);
 const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:claimed,error:claimError}=await admin.rpc("claim_due_company_workspace_threat_connectors",{p_limit:5});
 if(claimError)return json({error:"Could not claim due connectors.",detail:claimError.message},500);
 const connectors=(claimed||[]) as Array<{id:string;workspace_id:string;provider:string;created_by:string}>;
 const results:Array<{connector_id:string;provider:string;status:string;detail?:string}>=[];
 for(const connector of connectors){
  try{
   const response=await fetch(url+"/functions/v1/sync-threat-connector",{
    method:"POST",
    headers:{"Content-Type":"application/json","apikey":serviceKey,"Authorization":"Bearer "+serviceKey},
    body:JSON.stringify({connector_id:connector.id}),
    signal:AbortSignal.timeout(45000)
   });
   const result=await response.json().catch(()=>({error:"Connector returned a non-JSON response."}));
   if(!response.ok||result.error){
    results.push({connector_id:connector.id,provider:connector.provider,status:"failed",detail:String(result.error||"Sync failed.").slice(0,500)});
   }else{
    results.push({connector_id:connector.id,provider:connector.provider,status:String(result.status||"completed")});
   }
  }catch(error){
   const detail=error instanceof Error?error.message:"Unknown scheduler error";
   const {data:row}=await admin.from("company_workspace_threat_connectors").select("consecutive_failures").eq("id",connector.id).maybeSingle();
   const failures=Math.min(20,(row?.consecutive_failures||0)+1);
   const delayMinutes=Math.min(1440,5*Math.pow(2,Math.min(failures-1,8)));
   await admin.from("company_workspace_threat_connectors").update({
    last_sync_status:"failed",last_attempt_at:new Date().toISOString(),consecutive_failures:failures,
    next_sync_at:new Date(Date.now()+delayMinutes*60*1000).toISOString(),updated_at:new Date().toISOString()
   }).eq("id",connector.id);
   results.push({connector_id:connector.id,provider:connector.provider,status:"failed",detail:detail.slice(0,500)});
  }
 }
 return json({claimed:connectors.length,completed:results.filter(r=>r.status==="completed").length,
  partial:results.filter(r=>r.status==="partial").length,failed:results.filter(r=>r.status==="failed").length,results});
});
