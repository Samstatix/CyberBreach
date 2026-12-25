# Phase 26 — Threat Actor Intelligence & Campaign Tracking

## Objective
Build workspace-scoped threat actor profiles and evidence-led campaign investigations on top of the Phase 25 automated threat intelligence and IOC provenance layer.

## Data model
- `company_workspace_threat_actors`: actor/cluster profiles, aliases, category, motivation, sophistication, analyst summary, confidence and lifecycle status.
- `company_workspace_threat_campaigns`: campaign hypothesis, status, time bounds, optional actor association, attribution confidence and explicit rationale.
- `company_workspace_threat_campaign_indicators`: workspace-scoped links to existing IOC records, with relationship type, confidence and analyst evidence note.
- `company_workspace_threat_campaign_techniques`: ATT&CK technique IDs, tactic/name metadata, confidence and evidence note.
- `company_workspace_threat_campaign_events`: timestamped campaign observations and source references, optionally linked to an IOC.

Every relationship is tenant-scoped through composite workspace foreign keys. Actor attribution is not inferred from indicator overlap. A campaign can remain unattributed, and attribution strength is explicitly an analyst assessment with a rationale.

## User experience
- Company workspace route: `/company/threat-actors`.
- Actor register and campaign register.
- Create actor profiles and campaigns.
- Link existing workspace IOCs using a typed relationship (infrastructure, delivery, payload, callback, observed, associated or benign context).
- Map ATT&CK techniques with confidence and evidence notes.
- Add chronological observations, including optional linked indicators and source references.
- Update campaign lifecycle and attribution assessment with an audit event.
- Existing IOC library links to the new workbench.

## Security
- RLS is enabled on all five new tables; direct browser table access is revoked.
- Read RPC requires authenticated workspace membership in owner/admin/security_lead/analyst/auditor roles.
- Write RPCs require owner/admin/security_lead/analyst membership.
- Every mutation verifies the workspace membership from the current auth identity and writes to the workspace audit log, including IOC and ATT&CK relationship changes.
- Composite foreign keys prevent linking an actor, campaign or indicator across workspaces.
- No external threat actor attribution, live enrichment, automated blocking or response is performed.

## Analyst safeguards
- Actor profiles represent tracked entities or clusters, not confirmed identities.
- Campaigns are hypotheses until evidence supports stronger conclusions.
- Attribution levels are unassessed, possible, moderate or strong; assessed levels require a rationale of at least 20 characters and nonzero confidence.
- Campaign creation and updates enforce the same attribution rule in the database, not only in the browser.
- IOC and ATT&CK relationship links require an evidence note of at least 8 characters; confidence is recorded separately.
- Indicator and technique relationships carry their own confidence and evidence notes.
- Benign context is an explicit indicator relationship to reduce confirmation bias.
- ATT&CK technique IDs are syntactically validated; the analyst supplies the technique description and mapping evidence.

## Migration integrity
- The campaign update RPC uses a correctly dollar-quoted PL/pgSQL function body terminator (`end;$;`).
- A regression test checks the function terminator to prevent recurrence.
- The verification script performs fail-fast checks before emitting diagnostic summaries.

## Deployment sequence
1. Merge and deploy Phase 25 before Phase 26; Phase 25 creates the IOC history/provenance foundation.
2. Apply `202612230009_threat_actor_campaign_intelligence.sql`.
3. Deploy the web application containing the new route.
4. Verify role boundaries, workspace isolation, composite relationship constraints, campaign updates and timeline insertion.
5. Run `supabase/verification/032_threat_actor_campaign_tracking.sql`; it fails fast if table RLS, direct table grants, RPC execution grants, fixed function search paths or workspace foreign keys do not meet the expected security contract.
6. Confirm CI, production build and Vercel preview before merge.

## Out of scope
- Automatic actor attribution or claims that a campaign is operated by a named group.
- External vendor API lookups, DNS/WHOIS/reputation queries or scraping.
- Automatic containment, blocking, quarantine or response actions.
- STIX/TAXII import/export (candidate for a later phase).
