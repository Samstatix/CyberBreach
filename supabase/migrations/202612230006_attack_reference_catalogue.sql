-- CyberBreach Phase 23: versioned MITRE ATT&CK Enterprise reference catalogue.
-- Curated starter subset; this is not represented as the complete ATT&CK dataset.

create table if not exists public.company_attack_technique_catalog (
 technique_id text primary key check(technique_id ~ '^T[0-9]{4}(\.[0-9]{3})?$'),
 name text not null check(length(trim(name)) between 2 and 180),
 description text not null default '' check(length(description)<=5000),
 tactics text[] not null default '{}',
 platforms text[] not null default '{}',
 data_sources text[] not null default '{}',
 detection_guidance text not null default '' check(length(detection_guidance)<=3000),
 url text not null default '' check(url='' or url like 'https://attack.mitre.org/techniques/%'),
 parent_technique_id text references public.company_attack_technique_catalog(technique_id) on delete restrict,
 is_subtechnique boolean not null default false,
 deprecated boolean not null default false,
 revoked boolean not null default false,
 catalogue_version text not null default 'curated-2026-12',
 updated_at timestamptz not null default now(),
 check(is_subtechnique=(parent_technique_id is not null))
);
create index if not exists company_attack_technique_name_idx on public.company_attack_technique_catalog using gin(to_tsvector('english',name||' '||description));
create index if not exists company_attack_technique_tactics_idx on public.company_attack_technique_catalog using gin(tactics);
alter table public.company_attack_technique_catalog enable row level security;
revoke all on public.company_attack_technique_catalog from public,anon,authenticated;

