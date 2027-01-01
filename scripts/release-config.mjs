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
  validatePublicValues(env);
  for (const key of ['VITE_SUPPORT_URL','VITE_PRIVACY_URL','VITE_TERMS_URL']) {
    const page = env[key]?.trim();
    if (!page && !isRelease(env)) continue;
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

export function validatePublicValues(env) {
  for (const [name,value] of Object.entries(env)) {
    if (!name.startsWith('VITE_') && !name.startsWith('NEXT_PUBLIC_')) continue;
    if (typeof value!=='string') continue;
    let privileged=false;
    const token=value.trim();
    if (/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) {
      try {
        const claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString());
        privileged=claims?.role==='service_role' || claims?.role==='supabase_admin';
      } catch { /* Not a JSON payload. */ }
    }
    assert(!privileged && !/SERVICE_ROLE|PRIVATE_KEY|SECRET|PASSWORD/i.test(name) && !/^sb_secret_/.test(token),
      'Remove privileged settings from browser variables');
  }
}

function isRelease(env) {
  return env.VERCEL_ENV==='production' || env.COMMERCIAL_RELEASE==='true';
}

export const requiredEvidence=[
  'migrations','tenantIsolation','privateScoring','cyroOrigin','modelAvailability',
  'rateLimits','stagingSmoke','recovery','accessibility','curriculum','support','securityReview'
];

function evidencePage(value) {
  try {
    const url=new URL(value);
    return url.protocol==='https:' && !url.search && !url.username && !url.password &&
      url.pathname!=='/' && !['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  } catch { return false; }
}

// Validate the supplied release record, never fetch private evidence or log the JSON.
// Only protected deployment operators should be able to set this variable.
export function checkRelease(env,now=Date.now()) {
  validatePublicValues(env);
  if (env.VERCEL==='1' && !['production','preview','development'].includes(env.VERCEL_ENV))
    throw Error('Missing or unknown Vercel build environment');
  if (env.COMMERCIAL_RELEASE!=null && !['true','false'].includes(env.COMMERCIAL_RELEASE))
    throw Error('COMMERCIAL_RELEASE must be true or false');
  if (!isRelease(env)) return;
  validate(env);
  const commit=env.VERCEL_GIT_COMMIT_SHA || env.RELEASE_COMMIT;
  assert(/^[a-f0-9]{40}$/.test(commit||''),'A full release commit is required');
  let record;
  try { record=JSON.parse(env.CYBERBREACH_RELEASE_RECORD); }
  catch { throw Error('Missing or invalid protected release record'); }
  assert(record?.commit===commit,'Release record does not match the build commit');
  assert(record.supabaseOrigin===new URL(env.VITE_SUPABASE_URL).origin,'Release record targets another database');
  assert(record.decision==='approved' && typeof record.reviewer==='string' && record.reviewer.trim(),
    'Release review is incomplete');
  const approved=Date.parse(record.approvedAt);
  const expires=Date.parse(record.expiresAt);
  assert(approved<=now && now<expires,'Release approval is not current');
  for (const key of requiredEvidence) {
    const check=record.checks?.[key];
    assert(check?.status==='passed' && evidencePage(check.url),'Missing passing release evidence for '+key);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  checkRelease(process.argv.includes('--required') ? {...process.env,COMMERCIAL_RELEASE:'true'} : process.env);
  if (isRelease(process.env) || process.argv.includes('--required'))
    console.log('Release record and public settings passed structural validation.');
}
