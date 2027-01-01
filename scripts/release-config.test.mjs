import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validate,checkRelease,requiredEvidence} from './release-config.mjs';
const jwt = claims => 'header.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.signature';
const good = {VITE_SUPABASE_URL:'https://training.supabase.co',VITE_SUPABASE_ANON_KEY:'sb_publishable_'+'a'.repeat(25)};
test('public key formats',()=>{
  validate(good);
  validate({...good,VITE_SUPABASE_ANON_KEY:jwt({role:'anon',ref:'training'})});
});
test('reject broken or privileged production settings without disclosing values',()=>{
  for (const change of [
    {VITE_SUPABASE_URL:''},{VITE_SUPABASE_URL:'http://example.org'},
    {VITE_SUPABASE_URL:'https://user:pass@example.org'},
    {VITE_SUPABASE_ANON_KEY:''},{VITE_SUPABASE_ANON_KEY:'sb_secret_example'},
    ...[{role:'anon',exp:1},{role:'service_role'},{role:'anon',ref:'other'}].map(c=>({VITE_SUPABASE_ANON_KEY:jwt(c)})),
    {VITE_SERVICE_ROLE_KEY:'private'},{VITE_CYBERBREACH_LAB_PORTAL_URL:'http://example.org'}
  ]) assert.throws(()=>validate({...good,...change}),err=>!err.message.includes('sb_secret_example'));
});

test('commercial builds require public help and policy links',()=>{
  const release={...good,COMMERCIAL_RELEASE:'true',VITE_SUPPORT_URL:'https://example.org/help',
    VITE_PRIVACY_URL:'https://example.org/privacy',VITE_TERMS_URL:'https://example.org/terms'};
  validate(release);
  for(const key of ['VITE_SUPPORT_URL','VITE_PRIVACY_URL','VITE_TERMS_URL']){
    for(const bad of ['', 'http://example.org', 'https://username@example.org', 'https://example.org/?token=bad'])
      assert.throws(()=>validate({...release,[key]:bad}));
  }
});

const now=Date.parse('2027-01-01T12:00:00Z');
const production={
  ...good,VERCEL:'1',VERCEL_ENV:'production',VERCEL_GIT_COMMIT_SHA:'a'.repeat(40),
  VITE_SUPPORT_URL:'https://example.org/help',VITE_PRIVACY_URL:'https://example.org/privacy',
  VITE_TERMS_URL:'https://example.org/terms'
};
const record={
  commit:production.VERCEL_GIT_COMMIT_SHA,supabaseOrigin:good.VITE_SUPABASE_URL,
  reviewer:'fixture', decision:'approved', approvedAt:'2027-01-01T09:00:00Z', expiresAt:'2027-01-01T17:00:00Z',
  checks:Object.fromEntries(requiredEvidence.map(k=>[k,{status:'passed',url:'https://example.org/review/'+k}]))
};
function check(overrides={},changes={}){
  checkRelease({...production,CYBERBREACH_RELEASE_RECORD:JSON.stringify({...record,...changes}),...overrides},now);
}
test('production requires matching approval even if commercial marker is absent or false',()=>{
  check();
  assert.throws(()=>checkRelease(production,now),/record/);
  assert.throws(()=>check({COMMERCIAL_RELEASE:'false',VITE_PRIVACY_URL:''}),/PRIVACY/);
  assert.throws(()=>check({VERCEL_ENV:''}),/environment/);
  assert.throws(()=>check({VERCEL_GIT_COMMIT_SHA:'b'.repeat(40)}),/commit/);
  assert.throws(()=>check({VITE_SUPABASE_URL:'https://another.supabase.co'}),/database/);
  for (const edit of [{decision:'pending'},{reviewer:''},{approvedAt:'2027-01-02T00:00:00Z'},
    {expiresAt:'2027-01-01T12:00:00Z'},{expiresAt:'invalid'}])assert.throws(()=>check({},edit));
});
test('each required evidence item must have an explicit pass and private reference',()=>{
  for(const key of requiredEvidence){
    for(const item of [null,{status:'failed',url:'https://example.org/report'},
      {status:'passed',url:'https://example.org/data?token=test'}]){
      assert.throws(()=>check({},{checks:{...record.checks,[key]:item}}),new RegExp(key));
    }
  }
});
test('demo and preview remain available but reject privileged public JWTs',()=>{
  checkRelease({});
  checkRelease({VERCEL:'1',VERCEL_ENV:'preview'});
  const value=jwt({role:'service_role'});
  assert.throws(()=>checkRelease({VITE_OTHER:value}),e=>e.message.includes('privileged')&&!e.message.includes(value));
  assert.throws(()=>checkRelease({COMMERCIAL_RELEASE:'tru'}));
});
