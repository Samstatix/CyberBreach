import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validate} from './release-config.mjs';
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
