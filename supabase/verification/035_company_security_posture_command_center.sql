-- Phase 99 security posture RPC verification.
select has_function_privilege('anon','public.get_company_workspace_security_posture(uuid)','execute') as anon_can_execute,has_function_privilege('authenticated','public.get_company_workspace_security_posture(uuid)','execute') as authenticated_can_execute,has_function_privilege('service_role','public.get_company_workspace_security_posture(uuid)','execute') as service_role_can_execute;
-- Expected: anon denied, authenticated allowed. RPC performs workspace membership/role check and returns aggregates only.
