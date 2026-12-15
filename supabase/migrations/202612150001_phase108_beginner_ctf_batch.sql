-- Phase 108 / Batch 2: twelve beginner CTF challenge drafts.
-- The easy tier is introduced without changing existing published challenges.
-- Flags, hashes and walkthroughs are provisioned only through the admin loader.

alter table public.challenges
  drop constraint if exists challenges_difficulty_check;

alter table public.challenges
  add constraint challenges_difficulty_check
  check (difficulty in ('easy', 'medium', 'hard', 'expert'));

with batch as (
  select * from (values
    (
      '10800001-1080-4080-8080-000000000001', 'web-exploitation', 'web-cookie-boundary',
      'The Session Cookie Check',
      'Review three fictional cookies and identify the authenticated session cookie missing the Secure attribute.',
      $scenario$A fictional learning portal is undergoing a cookie-configuration review. The supplied response headers are synthetic and no browser or live service is involved.$scenario$,
      $objective$Identify the session cookie that could be sent over an unencrypted connection, then decode its associated proof token.$objective$,
      $artifact$COOKIE REVIEW / RESPONSE SET

A) name=session_id
   purpose=authenticated_session
   Secure=absent
   HttpOnly=present
   SameSite=Lax
   proof_b64=Q0J7NmE1MjgwNjVjMDA3ZGY1OTk2MDVmOTkzZGI4MzUyNWF9

B) name=theme
   purpose=display_preference
   Secure=present
   HttpOnly=absent
   SameSite=Lax
   proof_b64=Tk9UX1RIRV9QUk9PRg==

C) name=csrf_token
   purpose=request_forgery_token
   Secure=present
   HttpOnly=present
   SameSite=Strict
   proof_b64=Tk9UX1RIRV9QUk9PRg==

Review note: the portal requires its authenticated session cookie to be transmitted only over HTTPS.$artifact$,
      $task$Find the record whose purpose is an authenticated session and whose Secure attribute is absent. Decode that record's proof_b64 value using Base64 and submit the decoded value exactly.$task$,
      $safety$Fictional response-header review only. No real cookies, accounts, browser sessions or network requests are used.$safety$,
      75, 12, array['web-security','cookies','session-management','easy']::text[],
      array['HTTP response headers','Cookie attributes: Secure, HttpOnly and SameSite']::text[],
      'First identify which record is used for the authenticated session; do not choose a preference or CSRF cookie.',
      'Compare the Secure attribute on that record with the review note.',
      'Record A is the session cookie and Secure is absent. Decode its proof_b64 value.'
    ),
    (
      '10800001-1080-4080-8080-000000000002', 'web-exploitation', 'web-role-matrix',
      'The Analyst Permission Matrix',
      'Compare intended and observed permissions to find one excessive analyst action.',
      $scenario$A fictional incident portal is reviewing its role-based access rules. The matrix and audit records contain synthetic roles and actions only.$scenario$,
      $objective$Identify the role-action pair that violates the stated least-privilege policy and decode its proof token.$objective$,
      $artifact$INTENDED POLICY
  viewer: read reports
  analyst: read reports, add notes
  administrator: read reports, add notes, delete reports

OBSERVED TESTS

A) role=viewer
   action=delete_report
   result=DENIED
   proof_b64=Tk9UX1RIRV9QUk9PRg==

B) role=analyst
   action=delete_report
   result=ALLOWED
   proof_b64=Q0J7MmJjMzY3YjQ4N2RhZTk3Zjg1OTZhYmM1OTZiM2FkNDF9

