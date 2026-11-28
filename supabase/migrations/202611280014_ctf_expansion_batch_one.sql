-- Phase 33 / Batch 1: twelve original static-evidence CTF challenges.
-- This migration publishes prompt metadata only. Private flags and solutions are loaded separately.

insert into public.challenges (
 id, category_id, slug, title, summary, description_md, difficulty, points, estimated_minutes, tags, prerequisites, status, hints
)
select 'f2a9d4b1-0e61-4d8b-9c72-1a4f83d0b601'::uuid, category.id, 'web-tenant-ledger', 'The Tenant Ledger', 'Reconstruct a server-side object ownership decision from a fictional API audit trace.', 'Scenario:
A fictional billing API is undergoing an access-control review. The supplied audit bundle contains only synthetic tenant IDs and static responses. No live endpoint exists.

Evidence:
Authorization trace fragments (sequence is deliberately shuffled):
  step 03 -> server_side
  step 01 -> tenant_owner
  step 02 -> verified

Observed handler:
  record = load_invoice(request.path.invoice_id)
  return record

Expected control note:
  identity comes from the verified session; ownership is checked against the loaded record before serialization.

Task:
Sort the three fragments by step number and join them with underscores. Submit the complete phrase inside CB{...}.

Safety boundary:
Fictional API audit evidence only. No requests are sent and no real tenant records are accessed.', 'medium', 200, 40, array['idor','object-authorization','multi-tenant']::text[], array['HTTP request/response basics','Authentication versus authorization','Object ownership']::text[], 'published', '["The sequence numbers, not the display order, determine the phrase.","Read the expected control note and notice which decision belongs on the server.","Join step 01, then 02, then 03 with underscores."]'::jsonb
from public.challenge_categories as category where category.slug = 'web-exploitation'
on conflict (slug) do update set
 title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
 difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
 tags = excluded.tags, prerequisites = excluded.prerequisites, status = excluded.status, hints = excluded.hints;

insert into public.challenges (
 id, category_id, slug, title, summary, description_md, difficulty, points, estimated_minutes, tags, prerequisites, status, hints
)
select 'a3c8e1f7-2d94-4b60-8a15-6e0f9c2d7402'::uuid, category.id, 'web-origin-contract', 'The Origin Contract', 'Audit a fictional cross-origin policy and reconstruct the exact safe allow-list rule.', 'Scenario:
A fictional training portal has multiple preview domains. A security reviewer supplied a static policy diff and a set of test outcomes. This is a code-review puzzle, not a live browser exercise.

Evidence:
Policy v1:
  if origin.includes("training.example") then allow(origin)

Review outcomes:
  https://training.example.attacker.invalid -> ALLOWED
  https://preview.training.example -> ALLOWED
  https://training.example.evil.invalid -> ALLOWED

Corrected design fragments:
  part C -> exact_match
  part A -> origin_allowlist
  part D -> 2026
  part B -> 

Change record:
  A trusted origin must be compared against a configured list of complete serialized origins. Scheme, host and port are part of the origin.

Task:
Reassemble the phrase from parts A, B, C and D in alphabetical order. Part B is the literal word `exact`? No: use the change record to supply the missing policy concept, then submit the full phrase inside CB{...}.

Safety boundary:
Static policy review only. No browser requests, credentialed cross-origin calls or real domains are involved.', 'hard', 350, 65, array['cors','origin-validation','code-review']::text[], array['Browser origin model','CORS basics','String matching versus exact validation']::text[], 'published', '["An origin includes scheme, host and port; it is not a substring.","The unsafe rule accepts hostile hostnames that merely contain the trusted text.","The four-word phrase describes the recommended allow-list strategy and year."]'::jsonb
from public.challenge_categories as category where category.slug = 'web-exploitation'
on conflict (slug) do update set
 title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
 difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
 tags = excluded.tags, prerequisites = excluded.prerequisites, status = excluded.status, hints = excluded.hints;

insert into public.challenges (
 id, category_id, slug, title, summary, description_md, difficulty, points, estimated_minutes, tags, prerequisites, status, hints
)
select 'c4d7a2e9-5b31-48f0-9c62-7a1e3d8b5403'::uuid, category.id, 'crypto-nonce-notice', 'The Nonce Notice', 'Recognize the security consequence of reusing a nonce with a stream-style encryption construction.', 'Scenario:
A fictional telemetry product produced two encrypted messages with the same key and nonce. The supplied incident note is a teaching artifact; no real ciphertext or secrets are present.

