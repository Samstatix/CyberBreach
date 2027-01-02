-- Phase 107: six expert CTF challenge drafts, one for each agreed discipline.
-- Prompts and evidence are safe to publish, but these rows stay draft until fresh
-- high-entropy flags and private walkthroughs have been created and loaded.
-- Do not add answer values, hashes or walkthroughs to this migration.

insert into public.challenges (
  id, category_id, slug, title, summary, description_md, difficulty,
  points, estimated_minutes, tags, prerequisites, status, hints
)
select
  '10700001-1070-4070-8070-000000000001'::uuid,
  category.id,
  'web-tenant-boundary-review',
  'The Tenant Boundary',
  'Reconstruct a multi-tenant authorization decision from a fictional report-export trace.',
  $content$Scenario:
A fictional reporting service is undergoing a tenant-isolation review. The supplied trace contains synthetic organization IDs and a static handler summary. No endpoint or customer record exists.

Evidence:
Verified context:
  subject = analyst-7
  tenant = org-17
  role = analyst

Request:
  GET /orgs/org-17/reports/R-441

Loaded record:
  report_id = R-441
  owner_tenant = org-22
  classification = restricted

Handler trace:
  1. verify token signature
  2. compare token tenant with path tenant
  3. load report by ID
  4. serialize report
  5. no comparison between token tenant and loaded record owner

Review fragments:
  03 -> server_side
  01 -> verified_principal
  02 -> record_tenant

Task:
Order review fragments 01–03 and join them with underscores. Submit the missing control principle inside CB{...}.

Safety boundary:
Static fictional handler trace only. No real tenant, account, endpoint or data is accessed.$content$,
  'expert', 500, 100,
  array['multi-tenant','idor','object-authorization','trust-boundary']::text[],
  array['HTTP request and response structure','JWT claims and tenant identity','Object-level authorization','Trust boundaries']::text[],
  'draft',
  jsonb_build_array(
    'The path tenant matches the verified token, but that is not the final ownership check.',
    'Compare the verified tenant with the owner_tenant on the record that was actually loaded.',
    'The three fragments describe the principal, the record and where the check must happen.'
  )
from public.challenge_categories as category
where category.slug = 'web-exploitation'
on conflict (slug) do update set
  title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
  difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
  tags = excluded.tags, prerequisites = excluded.prerequisites, status = 'draft', hints = excluded.hints;

insert into public.challenges (
  id, category_id, slug, title, summary, description_md, difficulty,
  points, estimated_minutes, tags, prerequisites, status, hints
)
select
  '10700001-1070-4070-8070-000000000002'::uuid,
  category.id,
  'crypto-nonce-ledger',
  'The Nonce Ledger',
  'Correlate encryption metadata and assess the impact of nonce reuse under one authenticated-encryption key.',
  $content$Scenario:
A fictional telemetry archive is being reviewed after two encrypted records were generated with the same key identifier. The exercise provides metadata only; no real key or protected message is involved.

Evidence:
Cipher suite = AES-256-GCM
Key ID = K-17

Record A:
  message = M-014
  nonce = 7c91a4e2d0338b10
  AAD = device=04

Record B:
  message = M-015
  nonce = 91b3c6d8e2054f77
  AAD = device=05

Record C:
  message = M-019
  nonce = 7c91a4e2d0338b10
  AAD = device=09

Review fragments:
  03 -> key_rotation_required
  01 -> same_key
  02 -> repeated_nonce

Task:
Compare the key ID and nonce values, then order fragments 01–03 and join them with underscores inside CB{...}.

Safety boundary:
Synthetic encryption metadata only. No key, real ciphertext or live cryptographic service is supplied.$content$,
  'expert', 500, 105,
  array['aes-gcm','nonce-reuse','key-management','authenticated-encryption']::text[],
  array['Authenticated encryption','Nonce and IV requirements','Key identifiers','Integrity and confidentiality']::text[],
  'draft',
  jsonb_build_array(
    'Compare nonce values only after confirming the key identifier is the same.',
    'Records A and C share both the key ID and the nonce; different AAD does not make nonce reuse safe.',
    'The fragments state the relationship and the required key response in order.'
  )
from public.challenge_categories as category
where category.slug = 'cryptography'
on conflict (slug) do update set
  title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
  difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
  tags = excluded.tags, prerequisites = excluded.prerequisites, status = 'draft', hints = excluded.hints;

