// Transport-independent API adapter. Authentication and persistence are injected
// trusted server dependencies; never instantiate this in the browser.
export function createSessionApi({authenticate, repository}) {
  async function principal(token) {
    if (typeof token !== 'string' || !token.trim()) throw new Error('authentication required');
    const identity = await authenticate(token);
    if (!identity || typeof identity.id !== 'string' || !identity.id.trim()) throw new Error('authentication required');
    return identity.id;
  }
  return Object.freeze({
    async request(token, body) {
      const owner = await principal(token);
      if (!body || typeof body !== 'object' || Array.isArray(body) ||
          Object.keys(body).length !== 1 || !Object.hasOwn(body,'templateId') ||
          typeof body.templateId !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(body.templateId)) throw new Error('invalid request');
      // Repository must resolve the approved version and reserve quota atomically.
      return repository.reserveApproved(owner, body.templateId);
    },
    async read(token, id) {
      const owner = await principal(token);
      if (typeof id !== 'string' || !id) throw new Error('session unavailable');
      const session = await repository.findOwned(owner,id);
      if (!session || session.owner !== owner) throw new Error('session unavailable');
      return {id:session.id,state:session.state,templateId:session.templateId,expiresAt:session.expiresAt};
    },
    async cancel(token,id) {
      const owner = await principal(token);
      if (typeof id !== 'string' || !id) throw new Error('session unavailable');
      // Must be a single owner-scoped conditional update.
      return {accepted:await repository.cancelOwned(owner,id) === true};
    }
  });
}