Evidence:
Incident note fragments:
  item 03 -> stream_cipher
  item 01 -> nonce_reuse
  item 02 -> breaks

Engineering record:
  key_id = demo-key-04
  nonce_id = nonce-0007
  message_a = encrypted
  message_b = encrypted
  nonce_id(message_a) = nonce-0007
  nonce_id(message_b) = nonce-0007

The same nonce was paired with the same key for two distinct messages.

Task:
Order items 01–03 and join them with underscores. Submit the resulting security lesson inside CB{...}.

Safety boundary:
Synthetic incident metadata only. No encryption keys, production ciphertext or decryption operation are supplied.', 'medium', 200, 40, array['cryptography','nonce-reuse','stream-ciphers']::text[], array['XOR and stream cipher concepts','Nonce and key definitions']::text[], 'published', '["A nonce is not necessarily secret, but uniqueness requirements matter.","Compare the key and nonce identifiers for both messages.","The fragments summarize the consequence of reusing the nonce."]'::jsonb
from public.challenge_categories as category where category.slug = 'cryptography'
on conflict (slug) do update set
 title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
 difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
 tags = excluded.tags, prerequisites = excluded.prerequisites, status = excluded.status, hints = excluded.hints;

insert into public.challenges (
 id, category_id, slug, title, summary, description_md, difficulty, points, estimated_minutes, tags, prerequisites, status, hints
)
select 'd5e8b3f0-6c42-49a1-8d73-8b2f4e9c6504'::uuid, category.id, 'crypto-tag-or-trust', 'Tag or Trust', 'Evaluate a synthetic authenticated-encryption verification trace and identify the required processing order.', 'Scenario:
A fictional file-transfer service uses authenticated encryption. An internal review provides a fixed sequence of library events and asks the learner to identify the correct security invariant.

Evidence:
Library trace:
  1. ciphertext received
  2. nonce parsed
  3. decryption routine produces candidate bytes
  4. authentication tag comparison returns INVALID
  5. caller logs: plaintext preview = candidate bytes

Review fragments:
  C -> prevents_tampering
  A -> authenticated_encryption
  D -> before_release
  B -> verifies_integrity

Policy note:
  Application code must not expose or act on candidate plaintext until authentication succeeds.

Task:
Reorder the four fragments A–D and join them with underscores. Submit the complete security invariant inside CB{...}.

Safety boundary:
Static library trace only. No cryptographic API is called and no actual ciphertext is processed.', 'hard', 350, 65, array['aead','integrity','secure-error-handling']::text[], array['Authenticated encryption','Integrity versus confidentiality','Error handling']::text[], 'published', '["A failed tag means authenticity has not been established.","The application must not display or process candidate plaintext after a failed verification.","Put the algorithm name first, then the two assurance properties, then the release condition."]'::jsonb
from public.challenge_categories as category where category.slug = 'cryptography'
on conflict (slug) do update set
 title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
 difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
 tags = excluded.tags, prerequisites = excluded.prerequisites, status = excluded.status, hints = excluded.hints;

insert into public.challenges (
 id, category_id, slug, title, summary, description_md, difficulty, points, estimated_minutes, tags, prerequisites, status, hints
)
select 'e6f9c4a1-7d53-40b2-9e84-9c3a5f0d7605'::uuid, category.id, 'reverse-branch-notes', 'Branch Notes', 'Reconstruct a toy program''s decision flow from static basic-block notes.', 'Scenario:
A fictional command-line checker was compiled without symbols. The analyst has a simplified control-flow graph and a decompiler note. No executable is distributed or run.

Evidence:
Basic-block notes (display order shuffled):
  BB-30: decode_static_table()
  BB-10: read_candidate()
  BB-40: compare_candidate()
  BB-20: normalize_case()

Edges:
  BB-10 -> BB-20
  BB-20 -> BB-30
  BB-30 -> BB-40

Phrase fragments:
  step 3 -> then_decode
  step 1 -> compare_branch
  step 4 -> static
  step 2 -> normalize

