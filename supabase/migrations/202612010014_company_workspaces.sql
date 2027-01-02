-- CyberBreach Phase 60: organization workspaces and enterprise control plane.
-- Tenant records are private. Browser roles cannot read or mutate these tables directly;
-- all access is mediated by authenticated SECURITY DEFINER RPCs.
create table if not exists public.company_workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,47}$'),
  industry text not null default 'Other' check (length(industry) <= 80),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.company_workspace_members (
  workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','admin','security_lead','analyst','auditor','member')),
  joined_at timestamptz not null default now(),
  primary key (workspace_id,user_id)
);
create index if not exists company_workspace_members_user_idx on public.company_workspace_members(user_id,joined_at desc);

create table if not exists public.company_workspace_invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
  email text not null check (length(email) between 3 and 320),
  role text not null check (role in ('admin','security_lead','analyst','auditor','member')),
  invite_code_hash text not null unique check (invite_code_hash ~ '^[0-9a-f]{64}$'),
  invited_by uuid not null references auth.users(id) on delete restrict,
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists company_workspace_invites_workspace_idx on public.company_workspace_invitations(workspace_id,created_at desc);

create table if not exists public.company_workspace_audit_log (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references public.company_workspaces(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check (length(action) between 2 and 80),
  target_type text not null check (length(target_type) between 2 and 60),
  target_id text,
  metadata jsonb not null default '{}'::jsonb check (pg_column_size(metadata) <= 4096),
  created_at timestamptz not null default now()
);
create index if not exists company_workspace_audit_recent_idx on public.company_workspace_audit_log(workspace_id,created_at desc);

alter table public.company_workspaces enable row level security;
alter table public.company_workspace_members enable row level security;
alter table public.company_workspace_invitations enable row level security;
alter table public.company_workspace_audit_log enable row level security;
revoke all on public.company_workspaces,public.company_workspace_members,public.company_workspace_invitations,public.company_workspace_audit_log from public,anon,authenticated;
revoke all on sequence public.company_workspace_audit_log_id_seq from public,anon,authenticated;

create or replace function public.create_company_workspace(p_name text,p_slug text,p_industry text default 'Other')
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare v_user uuid:=auth.uid(); v_id uuid; v_name text:=trim(coalesce(p_name,'')); v_slug text:=lower(trim(coalesce(p_slug,''))); v_industry text:=trim(coalesce(p_industry,'Other'));
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if length(v_name)<2 or length(v_name)>80 then raise exception 'Workspace name must be 2–80 characters' using errcode='22023'; end if;
 if v_slug !~ '^[a-z0-9][a-z0-9-]{1,47}$' then raise exception 'Workspace slug must be 2–48 lowercase letters, numbers or hyphens' using errcode='22023'; end if;
 if length(v_industry)>80 then raise exception 'Industry must be 80 characters or fewer' using errcode='22023'; end if;
 insert into public.company_workspaces(name,slug,industry,created_by) values(v_name,v_slug,coalesce(nullif(v_industry,''),'Other'),v_user) returning id into v_id;
 insert into public.company_workspace_members(workspace_id,user_id,role) values(v_id,v_user,'owner');
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(v_id,v_user,'workspace.created','workspace',v_id::text,jsonb_build_object('name',v_name,'slug',v_slug));
 return jsonb_build_object('id',v_id,'name',v_name,'slug',v_slug,'industry',coalesce(nullif(v_industry,''),'Other'),'role','owner','created_at',now());
end; $$;

create or replace function public.get_my_company_workspaces()
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',w.id,'name',w.name,'slug',w.slug,'industry',w.industry,'role',m.role,'member_count',(select count(*) from public.company_workspace_members mm where mm.workspace_id=w.id),'created_at',w.created_at) order by w.created_at desc),'[]'::jsonb)
 into v_result from public.company_workspace_members m join public.company_workspaces w on w.id=m.workspace_id where m.user_id=v_user;
 return v_result;
end; $$;

create or replace function public.create_company_invitation(p_workspace_id uuid,p_email text,p_role text default 'member')
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare v_user uuid:=auth.uid(); v_email text:=lower(trim(coalesce(p_email,''))); v_role text:=coalesce(p_role,'member'); v_actor_role text; v_code text; v_id uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_actor_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_actor_role is null or v_actor_role not in ('owner','admin') then raise exception 'Only workspace owners and admins can invite members' using errcode='42501'; end if;
 if v_role not in ('admin','security_lead','analyst','auditor','member') then raise exception 'Invalid invitation role' using errcode='22023'; end if;
 if v_actor_role<>'owner' and v_role='admin' then raise exception 'Only the workspace owner can invite another admin' using errcode='42501'; end if;
 if (select count(*) from public.company_workspace_invitations where workspace_id=p_workspace_id and accepted_at is null and revoked_at is null and expires_at>now())>=20 then raise exception 'Workspace has reached its active invitation limit' using errcode='54000'; end if;
 if length(v_email)<3 or length(v_email)>320 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Enter a valid invitation email address' using errcode='22023'; end if;
 v_code:=encode(extensions.gen_random_bytes(24),'hex');
 insert into public.company_workspace_invitations(workspace_id,email,role,invite_code_hash,invited_by)
 values(p_workspace_id,v_email,v_role,encode(extensions.digest(v_code,'sha256'),'hex'),v_user) returning id into v_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'member.invited','invitation',v_id::text,jsonb_build_object('email',v_email,'role',v_role));
 return jsonb_build_object('invitation_id',v_id,'email',v_email,'role',v_role,'invite_code',v_code,'expires_in_days',7);
