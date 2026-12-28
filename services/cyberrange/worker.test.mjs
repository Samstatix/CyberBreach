import test from 'node:test';
import assert from 'node:assert/strict';
import {runOne} from './worker.mjs';
function fixture(kind='provision',state='requested'){
 const calls=[]; const job={kind,fence:1}; const session={id:'s',state,templateDigest:'digest'};
 const store={claim:async()=>job,getSession:async()=>session,beginProvision:async()=>true,activate:async()=>{calls.push('activate');return true},terminate:async()=>{calls.push('terminate');return true},finish:async()=>true,fail:async()=>{calls.push('fail')}};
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