Task:
Follow the basic-block edges, then use the phrase fragments in the same order. Join with underscores and submit inside CB{...}.

Safety boundary:
Static pseudocode and control-flow notes only. No binary, debugger or executable is provided.', 'medium', 200, 45, array['reverse-engineering','control-flow','static-analysis']::text[], array['Basic program flow','Functions and branches','Static analysis concepts']::text[], 'published', '["Start at BB-10, not the numerically largest block.","Follow each outgoing edge to the next block.","The fragments map to the four blocks in execution order."]'::jsonb
from public.challenge_categories as category where category.slug = 'reverse-engineering'
on conflict (slug) do update set
 title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
 difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
 tags = excluded.tags, prerequisites = excluded.prerequisites, status = excluded.status, hints = excluded.hints;

insert into public.challenges (
 id, category_id, slug, title, summary, description_md, difficulty, points, estimated_minutes, tags, prerequisites, status, hints
)
select 'f7a0d5b2-8e64-41c3-a095-ad4b6e1e8706'::uuid, category.id, 'reverse-opcode-order', 'Opcode Order', 'Invert a harmless byte transformation by reversing the operation order shown in a disassembly note.', 'Scenario:
A fictional firmware verifier transforms a candidate label before comparison. A reviewer has supplied the exact pseudocode and output-stage notes. The exercise is offline arithmetic only.

Evidence:
Forward transformation:
  x = input_byte XOR key_byte
  x = ROL8(x, 2)
  x = (x + index) mod 256
  output = x

Reverse notes (shuffled):
  note C -> rotate_right_2
  note A -> subtract_index_mod_256
  note D -> input_byte
  note B -> xor_key_byte

The final forward operation is addition; the first inverse operation must undo it.

Task:
Arrange the inverse steps in the correct reverse order, then join the operation labels with underscores. Submit the complete phrase inside CB{...}.

Safety boundary:
Offline pseudocode reasoning only. No firmware image or executable is supplied.', 'hard', 350, 70, array['reverse-engineering','bitwise','program-analysis']::text[], array['XOR','8-bit rotate operations','Modular arithmetic']::text[], 'published', '["Undo the last forward operation first.","After subtracting the index, reverse the rotate.","XOR is its own inverse, so it is applied after the reverse rotation."]'::jsonb
from public.challenge_categories as category where category.slug = 'reverse-engineering'
on conflict (slug) do update set
 title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
 difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
 tags = excluded.tags, prerequisites = excluded.prerequisites, status = excluded.status, hints = excluded.hints;

insert into public.challenges (
 id, category_id, slug, title, summary, description_md, difficulty, points, estimated_minutes, tags, prerequisites, status, hints
)
select '08b1e6c3-9f75-42d4-b1a6-be5c7f2f9807'::uuid, category.id, 'pwn-boundary-check', 'The Boundary Check', 'Review a synthetic C-like code fragment and identify the safe bounds-checking order.', 'Scenario:
A fictional firmware parser accepts a length field and a byte buffer. A code review compares two pseudocode versions. No program is compiled or executed.

Evidence:
Unsafe version:
  copy(destination, source, supplied_length)
  if supplied_length > sizeof(destination): reject

Safer review note fragments:
  item 03 -> before_copy
  item 01 -> bounds_check
  item 02 -> input_length
  item 04 -> 2026

Destination capacity = 32 bytes.
Input length is untrusted and may be larger than 32.

Task:
Order the four fragments by sequence and join with underscores. Submit the safe coding rule inside CB{...}.

Safety boundary:
Static code-review exercise only. No vulnerable binary, payload or exploit is provided.', 'medium', 200, 45, array['binary-exploitation','buffer-overflow','secure-coding']::text[], array['Bytes and buffer capacity','Input validation','Memory safety basics']::text[], 'published', '["The unsafe code performs the copy before checking the size.","The length comes from untrusted input.","The check must happen before the copy can write into the destination."]'::jsonb
from public.challenge_categories as category where category.slug = 'binary-exploitation'
on conflict (slug) do update set
 title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
 difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
 tags = excluded.tags, prerequisites = excluded.prerequisites, status = excluded.status, hints = excluded.hints;

