-- Run as the Supabase database owner after migration 014.
do $$
declare
  v_name text;
begin
  foreach v_name in array array[
    'company_workspaces',
    'company_workspace_members',
    'company_workspace_invitations',
    'company_workspace_audit_log'
  ] loop
    if not exists (
      select 1 from pg_class
      where oid = format('public.%I',v_name)::regclass and relrowsecurity
    ) then
      raise exception 'RLS must be enabled on public.%',v_name;
    end if;
    if has_table_privilege('anon',format('public.%I',v_name),'SELECT')
       or has_table_privilege('authenticated',format('public.%I',v_name),'SELECT')
       or has_table_privilege('authenticated',format('public.%I',v_name),'INSERT')
       or has_table_privilege('authenticated',format('public.%I',v_name),'UPDATE')
       or has_table_privilege('authenticated',format('public.%I',v_name),'DELETE') then
      raise exception 'Browser roles must not access public.% directly',v_name;
    end if;
  end loop;

  if has_function_privilege('anon','public.create_company_workspace(text,text,text)','EXECUTE')
     or not has_function_privilege('authenticated','public.create_company_workspace(text,text,text)','EXECUTE')
     or has_function_privilege('anon','public.create_company_invitation(uuid,text,text)','EXECUTE')
     or not has_function_privilege('authenticated','public.create_company_invitation(uuid,text,text)','EXECUTE')
     or has_function_privilege('anon','public.accept_company_invitation(text)','EXECUTE')
     or not has_function_privilege('authenticated','public.accept_company_invitation(text)','EXECUTE')
     or has_function_privilege('anon','public.get_company_workspace_audit(uuid,integer)','EXECUTE')
     or not has_function_privilege('authenticated','public.get_company_workspace_audit(uuid,integer)','EXECUTE')
     or has_function_privilege('anon','public.get_company_workspace_members(uuid)','EXECUTE')
     or not has_function_privilege('authenticated','public.get_company_workspace_members(uuid)','EXECUTE')
     or has_function_privilege('anon','public.transfer_company_workspace_ownership(uuid,uuid)','EXECUTE')
     or not has_function_privilege('authenticated','public.transfer_company_workspace_ownership(uuid,uuid)','EXECUTE') then
    raise exception 'Company workspace RPCs must be authenticated-only';
  end if;

  if has_sequence_privilege('authenticated','public.company_workspace_audit_log_id_seq','USAGE')
     or has_sequence_privilege('authenticated','public.company_workspace_audit_log_id_seq','SELECT')
     or has_sequence_privilege('anon','public.company_workspace_audit_log_id_seq','USAGE') then
    raise exception 'Browser roles must not access the company audit sequence';
  end if;

  if position('auth.uid()' in lower(pg_get_functiondef('public.create_company_workspace(text,text,text)'::regprocedure)))=0
     or position('only the current workspace owner' in lower(pg_get_functiondef('public.transfer_company_workspace_ownership(uuid,uuid)'::regprocedure)))=0
     or position('extensions.digest' in lower(pg_get_functiondef('public.create_company_invitation(uuid,text,text)'::regprocedure)))=0
     or position('v_email<>v_invite.email' in lower(pg_get_functiondef('public.accept_company_invitation(text)'::regprocedure)))=0 then
    raise exception 'Workspace identity, invitation hashing or email binding checks are missing';
  end if;
end;
$$;
select 'Company workspace RLS, privilege, invitation and RPC checks passed.' as result;