C) role=administrator
   action=delete_report
   result=ALLOWED
   proof_b64=Tk9UX1RIRV9QUk9PRg==$artifact$,
      $task$Identify the observed test that grants an action not allowed by the intended policy. Decode only that record's proof_b64 value and submit the decoded value.$task$,
      $safety$Static fictional permission matrix only. No account, report or live application is accessed.$safety$,
      75, 15, array['web-security','authorization','rbac','least-privilege','easy']::text[],
      array['Role-based access control','Read versus delete permissions']::text[],
      'Compare each observed role-action pair with the intended policy.',
      'The administrator may delete reports; the viewer and analyst may not.',
      'Record B is the excessive permission. Decode its proof_b64 value.'
    ),
    (
      '10800001-1080-4080-8080-000000000003', 'cryptography', 'crypto-byte-encoding',
      'The Encoding Shelf',
      'Distinguish hexadecimal, Base64 and encryption labels in a small evidence set.',
      $scenario$A fictional support team has labelled three diagnostic values. Identify the representation from its syntax, not by assuming that unreadable text is encrypted.$scenario$,
      $objective$Identify the record that uses Base64 as a representation rather than encryption, then decode its proof token.$objective$,
      $artifact$DIAGNOSTIC RECORDS

A) label=hex_sample
   value=48656c6c6f
   note=two hexadecimal characters per byte
   proof_b64=Tk9UX1RIRV9QUk9PRg==

B) label=base64_sample
   value=SGVsbG8=
   note=printable Base64 alphabet with padding
   proof_b64=Q0J7MGNlOTBhNTE3NWIxMTc5ZGY1MDAxMGIzNmIxNWU0ZGF9

C) label=encrypted_sample
   value=8f0a7c21d5
   note=algorithm and key metadata required; representation not established
   proof_b64=Tk9UX1RIRV9QUk9PRg==$artifact$,
      $task$Select the record explicitly identified as Base64 encoding, not hexadecimal or an encrypted sample. Decode that record's proof_b64 value and submit the decoded value.$task$,
      $safety$Offline representation exercise using fictional diagnostic strings. No real cryptographic keys or messages are supplied.$safety$,
      75, 12, array['cryptography','base64','hexadecimal','encoding','easy']::text[],
      array['Bytes and text','Hexadecimal and Base64 alphabets']::text[],
      'Hexadecimal uses 0–9 and A–F; Base64 commonly includes mixed-case letters and may end with =.',
      'The value SGVsbG8= is labelled as a Base64 sample.',
      'Record B is the Base64 sample. Decode its proof_b64 field.'
    ),
    (
      '10800001-1080-4080-8080-000000000004', 'cryptography', 'crypto-hash-match',
      'The Matching Digest',
      'Compare full SHA-256 values to find the copy matching a trusted training manifest.',
      $scenario$A fictional software team is checking three training-file copies against a signed release manifest. All digest values are synthetic.$scenario$,
      $objective$Identify the complete digest that matches the manifest and decode its associated proof token.$objective$,
      $artifact$TRUSTED TRAINING MANIFEST
  algorithm=SHA-256
  expected=9f31c7a4b2e8065d1a47c8b0d4e29f63c1a0b8d7e5f4a2c6d9e1b3f7a8c0d2e4

COPY RECORDS

A) file=lesson-a.zip
   sha256=9f31c7a4b2e8065d1a47c8b0d4e29f63c1a0b8d7e5f4a2c6d9e1b3f7a8c0d2e5
   proof_b64=Tk9UX1RIRV9QUk9PRg==

B) file=lesson-b.zip
   sha256=9f31c7a4b2e8065d1a47c8b0d4e29f63c1a0b8d7e5f4a2c6d9e1b3f7a8c0d2e4
   proof_b64=Q0J7YmNhY2MxYjE0ZTVjN2ExYTczYzUxYTk1NzM0YjU3NTB9

