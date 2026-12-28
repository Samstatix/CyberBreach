// Pure lifecycle policy; not a provisioner or authorization boundary.
const transitions = Object.freeze({
  requested: ['provisioning', 'cleanup_pending'],
  provisioning: ['validating', 'cleanup_pending'],
  validating: ['active', 'cleanup_pending'],
  active: ['cleanup_pending'],
  cleanup_pending: ['terminated'],
  terminated: []
});
export function transition(session, next, now, evidence = {}) {
  if (!Object.hasOwn(transitions, session.state) || !transitions[session.state].includes(next)) throw new Error('invalid transition');
  if (!Number.isSafeInteger(now) || !Number.isSafeInteger(session.expiresAt)) throw new Error('invalid timestamp');
  if (now >= session.expiresAt && next !== 'cleanup_pending' && next !== 'terminated') throw new Error('session expired');
  if (next === 'active' && (evidence.isolationVerified !== true || evidence.networkPolicyVerified !== true || evidence.resourceLimitsVerified !== true)) throw new Error('validation required');
  if (next === 'terminated' && evidence.cleanupVerified !== true) throw new Error('cleanup required');
  return {...session, state: next, updatedAt: now};
}
export function needsCleanup(session, now) {
  return session.state === 'cleanup_pending' || (session.state !== 'terminated' && now >= session.expiresAt);
}
