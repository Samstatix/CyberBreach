import test from 'node:test';
import assert from 'node:assert/strict';
import {supervise} from './supervisor.mjs';
function fixture(){
 const controller=new AbortController();
 const statuses=[];
 const noop=async()=>true;
 const store={claim:async()=>null,getSession:noop,beginProvision:noop,activate:noop,terminate:noop,finish:noop,fail:noop,renew:noop,reconcile:noop};
 const provider={ensure:noop,verify:noop,revokeAndDestroy:noop,verifyAbsent:noop};
 return {store,provider,signal:controller.signal,onStatus:async status=>{statuses.push(status);controller.abort()},statuses};
}
test('reconciles before claiming work',async()=>{
 const f=fixture(), calls=[];
 f.store.reconcile=async()=>{calls.push('reconcile')};
 f.store.claim=async()=>{calls.push('claim');return null};
 await supervise(f);assert.deepEqual(calls,['reconcile','claim']);assert.deepEqual(f.statuses,['idle']);
});
test('reports database failure without leaking backend errors',async()=>{
 const f=fixture();f.store.reconcile=async()=>{throw new Error('private backend detail')};
 await supervise(f);assert.deepEqual(f.statuses,['worker-error']);
});
test('refuses to start with incomplete provider',async()=>{
 const f=fixture();await assert.rejects(supervise({...f,provider:{}}),/runtime provider incomplete/);
});
