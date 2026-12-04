-- CyberBreach Phase 99: consolidated, tenant-scoped security posture scorecard.
create or replace function public.get_company_workspace_security_posture(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare
 v_user uuid:=auth.uid();v_role text;
 v_assets integer;v_critical_assets integer;v_open_vulns integer;v_critical_vulns integer;v_high_vulns integer;
 v_overdue integer;v_open_alerts integer;v_p1 integer;v_events24 integer;
 v_detection integer;v_correlation integer;v_indicators integer;
 v_controls integer;v_implemented integer;v_partial integer;v_exceptions_pending integer;v_exceptions_approved integer;
 v_score integer;v_control_pct numeric;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;

 select count(*)::integer,count(*) filter(where criticality in ('critical','high'))::integer into v_assets,v_critical_assets
 from public.company_workspace_assets where workspace_id=p_workspace_id and status='active';
 select count(*) filter(where status in ('open','triage','in-progress'))::integer,
 count(*) filter(where severity='critical' and status in ('open','triage','in-progress'))::integer,
 count(*) filter(where severity='high' and status in ('open','triage','in-progress'))::integer
 into v_open_vulns,v_critical_vulns,v_high_vulns from public.company_workspace_vulnerabilities where workspace_id=p_workspace_id;
 select count(*)::integer into v_overdue from public.company_workspace_remediations
 where workspace_id=p_workspace_id and status not in ('completed','verified') and due_date<current_date;
 select count(*) filter(where status not in ('resolved','false-positive'))::integer,
 count(*) filter(where severity='p1' and status not in ('resolved','false-positive'))::integer
 into v_open_alerts,v_p1 from public.company_workspace_alerts where workspace_id=p_workspace_id;
 select count(*)::integer into v_events24 from public.company_workspace_security_events where workspace_id=p_workspace_id and received_at>=now()-interval '24 hours';
 select count(*)::integer into v_detection from public.company_workspace_detection_rules where workspace_id=p_workspace_id and enabled;
 select count(*)::integer into v_correlation from public.company_workspace_correlation_rules where workspace_id=p_workspace_id and enabled;
 select count(*)::integer into v_indicators from public.company_workspace_threat_indicators where workspace_id=p_workspace_id and enabled and (expires_at is null or expires_at>now());
 select count(*)::integer,count(*) filter(where status='implemented')::integer,count(*) filter(where status='partially-implemented')::integer
 into v_controls,v_implemented,v_partial from public.company_workspace_compliance_controls where workspace_id=p_workspace_id and status<>'not-applicable';
 select count(*) filter(where status='pending_approval')::integer,count(*) filter(where status='approved' and expires_at>now())::integer
 into v_exceptions_pending,v_exceptions_approved from public.company_workspace_security_exceptions where workspace_id=p_workspace_id;
 v_control_pct:=case when v_controls=0 then null else round(100.0*v_implemented/v_controls,1) end;
 -- Transparent internal directional index, not a certification or measured assurance level.
 v_score:=greatest(0,100
  -least(30,v_critical_vulns*6+v_p1*5+v_overdue*2)
  -least(20,v_high_vulns*2)
  -least(15,v_exceptions_pending*3+v_exceptions_approved*2)
  -case when v_controls=0 then 0 else least(25,round(25.0*(v_controls-v_implemented-v_partial)/v_controls)::integer) end
 );
 v_result:=jsonb_build_object(
  'workspace_id',p_workspace_id,'generated_at',now(),'posture_score',v_score,'score_model','directional-v1',
  'assets',jsonb_build_object('active',v_assets,'critical_or_high',v_critical_assets),
  'vulnerabilities',jsonb_build_object('open',v_open_vulns,'critical',v_critical_vulns,'high',v_high_vulns,'overdue_remediations',v_overdue),
  'alerts',jsonb_build_object('open',v_open_alerts,'p1',v_p1),
  'telemetry',jsonb_build_object('events_last_24h',v_events24),
  'detection',jsonb_build_object('enabled_rules',v_detection,'enabled_correlation_rules',v_correlation,'active_indicators',v_indicators),
  'compliance',jsonb_build_object('controls_total',v_controls,'implemented',v_implemented,'partially_implemented',v_partial,'implementation_percentage',v_control_pct),
  'exceptions',jsonb_build_object('pending_approval',v_exceptions_pending,'active_approved',v_exceptions_approved)
 );
 return v_result;
end; $$;
revoke all on function public.get_company_workspace_security_posture(uuid) from public,anon;
grant execute on function public.get_company_workspace_security_posture(uuid) to authenticated;
