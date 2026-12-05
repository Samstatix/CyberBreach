-- Phase 106: persistent story campaigns with server-verified choices.
-- Campaign XP is personal progression only; it is intentionally excluded from faction contribution triggers.
create table if not exists public.campaign_step_catalog (
  step_id text primary key,
  campaign_id text not null,
  title text not null,
  xp_reward integer not null check (xp_reward between 1 and 500),
  step_order integer not null check (step_order > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (campaign_id, step_order)
);

create table if not exists public.campaign_step_secrets (
  step_id text primary key references public.campaign_step_catalog(step_id) on delete cascade,
  correct_choice_hash text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.campaign_step_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  step_id text not null references public.campaign_step_catalog(step_id) on delete cascade,
  is_correct boolean not null,
  attempted_at timestamptz not null default now()
);
create index if not exists campaign_step_attempts_user_step_time_idx
  on public.campaign_step_attempts(user_id, step_id, attempted_at desc);

create table if not exists public.campaign_step_completions (
  user_id uuid not null references auth.users(id) on delete cascade,
  step_id text not null references public.campaign_step_catalog(step_id) on delete cascade,
  campaign_id text not null,
  completed_at timestamptz not null default now(),
  primary key(user_id, step_id)
);
create index if not exists campaign_step_completions_user_campaign_idx
  on public.campaign_step_completions(user_id, campaign_id, completed_at);

alter table public.campaign_step_catalog enable row level security;
alter table public.campaign_step_secrets enable row level security;
alter table public.campaign_step_attempts enable row level security;
alter table public.campaign_step_completions enable row level security;

drop policy if exists campaign_step_catalog_read_active on public.campaign_step_catalog;
create policy campaign_step_catalog_read_active on public.campaign_step_catalog
  for select to anon, authenticated using(is_active);
drop policy if exists campaign_step_completions_read_own on public.campaign_step_completions;
create policy campaign_step_completions_read_own on public.campaign_step_completions
  for select to authenticated using(user_id=auth.uid());

revoke all on public.campaign_step_catalog, public.campaign_step_secrets,
  public.campaign_step_attempts, public.campaign_step_completions from public, anon, authenticated;
grant select on public.campaign_step_catalog to anon, authenticated;
grant select on public.campaign_step_completions to authenticated;

insert into public.campaign_step_catalog(step_id,campaign_id,title,xp_reward,step_order) values
 ('signal-01-triage','signal-in-the-noise','The First Signal',30,1),
 ('signal-02-correlate','signal-in-the-noise','Who Made the Change?',30,2),
 ('signal-03-contain','signal-in-the-noise','Containment With Care',30,3),
 ('glass-01-scope','glass-protocol','Rules Before Requests',30,1),
 ('glass-02-authorisation','glass-protocol','The Object Boundary',30,2),
 ('glass-03-report','glass-protocol','A Defensible Finding',30,3),
 ('cloudfall-01-access','cloudfall','The Permission Drift',30,1),
 ('cloudfall-02-audit','cloudfall','Read the Audit Trail',30,2),
 ('cloudfall-03-response','cloudfall','Restore the Boundary',30,3)
on conflict(step_id) do update set
 campaign_id=excluded.campaign_id,title=excluded.title,xp_reward=excluded.xp_reward,
 step_order=excluded.step_order,is_active=true;

create or replace function public.set_private_campaign_step_answer(p_step_id text,p_choice_id text)
returns void language plpgsql security definer set search_path=public,extensions as $$
begin
 if auth.role() is distinct from 'service_role' then
  raise exception 'Service role required' using errcode='42501';
 end if;
 if p_step_id is null or length(p_step_id)>120 or p_choice_id is null
   or length(btrim(p_choice_id))=0 or octet_length(convert_to(lower(btrim(p_choice_id)),'UTF8'))>72 then
  raise exception 'A valid campaign step and choice are required' using errcode='22023';
 end if;
 if not exists(select 1 from public.campaign_step_catalog where step_id=p_step_id and is_active) then
  raise exception 'Campaign step is not active' using errcode='P0002';
 end if;
 insert into public.campaign_step_secrets(step_id,correct_choice_hash,updated_at)
 values(p_step_id,extensions.crypt(lower(btrim(p_choice_id)),extensions.gen_salt('bf',12)),now())
 on conflict(step_id) do update set correct_choice_hash=excluded.correct_choice_hash,updated_at=now();
end;$$;
revoke all on function public.set_private_campaign_step_answer(text,text) from public,anon,authenticated;
grant execute on function public.set_private_campaign_step_answer(text,text) to service_role;

create or replace function public.get_my_campaign_progress()
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_ids jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select coalesce(jsonb_agg(step_id order by completed_at,step_id),'[]'::jsonb) into v_ids
 from public.campaign_step_completions where user_id=v_user;
 return jsonb_build_object('completed_step_ids',v_ids);
end;$$;
revoke all on function public.get_my_campaign_progress() from public,anon;
grant execute on function public.get_my_campaign_progress() to authenticated;

create or replace function public.complete_campaign_step(p_step_id text,p_choice_id text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare
 v_user uuid:=auth.uid(); v_campaign text; v_order integer; v_hash text; v_reward integer;
 v_attempts integer; v_correct boolean; v_inserted integer; v_reference uuid;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if p_step_id is null or length(p_step_id)>120 or p_choice_id is null
   or length(btrim(p_choice_id))=0 or octet_length(convert_to(lower(btrim(p_choice_id)),'UTF8'))>72 then
  raise exception 'A valid campaign choice is required' using errcode='22023';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(v_user::text||':campaign:'||p_step_id,0));
 select c.campaign_id,c.step_order,c.xp_reward,s.correct_choice_hash
 into v_campaign,v_order,v_reward,v_hash
 from public.campaign_step_catalog c join public.campaign_step_secrets s using(step_id)
 where c.step_id=p_step_id and c.is_active;
 if not found then raise exception 'Campaign answer is not configured' using errcode='P0002'; end if;
 if exists(select 1 from public.campaign_step_completions where user_id=v_user and step_id=p_step_id) then
  return jsonb_build_object('correct',true,'completed',true,'already_completed',true,'xp_awarded',0,'message','Chapter already completed.');
 end if;
 if v_order>1 and not exists(
  select 1 from public.campaign_step_catalog prev
  join public.campaign_step_completions done on done.step_id=prev.step_id and done.user_id=v_user
  where prev.campaign_id=v_campaign and prev.step_order=v_order-1
 ) then
  raise exception 'Complete the previous chapter before continuing.' using errcode='42501';
 end if;
 select count(*)::integer into v_attempts from public.campaign_step_attempts
 where user_id=v_user and step_id=p_step_id and attempted_at>now()-interval '1 minute';
 if v_attempts>=10 then raise exception 'Too many submissions. Wait a minute and try again.' using errcode='P0001'; end if;
 v_correct:=extensions.crypt(lower(btrim(p_choice_id)),v_hash)=v_hash;
 insert into public.campaign_step_attempts(user_id,step_id,is_correct) values(v_user,p_step_id,v_correct);
 if not v_correct then
  return jsonb_build_object('correct',false,'completed',false,'already_completed',false,'xp_awarded',0,'message','Not quite. Revisit the evidence and try again.');
 end if;
 insert into public.campaign_step_completions(user_id,step_id,campaign_id)
 values(v_user,p_step_id,v_campaign) on conflict(user_id,step_id) do nothing;
 get diagnostics v_inserted=row_count;
 if v_inserted>0 then
  v_reference:=(
   substr(md5('campaign:'||p_step_id),1,8)||'-'||
   substr(md5('campaign:'||p_step_id),9,4)||'-'||
   substr(md5('campaign:'||p_step_id),13,4)||'-'||
   substr(md5('campaign:'||p_step_id),17,4)||'-'||
   substr(md5('campaign:'||p_step_id),21,12)
  )::uuid;
  insert into public.xp_ledger(user_id,event_type,reference_id,points)
  values(v_user,'campaign_step_complete',v_reference,v_reward)
  on conflict(user_id,event_type,reference_id) do nothing;
 end if;
 return jsonb_build_object('correct',true,'completed',true,'already_completed',v_inserted=0,
  'xp_awarded',case when v_inserted>0 then v_reward else 0 end,
  'message',case when v_inserted>0 then 'Chapter completed. Personal XP awarded.' else 'Chapter already completed.' end);
end;$$;
revoke all on function public.complete_campaign_step(text,text) from public,anon;
grant execute on function public.complete_campaign_step(text,text) to authenticated;

comment on table public.campaign_step_completions is 'Server-verified story campaign chapter completions; campaign XP is personal and does not contribute to competitive faction scores.';