insert into public.company_attack_technique_catalog
(technique_id,name,description,tactics,platforms,data_sources,detection_guidance,url,parent_technique_id,is_subtechnique)
values
('T1059','Command and Scripting Interpreter','Adversaries may abuse command and script interpreters to execute commands, scripts, or other code.','{execution}','{Windows,macOS,Linux,Network,Containers}','{Process,Command,Script}','Monitor process creation, command-line arguments, script execution telemetry, and unusual parent-child process relationships.','https://attack.mitre.org/techniques/T1059/',null,false),
('T1059.001','PowerShell','Adversaries may abuse PowerShell commands and scripts for execution, discovery, and other activities.','{execution}','{Windows}','{Process,Command,PowerShell,Module}','Review PowerShell script block and module logging, encoded commands, suspicious download cradles, and anomalous parent processes.','https://attack.mitre.org/techniques/T1059/001/','T1059',true),
('T1059.003','Windows Command Shell','Adversaries may abuse the Windows command shell to execute commands and scripts.','{execution}','{Windows}','{Process,Command}','Monitor cmd.exe ancestry, suspicious command-line chains, and shell activity launched by unexpected applications.','https://attack.mitre.org/techniques/T1059/003/','T1059',true),
('T1566','Phishing','Adversaries may send phishing messages to gain access to victim systems.','{initial-access}','{Office 365,Google Workspace,SaaS}','{Application Log,Email Gateway,File,Network Traffic}','Correlate email gateway detections, sender reputation, attachment analysis, URL clicks, and subsequent identity or endpoint activity.','https://attack.mitre.org/techniques/T1566/',null,false),
('T1566.001','Spearphishing Attachment','Adversaries may send spearphishing emails with malicious attachments.','{initial-access}','{Office 365,Google Workspace,SaaS}','{Email Gateway,File,Process}','Inspect attachment detonation results, email metadata, file creation, and child processes from document readers.','https://attack.mitre.org/techniques/T1566/001/','T1566',true),
('T1566.002','Spearphishing Link','Adversaries may send spearphishing emails containing malicious links.','{initial-access}','{Office 365,Google Workspace,SaaS}','{Email Gateway,Web Proxy,Network Traffic}','Correlate message URLs, click telemetry, DNS and proxy activity, and subsequent authentication or endpoint events.','https://attack.mitre.org/techniques/T1566/002/','T1566',true),
('T1078','Valid Accounts','Adversaries may obtain and abuse legitimate credentials to gain access and evade detection.','{defense-evasion,persistence,privilege-escalation,initial-access}','{Windows,macOS,Linux,Cloud,SaaS,Office 365,Google Workspace}','{User Account,Authentication,Cloud Service,Logon Session}','Detect unusual login geography, impossible travel, atypical devices, privilege changes, and abnormal use of dormant accounts.','https://attack.mitre.org/techniques/T1078/',null,false),
('T1110','Brute Force','Adversaries may use repeated attempts to guess passwords or otherwise obtain account credentials.','{credential-access}','{Windows,macOS,Linux,Cloud,SaaS,Office 365,Google Workspace}','{User Account,Authentication,Application Log}','Monitor repeated authentication failures, password spraying patterns, account lockouts, and successful logins following bursts of failures.','https://attack.mitre.org/techniques/T1110/',null,false),
('T1003','OS Credential Dumping','Adversaries may attempt to dump credentials from operating systems and software.','{credential-access}','{Windows,Linux,macOS}','{Process,Windows Registry,File,Command}','Monitor access to credential stores, suspicious LSASS access, dump-file creation, and credential extraction tool behaviour.','https://attack.mitre.org/techniques/T1003/',null,false),
('T1021','Remote Services','Adversaries may use remote services to move laterally within an environment.','{lateral-movement}','{Windows,Linux,macOS}','{Logon Session,Network Traffic,Authentication}','Correlate remote logons, service use, source hosts, account privileges, and unusual east-west connections.','https://attack.mitre.org/techniques/T1021/',null,false),
('T1055','Process Injection','Adversaries may inject code into processes to evade defenses and execute in another process context.','{defense-evasion,privilege-escalation}','{Windows,Linux,macOS}','{Process,Module,API Call}','Look for anomalous memory permissions, cross-process access, unexpected module loads, and endpoint detections for injection behaviour.','https://attack.mitre.org/techniques/T1055/',null,false),
('T1053','Scheduled Task/Job','Adversaries may abuse task scheduling to execute code at a recurring or future time.','{execution,persistence,privilege-escalation}','{Windows,Linux,macOS}','{Scheduled Job,Process,Command}','Monitor new or modified scheduled tasks, cron entries, task actions, execution accounts, and unusual task creation sources.','https://attack.mitre.org/techniques/T1053/',null,false),
('T1486','Data Encrypted for Impact','Adversaries may encrypt data on target systems to interrupt availability.','{impact}','{Windows,Linux,macOS,IaaS,SaaS}','{File,Process,Command,Cloud Storage}','Detect high-volume file modifications, entropy changes, ransom-note creation, backup tampering, and unusual encryption processes.','https://attack.mitre.org/techniques/T1486/',null,false),
('T1047','Windows Management Instrumentation','Adversaries may abuse Windows Management Instrumentation to execute commands and payloads.','{execution}','{Windows}','{Process,Command,Network Traffic}','Monitor WMI process creation, remote WMI activity, suspicious parent-child process chains, and unusual WMI subscriptions.','https://attack.mitre.org/techniques/T1047/',null,false),
('T1082','System Information Discovery','Adversaries may enumerate system and hardware information.','{discovery}','{Windows,Linux,macOS}','{Process,Command}','Identify unusual bursts of system inventory commands, especially when followed by credential access or lateral movement.','https://attack.mitre.org/techniques/T1082/',null,false),
('T1018','Remote System Discovery','Adversaries may attempt to enumerate remote systems on a network.','{discovery}','{Windows,Linux,macOS}','{Process,Command,Network Traffic}','Monitor host discovery commands, directory lookups, scanning patterns, and unusual internal network enumeration.','https://attack.mitre.org/techniques/T1018/',null,false),
('T1098','Account Manipulation','Adversaries may manipulate accounts to maintain or elevate access.','{persistence,privilege-escalation,defense-evasion}','{Windows,Linux,Cloud,SaaS,Office 365,Google Workspace}','{User Account,Group,Authentication,Cloud Service}','Alert on unexpected group membership changes, new credentials, MFA changes, delegated permissions, and account property updates.','https://attack.mitre.org/techniques/T1098/',null,false),
('T1547','Boot or Logon Autostart Execution','Adversaries may configure systems to automatically execute programs during startup or logon.','{persistence,privilege-escalation}','{Windows,Linux,macOS}','{Registry,File,Process,Service}','Monitor autorun locations, startup folders, launch agents, services, and new persistence-related registry changes.','https://attack.mitre.org/techniques/T1547/',null,false),
('T1105','Ingress Tool Transfer','Adversaries may transfer tools or other files from an external system into a compromised environment.','{command-and-control}','{Windows,Linux,macOS,Network}','{File,Network Traffic,Process}','Correlate outbound connections with newly created executables, script downloads, and unexpected file writes in sensitive paths.','https://attack.mitre.org/techniques/T1105/',null,false),
('T1190','Exploit Public-Facing Application','Adversaries may exploit vulnerabilities in internet-facing applications to gain access.','{initial-access}','{Windows,Linux,Network,Containers,IaaS}','{Application Log,Network Traffic,Process}','Correlate WAF and application errors, exploit signatures, anomalous child processes, and new persistence after exposed-service activity.','https://attack.mitre.org/techniques/T1190/',null,false),
('T1071','Application Layer Protocol','Adversaries may communicate using application-layer protocols to blend command and control traffic with normal activity.','{command-and-control}','{Windows,Linux,macOS,Network}','{Network Traffic,Netflow,Process}','Review periodic beaconing, unusual domains, protocol misuse, suspicious user agents, and process-to-network relationships.','https://attack.mitre.org/techniques/T1071/',null,false),
('T1041','Exfiltration Over C2 Channel','Adversaries may steal data by exfiltrating it over an existing command and control channel.','{exfiltration}','{Windows,Linux,macOS,Network}','{Network Traffic,Process,File}','Detect unusual outbound volume, archive creation, sensitive file access followed by outbound transfers, and abnormal destinations.','https://attack.mitre.org/techniques/T1041/',null,false),
('T1562','Impair Defenses','Adversaries may impair security tools, logging, or other defensive mechanisms to avoid detection.','{defense-evasion}','{Windows,Linux,macOS,Cloud}','{Process,Command,Service,Log}','Monitor security service stops, logging configuration changes, sensor tampering, and gaps in expected telemetry.','https://attack.mitre.org/techniques/T1562/',null,false),
('T1562.001','Disable or Modify Tools','Adversaries may modify or disable security tools to avoid detection.','{defense-evasion}','{Windows,Linux,macOS,Cloud}','{Process,Command,Service,Log}','Alert on EDR tampering, endpoint protection configuration changes, and suspicious attempts to stop security services.','https://attack.mitre.org/techniques/T1562/001/','T1562',true),
('T1567','Exfiltration Over Web Service','Adversaries may use web services to exfiltrate data.','{exfiltration}','{Windows,Linux,macOS,Office 365,Google Workspace,SaaS}','{Network Traffic,Cloud Storage,File}','Correlate large or unusual uploads to cloud storage with sensitive file access and atypical user or device context.','https://attack.mitre.org/techniques/T1567/',null,false),
('T1567.002','Exfiltration to Cloud Storage','Adversaries may exfiltrate data to cloud storage services.','{exfiltration}','{Windows,Linux,macOS,Office 365,Google Workspace,SaaS}','{Cloud Storage,Network Traffic,File}','Review unusual uploads, public link creation, bulk downloads, and access from unfamiliar identities or devices.','https://attack.mitre.org/techniques/T1567/002/','T1567',true)
on conflict(technique_id) do update set
 name=excluded.name,description=excluded.description,tactics=excluded.tactics,platforms=excluded.platforms,
 data_sources=excluded.data_sources,detection_guidance=excluded.detection_guidance,url=excluded.url,
 parent_technique_id=excluded.parent_technique_id,is_subtechnique=excluded.is_subtechnique,
 deprecated=excluded.deprecated,revoked=excluded.revoked,catalogue_version=excluded.catalogue_version,updated_at=now();