C) file=lesson-c.zip
   sha256=9f31c7a4b2e8065d1a47c8b0d4e29f63c1a0b8d7e5f4a2c6d9e1b3f7a8c0d2$artifact$,
      $task$Compare all 64 hexadecimal characters and select the file whose SHA-256 value exactly matches the expected manifest digest. Decode that record's proof_b64 value.$task$,
      $safety$Synthetic digest comparison only. No real software, downloads or external files are involved.$safety$,
      75, 15, array['cryptography','sha256','integrity','file-verification','easy']::text[],
      array['What a hash is','Hexadecimal strings','File integrity']::text[],
      'A SHA-256 digest must match the full reference value, not just its beginning.',
      'Record A differs at the final character; record C is incomplete.',
      'Record B is the exact match. Decode its proof_b64 value.'
    ),
    (
      '10800001-1080-4080-8080-000000000005', 'reverse-engineering', 'reverse-header-triage',
      'The First Four Bytes',
      'Use a file signature to distinguish ELF, PE and PNG samples without executing anything.',
      $scenario$A fictional malware-triage desk receives three static file-header records. The exercise provides metadata only; no executable or image file is distributed.$scenario$,
      $objective$Identify the sample whose magic bytes indicate ELF format and decode its proof token.$objective$,
      $artifact$STATIC HEADER REPORT

A) sample=alpha.bin
   first_bytes=4D 5A 90 00
   analyst_note=starts with MZ signature
   proof_b64=Tk9UX1RIRV9QUk9PRg==

B) sample=bravo.dat
   first_bytes=7F 45 4C 46 02 01 01 00
   analyst_note=ELF magic bytes
   proof_b64=Q0J7NGJhY2EwZmZjZWUyMTI3N2ZiNjRkMjRhMTQ5Y2UxNTJ9

C) sample=charlie.img
   first_bytes=89 50 4E 47 0D 0A 1A 0A
   analyst_note=PNG signature
   proof_b64=Tk9UX1RIRV9QUk9PRg==$artifact$,
      $task$Identify the record whose first four bytes are the ELF signature 7F 45 4C 46. Decode that record's proof_b64 value and submit it.$task$,
      $safety$Static file-header metadata only. No binaries are executed, downloaded or modified.$safety$,
      75, 12, array['reverse-engineering','elf','file-format','static-analysis','easy']::text[],
      array['Hexadecimal bytes','File signatures and magic bytes']::text[],
      'Do not trust the filename; inspect the first bytes.',
      'MZ indicates a PE-style file header and the PNG signature begins 89 50 4E 47.',
      'Record B begins 7F 45 4C 46. Decode its proof_b64 field.'
    ),
    (
      '10800001-1080-4080-8080-000000000006', 'reverse-engineering', 'reverse-branch-trace',
      'Follow the Safe Branch',
      'Trace a short pseudocode path using supplied input values and identify the function reached.',
      $scenario$A fictional command-line checker has been reduced to pseudocode and a single input trace. This is a static reasoning exercise, not an executable program.$scenario$,
      $objective$Evaluate the conditions in order, identify the reached function and decode its proof token.$objective$,
      $artifact$PSEUDOCODE
  if input_length > 16:
      return reject_input
  if role == "analyst":
      return review_record()
  return deny_access

SUPPLIED INPUT
  input_length=12
  role=analyst

TRACE RECORDS

A) path=reject_input
   condition=input_length > 16
   proof_b64=Tk9UX1RIRV9QUk9PRg==

B) path=review_record
   conditions=length_check_passed; role_check_passed
   proof_b64=Q0J7MzVhMWZjZjZkYTVhYzkwZjczMWM0YWM0OGQ4NWU5NDd9

C) path=deny_access
   condition=role != analyst
   proof_b64=Tk9UX1RIRV9QUk9PRg==$artifact$,
      $task$Trace the supplied values through the pseudocode from top to bottom. Identify the function that is actually reached and decode its proof_b64 value.$task$,
      $safety$Static pseudocode only. No binary, executable, debugger or external target is involved.$safety$,
      75, 15, array['reverse-engineering','control-flow','pseudocode','static-analysis','easy']::text[],
      array['If/else conditions','Functions and return values']::text[],
      'Evaluate input_length > 16 first. The supplied value is 12.',
      'The first condition is false. The role is analyst, so the second condition is true.',
      'The reached function is review_record in record B. Decode its proof_b64 field.'
    ),
    (
      '10800001-1080-4080-8080-000000000007', 'binary-exploitation', 'pwn-buffer-boundary',
      'Five Bytes Over',
      'Calculate which synthetic input exceeds a fixed buffer by exactly five bytes.',
      $scenario$A fictional code review contains three input-length records for a fixed-size field. No payload or executable is supplied.$scenario$,
      $objective$Compare input lengths with a 16-byte capacity, find the five-byte overrun and decode its proof token.$objective$,
      $artifact$CODE REVIEW
  destination_buffer_capacity=16 bytes
  safe_rule=reject input longer than capacity

INPUT RECORDS

A) request=REQ-01
   input_length=12 bytes
   result=within_capacity
   proof_b64=Tk9UX1RIRV9QUk9PRg==

