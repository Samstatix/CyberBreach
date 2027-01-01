import test from 'node:test';
import assert from 'node:assert/strict';
import {createSessionApi} from './session-api.mjs';
function fixture(){
 const calls=[];
 const api=createSessionApi({authenticate:async t=>t==='valid'?{id:'alice'}:null,repository:{
 reserveApproved:async (...a)=>{calls.push(a);return 'session-1'},
 findOwned:async (owner,id)=>({id,owner:id==='foreign'?'bob':owner,state:'active',templateId:'soc',expiresAt:100,secret:'hidden'}),
 cancelOwned:async (...a)=>{calls.push(a);return a[1]==='own'}
 }});
 return {api,calls};
}
test('identity derived from token',async()=>{const {api,calls}=fixture();assert.equal(await api.request('valid',{templateId:'soc'}),'session-1');assert.deepEqual(calls,[['alice','soc']])});
test('reject unauthenticated request',async()=>{const {api,calls}=fixture();await assert.rejects(api.request('bad',{templateId:'soc'}));assert.equal(calls.length,0)});
test('reject client supplied owner or runtime fields',async()=>{const {api}=fixture();for(const body of [{templateId:'soc',owner:'bob'},{templateId:'soc',image:'latest'},{templateId:'../soc'},null])await assert.rejects(api.request('valid',body))});
test('read strips private fields and rejects foreign owner',async()=>{const {api}=fixture();assert.equal(Object.hasOwn(await api.read('valid','own'),'secret'),false);await assert.rejects(api.read('valid','foreign'))});
test('cancel uses authenticated owner',async()=>{const {api,calls}=fixture();assert.deepEqual(await api.cancel('valid','own'),{accepted:true});assert.deepEqual(await api.cancel('valid','foreign'),{accepted:false});assert.deepEqual(calls,[['alice','own'],['alice','foreign']])});
