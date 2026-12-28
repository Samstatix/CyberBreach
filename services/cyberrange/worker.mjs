// Worker contract. Provider must enforce fencing and idempotency externally.
// Store methods must atomically check current lease and session state.
export async function runOne({store,provider}) {
 const job=await store.claim();
 if(!job) return 'idle';
 try {
  if(!['provision','cleanup'].includes(job.kind)) throw new Error('unknown job');
  const session=await store.getSession(job);
  if(!session) throw new Error('missing session');
  if(job.kind==='provision'){
   if(!['requested','provisioning','validating'].includes(session.state)){
    await store.finish(job,true); return 'skipped';
   }
   if(!await store.beginProvision(job)) throw new Error('lease or state lost');
   const handle=await provider.ensure({sessionId:session.id,templateDigest:session.templateDigest,fence:job.fence});
   const evidence=await provider.verify(handle);
   if(evidence?.isolationVerified!==true||evidence?.networkPolicyVerified!==true||evidence?.resourceLimitsVerified!==true) throw new Error('runtime validation failed');
   if(!await store.activate(job,evidence)) throw new Error('activation rejected');
  }else{
   if(session.state==='terminated'){await store.finish(job,true);return 'skipped';}
   if(session.state!=='cleanup_pending') throw new Error('cleanup not authorized');
   await provider.revokeAndDestroy({sessionId:session.id,fence:job.fence});
   if(await provider.verifyAbsent(session.id)!==true) throw new Error('cleanup not verified');
   if(!await store.terminate(job)) throw new Error('termination rejected');
  }
  if(!await store.finish(job,true)) return 'lease-lost';
  return 'completed';
 }catch{
  // Failure handling must atomically schedule cleanup for failed provisioning
  // and preserve quota until verified teardown. No raw provider errors exposed.
  await store.fail(job);
  return 'failed';
 }
}