B) request=REQ-02
   input_length=16 bytes
   result=exact_capacity
   proof_b64=Tk9UX1RIRV9QUk9PRg==

C) request=REQ-03
   input_length=21 bytes
   result=5 bytes beyond capacity
   proof_b64=Q0J7ZjU5YjJmNDc4ZWNhZmQxYjA4MmYyNzg5NDQ0NmM5NmF9$artifact$,
      $task$Find the request whose input is exactly five bytes larger than the 16-byte buffer. Decode that record's proof_b64 value.$task$,
      $safety$Defensive arithmetic and static code-review exercise only. No memory corruption or exploit is executed.$safety$,
      75, 12, array['binary-exploitation','memory-safety','buffer-boundary','easy']::text[],
      array['Bytes and buffer capacity','Subtraction']::text[],
      'Compare each input length with 16 bytes.',
      'The excess is input length minus capacity. Exact-capacity input is not an overrun.',
      '21 minus 16 equals 5. Select request REQ-03 and decode its proof_b64 field.'
    ),
    (
      '10800001-1080-4080-8080-000000000008', 'binary-exploitation', 'pwn-mitigation-map',
      'Find the Missing Guard',
      'Read a defensive build profile and identify which record lacks stack-overwrite detection.',
      $scenario$A fictional software assurance team compares three build summaries. The exercise is a defensive mitigation review; no binary is supplied.$scenario$,
      $objective$Identify the build with stack protection disabled and decode its proof token.$objective$,
      $artifact$BUILD PROFILE A
  stack_canary=enabled
  NX=enabled
  PIE=enabled
  proof_b64=Tk9UX1RIRV9QUk9PRg==

BUILD PROFILE B
  stack_canary=disabled
  NX=enabled
  PIE=enabled
  RELRO=full
  proof_b64=Q0J7N2JiNzY1ZThkYWQ4MWUzZGU5MDcyZDY5MzcyM2ZjOTF9

BUILD PROFILE C
  stack_canary=enabled
  NX=disabled
  PIE=enabled
  proof_b64=Tk9UX1RIRV9QUk9PRg==$artifact$,
      $task$Identify the profile where stack_canary is disabled. Do not confuse it with NX or PIE. Decode that profile's proof_b64 value.$task$,
      $safety$Defensive build-metadata review only. No executable, payload or exploitation procedure is provided.$safety$,
      75, 15, array['binary-exploitation','stack-canary','mitigations','easy']::text[],
      array['Stack canary','NX and PIE at a conceptual level']::text[],
      'Read the stack_canary field, not the NX or PIE fields.',
      'Only one profile explicitly says stack_canary=disabled.',
      'Profile B lacks the stack guard. Decode its proof_b64 field.'
    ),
    (
      '10800001-1080-4080-8080-000000000009', 'forensics', 'forensics-timeline-order',
      'The UTC Timeline',
      'Normalize three synthetic timestamps and find the earliest event in UTC.',
      $scenario$A fictional SOC receives timestamps from systems in different time zones. The records are synthetic and provided for timeline practice.$scenario$,
      $objective$Convert the supplied offsets to UTC, identify the earliest event and decode its proof token.$objective$,
      $artifact$EVENT A
  id=EV-A
  timestamp=2026-12-12T09:10:00+02:00
  proof_b64=Tk9UX1RIRV9QUk9PRg==
  normalized_utc=2026-12-12T07:10:00Z

EVENT B
  id=EV-B
  timestamp=2026-12-12T08:00:00+03:00
  proof_b64=Q0J7ODgzNGRmNTI4MjI4OTE3ZDQyYWY3NDQ0NDU0OTUxM2Z9
  normalized_utc=2026-12-12T05:00:00Z

EVENT C
  id=EV-C
  timestamp=2026-12-12T07:05:00Z
  proof_b64=Tk9UX1RIRV9QUk9PRg==
  normalized_utc=2026-12-12T07:05:00Z

All normalized values are supplied for checking your conversion.$artifact$,
      $task$Sort the normalized UTC timestamps from earliest to latest. Decode the proof_b64 value for the earliest event.$task$,
      $safety$Synthetic timestamp exercise only. No real user, device or location data is included.$safety$,
      75, 15, array['digital-forensics','timeline','utc','timestamps','easy']::text[],
      array['UTC','Time-zone offsets','ISO 8601 timestamps']::text[],
      'A positive offset means local time is ahead of UTC; subtract the offset to obtain UTC.',
      'Compare 05:00Z, 07:05Z and 07:10Z.',
      'EV-B at 05:00Z is earliest. Decode its proof_b64 field.'
    ),
    (
      '10800001-1080-4080-8080-000000000010', 'forensics', 'forensics-integrity-chain',
      'The First Digest Mismatch',
      'Compare custody records and locate the first stage where an evidence digest changes.',
      $scenario$A fictional evidence item has moved through collection, acquisition, transfer and analyst-copy stages. The hashes are synthetic.$scenario$,
      $objective$Identify the first custody record that differs from the acquisition digest and decode its proof token.$objective$,
      $artifact$ORIGINAL ACQUISITION MANIFEST
  evidence=EV-204
  sha256=aa11bb22cc33dd44

CUSTODY RECORDS

A) stage=collection_receipt
   sha256=aa11bb22cc33dd44
   proof_b64=Tk9UX1RIRV9QUk9PRg==

