import test from 'node:test';
import assert from 'node:assert/strict';
import {runOne} from './worker.mjs';
function fixture(kind='provision',state='requested'){
 const calls=[]; const job={kind,fence:1}; const session={id:'s',state,templateDigest:'digest'};
 const store={claim:async()=>job,renew:async()=>true,getSession:async()=>session,beginProvision:async()=>true,activate:async()=>{calls.push('activate');return true},terminate:async()=>{calls.push('terminate');return true},finish:async()=>true,fail:async()=>{calls.push('fail');return true}};
 const provider={ensure:async()=>{calls.push('ensure');return 'h'},verify:async()=>({isolationVerified:true,networkPolicyVerified:true,resourceLimitsVerified:true}),revokeAndDestroy:async()=>{calls.push('destroy')},verifyAbsent:async()=>true};
 return {store,provider,calls};
}
test('idle worker',async()=>assert.equal(await runOne({store:{claim:async()=>null}}),'idle'));
test('verified provisioning',async()=>{const f=fixture();assert.equal(await runOne(f),'completed');assert.deepEqual(f.calls,['ensure','activate'])});
test('unverified isolation fails closed',async()=>{const f=fixture();f.provider.verify=async()=>({isolationVerified:true});assert.equal(await runOne(f),'failed');assert.deepEqual(f.calls,['ensure','fail'])});
test('cancelled provisioning is skipped',async()=>{const f=fixture('provision','cleanup_pending');assert.equal(await runOne(f),'skipped');assert.deepEqual(f.calls,[])});
test('lost lease prevents provisioning',async()=>{const f=fixture();f.store.beginProvision=async()=>false;assert.equal(await runOne(f),'failed');assert.deepEqual(f.calls,['fail'])});
test('cleanup requires absence verification',async()=>{const f=fixture('cleanup','cleanup_pending');f.provider.verifyAbsent=async()=>false;assert.equal(await runOne(f),'failed');assert.deepEqual(f.calls,['destroy','fail'])});
test('verified cleanup terminates',async()=>{const f=fixture('cleanup','cleanup_pending');assert.equal(await runOne(f),'completed');assert.deepEqual(f.calls,['destroy','terminate'])});

test('lost renewal cooperatively aborts provider and prevents activation',async()=>{
 const f=fixture();let count=0;
 f.store.renew=async()=>++count<3;
 f.provider.ensure=async({signal})=>{callsNoop();await new Promise(resolve=>{if(signal.aborted)resolve();else signal.addEventListener('abort',resolve,{once:true})});return 'h'};
 function callsNoop(){f.calls.push('ensure')}
 assert.equal(await runOne({...f,heartbeatMs:5}),'lease-lost');
 assert.deepEqual(f.calls,['ensure']);
});
test('skipped work reports rejected completion',async()=>{const f=fixture('provision','cleanup_pending');f.store.finish=async()=>false;assert.equal(await runOne(f),'lease-lost')});
