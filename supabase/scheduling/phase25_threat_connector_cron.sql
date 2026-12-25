-- Phase 25 scheduler installation.
-- Run as the Supabase database owner after enabling pg_cron and pg_net.
-- Create both Vault secrets once using your real project values; never commit them.
-- select vault.create_secret('https://YOUR_PROJECT_REF.supabase.co','cyberbreach_project_url');
-- select vault.create_secret('YOUR_SERVICE_ROLE_KEY','cyberbreach_scheduler_key');

select cron.schedule(
 'cyberbreach-threat-connector-scheduler',
 '*/5 * * * *',
 $job$
 select net.http_post(
  url:=(select decrypted_secret from vault.decrypted_secrets where name='cyberbreach_project_url')
       ||'/functions/v1/schedule-threat-connectors',
  headers:=jsonb_build_object(
   'Content-Type','application/json',
   'apikey',(select decrypted_secret from vault.decrypted_secrets where name='cyberbreach_scheduler_key'),
   'Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='cyberbreach_scheduler_key')
  ),
  body:='{}'::jsonb,
  timeout_milliseconds:=120000
 ) as request_id;
 $job$
);

-- Inspect scheduler configuration and run history:
-- select jobid,jobname,schedule,active from cron.job where jobname='cyberbreach-threat-connector-scheduler';
-- select * from cron.job_run_details order by start_time desc limit 30;
--
-- To remove the schedule:
-- select cron.unschedule(jobid) from cron.job where jobname='cyberbreach-threat-connector-scheduler';