B) stage=acquisition_receipt
   sha256=aa11bb22cc33dd44
   proof_b64=Tk9UX1RIRV9QUk9PRg==

C) stage=transfer_receipt
   sha256=ee55ff66aa77bb88
   proof_b64=Q0J7MjI5OTBhNjJkZjNmNzA4ZDlhOTE1YmFlNGZhOTYxNzZ9

D) stage=analyst_working_copy
   sha256=ee55ff66aa77bb88
   proof_b64=Tk9UX1RIRV9QUk9PRg==$artifact$,
      $task$Compare the records in order against the original acquisition digest. Find the first stage with a different digest and decode that record's proof_b64 value.$task$,
      $safety$Fictional evidence ledger only. No real files, devices or forensic images are involved.$safety$,
      75, 15, array['digital-forensics','chain-of-custody','hash-integrity','easy']::text[],
      array['SHA-256 digest comparison','Chain of custody']::text[],
      'Use the original acquisition manifest as the baseline.',
      'Collection and acquisition still match; inspect the next stage.',
      'The first mismatch is transfer_receipt in record C. Decode its proof_b64 field.'
    ),
    (
      '10800001-1080-4080-8080-000000000011', 'osint-misc', 'osint-source-provenance',
      'Trust the Original Source',
      'Compare an official signed release with an unverified mirror and a social repost.',
      $scenario$A fictional open-source project is verifying a software release. All project names, signatures and digests are invented for this exercise.$scenario$,
      $objective$Select the authoritative source record and decode its proof token.$objective$,
      $artifact$RELEASE CLAIMS

A) source=official_project_release_page
   version=2.4.1
   signed_tag=verified
   artifact_digest=9f31c7a4...d2e4
   release_note_digest=9f31c7a4...d2e4
   proof_b64=Q0J7NjIxZjliZDRiZGEwZmNjYmM0ZDVmZGYyMmFjZmM0OTR9

B) source=third_party_mirror
   version=2.4.1
   signed_tag=not_checked
   artifact_digest=9f31c7a4...d2e4
   proof_b64=Tk9UX1RIRV9QUk9PRg==

