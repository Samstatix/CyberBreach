-- CyberBreach Phase 96: bounded, tenant-scoped threat hunting event search.
create or replace function public.search_company_workspace_security_events(
 p_workspace_id uuid,p_query text default null,p_severity text default null,p_event_type text default null,
 p_asset_tag text default null,p_from timestamptz default null,p_to timestamptz default null,p_limit integer default 50,p_offset integer default 0
) returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_total integer;v_items jsonb;v_query text:=trim(coalesce(p_query,''));v_asset text:=trim(coalesce(p_asset_tag,''));
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if p_severity is not null and p_severity not in ('p1','p2','p3','p4','informational') then raise exception 'Invalid severity filter' using errcode='22023';end if;
 if p_event_type is not null and length(p_event_type)>100 then raise exception 'Event type filter is too long' using errcode='22023';end if;
 if length(v_query)>120 or length(v_asset)>100 or p_limit not between 1 and 100 or p_offset not between 0 and 10000 then raise exception 'Invalid search filter or page size' using errcode='22023';end if;
 if (p_from is not null and (p_from<now()-interval '90 days' or p_from>now()+interval '5 minutes')) or (p_to is not null and (p_to<now()-interval '90 days' or p_to>now()+interval '5 minutes')) or (p_from is not null and p_to is not null and p_from>p_to) then raise exception 'Search timestamps must be ordered and within the last 90 days' using errcode='22023';end if;
 select count(*) into v_total from public.company_workspace_security_events e
 where e.workspace_id=p_workspace_id and (p_severity is null or e.severity=p_severity)
 and (p_event_type is null or e.event_type=p_event_type) and (v_asset='' or e.asset_tag ilike '%'||replace(replace(v_asset,'%','\%'),'_','\_')||'%' escape '\')
 and e.occurred_at>=coalesce(p_from,now()-interval '90 days') and (p_to is null or e.occurred_at<=p_to)
 and (v_query='' or position(lower(v_query) in lower(concat_ws(' ',e.title,e.description,e.event_type,e.asset_tag,e.external_id)))>0);
 select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'source_id',q.source_id,'source_name',q.source_name,'external_id',q.external_id,'event_type',q.event_type,'severity',q.severity,'title',q.title,'description',q.description,'asset_tag',q.asset_tag,'occurred_at',q.occurred_at,'received_at',q.received_at,'payload',q.payload) order by q.occurred_at desc),'[]'::jsonb)
 into v_items from (select e.*,s.name source_name from public.company_workspace_security_events e join public.company_workspace_event_sources s on s.workspace_id=e.workspace_id and s.id=e.source_id
 where e.workspace_id=p_workspace_id and (p_severity is null or e.severity=p_severity) and (p_event_type is null or e.event_type=p_event_type)
 and (v_asset='' or e.asset_tag ilike '%'||replace(replace(v_asset,'%','\%'),'_','\_')||'%' escape '\')
 and (p_from is null or e.occurred_at>=p_from) and (p_to is null or e.occurred_at<=p_to)
 and (v_query='' or position(lower(v_query) in lower(concat_ws(' ',e.title,e.description,e.event_type,e.asset_tag,e.external_id)))>0)
 order by e.occurred_at desc limit p_limit offset p_offset) q;
 return jsonb_build_object('total',v_total,'limit',p_limit,'offset',p_offset,'events',v_items);
end; $$;
revoke all on function public.search_company_workspace_security_events(uuid,text,text,text,text,timestamptz,timestamptz,integer,integer) from public,anon;
grant execute on function public.search_company_workspace_security_events(uuid,text,text,text,text,timestamptz,timestamptz,integer,integer) to authenticated;