create or replace function public.get_company_attack_technique_catalog(
 p_search text default '',p_tactic text default '',p_limit integer default 100
)
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_result jsonb;
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='28000';end if;
 if p_limit is null or p_limit not between 1 and 200 then raise exception 'Limit must be between 1 and 200' using errcode='22023';end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'technique_id',x.technique_id,'name',x.name,'description',x.description,'tactics',x.tactics,
  'platforms',x.platforms,'data_sources',x.data_sources,'detection_guidance',x.detection_guidance,
  'url',x.url,'parent_technique_id',x.parent_technique_id,'is_subtechnique',x.is_subtechnique,
  'deprecated',x.deprecated,'revoked',x.revoked,'catalogue_version',x.catalogue_version
 ) order by x.technique_id),'[]'::jsonb)
 into v_result
 from (
  select * from public.company_attack_technique_catalog c
  where not c.revoked and not c.deprecated
   and (coalesce(trim(p_search),'')='' or c.technique_id ilike '%'||trim(p_search)||'%' or c.name ilike '%'||trim(p_search)||'%' or c.description ilike '%'||trim(p_search)||'%')
   and (coalesce(trim(p_tactic),'')='' or lower(p_tactic)=any(c.tactics))
  order by c.technique_id limit p_limit
 ) x;
 return v_result;