end; $$;

create or replace function public.accept_company_invitation(p_invite_code text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare v_user uuid:=auth.uid(); v_email text; v_invite public.company_workspace_invitations%rowtype; v_name text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if p_invite_code is null or length(trim(p_invite_code))<>48 then raise exception 'Invalid invitation code' using errcode='22023'; end if;
 select lower(email) into v_email from auth.users where id=v_user;
 select * into v_invite from public.company_workspace_invitations where invite_code_hash=encode(extensions.digest(trim(p_invite_code),'sha256'),'hex') for update;
 if not found or v_invite.accepted_at is not null or v_invite.revoked_at is not null or v_invite.expires_at<=now() then raise exception 'Invitation is invalid, expired or already used' using errcode='P0002'; end if;
 if v_email is null or lower(v_email)<>v_invite.email then raise exception 'Sign in with the email address that received this invitation' using errcode='42501'; end if;
 insert into public.company_workspace_members(workspace_id,user_id,role) values(v_invite.workspace_id,v_user,v_invite.role)
 on conflict(workspace_id,user_id) do nothing;
 update public.company_workspace_invitations set accepted_at=now() where id=v_invite.id;
 select name into v_name from public.company_workspaces where id=v_invite.workspace_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(v_invite.workspace_id,v_user,'member.joined','member',v_user::text,jsonb_build_object('role',v_invite.role));
 return jsonb_build_object('workspace_id',v_invite.workspace_id,'workspace_name',v_name,'role',v_invite.role);
end; $$;


create or replace function public.get_company_workspace_members(p_workspace_id uuid)
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('user_id',m.user_id,'username',p.username,'display_name',p.display_name,'role',m.role,'joined_at',m.joined_at) order by case when m.role='owner' then 0 when m.role='admin' then 1 else 2 end,m.joined_at),'[]'::jsonb)
 into v_result from public.company_workspace_members m join public.profiles p on p.id=m.user_id where m.workspace_id=p_workspace_id;
 return v_result;
end; $$;

create or replace function public.transfer_company_workspace_ownership(p_workspace_id uuid,p_new_owner_id uuid)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_new_role text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user for update;
 if v_role is distinct from 'owner' then raise exception 'Only the current workspace owner can transfer ownership' using errcode='42501'; end if;
 if p_new_owner_id is null or p_new_owner_id=v_user then raise exception 'Choose another existing workspace member' using errcode='22023'; end if;
 select role into v_new_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=p_new_owner_id for update;
 if v_new_role is null then raise exception 'The new owner must already be a workspace member' using errcode='P0002'; end if;
 update public.company_workspace_members set role='admin' where workspace_id=p_workspace_id and user_id=v_user;
 update public.company_workspace_members set role='owner' where workspace_id=p_workspace_id and user_id=p_new_owner_id;
 update public.company_workspaces set created_by=p_new_owner_id,updated_at=now() where id=p_workspace_id;
 insert into public.company_workspace_audit_log(workspace_id,actor_id,action,target_type,target_id,metadata)
 values(p_workspace_id,v_user,'workspace.ownership_transferred','member',p_new_owner_id::text,jsonb_build_object('previous_owner',v_user,'new_owner',p_new_owner_id));
 return true;
end; $$;

create or replace function public.get_company_workspace_audit(p_workspace_id uuid,p_limit integer default 50)
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_role text; v_result jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select role into v_role from public.company_workspace_members where workspace_id=p_workspace_id and user_id=v_user;
 if v_role is null or v_role not in ('owner','admin','security_lead','auditor') then raise exception 'Insufficient workspace permissions' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'actor',coalesce(p.display_name,'Former member'),'action',a.action,'target_type',a.target_type,'target_id',a.target_id,'metadata',a.metadata,'created_at',a.created_at) order by a.created_at desc),'[]'::jsonb)
 into v_result from (select * from public.company_workspace_audit_log where workspace_id=p_workspace_id order by created_at desc limit greatest(1,least(coalesce(p_limit,50),100))) a left join public.profiles p on p.id=a.actor_id;
 return v_result;
end; $$;

revoke all on function public.create_company_workspace(text,text,text) from public,anon;
revoke all on function public.get_my_company_workspaces() from public,anon;
revoke all on function public.create_company_invitation(uuid,text,text) from public,anon;
revoke all on function public.accept_company_invitation(text) from public,anon;
revoke all on function public.get_company_workspace_audit(uuid,integer) from public,anon;
revoke all on function public.get_company_workspace_members(uuid) from public,anon;
revoke all on function public.transfer_company_workspace_ownership(uuid,uuid) from public,anon;
grant execute on function public.create_company_workspace(text,text,text) to authenticated;
grant execute on function public.get_my_company_workspaces() to authenticated;
grant execute on function public.create_company_invitation(uuid,text,text) to authenticated;
grant execute on function public.accept_company_invitation(text) to authenticated;
grant execute on function public.get_company_workspace_audit(uuid,integer) to authenticated;
grant execute on function public.get_company_workspace_members(uuid) to authenticated;
grant execute on function public.transfer_company_workspace_ownership(uuid,uuid) to authenticated;
