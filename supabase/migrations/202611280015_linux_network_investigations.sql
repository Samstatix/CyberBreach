-- Phase 34: extend the simulated Linux foundations path with DNS and web-log triage.
-- All evidence is bundled synthetic data. Task answers remain private and are loaded
-- through the existing administrator-only private-content loader.

insert into public.lab_task_catalog (task_id, title, xp_reward) values
  ('linux-dns-failures', 'Investigate repeated DNS failures', 50),
  ('linux-dns-alias', 'Resolve a training DNS alias', 50),
  ('linux-web-failed-logins', 'Correlate failed web login events', 50)
on conflict (task_id) do update set
  title = excluded.title,
  xp_reward = excluded.xp_reward,
  is_active = true;

comment on table public.lab_task_secrets is
  'Private bcrypt answer hashes for browser-lab tasks. Browser roles cannot read this table.';