insert into public.challenges (
  id, category_id, slug, title, summary, description_md, difficulty,
  points, estimated_minutes, tags, prerequisites, status, hints
)
select
  '10700001-1070-4070-8070-000000000003'::uuid,
  category.id,
  'reverse-relocation-trace',
  'The Relocation Trace',
  'Interpret a fictional ELF relocation and call-flow extract to identify the validation routine before a sensitive export.',
  $content$Scenario:
A fictional Linux utility is being reviewed after an unexpected report export. The evidence is a static ELF metadata extract and annotated call-flow summary. No executable is supplied or run.

Evidence:
ELF class = ELF64
Architecture = x86-64
Section = .rela.text

Relocation entries:
  offset 0x11A4  type R_X86_64_PLT32  symbol validate_input
  offset 0x11C0  type R_X86_64_PLT32  symbol export_report

Call-flow note:
  parse_request -> call at 0x11A4 -> policy branch -> call at 0x11C0

Symbol table:
  validate_input  value=0x1180  size=0x54
  export_report   value=0x1240  size=0x90

String cross-reference:
  "input rejected" -> validate_input

Task:
Identify the relocated symbol called immediately before the export routine and report its relocation offset. Join the symbol and offset with an underscore.

Safety boundary:
Static metadata and call-flow notes only. No binary is distributed, executed or modified.$content$,
  'expert', 500, 105,
  array['elf','relocations','symbol-table','static-analysis']::text[],
  array['ELF sections and symbols','Relocation entries','Static call-flow analysis','Program control flow']::text[],
  'draft',
  jsonb_build_array(
    'The relocation table names the symbol associated with each call site.',
    'The call at 0x11A4 occurs before the policy branch and the export call at 0x11C0.',
    'Report both the symbol attached to relocation offset 0x11A4 and that exact offset.'
  )
from public.challenge_categories as category
where category.slug = 'reverse-engineering'
on conflict (slug) do update set
  title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
  difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
  tags = excluded.tags, prerequisites = excluded.prerequisites, status = 'draft', hints = excluded.hints;

insert into public.challenges (
  id, category_id, slug, title, summary, description_md, difficulty,
  points, estimated_minutes, tags, prerequisites, status, hints
)
select
  '10700001-1070-4070-8070-000000000004'::uuid,
  category.id,
  'pwn-mitigation-audit',
  'The Mitigation Audit',
  'Evaluate a fictional binary mitigation profile and identify the missing stack-overwrite detection layer.',
  $content$Scenario:
A software assurance team supplied compiler and loader metadata for a fictional 64-bit application. The challenge is a defensive build review, not an exploit-development task.

Evidence:
Binary = report-parser (ELF64)

Build metadata:
  PIE = enabled
  NX = enabled
  RELRO = full
  stack protector = disabled

Runtime profile:
  ASLR = enabled

Stack layout from the static frame report:
  local buffer = 64 bytes
  saved RBP = 8 bytes
  saved RIP follows saved RBP

Code review note:
  a length-controlled copy can exceed the local buffer
  no explicit bounds check is present

Task:
Calculate the byte offset from the start of the buffer to saved RIP, then name the missing compiler mitigation that detects a stack overwrite before return. Join the offset and mitigation with an underscore.

Safety boundary:
Defensive build-metadata review only. No payload, executable or exploitation procedure is provided.$content$,
  'expert', 500, 100,
  array['memory-safety','stack-protector','compiler-hardening','mitigations']::text[],
  array['Stack frames and local buffers','Compiler hardening','PIE, NX, RELRO and ASLR','Memory-safety principles']::text[],
  'draft',
  jsonb_build_array(
    'Add the 64-byte buffer and the 8-byte saved RBP to find where saved RIP begins.',
    'The build profile shows stack protector is disabled; the other listed mitigations do not replace that guard.',
    'Join the calculated offset and the name stack_canary with an underscore.'
  )
from public.challenge_categories as category
where category.slug = 'binary-exploitation'
on conflict (slug) do update set
  title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
  difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
  tags = excluded.tags, prerequisites = excluded.prerequisites, status = 'draft', hints = excluded.hints;

