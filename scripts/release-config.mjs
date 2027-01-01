import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

function origin(value, label) {
  let url;
  try { url = new URL(value); } catch { throw Error(label + ' must be an HTTPS origin'); }
  assert(url.protocol === 'https:' && !url.username && !url.password &&
    url.href === url.origin + '/', label + ' must be a clean HTTPS origin');
  return url;
}

// These are public browser values. Never print candidate keys or decoded claims.
export function validate(env) {
  const endpoint = origin(env.VITE_SUPABASE_URL?.trim(), 'Supabase');
  const key = env.VITE_SUPABASE_ANON_KEY?.trim() || '';
  if (!/^sb_publishable_[A-Za-z0-9_-]{16,}$/.test(key)) {
    let claims;
    try {
      if (/^[\w-]+\.[\w-]+\.[\w-]+$/.test(key))
        claims = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString());
    } catch { /* fail closed */ }
    assert(claims?.role === 'anon', 'A public Supabase publishable or anon key is required');
    if (claims.exp != null) assert(Number.isFinite(claims.exp) && claims.exp > Date.now()/1000, 'Expired anon key');
    if (claims.ref && endpoint.hostname.endsWith('.supabase.co'))
      assert(endpoint.hostname === claims.ref + '.supabase.co', 'Supabase project mismatch');
  }
  for (const [name,value] of Object.entries(env)) {
    if (!name.startsWith('VITE_') && !name.startsWith('NEXT_PUBLIC_')) continue;
    assert(!/SERVICE_ROLE|PRIVATE_KEY|SECRET|PASSWORD/i.test(name) && !/^sb_secret_/.test(value.trim()),
      'Remove privileged settings from browser variables');
  }
  for (const key of ['VITE_SUPPORT_URL','VITE_PRIVACY_URL','VITE_TERMS_URL']) {
    const page = env[key]?.trim();
    if (!page && env.COMMERCIAL_RELEASE !== 'true') continue;
    let url;
    try { url = new URL(page); } catch { throw Error(key+' requires an HTTPS page'); }
    assert(url.protocol==='https:' && !url.username && !url.password && !url.search, key+' requires an HTTPS page without credentials or query strings');
  }
  const portal = env.VITE_CYBERBREACH_LAB_PORTAL_URL?.trim();
  if (portal) {
    let url;
    try { url = new URL(portal); } catch { throw Error('Invalid lab portal URL'); }
    assert(url.protocol === 'https:' && !url.username && !url.password, 'Lab portal must use HTTPS without credentials');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.env.COMMERCIAL_RELEASE === 'true' || process.env.VERCEL_ENV === 'production' || process.argv.includes('--required')) {
    validate(process.env);
    console.log('Public release settings passed format checks.');
  }
}
