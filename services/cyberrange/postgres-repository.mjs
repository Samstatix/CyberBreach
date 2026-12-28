// Adapter for a trusted server-side PostgreSQL client exposing query(text, values).
// Never expose the database credentials or this adapter to the browser.
export function createPostgresRepository(db) {
 return {
  async reserveApproved(owner,templateId) {
   const result=await db.query(
    'select cyberrange_private.reserve_session($1::uuid,t.id,t.version) as id from cyberrange_private.templates t where t.id=$2 and t.approved order by t.version limit 1',
    [owner,templateId]);
   if(result.rows.length!==1) throw new Error('template unavailable');
   return {id:result.rows[0].id};
  },
  async findOwned(owner,id) {
   const result=await db.query('select id,owner_id as owner,state,template_id as "templateId",expires_at as "expiresAt" from cyberrange_private.sessions where owner_id=$1::uuid and id=$2::uuid',[owner,id]);
   return result.rows[0]??null;
  },
  async cancelOwned(owner,id) {
   const result=await db.query('select cyberrange_private.cancel_session($1::uuid,$2::uuid) as accepted',[owner,id]);
   return result.rows[0]?.accepted===true;
  }
 };
}
