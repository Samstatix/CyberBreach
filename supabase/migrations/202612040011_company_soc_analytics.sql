-- CyberBreach Phase 95: tenant-scoped SOC analytics and operational metrics.
create or replace function public.get_company_workspace_soc_analytics(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;v_alerts jsonb;v_events jsonb;v_sources jsonb;v_assets jsonb;
v_open integer;v_critical integer;v_events_24h integer;v_alerts_7d integer;v_mttc numeric;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select count(*) filter(where status not in ('resolved','false-positive')),count(*) filter(where severity='p1' and status not in ('resolved','false-positive'))
 into v_open,v_critical from public.company_workspace_alerts where workspace_id=p_workspace_id;
 select count(*) into v_events_24h from public.company_workspace_security_events where workspace_id=p_workspace_id and received_at>=now()-interval '24 hours';
 select count(*) into v_alerts_7d from public.company_workspace_alerts where workspace_id=p_workspace_id and created_at>=now()-interval '7 days';
 select round(avg(extract(epoch from (resolved_at-created_at))/60)::numeric,1) into v_mttc from public.company_workspace_alerts where workspace_id=p_workspace_id and resolved_at is not null;
 select coalesce(jsonb_agg(jsonb_build_object('severity',s.severity,'count',s.count) order by s.rank),'[]'::jsonb) into v_alerts
 from (select severity,count(*)::integer count,case severity when 'p1' then 1 when 'p2' then 2 when 'p3' then 3 else 4 end rank from public.company_workspace_alerts where workspace_id=p_workspace_id and status not in ('resolved','false-positive') group by severity) s;
 select coalesce(jsonb_agg(jsonb_build_object('day',d.day::date,'count',coalesce(x.event_count,0)) order by d.day),'[]'::jsonb) into v_events
 from generate_series(current_date-13,current_date,interval '1 day') d(day)
 left join (select date_trunc('day',received_at)::date as event_date,count(*)::integer as event_count from public.company_workspace_security_events where workspace_id=p_workspace_id and received_at>=now()-interval '14 days' group by 1) x on x.event_date=d.day::date;
 select coalesce(jsonb_agg(jsonb_build_object('source',source,'count',count) order by count desc),'[]'::jsonb) into v_sources
 from (select s.source_type source,count(e.id)::integer count from public.company_workspace_event_sources s left join public.company_workspace_security_events e on e.workspace_id=s.workspace_id and e.source_id=s.id where s.workspace_id=p_workspace_id group by s.source_type) q;
 select coalesce(jsonb_agg(jsonb_build_object('asset_tag',asset_tag,'count',count) order by count desc),'[]'::jsonb) into v_assets
 from (select asset_tag,count(*)::integer count from public.company_workspace_security_events where workspace_id=p_workspace_id and length(asset_tag)>0 and received_at>=now()-interval '30 days' group by asset_tag order by count desc limit 10) q;
 v_result:=jsonb_build_object('open_alerts',v_open,'critical_alerts',v_critical,'events_24h',v_events_24h,'alerts_7d',v_alerts_7d,'mean_resolution_minutes',v_mttc,'alerts_by_severity',v_alerts,'events_by_day',v_events,'events_by_source',v_sources,'top_assets',v_assets,'generated_at',now());
 return v_result;
end; $$;
revoke all on function public.get_company_workspace_soc_analytics(uuid) from public,anon;
grant execute on function public.get_company_workspace_soc_analytics(uuid) to authenticated;
