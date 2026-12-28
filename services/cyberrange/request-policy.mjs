// Runtime-independent request policy. Call only with a trusted authenticated principal,
// server-owned template registry and authoritative quota snapshot inside a transaction.
export function planSession({principal, templateId, templates, activeCount, now, sessionId}) {
  if (typeof principal !== 'string' || !principal.trim()) throw new Error('authentication required');
  if (typeof sessionId !== 'string' || !sessionId.trim()) throw new Error('session id required');
  if (!Number.isSafeInteger(now) || now < 0) throw new Error('invalid clock');
  if (!Number.isSafeInteger(activeCount) || activeCount < 0 || activeCount >= 1) throw new Error('quota exceeded');
  if (typeof templateId !== 'string' || !Object.hasOwn(templates, templateId)) throw new Error('unknown template');
  const t = templates[templateId];
  if (t.approved !== true || typeof t.version !== 'string' || !t.version || !/^sha256:[a-f0-9]{64}$/.test(t.digest)) throw new Error('unapproved template');
  if (!Number.isSafeInteger(t.ttlMs) || t.ttlMs < 60000 || t.ttlMs > 3600000 || !Number.isSafeInteger(now+t.ttlMs)) throw new Error('invalid lease');
  return Object.freeze({id:sessionId, owner:principal, templateId, templateVersion:t.version, templateDigest:t.digest, state:'requested', createdAt:now, updatedAt:now, expiresAt:now+t.ttlMs});
}
export function assertOwner(session, principal) {
  if (typeof principal !== 'string' || !principal || session.owner !== principal) throw new Error('session unavailable');
}