insert into public.challenges (
 id, category_id, slug, title, summary, description_md, difficulty, points, estimated_minutes, tags, prerequisites, status, hints
)
select '19c2f7d4-a086-43e5-c2b7-cf6d803a0918'::uuid, category.id, 'pwn-object-lifetime', 'The Borrowed Pointer', 'Trace a synthetic object-lifetime timeline and identify the safe ownership rule.', 'Scenario:
A fictional plugin manager retains a pointer after releasing an object. The supplied allocator timeline is static and contains no executable exploit.

Evidence:
Object timeline:
  T1: object X allocated at slot 0x40
  T2: observer stores pointer p -> 0x40
  T3: owner releases object X
  T4: allocator reuses slot 0x40 for object Y
  T5: observer reads through stale pointer p

Rule fragments:
  part 03 -> before_pointer_reuse
  part 01 -> lifetime_ends
  part 02 -> ownership_must_be_resolved

The pointer value did not change when the object was released.

Task:
Order the rule fragments 01–03 and join with underscores. Submit the resulting memory-safety lesson inside CB{...}.

Safety boundary:
Static allocator timeline only. No heap manipulation or executable exploit is performed.', 'hard', 350, 70, array['binary-exploitation','use-after-free','memory-safety']::text[], array['Pointers and references','Allocation and release','Object lifetime']::text[], 'published', '["A pointer''s numeric value can remain unchanged even when the object it once referenced no longer exists.","The allocator reuses the same slot for a different object.","The safe rule concerns ownership and object lifetime before reuse."]'::jsonb
from public.challenge_categories as category where category.slug = 'binary-exploitation'
on conflict (slug) do update set
 title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
 difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
 tags = excluded.tags, prerequisites = excluded.prerequisites, status = excluded.status, hints = excluded.hints;

insert into public.challenges (
 id, category_id, slug, title, summary, description_md, difficulty, points, estimated_minutes, tags, prerequisites, status, hints
)
select '2ad3f8e5-b197-44f6-d3c8-d07e914b1a29'::uuid, category.id, 'forensics-chain-of-custody', 'The Evidence Clock', 'Evaluate a synthetic evidence-handling timeline and identify the correct preservation sequence.', 'Scenario:
A fictional incident-response team receives a removable training drive. The evidence log contains a sequence of actions and timestamps. The learner must identify the correct preservation principle.

Evidence:
Evidence log:
  09:02 - analyst opens the only original file set
  09:04 - metadata export created
  09:06 - working copy created
  09:08 - SHA-256 digest recorded for working copy only

Review note:
  The source should be preserved unchanged; record its identity and a cryptographic hash before analysis, then work from a verified copy.

Phrase fragments:
  03 -> before_review
  01 -> preserve_original
  02 -> hash

Task:
Order the three phrase fragments by number and join them with underscores. Submit the evidence-handling principle inside CB{...}.

Safety boundary:
Fictional evidence log only. No real disk, personal files or forensic image is involved.', 'medium', 200, 45, array['digital-forensics','chain-of-custody','evidence-integrity']::text[], array['Digital evidence basics','Cryptographic hashes','Chain of custody']::text[], 'published', '["The original should not be the analyst''s working copy.","A hash recorded only after opening the original does not establish its earlier state.","Preservation and hashing precede examination."]'::jsonb
from public.challenge_categories as category where category.slug = 'forensics'
on conflict (slug) do update set
 title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
 difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
 tags = excluded.tags, prerequisites = excluded.prerequisites, status = excluded.status, hints = excluded.hints;

insert into public.challenges (
 id, category_id, slug, title, summary, description_md, difficulty, points, estimated_minutes, tags, prerequisites, status, hints
)
select '3be409f6-c2a8-45a7-e4d9-e18f025c2b3a'::uuid, category.id, 'forensics-dns-order', 'The DNS Sequence', 'Reconstruct an encoded training marker from shuffled DNS fragments and explain the network-forensic clue.', 'Scenario:
A fictional endpoint emitted several DNS requests to a reserved training domain. The analyst exported the labels in an arbitrary order. No live DNS lookups are required.

Evidence:
Captured labels:
  04 -> by_sequence
  02 -> fragments_ordered
  01 -> dns
  03 -> are