C) source=social_post
   version=2.4.2
   signed_tag=not_provided
   download_link=unrelated_file_host
   proof_b64=Tk9UX1RIRV9QUk9PRg==$artifact$,
      $task$Choose the record published by the project whose signed tag is verified and whose digest matches the release note. Decode that record's proof_b64 value.$task$,
      $safety$Fictional public-source records only. No real repository, person or private account is investigated.$safety$,
      75, 15, array['osint','source-provenance','digital-signatures','verification','easy']::text[],
      array['Primary and secondary sources','Digital signatures at a conceptual level']::text[],
      'A mirror can copy a file but is not automatically an authoritative source.',
      'Look for the project-controlled release page and a verified signed tag.',
      'Record A is the authoritative verified source. Decode its proof_b64 field.'
    ),
    (
      '10800001-1080-4080-8080-000000000012', 'osint-misc', 'osint-metadata-context',
      'What the Metadata Cannot Say',
      'Separate a supported timestamp observation from unsupported claims about location or identity.',
      $scenario$A fictional analyst reviews three synthetic file metadata summaries. The exercise teaches evidence limits and privacy-aware reporting.$scenario$,
      $objective$Identify the metadata record that supports a timestamp but does not establish location, then decode its proof token.$objective$,
      $artifact$METADATA RECORDS

A) filename=Dhaka-office.jpg
   GPS=absent
   note=filename is not location evidence
   proof_b64=Tk9UX1RIRV9QUk9PRg==

B) filename=export-17.jpg
   DateTimeOriginal=2026-12-12T08:00:00Z
   GPS=absent
   software=export-tool-2.1
   note=timestamp is recorded; capture location is not established
   proof_b64=Q0J7ODVjMjM4MDIzNzkxMjRkNzNhMDRiYWI4MDMyZThlYmV9

C) filename=camera-01.jpg
   device_model=ExampleCam X
   owner_identity=not_recorded
   note=device model does not identify a person
   proof_b64=Tk9UX1RIRV9QUk9PRg==$artifact$,
      $task$Select the record that supports a recorded timestamp while explicitly showing no GPS location evidence. Decode that record's proof_b64 value.$task$,
      $safety$Synthetic metadata only. No private individuals, real locations, device identifiers or personal data are investigated.$safety$,
      75, 15, array['osint','metadata','privacy','evidence-limits','easy']::text[],
      array['File metadata','EXIF at a conceptual level','Evidence-based reporting']::text[],
      'A filename does not prove where an image was taken.',
      'A device model does not identify its owner. Look for a timestamp field and absent GPS.',
      'Record B contains the timestamp and no GPS data. Decode its proof_b64 field.'
    )
  ) as b(
    id, category_slug, slug, title, summary, scenario, objective, artifact, task, safety,
    points, estimated_minutes, tags, prerequisites, hint_1, hint_2, hint_3
  )
)
insert into public.challenges (
  id, category_id, slug, title, summary, description_md, difficulty,
  points, estimated_minutes, tags, prerequisites, status, hints
)
select
  batch.id::uuid,
  category.id,
  batch.slug,
  batch.title,
  batch.summary,
  'Scenario:' || E'\n' || batch.scenario ||
  E'\n\nObjective:\n' || batch.objective ||
  E'\n\nEvidence:\n' || batch.artifact ||
  E'\n\nTask:\n' || batch.task ||
  E'\n\nSafety boundary:\n' || batch.safety,
  'easy',
  batch.points,
  batch.estimated_minutes,
  batch.tags,
  batch.prerequisites,
  'draft',
  jsonb_build_array(batch.hint_1, batch.hint_2, batch.hint_3)
from batch
join public.challenge_categories as category
  on category.slug = batch.category_slug
on conflict (slug) do update set
  title = excluded.title,
  summary = excluded.summary,
  description_md = excluded.description_md,
  difficulty = excluded.difficulty,
  points = excluded.points,
  estimated_minutes = excluded.estimated_minutes,
  tags = excluded.tags,
  prerequisites = excluded.prerequisites,
  status = case when public.challenges.status = 'published' then 'published' else 'draft' end,
  hints = excluded.hints;

comment on constraint challenges_difficulty_check on public.challenges is
  'Supports the four CTF difficulty tiers: easy, medium, hard and expert.';
