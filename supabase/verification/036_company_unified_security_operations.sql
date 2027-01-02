-- Phase 100 unified operations overview verification.
select has_function_privilege('anon','public.get_company_workspace_operations_overview(uuid)','execute') as anon_can_execute,has_function_privilege('authenticated','public.get_company_workspace_operations_overview(uuid)','execute') as authenticated_can_execute;
-- Expected: anon denied, authenticated allowed. RPC checks workspace membership and returns bounded queues only.