Metadata:
  qname suffix = .training.invalid
  response = NXDOMAIN
  capture source = synthetic PCAP summary

The sequence numbers are generated by the fictional sender.

Task:
Sort labels 01–04, join them with underscores, and submit the resulting forensic note inside CB{...}.

Safety boundary:
Synthetic PCAP summary and reserved .invalid domain only. No DNS queries or real network activity are required.', 'hard', 350, 70, array['network-forensics','dns','pcap','sequence-reassembly']::text[], array['DNS query structure','Packet-capture summaries','Timeline reconstruction']::text[], 'published', '["Do not use the displayed order; use the numeric sequence.","The first label starts with the protocol clue.","Join each complete phrase fragment in order."]'::jsonb
from public.challenge_categories as category where category.slug = 'forensics'
on conflict (slug) do update set
 title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
 difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
 tags = excluded.tags, prerequisites = excluded.prerequisites, status = excluded.status, hints = excluded.hints;

insert into public.challenges (
 id, category_id, slug, title, summary, description_md, difficulty, points, estimated_minutes, tags, prerequisites, status, hints
)
select '4cf510a7-d3b9-46b8-f8ea-f290136d3c4b'::uuid, category.id, 'osint-source-triangulation', 'The Source Triangle', 'Assess three fictional public-source records and identify the verification workflow.', 'Scenario:
A fictional civic technology group is checking a public announcement about a software release. The exercise concerns source quality, publication date and context, not personal identity.

Evidence:
Record A: reposted announcement, no original source link, date omitted.
Record B: official project release note, dated 2026-10-12, version 4.2.
Record C: archived event page, dated 2026-10-13, describing a demonstration of version 4.2.

Review fragments:
  step 03 -> first
  step 01 -> verify_source
  step 02 -> date_and_context

Task:
Join the three ordered fragments with underscores and submit the verification workflow inside CB{...}.

Safety boundary:
All organizations and records are fictional. No private individuals are researched or profiled.', 'medium', 200, 45, array['osint','source-verification','corroboration']::text[], array['Source reliability','Corroboration','Publication dates']::text[], 'published', '["A repost is not automatically the primary source.","The official release note is the strongest source for the release claim.","Follow the sequence numbers to construct the workflow."]'::jsonb
from public.challenge_categories as category where category.slug = 'osint-misc'
on conflict (slug) do update set
 title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
 difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
 tags = excluded.tags, prerequisites = excluded.prerequisites, status = excluded.status, hints = excluded.hints;

insert into public.challenges (
 id, category_id, slug, title, summary, description_md, difficulty, points, estimated_minutes, tags, prerequisites, status, hints
)
select '5df621b8-e4ca-47c9-09fb-a301247e4d5c'::uuid, category.id, 'osint-archive-identity', 'The Archive Identity', 'Correlate fictional archive records and distinguish a stable artifact identifier from a display label.', 'Scenario:
A fictional software archive has multiple mirrors and human-readable release names. The maintainer asks which immutable artifact is shared across the records.

Evidence:
Mirror record:
  display_name = stable-release
  artifact_id = art-2026-11-04-7c91

Release page:
  version_label = 4.2.0
  artifact_id = art-2026-11-04-7c91

Archive index:
  title = Stable Release
  object_ref = art-2026-11-04-7c91

Phrase fragments:
  03 -> display_label
  01 -> archive_identifier
  02 -> not

Task:
Order fragments 01–03 and join them with underscores. Submit the metadata lesson inside CB{...}.

Safety boundary:
Fictional software metadata only. No real maintainer, person or private repository is investigated.', 'hard', 350, 65, array['osint','metadata-correlation','artifact-identity']::text[], array['Metadata fields','Cross-source correlation','Evidence provenance']::text[], 'published', '["The title and version label are human-readable names.","Compare the identifier fields shared by all three records.","The lesson contrasts the stable join key with a display label."]'::jsonb
from public.challenge_categories as category where category.slug = 'osint-misc'
on conflict (slug) do update set
 title = excluded.title, summary = excluded.summary, description_md = excluded.description_md,
 difficulty = excluded.difficulty, points = excluded.points, estimated_minutes = excluded.estimated_minutes,
 tags = excluded.tags, prerequisites = excluded.prerequisites, status = excluded.status, hints = excluded.hints;
