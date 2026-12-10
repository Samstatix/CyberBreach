-- Phase 108: six additional expert-level challenge drafts for the advanced research track.
-- All evidence is synthetic and static. Drafts remain hidden until fresh private
-- flags and server-side walkthroughs are provisioned and reviewed.

with draft_rows (
  id, category_slug, slug, title, summary, description_md, points, estimated_minutes,
  tags, prerequisites, hint_one, hint_two, hint_three
) as (
  values
  (
    '10800001-1080-4080-8080-000000000001', 'web-exploitation', 'web-policy-composition',
    'The Policy Composition Trap',
    'Audit a fictional API policy assembled from route, tenant and resource checks.',
    $content$Scenario:
A fictional document service uses three independent policy helpers. Review only the supplied pseudocode and fixed audit trace; no service exists.

Evidence:
  principal.tenant = tenant-4
  route.tenant = tenant-4
  document.id = DOC-88
  document.owner_tenant = tenant-9
  route_check = PASS
  role_check = PASS
  resource_lookup = PASS
  owner_tenant_check = NOT_EXECUTED
  response = 200

Review fragments:
  01 -> principal_and_route
  02 -> loaded_resource
  03 -> ownership_invariant

Task:
Order the three review fragments and join them with underscores inside CB{...}.

Safety boundary:
Static fictional policy trace only. No request is sent and no real tenant data is accessed.$content$,
    600, 110,
    array['authorization','multi-tenant','policy-review','trust-boundary']::text[],
    array['Object-level authorization','Multi-tenant data models','Policy composition']::text[],
    'A route check only compares the principal with the requested tenant.',
    'Inspect the tenant recorded on the resource returned by the lookup.',
    'The missing invariant compares the verified principal tenant with the loaded resource owner.'
  ),
  (
    '10800001-1080-4080-8080-000000000002', 'cryptography', 'crypto-nonce-collision-audit',
    'Collision at the Telemetry Vault',
    'Audit nonce uniqueness across a synthetic authenticated-encryption key lifecycle.',
    $content$Scenario:
A fictional device fleet reports duplicate nonce metadata. No keys or ciphertext are provided; this is a protocol-design and evidence-correlation exercise.

Evidence:
Key epoch K-21:
  R-101 nonce=0a17c2
  R-102 nonce=0a17c3
  R-103 nonce=0a17c2
Key epoch K-22:
  R-201 nonce=0a17c2
  R-202 nonce=0a17c4

Review fragments:
  A -> same_key_epoch
  B -> duplicate_nonce
  C -> isolate_affected_records

Task:
Select the affected records from the same key epoch, then order fragments A–C inside CB{...}.

Safety boundary:
Synthetic nonce metadata only. No encryption keys, ciphertext or operational cryptographic service is supplied.$content$,
    600, 120,
    array['cryptography','nonce-reuse','key-management','protocol-audit']::text[],
    array['Authenticated encryption','Nonce uniqueness','Key epochs and rotation','Evidence correlation']::text[],
    'Nonce reuse is evaluated within the same key and algorithm context.',
    'K-22 has no duplicate nonce in the supplied records.',
    'Compare R-101 and R-103 under K-21.'
  ),
  (
    '10800001-1080-4080-8080-000000000003', 'reverse-engineering', 're-static-control-flow',
    'The Branch That Never Returns',
    'Reconstruct control flow from a fictional disassembly excerpt and symbol map.',
    $content$Scenario:
A toy command-line validator was compiled for a reverse-engineering class. The excerpt is invented and contains no real software or executable.

Evidence:
  0x1000 LOAD R1, [input_len]
  0x1004 CMP R1, #8
  0x1008 JLE 0x1018
  0x100C CALL validate_checksum
  0x1010 JMP 0x1020
  0x1018 CALL reject_short_input
  0x101C JMP 0x1030
  0x1020 CALL accept_input

Input metadata:
  input_len = 8

Task:
Determine whether the exact-length input reaches the checksum call or the short-input branch. Submit the branch mnemonic and destination address joined by an underscore inside CB{...}.

Safety boundary:
Invented instruction trace only. No binary, exploit, malware or third-party program is involved.$content$,
    600, 125,
    array['reverse-engineering','assembly','control-flow','static-analysis']::text[],
    array['Registers and flags','Compare and conditional branches','Basic assembly reading']::text[],
    'JLE means jump when less than or equal.',
    'The comparison is against 8 and the input length is exactly 8.',
    'Follow the branch target before reading the next sequential instruction.'
  ),
  (
    '10800001-1080-4080-8080-000000000004', 'binary-exploitation', 'binary-stack-layout-review',
    'A Stack Frame Under the Microscope',
    'Reason about a synthetic stack-frame diagram, bounds and compiler mitigations.',
    $content$Scenario:
A training binary has already been reduced to a stack-layout worksheet. You are reviewing source-level bounds and a debugger snapshot, not attacking a live process.

Evidence:
  local label: 16 bytes
  saved frame pointer: above local buffer
  return address: above saved frame pointer
  input length accepted by wrapper: 16 bytes maximum
  compiler: stack protector enabled
  build: PIE enabled
  NX: enabled

Review fragments:
  01 -> bounded_input
  02 -> preserve_buffer_capacity
  03 -> verify_return_path_integrity

Task:
Choose the core source-level safety rule and order the three fragments inside CB{...}.

Safety boundary:
Static toy stack worksheet only. No executable payload, shellcode, target process or exploit chain is provided.$content$,
    600, 130,
    array['memory-safety','stack-frame','compiler-hardening','secure-c']::text[],
    array['C arrays and pointers','Stack and heap','Calling conventions','Compiler mitigations']::text[],
    'The supplied wrapper limit equals the declared buffer capacity.',
    'Do not infer an exploit from a stack diagram alone; review the input contract.',
    'The fragments describe the safe input invariant and the integrity checks.'
  ),
  (
    '10800001-1080-4080-8080-000000000005', 'forensics', 'forensics-clock-skew-reconstruction',
    'The Clock Drift Incident',
    'Reconstruct an incident timeline across hosts with documented clock offsets.',
    $content$Scenario:
A fictional enterprise incident contains endpoint, identity and cloud audit records. Each host''s measured clock offset is supplied; no real logs or accounts are involved.

Evidence:
Clock calibration (host clock minus UTC):
  WS-14 = +00:02:00
  IDP-1 = -00:01:00
  CLOUD-A = +00:00:30

Events (host time):
  WS-14 09:14:00 process_start user=analyst
  IDP-1 09:16:30 token_issued role=admin
  CLOUD-A 09:18:00 policy_changed actor=svc-build
  WS-14 09:17:00 archive_created user=analyst

Task:
Normalize the timestamps, identify the earliest confirmed privileged action, and submit the event name inside CB{...}.

Safety boundary:
Fictional logs and fixed clock offsets only. No real identity provider or cloud tenant is accessed.$content$,
    600, 115,
    array['digital-forensics','timeline','clock-skew','cloud-audit']::text[],
    array['Timestamp formats and time zones','Clock drift','Windows and cloud audit events','Incident timelines']::text[],
    'Subtract positive host offsets and add negative host offsets to recover UTC.',
    'The IDP clock is one minute behind UTC.',
    'Compare the normalized time of token issuance and the policy change.'
  ),
  (
    '10800001-1080-4080-8080-000000000006', 'osint-misc', 'osint-artifact-provenance-chain',
    'The Artifact Provenance Maze',
    'Correlate a fictional release signed tag, build attestation and independent mirror metadata.',
    $content$Scenario:
A fictional project has three candidate release archives. The challenge is about public software provenance, not identifying people or accessing private systems.

Evidence:
Candidate A:
  release digest = 7a91...c210
  signed tag digest = 7a91...c210
  build attestation subject = 7a91...c210
  builder identity = verified

Candidate B:
  release digest = 88b2...d901
  signed tag digest = 88b2...d901
  build attestation = missing
  mirror count = 12

Candidate C:
  release digest = 4cc0...a122
  signed tag digest = mismatch
  build attestation subject = 4cc0...a122
  builder identity = unverified

Task:
Select the candidate with a complete matching provenance chain and submit its letter inside CB{...}.

Safety boundary:
All projects, releases and signatures are synthetic. No real person, repository or private account is investigated.$content$,
    600, 120,
    array['osint','software-provenance','sbom','build-attestation']::text[],
    array['Cryptographic hashes','Signed tags','Build attestations','Software supply-chain security']::text[],
    'Popularity or mirror count does not establish provenance.',
    'Compare the release digest, signed tag and attestation subject.',
    'The builder identity must also be verified.'
  )
)
insert into public.challenges (
  id, category_id, slug, title, summary, description_md, difficulty,
  points, estimated_minutes, tags, prerequisites, status, hints
)
select
  draft.id::uuid, category.id, draft.slug, draft.title, draft.summary,
  draft.description_md, 'expert', draft.points, draft.estimated_minutes,
  draft.tags, draft.prerequisites, 'draft',
  jsonb_build_array(draft.hint_one, draft.hint_two, draft.hint_three)
from draft_rows as draft
join public.challenge_categories as category on category.slug = draft.category_slug
on conflict (slug) do update set
  title = excluded.title,
  summary = excluded.summary,
  description_md = excluded.description_md,
  difficulty = excluded.difficulty,
  points = excluded.points,
  estimated_minutes = excluded.estimated_minutes,
  tags = excluded.tags,
  prerequisites = excluded.prerequisites,
  status = 'draft',
  hints = excluded.hints;
