-- Phase 98: four-eyes temporary policy exception register.
create table if not exists public.company_workspace_security_exceptions (
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 exception_key text not null,title text not null,policy_reference text not null,justification text not null,compensating_controls text not null,
 risk_level text not null check(risk_level in ('low','medium','high','critical')),
 status text not null default 'pending_approval' check(status in ('pending_approval','approved','rejected','expired','revoked')),
 requested_by uuid not null references auth.users(id) on delete restrict,reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz,review_note text not null default '',expires_at timestamptz not null,revoked_by uuid references auth.users(id) on delete set null,revoked_at timestamptz,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 unique(workspace_id,id),unique(workspace_id,exception_key),
 check(length(title) between 3 and 160),check(length(policy_reference) between 2 and 120),check(length(justification) between 10 and 3000),check(length(compensating_controls) between 10 and 3000),check(length(review_note)<=1000)
);
alter table public.company_workspace_security_exceptions enable row level security;
revoke all on public.company_workspace_security_exceptions from public,anon,authenticated;
create index if not exists company_workspace_security_exceptions_queue_idx on public.company_workspace_security_exceptions(workspace_id,status,expires_at);
create or replace function public.request_company_workspace_security_exception(p_workspace_id uuid,p_title text,p_policy_reference text,p_justification text,p_compensating_controls text,p_risk_level text,p_expires_at timestamptz)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_id uuid;v_key text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 if length(trim(coalesce(p_title,''))) not between 3 and 160 or length(trim(coalesce(p_policy_reference,''))) not between 2 and 120 or length(trim(coalesce(p_justification,''))) not between 10 and 3000 or length(trim(coalesce(p_compensating_controls,''))) not between 10 and 3000 then raise exception 'Incomplete exception request' using errcode='22023';end if;
 if p_risk_level not in ('low','medium','high','critical') or p_expires_at is null or p_expires_at<=now() or p_expires_at>now()+interval '180 days' then raise exception 'Invalid risk or expiry (maximum 180 days)' using errcode='22023';end if;
 v_key:='EXC-'||to_char(now(),'YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
 insert into public.company_workspace_security_exceptions(workspace_id,exception_key,title,policy_reference,justification,compensating_controls,risk_level,requested_by,expires_at) values(p_workspace_id,v_key,trim(p_title),trim(p_policy_reference),trim(p_justification),trim(p_compensating_controls),p_risk_level,v_user,p_expires_at) returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata) values(p_workspace_id,v_user,'security_exception.requested','security_exception',v_id::text,jsonb_build_object('key',v_key,'risk',p_risk_level));
 return jsonb_build_object('id',v_id,'exception_key',v_key,'status','pending_approval');
end; $$;
create or replace function public.review_company_workspace_security_exception(p_workspace_id uuid,p_exception_id uuid,p_approve boolean,p_note text)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_requester uuid;v_status text;v_expiry timestamptz;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Governance role required' using errcode='42501';end if;
 if length(trim(coalesce(p_note,''))) not between 3 and 1000 then raise exception 'Review note required' using errcode='22023';end if;
 select requested_by,status,expires_at into v_requester,v_status,v_expiry from public.company_workspace_security_exceptions where workspace_id=p_workspace_id and id=p_exception_id for update;
 if not found then raise exception 'Exception not found' using errcode='P0002';end if;
 if v_status<>'pending_approval' or v_expiry<=now() then raise exception 'Exception is not eligible for review' using errcode='22023';end if;
 if v_requester=v_user then raise exception 'Four-eyes control: requester cannot approve own exception' using errcode='42501';end if;
 update public.company_workspace_security_exceptions set status=case when p_approve then 'approved' else 'rejected' end,reviewed_by=v_user,reviewed_at=now(),review_note=trim(p_note),updated_at=now() where workspace_id=p_workspace_id and id=p_exception_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata) values(p_workspace_id,v_user,case when p_approve then 'security_exception.approved' else 'security_exception.rejected' end,'security_exception',p_exception_id::text,jsonb_build_object('requester',v_requester,'note',p_note));
 return true;
end; $$;
create or replace function public.revoke_company_workspace_security_exception(p_workspace_id uuid,p_exception_id uuid,p_note text)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_rows integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Governance role required' using errcode='42501';end if;
 if length(trim(coalesce(p_note,''))) not between 3 and 1000 then raise exception 'Revocation note required' using errcode='22023';end if;
 update public.company_workspace_security_exceptions set status='revoked',revoked_by=v_user,revoked_at=now(),review_note=left(coalesce(review_note,'')||E'\n'||trim(p_note),1000),updated_at=now() where workspace_id=p_workspace_id and id=p_exception_id and status='approved';
 get diagnostics v_rows=row_count;if v_rows=0 then raise exception 'Approved exception not found' using errcode='P0002';end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata) values(p_workspace_id,v_user,'security_exception.revoked','security_exception',p_exception_id::text,jsonb_build_object('note',p_note));
 return true;
end; $$;
create or replace function public.get_company_workspace_security_exceptions(p_workspace_id uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 with expired as (update public.company_workspace_security_exceptions set status='expired',updated_at=now() where workspace_id=p_workspace_id and status='approved' and expires_at<=now() returning id,exception_key) insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata) select p_workspace_id,v_user,'security_exception.expired','security_exception',id::text,jsonb_build_object('key',exception_key,'reason','expiry_reached') from expired;
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'exception_key',exception_key,'title',title,'policy_reference',policy_reference,'justification',justification,'compensating_controls',compensating_controls,'risk_level',risk_level,'status',status,'requested_by',requested_by,'reviewed_by',reviewed_by,'reviewed_at',reviewed_at,'review_note',review_note,'expires_at',expires_at,'created_at',created_at) order by created_at desc),'[]'::jsonb) into v_result from public.company_workspace_security_exceptions where workspace_id=p_workspace_id;
 return v_result;
end; $$;
revoke all on function public.request_company_workspace_security_exception(uuid,text,text,text,text,text,timestamptz) from public,anon;
revoke all on function public.review_company_workspace_security_exception(uuid,uuid,boolean,text) from public,anon;
revoke all on function public.revoke_company_workspace_security_exception(uuid,uuid,text) from public,anon;
revoke all on function public.get_company_workspace_security_exceptions(uuid) from public,anon;
grant execute on function public.request_company_workspace_security_exception(uuid,text,text,text,text,text,timestamptz) to authenticated;
grant execute on function public.review_company_workspace_security_exception(uuid,uuid,boolean,text) to authenticated;
grant execute on function public.revoke_company_workspace_security_exception(uuid,uuid,text) to authenticated;
grant execute on function public.get_company_workspace_security_exceptions(uuid) to authenticated;
