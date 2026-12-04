-- CyberBreach Phase 97: workspace compliance framework controls and assessment history.
create table if not exists public.company_workspace_compliance_controls (
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 framework text not null check(framework in ('iso27001','nist-csf','cis-controls','soc2','pci-dss')),
 control_code text not null check(length(trim(control_code)) between 1 and 40),
 title text not null check(length(trim(title)) between 3 and 160),
 requirement text not null default '' check(length(requirement)<=3000),
 status text not null default 'not-assessed' check(status in ('not-assessed','implemented','partially-implemented','not-implemented','not-applicable')),
 owner_id uuid references auth.users(id) on delete set null,
 evidence_reference text not null default '' check(length(evidence_reference)<=1000),
 evidence_summary text not null default '' check(length(evidence_summary)<=2000),
 last_assessed_at timestamptz,
 next_review_date date,
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 unique(workspace_id,id),unique(workspace_id,framework,control_code)
);
create index if not exists company_workspace_compliance_controls_status_idx on public.company_workspace_compliance_controls(workspace_id,framework,status,next_review_date);
create table if not exists public.company_workspace_compliance_assessments (
 id bigint generated always as identity primary key,workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 control_id uuid not null,actor_id uuid references auth.users(id) on delete set null,
 previous_status text not null,status text not null,note text not null check(length(note) between 3 and 2000),
 evidence_reference text not null default '' check(length(evidence_reference)<=1000),assessed_at timestamptz not null default now(),
 foreign key(workspace_id,control_id) references public.company_workspace_compliance_controls(workspace_id,id) on delete cascade
);
create index if not exists company_workspace_compliance_assessments_idx on public.company_workspace_compliance_assessments(workspace_id,control_id,assessed_at desc);
alter table public.company_workspace_compliance_controls enable row level security;
alter table public.company_workspace_compliance_assessments enable row level security;
revoke all on public.company_workspace_compliance_controls,public.company_workspace_compliance_assessments from public,anon,authenticated;
revoke all on sequence public.company_workspace_compliance_assessments_id_seq from public,anon,authenticated;

create or replace function public.upsert_company_workspace_compliance_control(
 p_workspace_id uuid,p_framework text,p_control_code text,p_title text,p_requirement text,p_status text,p_owner_id uuid,p_evidence_reference text,p_evidence_summary text,p_next_review_date date,p_note text
) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_id uuid;v_previous text;v_code text:=upper(trim(coalesce(p_control_code,'')));
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead') then raise exception 'Only governance roles can manage compliance controls' using errcode='42501';end if;
 if p_framework not in ('iso27001','nist-csf','cis-controls','soc2','pci-dss') or length(v_code) not between 1 and 40 or length(trim(coalesce(p_title,''))) not between 3 and 160 then raise exception 'Invalid framework, control code or title' using errcode='22023';end if;
 if p_status not in ('not-assessed','implemented','partially-implemented','not-implemented','not-applicable') then raise exception 'Invalid compliance status' using errcode='22023';end if;
 if length(coalesce(p_requirement,''))>3000 or length(coalesce(p_evidence_reference,''))>1000 or length(coalesce(p_evidence_summary,''))>2000 or length(trim(coalesce(p_note,''))) not between 3 and 2000 then raise exception 'Control evidence or assessment note exceeds allowed limits' using errcode='22023';end if;
 if p_owner_id is not null and not exists(select 1 from public.company_workspace_members where workspace_id=p_workspace_id and user_id=p_owner_id) then raise exception 'Control owner must be a current workspace member' using errcode='22023';end if;
 select status into v_previous from public.company_workspace_compliance_controls where workspace_id=p_workspace_id and framework=p_framework and control_code=v_code for update;
 insert into public.company_workspace_compliance_controls(workspace_id,framework,control_code,title,requirement,status,owner_id,evidence_reference,evidence_summary,last_assessed_at,next_review_date,created_by)
 values(p_workspace_id,p_framework,v_code,trim(p_title),coalesce(p_requirement,''),p_status,p_owner_id,coalesce(p_evidence_reference,''),coalesce(p_evidence_summary,''),now(),p_next_review_date,v_user)
 on conflict(workspace_id,framework,control_code) do update set title=excluded.title,requirement=excluded.requirement,status=excluded.status,owner_id=excluded.owner_id,evidence_reference=excluded.evidence_reference,evidence_summary=excluded.evidence_summary,last_assessed_at=now(),next_review_date=excluded.next_review_date,updated_at=now()
 returning id into v_id;
 insert into public.company_workspace_compliance_assessments(workspace_id,control_id,actor_id,previous_status,status,note,evidence_reference)
 values(p_workspace_id,v_id,v_user,coalesce(v_previous,'not-assessed'),p_status,trim(p_note),coalesce(p_evidence_reference,''));
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'compliance.control_assessed','compliance_control',v_id::text,jsonb_build_object('framework',p_framework,'control_code',v_code,'previous_status',coalesce(v_previous,'not-assessed'),'status',p_status));
 return v_id;
end; $$;

create or replace function public.get_company_workspace_compliance_controls(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_role text;v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'framework',c.framework,'control_code',c.control_code,'title',c.title,'requirement',c.requirement,'status',c.status,'owner_id',c.owner_id,'evidence_reference',c.evidence_reference,'evidence_summary',c.evidence_summary,'last_assessed_at',c.last_assessed_at,'next_review_date',c.next_review_date,'created_at',c.created_at,'assessments',(select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'previous_status',a.previous_status,'status',a.status,'note',a.note,'evidence_reference',a.evidence_reference,'assessed_at',a.assessed_at) order by a.assessed_at desc),'[]'::jsonb) from public.company_workspace_compliance_assessments a where a.workspace_id=c.workspace_id and a.control_id=c.id)) order by c.framework,c.control_code),'[]'::jsonb)
 into v_result from public.company_workspace_compliance_controls c where c.workspace_id=p_workspace_id;
 return v_result;
end; $$;

revoke all on function public.upsert_company_workspace_compliance_control(uuid,text,text,text,text,text,uuid,text,text,date,text) from public,anon;
revoke all on function public.get_company_workspace_compliance_controls(uuid) from public,anon;
grant execute on function public.upsert_company_workspace_compliance_control(uuid,text,text,text,text,text,uuid,text,text,date,text) to authenticated;
grant execute on function public.get_company_workspace_compliance_controls(uuid) to authenticated;
