// Trusted PostgreSQL worker adapter. Requires SQL modules 001–009.
// No runtime credentials or learner-facing access.
export function createWorkerStore(db){
 const query=async(sql,args=[]) => (await db.query(sql,args)).rows;
 const args=j=>[j.id,j.token,j.fence];
 const transition=async(j,state,verified=false)=>(await query('select cyberrange_private.fenced_transition($1::uuid,$2::uuid,$3::bigint,$4,$5) as ok',[...args(j),state,verified]))[0]?.ok===true;
 const finish=async(j,success)=>(await query('select cyberrange_private.finish_fenced_job($1::uuid,$2::uuid,$3::bigint,$4) as ok',[...args(j),success]))[0]?.ok===true;
 return {
  async reconcile(){ await query('select cyberrange_private.reconcile_jobs()'); },
  async claim(){const [j]=await query('select * from cyberrange_private.claim_fenced_job()');return j?{id:j.id,sessionId:j.session_id,kind:j.kind,token:j.lease_token,fence:String(j.fence_epoch)}:null},
  async getSession(j){return (await query('select s.id,s.state,t.digest as "templateDigest" from cyberrange_private.sessions s join cyberrange_private.templates t on (t.id,t.version)=(s.template_id,s.template_version) join cyberrange_private.jobs j on j.session_id=s.id where j.id=$1::uuid and j.lease_token=$2::uuid and j.fence_epoch=$3::bigint and s.fence_epoch=$3::bigint and j.state=\'leased\' and j.lease_until>clock_timestamp()',args(j)))[0]??null},
  beginProvision:j=>transition(j,'provisioning'),
  async activate(j,evidence){if(evidence?.isolationVerified!==true||evidence?.networkPolicyVerified!==true||evidence?.resourceLimitsVerified!==true)return false;return await transition(j,'validating')&&await transition(j,'active',true)},
  terminate:j=>transition(j,'terminated',true),
  finish,
  fail:j=>finish(j,false),
  async renew(j){return (await query('select cyberrange_private.renew_fenced_job($1::uuid,$2::uuid,$3::bigint) as ok',args(j)))[0]?.ok===true}
 };
}
