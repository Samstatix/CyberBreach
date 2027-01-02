-- CyberBreach Phase 80: tenant-scoped audit evidence register.
-- Evidence metadata and references only; file bytes are not uploaded by this feature.
create unique index if not exists company_workspace_risks_workspace_id_id_idx
 on public.company_workspace_risks(workspace_id,id);

create table if not exists public.company_workspace_evidence (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
 risk_id uuid,
 title text not null check (length(trim(title)) between 3 and 120),
 evidence_type text not null check (evidence_type in ('policy','procedure','configuration','log','assessment','test-result','other')),
 evidence_reference text not null default '' check (length(evidence_reference) <= 500),
 notes text not null default '' check (length(notes) <= 2000),
 status text not null default 'pending' check (status in ('pending','reviewed','expired')),
 review_due date,
 owner_id uuid references auth.users(id) on delete set null,
 created_by uuid not null references auth.users(id) on delete restrict,
 collected_at timestamptz not null default now(),
 reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint company_workspace_evidence_risk_same_workspace_fk
  foreign key(workspace_id,risk_id)
  references public.company_workspace_risks(workspace_id,id)
  on delete restrict
);
create index if not exists company_workspace_evidence_recent_idx on public.company_workspace_evidence(workspace_id,updated_at desc);
create index if not exists company_workspace_evidence_status_idx on public.company_workspace_evidence(workspace_id,status,review_due);
alter table public.company_workspace_evidence enable row level security;
revoke all on public.company_workspace_evidence from public,anon,authenticated;

create or replace function public.get_company_workspace_evidence(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',e.id,'workspace_id',e.workspace_id,'risk_id',e.risk_id,'risk_title',r.title,
  'title',e.title,'evidence_type',e.evidence_type,'evidence_reference',e.evidence_reference,
  'notes',e.notes,'status',e.status,'review_due',e.review_due,'owner_id',e.owner_id,
  'owner_name',coalesce(p.display_name,p.username,'Unassigned'),
  'collected_at',e.collected_at,'reviewed_at',e.reviewed_at,'created_at',e.created_at,'updated_at',e.updated_at
 ) order by e.updated_at desc),'[]'::jsonb)
 into v_result
 from public.company_workspace_evidence e
 left join public.company_workspace_risks r on r.workspace_id=e.workspace_id and r.id=e.risk_id
 left join public.profiles p on p.id=e.owner_id
 where e.workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.create_company_workspace_evidence(
 p_workspace_id uuid,p_title text,p_evidence_type text,p_evidence_reference text,
 p_notes text,p_review_due date,p_risk_id uuid default null,p_owner_id uuid default null
)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_id uuid; v_owner uuid;
 v_title text:=trim(coalesce(p_title,'')); v_type text:=coalesce(p_evidence_type,'');
 v_reference text:=coalesce(p_evidence_reference,''); v_notes text:=coalesce(p_notes,'');
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 if length(v_title)<3 or length(v_title)>120 then raise exception 'Evidence title must be 3–120 characters' using errcode='22023'; end if;
 if v_type not in ('policy','procedure','configuration','log','assessment','test-result','other') then raise exception 'Invalid evidence type' using errcode='22023'; end if;
 if length(v_reference)>500 or length(v_notes)>2000 then raise exception 'Evidence reference or notes are too long' using errcode='22023'; end if;
 if p_risk_id is not null and not exists(select 1 from public.company_workspace_risks where id=p_risk_id and workspace_id=p_workspace_id) then raise exception 'Linked risk must belong to this workspace' using errcode='22023'; end if;
 v_owner:=coalesce(p_owner_id,v_user);
 if not exists(select 1 from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_owner) then raise exception 'Evidence owner must be a current workspace member' using errcode='22023'; end if;
 insert into public.company_workspace_evidence(workspace_id,risk_id,title,evidence_type,evidence_reference,notes,review_due,owner_id,created_by)
 values(p_workspace_id,p_risk_id,v_title,v_type,v_reference,v_notes,p_review_due,v_owner,v_user) returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'evidence.created','evidence',v_id::text,jsonb_build_object('title',v_title,'evidence_type',v_type,'risk_id',p_risk_id));
 return jsonb_build_object('id',v_id,'status','pending');
end; $$;

create or replace function public.update_company_workspace_evidence(
 p_workspace_id uuid,p_evidence_id uuid,p_status text,p_notes text,p_review_due date
)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_title text; v_status text:=coalesce(p_status,''); v_notes text:=coalesce(p_notes,'');
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 if v_status not in ('pending','reviewed','expired') then raise exception 'Invalid evidence status' using errcode='22023'; end if;
 if length(v_notes)>2000 then raise exception 'Evidence notes are too long' using errcode='22023'; end if;
 update public.company_workspace_evidence
 set status=v_status,notes=v_notes,review_due=p_review_due,
     reviewed_at=case when v_status='reviewed' then now() else null end,
     updated_at=now()
 where id=p_evidence_id and workspace_id=p_workspace_id
 returning title into v_title;
 if v_title is null then raise exception 'Evidence record not found in this workspace' using errcode='P0002'; end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'evidence.updated','evidence',p_evidence_id::text,jsonb_build_object('status',v_status,'title',v_title));
 return true;
end; $$;

revoke all on function public.get_company_workspace_evidence(uuid) from public,anon;
revoke all on function public.create_company_workspace_evidence(uuid,text,text,text,text,date,uuid,uuid) from public,anon;
revoke all on function public.update_company_workspace_evidence(uuid,uuid,text,text,date) from public,anon;
grant execute on function public.get_company_workspace_evidence(uuid) to authenticated;
grant execute on function public.create_company_workspace_evidence(uuid,text,text,text,text,date,uuid,uuid) to authenticated;
grant execute on function public.update_company_workspace_evidence(uuid,uuid,text,text,date) to authenticated;