end;$$;

create or replace function public.validate_company_attack_technique_ids(p_ids text[])
returns jsonb language plpgsql stable security definer set search_path=public,pg_temp as $$
declare v_user uuid:=auth.uid();v_ids text[];v_known jsonb;v_unknown text[];
begin
 if v_user is null then raise exception 'Authentication required' using errcode='28000';end if;
 if coalesce(cardinality(p_ids),0)>20 then raise exception 'A maximum of 20 technique IDs is allowed' using errcode='22023';end if;
 select coalesce(array_agg(distinct upper(trim(x))),'{}'::text[]) into v_ids from unnest(coalesce(p_ids,'{}'::text[])) x where trim(x)<>'';
 if exists(select 1 from unnest(v_ids) x where x !~ '^T[0-9]{4}(\.[0-9]{3})?$') then raise exception 'Invalid ATT&CK technique ID format' using errcode='22023';end if;
 select coalesce(jsonb_agg(jsonb_build_object('technique_id',c.technique_id,'name',c.name,'tactics',c.tactics,'url',c.url)),'[]'::jsonb)
 into v_known from public.company_attack_technique_catalog c where c.technique_id=any(v_ids) and not c.revoked and not c.deprecated;
 select coalesce(array_agg(x),'{}'::text[]) into v_unknown from unnest(v_ids) x
 where not exists(select 1 from public.company_attack_technique_catalog c where c.technique_id=x and not c.revoked and not c.deprecated);
 return jsonb_build_object('valid',cardinality(v_unknown)=0,'known',v_known,'unknown',v_unknown,'catalogue_version','curated-2026-12');
end;$$;

create or replace function public.enforce_company_attack_technique_catalogue()
returns trigger language plpgsql set search_path=public,pg_temp as $$
declare v_unknown text[];
begin
 if tg_op='UPDATE' then\n  if new.technique_ids is not distinct from old.technique_ids then return new; end if;\n end if;
 if coalesce(cardinality(new.technique_ids),0)>0 then
  select array_agg(x) into v_unknown from unnest(new.technique_ids) x
  where not exists(select 1 from public.company_attack_technique_catalog c where c.technique_id=x and not c.revoked and not c.deprecated);
  if coalesce(cardinality(v_unknown),0)>0 then
   raise exception 'Unknown or inactive ATT&CK technique IDs: %',array_to_string(v_unknown,', ') using errcode='22023';
  end if;
 end if;
 return new;
end;$$;
drop trigger if exists company_attack_technique_catalogue_guard on public.company_workspace_threat_assessments;
create trigger company_attack_technique_catalogue_guard before insert or update of technique_ids
on public.company_workspace_threat_assessments for each row execute function public.enforce_company_attack_technique_catalogue();

revoke all on function public.get_company_attack_technique_catalog(text,text,integer) from public,anon;
revoke all on function public.validate_company_attack_technique_ids(text[]) from public,anon;
grant execute on function public.get_company_attack_technique_catalog(text,text,integer) to authenticated;
grant execute on function public.validate_company_attack_technique_ids(text[]) to authenticated;
