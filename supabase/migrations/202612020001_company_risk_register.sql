-- CyberBreach Phase 79: tenant-scoped enterprise risk register.
-- All browser access is mediated by authenticated SECURITY DEFINER RPCs.
create table if not exists public.company_workspace_risks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
  title text not null check (length(trim(title)) between 3 and 120),
  description text not null default '' check (length(description) <= 1200),
  area text not null default 'General' check (length(trim(area)) between 2 and 60),
  likelihood integer not null check (likelihood between 1 and 5),
  impact integer not null check (impact between 1 and 5),
  control_strength integer not null default 0 check (control_strength between 0 and 5),
  treatment text not null default '' check (length(treatment) <= 2000),
  status text not null default 'open' check (status in ('open','in-progress','treated')),
  owner_id uuid references auth.users(id) on delete set null,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists company_workspace_risks_recent_idx on public.company_workspace_risks(workspace_id,updated_at desc);
create index if not exists company_workspace_risks_status_idx on public.company_workspace_risks(workspace_id,status,updated_at desc);
alter table public.company_workspace_risks enable row level security;
revoke all on public.company_workspace_risks from public,anon,authenticated;

create or replace function public.get_company_workspace_risks(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'workspace_id',r.workspace_id,'title',r.title,'description',r.description,'area',r.area,'likelihood',r.likelihood,'impact',r.impact,'control_strength',r.control_strength,'treatment',r.treatment,'status',r.status,'owner_id',r.owner_id,'owner_name',coalesce(p.display_name,p.username,'Unassigned'),'created_at',r.created_at,'updated_at',r.updated_at) order by r.updated_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_risks r left join public.profiles p on p.id=r.owner_id where r.workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.create_company_workspace_risk(
 p_workspace_id uuid,p_title text,p_description text,p_area text,
 p_likelihood integer,p_impact integer,p_control_strength integer,p_treatment text,
 p_owner_id uuid default null
)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_id uuid; v_owner uuid;
 v_title text:=trim(coalesce(p_title,'')); v_area text:=trim(coalesce(p_area,''));
 v_description text:=coalesce(p_description,''); v_treatment text:=coalesce(p_treatment,'');
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 if length(v_title)<3 or length(v_title)>120 then raise exception 'Risk title must be 3–120 characters' using errcode='22023'; end if;
 if length(v_area)<2 or length(v_area)>60 then raise exception 'Risk area must be 2–60 characters' using errcode='22023'; end if;
 if length(v_description)>1200 or length(v_treatment)>2000 then raise exception 'Risk description or treatment is too long' using errcode='22023'; end if;
 if p_likelihood not between 1 and 5 or p_impact not between 1 and 5 or p_control_strength not between 0 and 5 then raise exception 'Likelihood and impact must be 1–5; control strength must be 0–5' using errcode='22023'; end if;
 v_owner:=coalesce(p_owner_id,v_user);
 if not exists(select 1 from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_owner) then raise exception 'Risk owner must be a current workspace member' using errcode='22023'; end if;
 insert into public.company_workspace_risks(workspace_id,title,description,area,likelihood,impact,control_strength,treatment,owner_id,created_by)
 values(p_workspace_id,v_title,v_description,v_area,p_likelihood,p_impact,p_control_strength,v_treatment,v_owner,v_user) returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'risk.created','risk',v_id::text,jsonb_build_object('title',v_title,'area',v_area,'owner_id',v_owner));
 return jsonb_build_object('id',v_id,'status','open');
end; $$;

create or replace function public.update_company_workspace_risk(p_workspace_id uuid,p_risk_id uuid,p_status text,p_treatment text)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_title text; v_status text:=coalesce(p_status,''); v_treatment text:=coalesce(p_treatment,'');
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','analyst') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 if v_status not in ('open','in-progress','treated') then raise exception 'Invalid risk treatment status' using errcode='22023'; end if;
 if length(v_treatment)>2000 then raise exception 'Treatment text is too long' using errcode='22023'; end if;
 update public.company_workspace_risks set status=v_status,treatment=v_treatment,updated_at=now()
 where id=p_risk_id and workspace_id=p_workspace_id returning title into v_title;
 if v_title is null then raise exception 'Risk record not found in this workspace' using errcode='P0002'; end if;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'risk.updated','risk',p_risk_id::text,jsonb_build_object('status',v_status,'title',v_title));
 return true;
end; $$;

revoke all on function public.get_company_workspace_risks(uuid) from public,anon;
revoke all on function public.create_company_workspace_risk(uuid,text,text,text,integer,integer,integer,text,uuid) from public,anon;
revoke all on function public.update_company_workspace_risk(uuid,uuid,text,text) from public,anon;
grant execute on function public.get_company_workspace_risks(uuid) to authenticated;
grant execute on function public.create_company_workspace_risk(uuid,text,text,text,integer,integer,integer,text,uuid) to authenticated;
grant execute on function public.update_company_workspace_risk(uuid,uuid,text,text) to authenticated;
