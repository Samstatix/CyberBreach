import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorkerStore} from './postgres-worker-store.mjs';
const job={id:'j',token:'t',fence:'9007199254740993'};
function fixture(responses){const calls=[];const store=createWorkerStore({query:async(sql,args)=>{calls.push({sql,args});return {rows:responses.shift()??[]}}});return {store,calls}}
test('claim preserves bigint fence as string',async()=>{const {store}=fixture([[{id:'j',session_id:'s',kind:'provision',lease_token:'t',fence_epoch:job.fence}]]);assert.equal((await store.claim()).fence,job.fence)});
test('activation rejects incomplete evidence without database write',async()=>{const {store,calls}=fixture([]);assert.equal(await store.activate(job,{}),false);assert.equal(calls.length,0)});
test('activation stops when validation transition loses lease',async()=>{const {store,calls}=fixture([[{ok:false}]]);assert.equal(await store.activate(job,{isolationVerified:true,networkPolicyVerified:true,resourceLimitsVerified:true}),false);assert.equal(calls.length,1)});
test('verified activation uses fenced transitions',async()=>{const {store,calls}=fixture([[{ok:true}],[{ok:true}]]);assert.equal(await store.activate(job,{isolationVerified:true,networkPolicyVerified:true,resourceLimitsVerified:true}),true);assert.deepEqual(calls[1].args,['j','t',job.fence,'active',true])});
test('failure passes current fencing credentials',async()=>{const {store,calls}=fixture([[{ok:true}]]);assert.equal(await store.fail(job),true);assert.deepEqual(calls[0].args,['j','t',job.fence,false])});
test('renewal rejects stale lease',async()=>{const {store}=fixture([[{ok:false}]]);assert.equal(await store.renew(job),false)});
