-- CyberBreach Phase 100: unified, read-only security operations overview.
create or replace function public.get_company_workspace_operations_overview(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare
 v_user uuid:=auth.uid();v_role text;
 v_open_incidents integer;v_p1_incidents integer;v_open_alerts integer;v_p1_alerts integer;
 v_pending_playbooks integer;v_active_playbooks integer;v_pending_exceptions integer;
 v_sources_active integer;v_sources_recent integer;v_sources_stale integer;v_sources_never integer;
 v_siem_integrations integer;v_edr_integrations integer;v_events24 integer;
 v_recent_alerts jsonb;v_recent_incidents jsonb;v_pending_runs jsonb;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;

 select count(*) filter(where status<>'closed')::integer,count(*) filter(where severity='p1' and status<>'closed')::integer
 into v_open_incidents,v_p1_incidents from public.company_workspace_incidents where workspace_id=p_workspace_id;
 select count(*) filter(where status not in ('resolved','false-positive'))::integer,count(*) filter(where severity='p1' and status not in ('resolved','false-positive'))::integer
 into v_open_alerts,v_p1_alerts from public.company_workspace_alerts where workspace_id=p_workspace_id;
 select count(*) filter(where status='pending_approval')::integer into v_pending_playbooks from public.company_workspace_playbook_runs where workspace_id=p_workspace_id;
 select count(*)::integer into v_active_playbooks from public.company_workspace_response_playbooks where workspace_id=p_workspace_id and enabled;
 select count(*)::integer into v_pending_exceptions from public.company_workspace_security_exceptions where workspace_id=p_workspace_id and status='pending_approval';
 select count(*) filter(where enabled and revoked_at is null)::integer,
 count(*) filter(where enabled and revoked_at is null and last_received_at>=now()-interval '24 hours')::integer,
 count(*) filter(where enabled and revoked_at is null and last_received_at<now()-interval '24 hours')::integer,
 count(*) filter(where enabled and revoked_at is null and last_received_at is null)::integer
 into v_sources_active,v_sources_recent,v_sources_stale,v_sources_never from public.company_workspace_event_sources where workspace_id=p_workspace_id;
 select
  (select count(*)::integer from public.company_workspace_siem_integrations i join public.company_workspace_event_sources s on s.workspace_id=i.workspace_id and s.id=i.source_id where i.workspace_id=p_workspace_id and i.enabled and s.enabled and s.revoked_at is null),
  (select count(*)::integer from public.company_workspace_edr_integrations i join public.company_workspace_event_sources s on s.workspace_id=i.workspace_id and s.id=i.source_id where i.workspace_id=p_workspace_id and i.enabled and s.enabled and s.revoked_at is null)
 into v_siem_integrations,v_edr_integrations;
 select count(*)::integer into v_events24 from public.company_workspace_security_events where workspace_id=p_workspace_id and received_at>=now()-interval '24 hours';

 select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'alert_key',q.alert_key,'title',q.title,'severity',q.severity,'status',q.status,'source',q.source,'observed_at',q.observed_at) order by case q.severity when 'p1' then 1 when 'p2' then 2 when 'p3' then 3 else 4 end,q.observed_at desc),'[]'::jsonb)
 into v_recent_alerts from (select id,alert_key,title,severity,status,source,observed_at from public.company_workspace_alerts where workspace_id=p_workspace_id and status not in ('resolved','false-positive') order by case severity when 'p1' then 1 when 'p2' then 2 when 'p3' then 3 else 4 end,observed_at desc limit 5) q;
 select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'case_key',q.case_key,'title',q.title,'severity',q.severity,'status',q.status,'updated_at',q.updated_at) order by case q.severity when 'p1' then 1 when 'p2' then 2 when 'p3' then 3 else 4 end,q.updated_at desc),'[]'::jsonb)
 into v_recent_incidents from (select id,case_key,title,severity,status,updated_at from public.company_workspace_incidents where workspace_id=p_workspace_id and status<>'closed' order by case severity when 'p1' then 1 when 'p2' then 2 when 'p3' then 3 else 4 end,updated_at desc limit 5) q;
 select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'status',q.status,'requested_at',q.requested_at,'playbook_name',q.playbook_snapshot->>'name','alert_id',q.alert_id) order by q.requested_at),'[]'::jsonb)
 into v_pending_runs from (select id,status,requested_at,playbook_snapshot,alert_id from public.company_workspace_playbook_runs where workspace_id=p_workspace_id and status='pending_approval' order by requested_at limit 5) q;

 v_result:=jsonb_build_object(
 'workspace_id',p_workspace_id,'generated_at',now(),
 'incidents',jsonb_build_object('open',v_open_incidents,'p1',v_p1_incidents,'recent',v_recent_incidents),
 'alerts',jsonb_build_object('open',v_open_alerts,'p1',v_p1_alerts,'recent',v_recent_alerts),
 'response',jsonb_build_object('pending_approval',v_pending_playbooks,'enabled_playbooks',v_active_playbooks,'pending_runs',v_pending_runs,'pending_exceptions',v_pending_exceptions),
 'integrations',jsonb_build_object('active_sources',v_sources_active,'recently_receiving_sources',v_sources_recent,'stale_sources',v_sources_stale,'never_received_sources',v_sources_never,'enabled_siem_adapters',v_siem_integrations,'enabled_edr_adapters',v_edr_integrations),
 'telemetry',jsonb_build_object('events_last_24h',v_events24)
 );
 return v_result;
end; $$;
revoke all on function public.get_company_workspace_operations_overview(uuid) from public,anon;
grant execute on function public.get_company_workspace_operations_overview(uuid) to authenticated;