insert into public.challenges (
  id, category_id, slug, title, summary, description_md, difficulty,
  points, estimated_minutes, tags, prerequisites, status, hints
)
select
  '10700001-1070-4070-8070-000000000005'::uuid,
  category.id,
  'forensics-evidence-ledger',
  'The Evidence Ledger',
  'Compare evidence hashes across a fictional custody trail and identify the first integrity discrepancy.',
  $content$Scenario:
A fictional incident-response team received an evidence package for independent review. The supplied custody ledger uses synthetic filenames, operators and SHA-256 values.

Evidence:
Original acquisition manifest:
  artifact = auth.log
  sha256 = a4c19f02...77d1

Custody records:
  08:10 collection_manifest   sha256=a4c19f02...77d1
  08:12 acquisition_receipt   sha256=a4c19f02...77d1
  08:19 transfer_receipt      sha256=b83d10aa...4c20
  08:24 analyst_working_copy  sha256=b83d10aa...4c20

Review fragments:
  03 -> document_and_investigate
  01 -> transfer_receipt
  02 -> first_digest_mismatch

Task:
Identify the first custody stage with a digest mismatch, then order fragments 01–03 and join them with underscores inside CB{...}.

Safety boundary:
Fictional evidence ledger only. No real user files, devices or forensic images are involved.$content$,
  'expert', 500, 100,
  array['digital-forensics','chain-of-custody','sha256','evidence-integrity']::text[],
  array['SHA-256 integrity checks','Evidence acquisition','Chain of custody','Forensic documentation']::text[],
  'draft',
  jsonb_build_array(
    'Use the original acquisition manifest as the comparison baseline.',
    'The collection and acquisition records match; compare the next custody record.',
    'The first mismatch occurs at the transfer receipt, before the analyst working copy.'
  )
from public.challenge_categories as category
where category.slug = 'forensics'
on conflict (slug) do update set
  title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
  difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
  tags = excluded.tags, prerequisites = excluded.prerequisites, status = 'draft', hints = excluded.hints;

insert into public.challenges (
  id, category_id, slug, title, summary, description_md, difficulty,
  points, estimated_minutes, tags, prerequisites, status, hints
)
select
  '10700001-1070-4070-8070-000000000006'::uuid,
  category.id,
  'osint-mirror-provenance',
  'The Mirror Provenance',
  'Corroborate fictional software release metadata and distinguish authoritative provenance from mirror repetition.',
  $content$Scenario:
A fictional open-source project is checking whether several mirrors contain the same release artifact. The exercise concerns software provenance only, not personal identity or private accounts.

Evidence:
Official release note:
  version = 5.2.0
  artifact_sha256 = 9f31c7a4b2e8065d1a47c8b0d4e29f63c1a0b8d7e5f4a2c6d9e1b3f7a8c0d2e4
  publisher_signature = verified

Signed tag record:
  tag = v5.2.0
  target_sha256 = 9f31c7a4b2e8065d1a47c8b0d4e29f63c1a0b8d7e5f4a2c6d9e1b3f7a8c0d2e4
  signature = valid

Mirror A:
  label = stable
  artifact_sha256 = 9f31c7a4b2e8065d1a47c8b0d4e29f63c1a0b8d7e5f4a2c6d9e1b3f7a8c0d2e4

Mirror B:
  label = stable
  artifact_sha256 = 4c20a8e1d77f903b...81aa

Archive index:
  display_name = stable-release
  digest = not recorded

Task:
Which artifact digest is corroborated by both authoritative records? Submit the visible digest value exactly as shown.

Safety boundary:
All project names and release records are fictional. No real person, repository or private account is investigated.$content$,
  'expert', 500, 95,
  array['osint','software-provenance','digital-signatures','artifact-verification']::text[],
  array['Source hierarchy','Digital signatures','Cryptographic hashes','Software supply-chain provenance']::text[],
  'draft',
  jsonb_build_array(
    'A mirror label is not proof of authenticity, even when two mirrors agree.',
    'Use the official release note and the independently signed tag record.',
    'Both authoritative records show the digest beginning 9f31c7a4b2e8065d.'
  )
from public.challenge_categories as category
where category.slug = 'osint-misc'
on conflict (slug) do update set
  title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
  difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
  tags = excluded.tags, prerequisites = excluded.prerequisites, status = 'draft', hints = excluded.hints;

comment on table public.challenges is
  'Public challenge prompts and metadata. Draft rows are hidden from the learner catalogue until private answer content is provisioned and reviewed.';
