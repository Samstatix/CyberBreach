// Trusted provider must enforce monotonic fencing and idempotency independently.
// Passing an AbortSignal is cooperative; it is not an infrastructure boundary.
export async function runOne({store,provider,heartbeatMs=15000}) {
 const job=await store.claim();
 if(!job) return 'idle';
 const controller=new AbortController();
 let timer, pending, stopped=false, lost=false;
 function lose(){lost=true;controller.abort();}
 async function renew(){
  if(lost) return false;
  if(!pending) pending=Promise.resolve().then(()=>store.renew(job)).then(ok=>{
   if(ok!==true) lose(); return !lost;
  },()=>{lose();return false;}).finally(()=>{pending=undefined});
  return pending;
 }
 function schedule(){
  if(!stopped&&!lost) timer=setTimeout(async()=>{await renew();schedule()},heartbeatMs);
 }
 async function checkLease(){
  if(!await renew()) throw new Error('lease lost');
 }
 async function complete(status){
  return await store.finish(job,true) ? status : 'lease-lost';
 }
 try {
  if(!['provision','cleanup'].includes(job.kind)) throw new Error('unknown job');
  await checkLease();
  schedule();
  const session=await store.getSession(job);
  if(!session) throw new Error('missing session');
  if(job.kind==='provision'){
   if(!['requested','provisioning','validating'].includes(session.state)){
    return await complete('skipped');
   }
   if(!await store.beginProvision(job)) throw new Error('lease or state lost');
   await checkLease();
   const handle=await provider.ensure({sessionId:session.id,templateDigest:session.templateDigest,fence:job.fence,signal:controller.signal});
   await checkLease();
   const evidence=await provider.verify(handle,{signal:controller.signal});
   if(evidence?.isolationVerified!==true||evidence?.networkPolicyVerified!==true||evidence?.resourceLimitsVerified!==true) throw new Error('runtime validation failed');
   await checkLease();
   if(!await store.activate(job,evidence)) throw new Error('activation rejected');
  }else{
   if(session.state==='terminated') return await complete('skipped');
   if(session.state!=='cleanup_pending') throw new Error('cleanup not authorized');
   await checkLease();
   await provider.revokeAndDestroy({sessionId:session.id,fence:job.fence,signal:controller.signal});
   await checkLease();
   if(await provider.verifyAbsent(session.id,{signal:controller.signal})!==true) throw new Error('cleanup not verified');
   await checkLease();
   if(!await store.terminate(job)) throw new Error('termination rejected');
  }
  if(lost) return 'lease-lost';
  return await complete('completed');
 }catch{
  if(lost) return 'lease-lost';
  // Failure of a current provision attempt schedules cleanup transactionally.
  const result=await store.fail(job);
  return result===true?'failed':'lease-lost';
 }finally{
  stopped=true;clearTimeout(timer);
  if(pending) await pending;
  controller.abort();
 }
}
