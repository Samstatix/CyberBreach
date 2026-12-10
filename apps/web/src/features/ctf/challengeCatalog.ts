/**
 * Original CyberBreach CTF content. This browser-safe catalogue contains prompts,
 * evidence and progressive hints only. Flags and full walkthroughs stay server-side.
 */
export type ChallengeDifficulty = "medium" | "hard" | "expert";
export type ChallengeCategory = "web-exploitation" | "cryptography" | "reverse-engineering" | "binary-exploitation" | "forensics" | "osint-misc";
export type Challenge = {
  id: string; slug: string; category: ChallengeCategory; title: string;
  difficulty: ChallengeDifficulty; points: number; estimatedMinutes: number;
  summary: string; objective: string; scenario: string; artifact: string; task: string;
  prerequisites: string[]; hints: string[]; safety: string; tags: string[];
  status?: "published" | "draft";
};

export const challengeCatalog: Challenge[] = [
  {
    "id": "ad9a78d4-ce0b-5688-9f20-8cf7a6d4b840",
    "slug": "web-broken-badge",
    "category": "web-exploitation",
    "title": "Badge Without a Gate",
    "difficulty": "medium",
    "points": 150,
    "estimatedMinutes": 35,
    "summary": "Find the broken object-level authorization check in a fictional badge API.",
    "objective": "Identify the badge record returned to a user who does not own it, then explain the missing authorization control.",
    "scenario": "You are reviewing a fictional training portal after a learner reports seeing another account's badge. The API is in scope only inside this supplied evidence. No live target exists.",
    "artifact": "SESSION user=learner-17\n\nGET /api/badges/5101 -> 200\n{\"owner\":\"learner-17\",\"badge\":\"FOUNDATIONS\"}\n\nGET /api/badges/5102 -> 200\n{\"owner\":\"learner-44\",\"badge\":\"INCIDENT-LEAD\",\"record\":\"NORTH-17\"}\n\nGET /api/badges/5103 -> 403\n{\"error\":\"forbidden\"}",
    "task": "Which badge ID was returned successfully even though its owner is a different user? Submit the ID inside the standard CB{...} wrapper.",
    "prerequisites": [
      "HTTP request and response basics",
      "Authentication versus authorization"
    ],
    "hints": [
      "Compare the session identity with the owner field in every successful response.",
      "A valid login does not automatically authorize access to every object.",
      "The mismatched successful record is the one to report."
    ],
    "safety": "Fictional API transcript only; no network requests or real accounts are involved.",
    "tags": [
      "idor",
      "broken-access-control",
      "api"
    ]
  },
  {
    "id": "df67fae7-3795-51f0-8dad-efa3106d4074",
    "slug": "web-redirect-boundary",
    "category": "web-exploitation",
    "title": "URL Authority",
    "difficulty": "hard",
    "points": 300,
    "estimatedMinutes": 60,
    "summary": "Reason about URL parsing and a flawed string-prefix allow-list.",
    "objective": "Determine the actual host and port selected by a URL parser when a validator checks only a string prefix.",
    "scenario": "A fictional support portal validates redirect destinations using a string-prefix check. A security review includes the exact parser output for a suspicious but accepted input.",
    "artifact": "Validator pseudocode:\n  if destination.startsWith(\"https://portal.training.test\"):\n      allow(destination)\n\nAccepted input:\n  https://portal.training.test@127.0.0.1:8443/admin/export\n\nURL parser result:\n  protocol = https:\n  username = portal.training.test\n  hostname = 127.0.0.1\n  port = 8443\n  pathname = /admin/export",
    "task": "Report the parsed hostname and port as one flag value, replacing dots and the colon with underscores.",
    "prerequisites": [
      "URL structure",
      "HTTP redirects and allow-lists"
    ],
    "hints": [
      "A URL can contain user information before the @ symbol.",
      "The hostname is the authority component after the @ symbol, not necessarily the text at the beginning.",
      "Read the parser's hostname and port fields, not the original string."
    ],
    "safety": "Static parser output only; no redirect is performed and no internal service is contacted.",
    "tags": [
      "url-parsing",
      "open-redirect",
      "ssrf-awareness"
    ]
  },
  {
    "id": "bfcf22e9-0adf-541f-ac33-c3b047fa632d",
    "slug": "web-claims-wrong-place",
    "category": "web-exploitation",
    "title": "A Header Is Not a Role",
    "difficulty": "expert",
    "points": 500,
    "estimatedMinutes": 90,
    "summary": "Trace a multi-step authorization decision across a verified token, tenant path and client-controlled header.",
    "objective": "Identify the trust-boundary error that lets a request pass an administrative check.",
    "scenario": "A fictional audit export endpoint has a tenant check and a role check. Review the code and the single captured request; the exercise is limited to this supplied program trace.",
    "artifact": "Handler:\n  claims = verifySignedToken(request.token)\n  if claims.tenant_id != request.path.tenant_id:\n      deny(403)\n  role = request.headers[\"x-role\"] ?? claims.role\n  if role == \"admin\":\n      return exportAuditLog()\n  deny(403)\n\nCaptured request:\n  token.tenant_id = org-17\n  token.role = analyst\n  path.tenant_id = org-17\n  X-Role = admin\n  response = 200\n  export_id = EX-9904",
    "task": "Name the unsafe source used for the privileged role decision. Use the flag wrapper with the phrase shown by the vulnerable header name and trust failure.",
    "prerequisites": [
      "JWT claims",
      "Tenant isolation",
      "Server-side authorization"
    ],
    "hints": [
      "The tenant comparison succeeds, so inspect the separate role decision.",
      "A signed token is verified, but the code later reads another value from the request.",
      "Headers are supplied by the requester and are not proof of privilege."
    ],
    "safety": "Code-review exercise using fictional tokens and a fixed trace; no authentication bypass is performed against a real service.",
    "tags": [
      "authorization",
      "jwt",
      "tenant-isolation",
      "trust-boundary"
    ]
  },
  {
    "id": "9ef76366-9a92-51c2-91dd-19e1444140c1",
    "slug": "crypto-shifted-archive",
    "category": "cryptography",
    "title": "A Shift in the Archive",
    "difficulty": "medium",
    "points": 150,
    "estimatedMinutes": 35,
    "summary": "Decode a classical Caesar shift and explain why encoding is not encryption.",
    "objective": "Recover a short training flag from a Caesar-shifted string.",
    "scenario": "An old archive note was shifted by a fixed number of alphabet positions. The braces and punctuation were left unchanged.",
    "artifact": "Ciphertext:\n  JI{yvahapvu_pz_uva_zljbypaf}\n\nAnalyst note:\n  Every alphabetic character was shifted forward by the same number of places. The shift is 7.",
    "task": "Reverse the shift and submit the recovered flag exactly as written.",
    "prerequisites": [
      "Alphabet positions",
      "Basic substitution ciphers"
    ],
    "hints": [
      "A forward shift of 7 must be reversed by shifting backward by 7.",
      "Apply the shift to letters only; underscores and braces remain unchanged.",
      "Check that the result begins with the platform's CB{ prefix."
    ],
    "safety": "Offline puzzle; no real cryptographic material or credentials are used.",
    "tags": [
      "caesar",
      "classical-cryptography",
      "encoding"
    ]
  },
  {
    "id": "fe34edea-b6b8-5cd1-be00-3a49317fec74",
    "slug": "crypto-reused-stream",
    "category": "cryptography",
    "title": "The Reused Stream",
    "difficulty": "hard",
    "points": 300,
    "estimatedMinutes": 65,
    "summary": "Recover a repeating XOR keystream from a known plaintext and a reused ciphertext stream.",
    "objective": "Derive the repeating key bytes and use them to decode the second message.",
    "scenario": "A fictional telemetry service encrypted two messages with the same repeating XOR key. One plaintext is known because it was a fixed status template.",
    "artifact": "Known plaintext:\n  status=ok;user=guest;id\n\nCiphertext of known plaintext (hex):\n  383138553e36644e207e2c522e3764463e202a55702c3d\n\nSecond ciphertext (hex):\n  0807224f2e333c5314373c54382006523f373c40263624\n\nBoth ciphertexts were encrypted with the same repeating key.",
    "task": "Use the known plaintext and its ciphertext to recover the repeating key, then decrypt the second ciphertext. Submit the recovered message.",
    "prerequisites": [
      "XOR operation",
      "Hexadecimal bytes",
      "Known-plaintext reasoning"
    ],
    "hints": [
      "For XOR, ciphertext XOR plaintext reveals the key byte at that position.",
      "The key repeats, so bytes at positions separated by the key length share a key byte.",
      "Apply the recovered repeating key to the second ciphertext."
    ],
    "safety": "Offline byte exercise with synthetic data; no real encrypted traffic is supplied.",
    "tags": [
      "xor",
      "known-plaintext",
      "stream-cipher"
    ]
  },
  {
    "id": "b9b9765f-8aac-503c-9a93-6c4b40a0563d",
    "slug": "crypto-small-modulus",
    "category": "cryptography",
    "title": "The Small Modulus",
    "difficulty": "expert",
    "points": 500,
    "estimatedMinutes": 95,
    "summary": "Factor a deliberately tiny RSA modulus and recover an ASCII message block by block.",
    "objective": "Factor n, derive the private exponent and decrypt each ciphertext integer.",
    "scenario": "A fictional legacy device used a tiny RSA modulus for a training-only message. Each character was encrypted as its ASCII integer using textbook RSA.",
    "artifact": "Public key:\n  n = 11413\n  e = 17\n\nCiphertext blocks (decimal, one ASCII character per block):\n  6424, 6593, 1625, 2026, 2422, 5283, 10698, 10698, 6197, 1176,\n  10706, 1861, 2026, 6197, 8234, 4521, 10706, 5283, 1176, 11216\n\nTraining constraint: n is intentionally small enough to factor with basic trial division.",
    "task": "Factor n, calculate φ(n), find the modular inverse d of e, decrypt each block with m = c^d mod n, and join the resulting ASCII characters.",
    "prerequisites": [
      "Prime factorization",
      "Euler's totient",
      "Modular inverses",
      "RSA decryption"
    ],
    "hints": [
      "Search for the two prime factors of 11413; they are close to the square root.",
      "Calculate φ(n) = (p − 1)(q − 1), then find d such that e·d ≡ 1 mod φ(n).",
      "Decrypt each block separately and convert the result to its ASCII character."
    ],
    "safety": "Small-number mathematics exercise; the key is intentionally insecure and is not used for real data.",
    "tags": [
      "rsa",
      "factorization",
      "modular-arithmetic"
    ]
  },
  {
    "id": "acc2eb76-ff0f-5ef8-ab45-b9e613024a1f",
    "slug": "reverse-strings-static",
    "category": "reverse-engineering",
    "title": "Strings in the Static",
    "difficulty": "medium",
    "points": 150,
    "estimatedMinutes": 35,
    "summary": "Inspect a program's embedded string and identify a simple representation layer.",
    "objective": "Decode the embedded Base64 string and recover the original message.",
    "scenario": "A fictional command-line utility prints a startup banner. A static string extractor found one encoded constant in its read-only data section.",
    "artifact": "Extracted constant:\n  Q0J7c3RyaW5nc19hcmVfY2x1ZXN9\n\nDisassembler note:\n  The program calls a Base64 decoder before displaying this constant.",
    "task": "Decode the constant from Base64 and submit the resulting string.",
    "prerequisites": [
      "Hexadecimal and Base64 basics",
      "Strings in compiled programs"
    ],
    "hints": [
      "Base64 uses letters, numbers, + and /, with optional padding.",
      "This is a representation change, not encryption.",
      "Decode the complete constant as one Base64 value."
    ],
    "safety": "Static string puzzle only; no executable file is provided or run.",
    "tags": [
      "static-analysis",
      "base64",
      "strings"
    ]
  },
  {
    "id": "ac25d654-53d5-5a2e-bb88-709afe5be461",
    "slug": "reverse-branch-table",
    "category": "reverse-engineering",
    "title": "The Branch Table",
    "difficulty": "hard",
    "points": 300,
    "estimatedMinutes": 65,
    "summary": "Reverse a simple byte transformation from a program's loop and output buffer.",
    "objective": "Invert the transformation applied to each byte and recover the accepted input.",
    "scenario": "A fictional checker transforms a candidate byte string before comparing it with an embedded constant. You have the loop and the transformed output, but not the original input.",
    "artifact": "Transformation loop:\n  for i, b in enumerate(input):\n      out[i] = ((b XOR 0x31) + 3*i) AND 0xff\n\nEmbedded output (hex):\n  7276504c605666585a6f8c667d7b98807383958b958b",
    "task": "Invert the operations in reverse order for every byte, then convert the recovered bytes to ASCII.",
    "prerequisites": [
      "XOR",
      "Byte arithmetic",
      "Reading simple pseudocode"
    ],
    "hints": [
      "Undo addition before undoing XOR.",
      "Subtract 3*i from output[i] modulo 256.",
      "XOR the result with 0x31 to recover the original byte."
    ],
    "safety": "Offline pseudocode exercise; no binary or live target is involved.",
    "tags": [
      "static-analysis",
      "control-flow",
      "byte-transform"
    ]
  },
  {
    "id": "0481b38d-d938-5fd2-a436-b6417c62a7a1",
    "slug": "reverse-opcode-breadcrumbs",
    "category": "reverse-engineering",
    "title": "Opcode Breadcrumbs",
    "difficulty": "expert",
    "points": 500,
    "estimatedMinutes": 95,
    "summary": "Reverse a composed byte transformation using XOR, rotation and index-dependent arithmetic.",
    "objective": "Reconstruct the original byte sequence by applying the inverse operations in the correct order.",
    "scenario": "A fictional embedded checker uses a small transformation routine before comparing its input. The key and operation order are visible in a decompiler note.",
    "artifact": "Routine:\n  x = (byte + 7*i) mod 256\n  x = ROL8(x, 3)\n  out[i] = x XOR key[i mod 4]\n\nKey bytes:\n  13 37 A5 5C\n\nOutput bytes (hex):\n  097de9106713c9e8afaad0c98e49030ae56082fbe4371d",
    "task": "For each byte, XOR with the repeating key, rotate right by 3 bits, subtract 7*i modulo 256, and decode the recovered ASCII.",
    "prerequisites": [
      "Bitwise XOR",
      "8-bit rotate operations",
      "Modular byte arithmetic"
    ],
    "hints": [
      "The last operation in the routine is XOR, so undo it first.",
      "A left rotate by 3 is reversed by a right rotate by 3.",
      "After rotation is undone, subtract the index contribution modulo 256."
    ],
    "safety": "Offline byte-transformation puzzle only; no executable or system interaction is required.",
    "tags": [
      "reverse-engineering",
      "bitwise-operations",
      "transform-analysis"
    ]
  },
  {
    "id": "1f0f3d27-d9b8-5cea-bccc-07a29a57af73",
    "slug": "pwn-stack-map",
    "category": "binary-exploitation",
    "title": "The Stack Map",
    "difficulty": "medium",
    "points": 150,
    "estimatedMinutes": 40,
    "summary": "Read a simplified stack-frame layout and calculate the saved return-address offset.",
    "objective": "Calculate the byte offset from the start of a local buffer to the saved instruction pointer.",
    "scenario": "A training binary was compiled for a fictional 64-bit target. The debugger's stack layout is supplied; no exploit needs to be executed.",
    "artifact": "Stack frame (addresses increase upward):\n  buffer[32]       offsets 0–31\n  saved RBP         offsets 32–39\n  saved RIP         offsets 40–47\n\nThe input begins at offset 0 of buffer.",
    "task": "How many bytes from the start of the buffer reach the first byte of saved RIP? Submit the decimal offset.",
    "prerequisites": [
      "Bytes and memory addresses",
      "Stack frames",
      "Saved frame pointer"
    ],
    "hints": [
      "The buffer occupies 32 bytes.",
      "The saved frame pointer occupies the next 8 bytes.",
      "Add both regions before the saved return address."
    ],
    "safety": "Static stack-layout exercise; no exploit payload is executed and no target binary is supplied.",
    "tags": [
      "stack",
      "memory-layout",
      "buffer-overflow"
    ]
  },
  {
    "id": "bec90394-c021-5457-bb64-a18697156c7b",
    "slug": "pwn-format-string-ledger",
    "category": "binary-exploitation",
    "title": "The Format-String Ledger",
    "difficulty": "hard",
    "points": 300,
    "estimatedMinutes": 65,
    "summary": "Reconstruct a leaked byte string from positional pointer values in a safe, synthetic trace.",
    "objective": "Interpret little-endian 64-bit values and concatenate their byte representation.",
    "scenario": "A fictional diagnostic program incorrectly treats user input as a format string. A sanitized debugger trace shows three positional values; the task is offline analysis only.",
    "artifact": "Sanitized output:\n  %1$p -> 0x616d726f667b4243\n  %2$p -> 0x676e697274735f74\n  %3$p -> 0x00007d6b61656c5f\n\nTarget architecture: little-endian, 64-bit.",
    "task": "Convert each 64-bit value to eight little-endian bytes, remove only trailing null bytes, concatenate in order and read the ASCII string.",
    "prerequisites": [
      "Hexadecimal",
      "Little-endian byte order",
      "Format-string concept"
    ],
    "hints": [
      "A 64-bit value is eight bytes; write each byte from least significant to most significant.",
      "Do not reverse the order of the three positional values.",
      "Remove null terminators at the end of each displayed chunk, not printable characters."
    ],
    "safety": "Sanitized numeric trace only; no format-string payload is sent to a program.",
    "tags": [
      "format-string",
      "little-endian",
      "memory-disclosure"
    ]
  },
  {
    "id": "9f792810-442f-56e9-8ab3-7019bb6e6e95",
    "slug": "pwn-heap-afterlife",
    "category": "binary-exploitation",
    "title": "Heap Afterlife",
    "difficulty": "expert",
    "points": 500,
    "estimatedMinutes": 90,
    "summary": "Trace a use-after-free caused by allocator reuse of a freed chunk.",
    "objective": "Identify which object occupies the reused chunk and what the stale pointer reads.",
    "scenario": "A fictional application stores references to heap objects. A debug allocator trace shows a freed chunk being reused by a later allocation of the same size class.",
    "artifact": "Trace:\n  1. A = malloc(0x30) -> 0x55556000\n  2. A->label = \"PUBLIC\"\n  3. free(A)\n  4. B = malloc(0x30) -> 0x55556000\n  5. B->label = \"ARCHIVE-REVIEW-27\"\n  6. legacy_view(A)->label -> \"ARCHIVE-REVIEW-27\"\n\nThe legacy_view reference was not cleared after free(A).",
    "task": "Explain the lifetime error and submit the flag that names the memory-safety bug pattern.",
    "prerequisites": [
      "Heap allocation and free",
      "Pointers and object lifetime",
      "Use-after-free"
    ],
    "hints": [
      "Compare the address returned for A and B.",
      "The same chunk address is reused after A is freed.",
      "The old reference still points to the reused chunk, so it now observes B's label."
    ],
    "safety": "Static allocator trace only; no heap corruption or executable exploit is performed.",
    "tags": [
      "heap",
      "use-after-free",
      "memory-safety"
    ]
  },
  {
    "id": "ee663ae3-9d17-5496-b6ce-2f921de4e982",
    "slug": "forensics-one-minute",
    "category": "forensics",
    "title": "One Minute Missing",
    "difficulty": "medium",
    "points": 150,
    "estimatedMinutes": 35,
    "summary": "Build a short incident timeline from synthetic authentication logs.",
    "objective": "Identify the repeated source address associated with failed SSH attempts.",
    "scenario": "A fictional Linux training host reports an unusual login sequence. The log excerpt uses documentation-only IP addresses.",
    "artifact": "Nov 27 08:12:04 analyst-lab sshd: Failed password for invalid user admin from 192.0.2.44\nNov 27 08:12:11 analyst-lab sshd: Failed password for analyst from 192.0.2.44\nNov 27 08:12:19 analyst-lab sshd: Failed password for analyst from 192.0.2.44\nNov 27 08:14:02 analyst-lab sshd: Accepted publickey for analyst from 192.0.2.25",
    "task": "Identify the source IP repeated across the failed attempts. Replace dots with underscores inside the CB{...} wrapper.",
    "prerequisites": [
      "Log timestamps",
      "IP address structure",
      "Authentication events"
    ],
    "hints": [
      "Separate failed authentication events from the successful one.",
      "Compare the source address on the three failed attempts.",
      "The successful login uses a different address."
    ],
    "safety": "Synthetic log data only; 192.0.2.0/24 is reserved for documentation examples.",
    "tags": [
      "linux-logs",
      "timeline",
      "incident-response"
    ]
  },
  {
    "id": "ee1d5936-6306-5a67-8383-f7ffe64ae04c",
    "slug": "forensics-dns-breadcrumbs",
    "category": "forensics",
    "title": "DNS Breadcrumbs",
    "difficulty": "hard",
    "points": 300,
    "estimatedMinutes": 65,
    "summary": "Reassemble a Base32 data sequence from ordered synthetic DNS query labels.",
    "objective": "Order the numbered labels, remove sequence prefixes, concatenate the payload and decode Base32.",
    "scenario": "A fictional endpoint generated a burst of DNS queries to a training domain. The first label carries a sequence number and the remaining part carries encoded data.",
    "artifact": "DNS query labels (captured order is not guaranteed):\n  03-gx3smvqxg4.exfil.lab.test\n  01-inbhwzdoon.exfil.lab.test\n  05-pu.exfil.lab.test\n  02-pwg2dvnzvx.exfil.lab.test\n  04-3fnvrgyzle.exfil.lab.test\n\nEncoding: Base32, uppercase alphabet; padding omitted.",
    "task": "Sort the fragments by their two-digit sequence number, remove each sequence prefix, concatenate the payload labels and Base32-decode the result.",
    "prerequisites": [
      "DNS query structure",
      "Base32 encoding",
      "Evidence ordering"
    ],
    "hints": [
      "The numeric prefix defines the fragment order.",
      "Remove the prefix and separators before concatenating the payload.",
      "Base32 padding may be omitted; restore it if your decoder requires it."
    ],
    "safety": "Synthetic DNS names under the reserved training domain; no DNS lookups are required.",
    "tags": [
      "dns",
      "network-forensics",
      "base32",
      "exfiltration-detection"
    ]
  },
  {
    "id": "6f6286c1-fe87-5621-827f-941d97e7eedb",
    "slug": "forensics-carved-header",
    "category": "forensics",
    "title": "Carved from Unallocated Space",
    "difficulty": "expert",
    "points": 500,
    "estimatedMinutes": 90,
    "summary": "Recover a deleted training artifact from a supplied hexadecimal byte sequence.",
    "objective": "Reassemble the ordered byte fragments and decode the original ASCII content.",
    "scenario": "A fictional disk image contains a deleted text artifact in unallocated space. The examiner has already established fragment order and extracted the bytes.",
    "artifact": "Fragment order from the allocation map:\n  extent-02 -> 7b6361727665645f66726f6d5f\n  extent-01 -> 4342\n  extent-03 -> 756e616c6c6f63617465647d\n\nAll values are hexadecimal bytes. The fragments are intentionally listed out of order.",
    "task": "Reorder the extents 01, 02, 03, concatenate their hex bytes, convert to ASCII and submit the recovered content.",
    "prerequisites": [
      "Hexadecimal bytes",
      "File carving concepts",
      "Evidence integrity"
    ],
    "hints": [
      "The allocation map gives the order, not the order in which the excerpts are displayed.",
      "Concatenate the hex values before decoding.",
      "Two hexadecimal characters represent one byte."
    ],
    "safety": "Synthetic byte fragments only; no disk image or real user data is involved.",
    "tags": [
      "file-carving",
      "hexadecimal",
      "disk-forensics"
    ]
  },
  {
    "id": "bfc2d4ab-3250-5979-afc2-73798db87d4d",
    "slug": "osint-poster-pier-nine",
    "category": "osint-misc",
    "title": "The Poster at Pier Nine",
    "difficulty": "medium",
    "points": 150,
    "estimatedMinutes": 40,
    "summary": "Correlate clues from fictional public event material without investigating a real person.",
    "objective": "Identify the fictional venue from a poster and an archived public notice.",
    "scenario": "A fictional city tourism office asks you to verify the venue printed on an old event poster. Every organization, venue and record in this exercise is invented.",
    "artifact": "Poster text:\n  NORTHPORT COMMUNITY TECHNOLOGY FAIR\n  Saturday · 14:00–18:00\n  Waterfront district · Hall beside the old ferry clock\n\nArchived city notice:\n  The public event hall beside the old ferry clock is listed in the municipal venue index as Pier 9.\n\nCity: Northport (fictional).",
    "task": "Combine the poster's waterfront clue with the archived municipal notice. Submit the city and venue number in the flag wrapper, using underscores.",
    "prerequisites": [
      "Source verification",
      "Cross-referencing public records",
      "Ethical OSINT"
    ],
    "hints": [
      "The poster gives a landmark, not the formal venue name.",
      "Use the archived municipal notice to map the landmark to the venue index.",
      "The city name and venue number form the requested value."
    ],
    "safety": "All people, places and records are fictional. Do not apply this workflow to identify or locate private individuals.",
    "tags": [
      "osint",
      "source-verification",
      "fictional-investigation"
    ]
  },
  {
    "id": "8e3bda1f-fff5-5c55-b3a0-92d441c0e916",
    "slug": "osint-three-mirrors",
    "category": "osint-misc",
    "title": "The Three Mirrors",
    "difficulty": "hard",
    "points": 300,
    "estimatedMinutes": 65,
    "summary": "Correlate three fictional public records to identify a shared software build identifier.",
    "objective": "Find the value repeated across an archive snapshot, status record and release note.",
    "scenario": "A fictional open-source project has inconsistent release labels across three public pages. Your task is to identify the stable build identifier, not to attribute activity to a person.",
    "artifact": "Archive snapshot:\n  /releases/2026-11-20 -> build_id = bld-7e91\n\nStatus page:\n  deployment = green\n  artifact_ref = bld-7e91\n\nPublic release note:\n  release channel = stable\n  build identifier = bld-7e91\n  display version = 2.4.0",
    "task": "Identify the stable build identifier that appears in all three records. Submit it inside CB{...}.",
    "prerequisites": [
      "Source correlation",
      "Identifiers versus display labels",
      "Evidence provenance"
    ],
    "hints": [
      "Do not assume the human-readable version is the unique artifact identifier.",
      "Compare the identifier fields across all three sources.",
      "The repeated value is the strongest cross-source match."
    ],
    "safety": "Fictional project records only; no real domains, maintainers or accounts are investigated.",
    "tags": [
      "osint",
      "metadata-correlation",
      "verification"
    ]
  },
  {
    "id": "095c4415-dd2b-5dc9-a9ef-02c926ae04ec",
    "slug": "osint-signal-without-person",
    "category": "osint-misc",
    "title": "Signal Without a Person",
    "difficulty": "expert",
    "points": 500,
    "estimatedMinutes": 90,
    "summary": "Correlate synthetic infrastructure metadata while deliberately avoiding personal attribution.",
    "objective": "Combine a release note, archive record and status timestamp to recover a fictional location-time token.",
    "scenario": "A fictional service owner wants to know which internal archive generated a test deployment. The evidence contains infrastructure metadata only; personal attribution is explicitly out of scope.",
    "artifact": "Build manifest:\n  archive_region = east-archive\n  package_digest = sha256:7f91...c204\n\nStatus event:\n  package_digest = sha256:7f91...c204\n  ready_at = 04:17 UTC\n\nMirror index:\n  package_digest = sha256:7f91...c204\n  source_region = east-archive\n\nThe digest is the same in all three records.",
    "task": "Correlate the matching package digest, then combine the source region and ready time. Replace the hyphen and colon with underscores inside CB{...}.",
    "prerequisites": [
      "Evidence correlation",
      "Timestamp normalization",
      "Privacy-preserving OSINT"
    ],
    "hints": [
      "The package digest is the join key across the three records.",
      "Use the region from the manifest/mirror index, not a guessed geographic location.",
      "Use the UTC ready_at time exactly as shown."
    ],
    "safety": "Synthetic infrastructure metadata only. The challenge forbids identifying or profiling real people.",
    "tags": [
      "osint",
      "infrastructure-metadata",
      "privacy"
    ]
  },
  ...([
    {
      "id": "f2a9d4b1-0e61-4d8b-9c72-1a4f83d0b601",
      "slug": "web-tenant-ledger",
      "category": "web-exploitation",
      "title": "The Tenant Ledger",
      "difficulty": "medium",
      "points": 200,
      "estimatedMinutes": 40,
      "summary": "Reconstruct a server-side object ownership decision from a fictional API audit trace.",
      "objective": "Identify the ordered authorization rule that must be enforced before returning a tenant-owned record.",
      "scenario": "A fictional billing API is undergoing an access-control review. The supplied audit bundle contains only synthetic tenant IDs and static responses. No live endpoint exists.",
      "artifact": "Authorization trace fragments (sequence is deliberately shuffled):\n  step 03 -> server_side\n  step 01 -> tenant_owner\n  step 02 -> verified\n\nObserved handler:\n  record = load_invoice(request.path.invoice_id)\n  return record\n\nExpected control note:\n  identity comes from the verified session; ownership is checked against the loaded record before serialization.",
      "task": "Sort the three fragments by step number and join them with underscores. Submit the complete phrase inside CB{...}.",
      "prerequisites": [
        "HTTP request/response basics",
        "Authentication versus authorization",
        "Object ownership"
      ],
      "hints": [
        "The sequence numbers, not the display order, determine the phrase.",
        "Read the expected control note and notice which decision belongs on the server.",
        "Join step 01, then 02, then 03 with underscores."
      ],
      "safety": "Fictional API audit evidence only. No requests are sent and no real tenant records are accessed.",
      "tags": [
        "idor",
        "object-authorization",
        "multi-tenant"
      ],
    },
    {
      "id": "a3c8e1f7-2d94-4b60-8a15-6e0f9c2d7402",
      "slug": "web-origin-contract",
      "category": "web-exploitation",
      "title": "The Origin Contract",
      "difficulty": "hard",
      "points": 350,
      "estimatedMinutes": 65,
      "summary": "Audit a fictional cross-origin policy and reconstruct the exact safe allow-list rule.",
      "objective": "Determine the exact validation rule from a policy review and ordered evidence fragments.",
      "scenario": "A fictional training portal has multiple preview domains. A security reviewer supplied a static policy diff and a set of test outcomes. This is a code-review puzzle, not a live browser exercise.",
      "artifact": "Policy v1:\n  if origin.includes(\"training.example\") then allow(origin)\n\nReview outcomes:\n  https://training.example.attacker.invalid -> ALLOWED\n  https://preview.training.example -> ALLOWED\n  https://training.example.evil.invalid -> ALLOWED\n\nCorrected design fragments:\n  part C -> match\n  part A -> origin_allowlist\n  part D -> 2026\n  part B -> exact\n\nChange record:\n  A trusted origin must be compared against a configured list of complete serialized origins. Scheme, host and port are part of the origin.",
      "task": "Reassemble the phrase from parts A, B, C and D in alphabetical order. Join parts A, B, C and D in alphabetical order with underscores, then submit the complete phrase inside CB{...}.",
      "prerequisites": [
        "Browser origin model",
        "CORS basics",
        "String matching versus exact validation"
      ],
      "hints": [
        "An origin includes scheme, host and port; it is not a substring.",
        "The unsafe rule accepts hostile hostnames that merely contain the trusted text.",
        "The four-word phrase describes the recommended allow-list strategy and year."
      ],
      "safety": "Static policy review only. No browser requests, credentialed cross-origin calls or real domains are involved.",
      "tags": [
        "cors",
        "origin-validation",
        "code-review"
      ],
    },
    {
      "id": "c4d7a2e9-5b31-48f0-9c62-7a1e3d8b5403",
      "slug": "crypto-nonce-notice",
      "category": "cryptography",
      "title": "The Nonce Notice",
      "difficulty": "medium",
      "points": 200,
      "estimatedMinutes": 40,
      "summary": "Recognize the security consequence of reusing a nonce with a stream-style encryption construction.",
      "objective": "Recover the security lesson from a synthetic incident note and distinguish nonce uniqueness from key secrecy.",
      "scenario": "A fictional telemetry product produced two encrypted messages with the same key and nonce. The supplied incident note is a teaching artifact; no real ciphertext or secrets are present.",
      "artifact": "Incident note fragments:\n  item 03 -> stream_cipher\n  item 01 -> nonce_reuse\n  item 02 -> breaks\n\nEngineering record:\n  key_id = demo-key-04\n  nonce_id = nonce-0007\n  message_a = encrypted\n  message_b = encrypted\n  nonce_id(message_a) = nonce-0007\n  nonce_id(message_b) = nonce-0007\n\nThe same nonce was paired with the same key for two distinct messages.",
      "task": "Order items 01–03 and join them with underscores. Submit the resulting security lesson inside CB{...}.",
      "prerequisites": [
        "XOR and stream cipher concepts",
        "Nonce and key definitions"
      ],
      "hints": [
        "A nonce is not necessarily secret, but uniqueness requirements matter.",
        "Compare the key and nonce identifiers for both messages.",
        "The fragments summarize the consequence of reusing the nonce."
      ],
      "safety": "Synthetic incident metadata only. No encryption keys, production ciphertext or decryption operation are supplied.",
      "tags": [
        "cryptography",
        "nonce-reuse",
        "stream-ciphers"
      ],
    },
    {
      "id": "d5e8b3f0-6c42-49a1-8d73-8b2f4e9c6504",
      "slug": "crypto-tag-or-trust",
      "category": "cryptography",
      "title": "Tag or Trust",
      "difficulty": "hard",
      "points": 350,
      "estimatedMinutes": 65,
      "summary": "Evaluate a synthetic authenticated-encryption verification trace and identify the required processing order.",
      "objective": "Choose the safe handling rule when an authentication tag fails before plaintext is released.",
      "scenario": "A fictional file-transfer service uses authenticated encryption. An internal review provides a fixed sequence of library events and asks the learner to identify the correct security invariant.",
      "artifact": "Library trace:\n  1. ciphertext received\n  2. nonce parsed\n  3. decryption routine produces candidate bytes\n  4. authentication tag comparison returns INVALID\n  5. caller logs: plaintext preview = candidate bytes\n\nReview fragments:\n  C -> prevents_tampering\n  A -> authenticated_encryption\n  D -> before_release\n  B -> verifies_integrity\n\nPolicy note:\n  Application code must not expose or act on candidate plaintext until authentication succeeds.",
      "task": "Reorder the four fragments A–D and join them with underscores. Submit the complete security invariant inside CB{...}.",
      "prerequisites": [
        "Authenticated encryption",
        "Integrity versus confidentiality",
        "Error handling"
      ],
      "hints": [
        "A failed tag means authenticity has not been established.",
        "The application must not display or process candidate plaintext after a failed verification.",
        "Put the algorithm name first, then the two assurance properties, then the release condition."
      ],
      "safety": "Static library trace only. No cryptographic API is called and no actual ciphertext is processed.",
      "tags": [
        "aead",
        "integrity",
        "secure-error-handling"
      ],
    },
    {
      "id": "e6f9c4a1-7d53-40b2-9e84-9c3a5f0d7605",
      "slug": "reverse-branch-notes",
      "category": "reverse-engineering",
      "title": "Branch Notes",
      "difficulty": "medium",
      "points": 200,
      "estimatedMinutes": 45,
      "summary": "Reconstruct a toy program's decision flow from static basic-block notes.",
      "objective": "Identify the correct order of control-flow operations in a harmless synthetic checker.",
      "scenario": "A fictional command-line checker was compiled without symbols. The analyst has a simplified control-flow graph and a decompiler note. No executable is distributed or run.",
      "artifact": "Basic-block notes (display order shuffled):\n  BB-30: decode_static_table()\n  BB-10: read_candidate()\n  BB-40: compare_candidate()\n  BB-20: normalize_case()\n\nEdges:\n  BB-10 -> BB-20\n  BB-20 -> BB-30\n  BB-30 -> BB-40\n\nPhrase fragments:\n  step 3 -> then_decode\n  step 1 -> compare_branch\n  step 4 -> static\n  step 2 -> normalize",
      "task": "Follow the basic-block edges, then use the phrase fragments in the same order. Join with underscores and submit inside CB{...}.",
      "prerequisites": [
        "Basic program flow",
        "Functions and branches",
        "Static analysis concepts"
      ],
      "hints": [
        "Start at BB-10, not the numerically largest block.",
        "Follow each outgoing edge to the next block.",
        "The fragments map to the four blocks in execution order."
      ],
      "safety": "Static pseudocode and control-flow notes only. No binary, debugger or executable is provided.",
      "tags": [
        "reverse-engineering",
        "control-flow",
        "static-analysis"
      ],
    },
    {
      "id": "f7a0d5b2-8e64-41c3-a095-ad4b6e1e8706",
      "slug": "reverse-opcode-order",
      "category": "reverse-engineering",
      "title": "Opcode Order",
      "difficulty": "hard",
      "points": 350,
      "estimatedMinutes": 70,
      "summary": "Invert a harmless byte transformation by reversing the operation order shown in a disassembly note.",
      "objective": "Determine the inverse operation sequence for a composed byte transformation.",
      "scenario": "A fictional firmware verifier transforms a candidate label before comparison. A reviewer has supplied the exact pseudocode and output-stage notes. The exercise is offline arithmetic only.",
      "artifact": "Forward transformation:\n  x = input_byte XOR key_byte\n  x = ROL8(x, 2)\n  x = (x + index) mod 256\n  output = x\n\nReverse notes (shuffled):\n  note C -> rotate_right_2\n  note A -> subtract_index_mod_256\n  note D -> input_byte\n  note B -> xor_key_byte\n\nThe final forward operation is addition; the first inverse operation must undo it.",
      "task": "Arrange the inverse steps in the correct reverse order, then join the operation labels with underscores. Submit the complete phrase inside CB{...}.",
      "prerequisites": [
        "XOR",
        "8-bit rotate operations",
        "Modular arithmetic"
      ],
      "hints": [
        "Undo the last forward operation first.",
        "After subtracting the index, reverse the rotate.",
        "XOR is its own inverse, so it is applied after the reverse rotation."
      ],
      "safety": "Offline pseudocode reasoning only. No firmware image or executable is supplied.",
      "tags": [
        "reverse-engineering",
        "bitwise",
        "program-analysis"
      ],
    },
    {
      "id": "08b1e6c3-9f75-42d4-b1a6-be5c7f2f9807",
      "slug": "pwn-boundary-check",
      "category": "binary-exploitation",
      "title": "The Boundary Check",
      "difficulty": "medium",
      "points": 200,
      "estimatedMinutes": 45,
      "summary": "Review a synthetic C-like code fragment and identify the safe bounds-checking order.",
      "objective": "Identify the control that must occur before copying input into a fixed-size buffer.",
      "scenario": "A fictional firmware parser accepts a length field and a byte buffer. A code review compares two pseudocode versions. No program is compiled or executed.",
      "artifact": "Unsafe version:\n  copy(destination, source, supplied_length)\n  if supplied_length > sizeof(destination): reject\n\nSafer review note fragments:\n  item 03 -> before_copy\n  item 01 -> bounds_check\n  item 02 -> input_length\n  item 04 -> 2026\n\nDestination capacity = 32 bytes.\nInput length is untrusted and may be larger than 32.",
      "task": "Order the four fragments by sequence and join with underscores. Submit the safe coding rule inside CB{...}.",
      "prerequisites": [
        "Bytes and buffer capacity",
        "Input validation",
        "Memory safety basics"
      ],
      "hints": [
        "The unsafe code performs the copy before checking the size.",
        "The length comes from untrusted input.",
        "The check must happen before the copy can write into the destination."
      ],
      "safety": "Static code-review exercise only. No vulnerable binary, payload or exploit is provided.",
      "tags": [
        "binary-exploitation",
        "buffer-overflow",
        "secure-coding"
      ],
    },
    {
      "id": "19c2f7d4-a086-43e5-c2b7-cf6d803a0918",
      "slug": "pwn-object-lifetime",
      "category": "binary-exploitation",
      "title": "The Borrowed Pointer",
      "difficulty": "hard",
      "points": 350,
      "estimatedMinutes": 70,
      "summary": "Trace a synthetic object-lifetime timeline and identify the safe ownership rule.",
      "objective": "Determine why a stale reference is unsafe after the original object's lifetime ends.",
      "scenario": "A fictional plugin manager retains a pointer after releasing an object. The supplied allocator timeline is static and contains no executable exploit.",
      "artifact": "Object timeline:\n  T1: object X allocated at slot 0x40\n  T2: observer stores pointer p -> 0x40\n  T3: owner releases object X\n  T4: allocator reuses slot 0x40 for object Y\n  T5: observer reads through stale pointer p\n\nRule fragments:\n  part 03 -> before_free\n  part 01 -> invalidate_stale\n  part 02 -> references\n\nThe pointer value did not change when the object was released.",
      "task": "Order the rule fragments 01–03 and join with underscores. Submit the safe lifetime-management rule inside CB{...}.",
      "prerequisites": [
        "Pointers and references",
        "Allocation and release",
        "Object lifetime"
      ],
      "hints": [
        "A pointer's numeric value can remain unchanged even when the object it once referenced no longer exists.",
        "The allocator reuses the same slot for a different object.",
        "The safe rule concerns ownership and object lifetime before reuse."
      ],
      "safety": "Static allocator timeline only. No heap manipulation or executable exploit is performed.",
      "tags": [
        "binary-exploitation",
        "use-after-free",
        "memory-safety"
      ],
    },
    {
      "id": "2ad3f8e5-b197-44f6-d3c8-d07e914b1a29",
      "slug": "forensics-chain-of-custody",
      "category": "forensics",
      "title": "The Evidence Clock",
      "difficulty": "medium",
      "points": 200,
      "estimatedMinutes": 45,
      "summary": "Evaluate a synthetic evidence-handling timeline and identify the correct preservation sequence.",
      "objective": "Reconstruct the minimum defensible order for preserving a digital evidence source before analysis.",
      "scenario": "A fictional incident-response team receives a removable training drive. The evidence log contains a sequence of actions and timestamps. The learner must identify the correct preservation principle.",
      "artifact": "Evidence log:\n  09:02 - analyst opens the only original file set\n  09:04 - metadata export created\n  09:06 - working copy created\n  09:08 - SHA-256 digest recorded for working copy only\n\nReview note:\n  The source should be preserved unchanged; record its identity and a cryptographic hash before analysis, then work from a verified copy.\n\nPhrase fragments:\n  03 -> before_review\n  01 -> preserve_original\n  02 -> hash",
      "task": "Order the three phrase fragments by number and join them with underscores. Submit the evidence-handling principle inside CB{...}.",
      "prerequisites": [
        "Digital evidence basics",
        "Cryptographic hashes",
        "Chain of custody"
      ],
      "hints": [
        "The original should not be the analyst's working copy.",
        "A hash recorded only after opening the original does not establish its earlier state.",
        "Preservation and hashing precede examination."
      ],
      "safety": "Fictional evidence log only. No real disk, personal files or forensic image is involved.",
      "tags": [
        "digital-forensics",
        "chain-of-custody",
        "evidence-integrity"
      ],
    },
    {
      "id": "3be409f6-c2a8-45a7-e4d9-e18f025c2b3a",
      "slug": "forensics-dns-order",
      "category": "forensics",
      "title": "The DNS Sequence",
      "difficulty": "hard",
      "points": 350,
      "estimatedMinutes": 70,
      "summary": "Reconstruct an encoded training marker from shuffled DNS fragments and explain the network-forensic clue.",
      "objective": "Sort numbered synthetic DNS labels and recover the complete marker.",
      "scenario": "A fictional endpoint emitted several DNS requests to a reserved training domain. The analyst exported the labels in an arbitrary order. No live DNS lookups are required.",
      "artifact": "Captured labels:\n  04 -> by_sequence\n  02 -> must_be\n  01 -> dns_fragments\n  03 -> ordered\n\nMetadata:\n  qname suffix = .training.invalid\n  response = NXDOMAIN\n  capture source = synthetic PCAP summary\n\nThe sequence numbers are generated by the fictional sender.",
      "task": "Sort labels 01–04, join them with underscores, and submit the resulting forensic note inside CB{...}.",
      "prerequisites": [
        "DNS query structure",
        "Packet-capture summaries",
        "Timeline reconstruction"
      ],
      "hints": [
        "Do not use the displayed order; use the numeric sequence.",
        "The first label starts with the protocol clue.",
        "Join each complete phrase fragment in order."
      ],
      "safety": "Synthetic PCAP summary and reserved .invalid domain only. No DNS queries or real network activity are required.",
      "tags": [
        "network-forensics",
        "dns",
        "pcap",
        "sequence-reassembly"
      ],
    },
    {
      "id": "4cf510a7-d3b9-46b8-f8ea-f290136d3c4b",
      "slug": "osint-source-triangulation",
      "category": "osint-misc",
      "title": "The Source Triangle",
      "difficulty": "medium",
      "points": 200,
      "estimatedMinutes": 45,
      "summary": "Assess three fictional public-source records and identify the verification workflow.",
      "objective": "Select the ordered verification steps needed before relying on a public claim.",
      "scenario": "A fictional civic technology group is checking a public announcement about a software release. The exercise concerns source quality, publication date and context, not personal identity.",
      "artifact": "Record A: reposted announcement, no original source link, date omitted.\nRecord B: official project release note, dated 2026-10-12, version 4.2.\nRecord C: archived event page, dated 2026-10-13, describing a demonstration of version 4.2.\n\nReview fragments:\n  step 03 -> first\n  step 01 -> verify_source\n  step 02 -> date_and_context",
      "task": "Join the three ordered fragments with underscores and submit the verification workflow inside CB{...}.",
      "prerequisites": [
        "Source reliability",
        "Corroboration",
        "Publication dates"
      ],
      "hints": [
        "A repost is not automatically the primary source.",
        "The official release note is the strongest source for the release claim.",
        "Follow the sequence numbers to construct the workflow."
      ],
      "safety": "All organizations and records are fictional. No private individuals are researched or profiled.",
      "tags": [
        "osint",
        "source-verification",
        "corroboration"
      ],
    },
    {
      "id": "5df621b8-e4ca-47c9-09fb-a301247e4d5c",
      "slug": "osint-archive-identity",
      "category": "osint-misc",
      "title": "The Archive Identity",
      "difficulty": "hard",
      "points": 350,
      "estimatedMinutes": 65,
      "summary": "Correlate fictional archive records and distinguish a stable artifact identifier from a display label.",
      "objective": "Identify the correct join key across archive metadata and a release page.",
      "scenario": "A fictional software archive has multiple mirrors and human-readable release names. The maintainer asks which immutable artifact is shared across the records.",
      "artifact": "Mirror record:\n  display_name = stable-release\n  artifact_id = art-2026-11-04-7c91\n\nRelease page:\n  version_label = 4.2.0\n  artifact_id = art-2026-11-04-7c91\n\nArchive index:\n  title = Stable Release\n  object_ref = art-2026-11-04-7c91\n\nPhrase fragments:\n  03 -> display_label\n  01 -> archive_identifier\n  02 -> not",
      "task": "Order fragments 01–03 and join them with underscores. Submit the metadata lesson inside CB{...}.",
      "prerequisites": [
        "Metadata fields",
        "Cross-source correlation",
        "Evidence provenance"
      ],
      "hints": [
        "The title and version label are human-readable names.",
        "Compare the identifier fields shared by all three records.",
        "The lesson contrasts the stable join key with a display label."
      ],
      "safety": "Fictional software metadata only. No real maintainer, person or private repository is investigated.",
      "tags": [
        "osint",
        "metadata-correlation",
        "artifact-identity"
      ],
    },
    {
      "id": "10700001-1070-4070-8070-000000000001",
      "slug": "web-tenant-boundary-review",
      "category": "web-exploitation",
      "title": "The Tenant Boundary",
      "difficulty": "expert",
      "points": 500,
      "estimatedMinutes": 100,
      "summary": "Reconstruct a multi-tenant authorization decision from a fictional report-export trace.",
      "objective": "Identify the missing server-side ownership comparison between a verified principal and a loaded record.",
      "scenario": "A fictional reporting service is undergoing a tenant-isolation review. The supplied trace contains synthetic organization IDs and a static handler summary. No endpoint or customer record exists.",
      "artifact": "Verified context:\n  subject = analyst-7\n  tenant = org-17\n  role = analyst\n\nRequest:\n  GET /orgs/org-17/reports/R-441\n\nLoaded record:\n  report_id = R-441\n  owner_tenant = org-22\n  classification = restricted\n\nHandler trace:\n  1. verify token signature\n  2. compare token tenant with path tenant\n  3. load report by ID\n  4. serialize report\n  5. no comparison between token tenant and loaded record owner\n\nReview fragments:\n  03 -> server_side\n  01 -> verified_principal\n  02 -> record_tenant",
      "task": "Order review fragments 01–03 and join them with underscores. Submit the missing control principle inside CB{...}.",
      "prerequisites": ["HTTP request and response structure", "JWT claims and tenant identity", "Object-level authorization", "Trust boundaries"],
      "hints": ["The path tenant matches the verified token, but that is not the final ownership check.", "Compare the verified tenant with the owner_tenant on the record that was actually loaded.", "The three fragments describe the principal, the record and where the check must happen."],
      "safety": "Static fictional handler trace only. No real tenant, account, endpoint or data is accessed.",
      "tags": ["multi-tenant", "idor", "object-authorization", "trust-boundary"],
      "status": "draft"
    },
    {
      "id": "10700001-1070-4070-8070-000000000002",
      "slug": "crypto-nonce-ledger",
      "category": "cryptography",
      "title": "The Nonce Ledger",
      "difficulty": "expert",
      "points": 500,
      "estimatedMinutes": 105,
      "summary": "Correlate encryption metadata and assess the impact of nonce reuse under one authenticated-encryption key.",
      "objective": "Identify the repeated nonce relationship and state the required key-handling response.",
      "scenario": "A fictional telemetry archive is being reviewed after two encrypted records were generated with the same key identifier. The exercise provides metadata only; no real key or protected message is involved.",
      "artifact": "Cipher suite = AES-256-GCM\nKey ID = K-17\n\nRecord A:\n  message = M-014\n  nonce = 7c91a4e2d0338b10\n  AAD = device=04\n\nRecord B:\n  message = M-015\n  nonce = 91b3c6d8e2054f77\n  AAD = device=05\n\nRecord C:\n  message = M-019\n  nonce = 7c91a4e2d0338b10\n  AAD = device=09\n\nReview fragments:\n  03 -> key_rotation_required\n  01 -> same_key\n  02 -> repeated_nonce",
      "task": "Compare the key ID and nonce values, then order fragments 01–03 and join them with underscores inside CB{...}.",
      "prerequisites": ["Authenticated encryption", "Nonce and IV requirements", "Key identifiers", "Integrity and confidentiality"],
      "hints": ["Compare nonce values only after confirming the key identifier is the same.", "Records A and C share both the key ID and the nonce; different AAD does not make nonce reuse safe.", "The fragments state the relationship and the required key response in order."],
      "safety": "Synthetic encryption metadata only. No key, real ciphertext or live cryptographic service is supplied.",
      "tags": ["aes-gcm", "nonce-reuse", "key-management", "authenticated-encryption"],
      "status": "draft"
    },
    {
      "id": "10700001-1070-4070-8070-000000000003",
      "slug": "reverse-relocation-trace",
      "category": "reverse-engineering",
      "title": "The Relocation Trace",
      "difficulty": "expert",
      "points": 500,
      "estimatedMinutes": 105,
      "summary": "Interpret a fictional ELF relocation and call-flow extract to identify the validation routine before a sensitive export.",
      "objective": "Correlate a relocation entry with the symbol table and surrounding control-flow notes.",
      "scenario": "A fictional Linux utility is being reviewed after an unexpected report export. The evidence is a static ELF metadata extract and annotated call-flow summary. No executable is supplied or run.",
      "artifact": "ELF class = ELF64\nArchitecture = x86-64\nSection = .rela.text\n\nRelocation entries:\n  offset 0x11A4  type R_X86_64_PLT32  symbol validate_input\n  offset 0x11C0  type R_X86_64_PLT32  symbol export_report\n\nCall-flow note:\n  parse_request -> call at 0x11A4 -> policy branch -> call at 0x11C0\n\nSymbol table:\n  validate_input  value=0x1180  size=0x54\n  export_report   value=0x1240  size=0x90\n\nString cross-reference:\n  'input rejected' -> validate_input",
      "task": "Identify the relocated symbol called immediately before the export routine and report its relocation offset. Join the symbol and offset with an underscore.",
      "prerequisites": ["ELF sections and symbols", "Relocation entries", "Static call-flow analysis", "Program control flow"],
      "hints": ["The relocation table names the symbol associated with each call site.", "The call at 0x11A4 occurs before the policy branch and the export call at 0x11C0.", "Report both the symbol attached to relocation offset 0x11A4 and that exact offset."],
      "safety": "Static metadata and call-flow notes only. No binary is distributed, executed or modified.",
      "tags": ["elf", "relocations", "symbol-table", "static-analysis"],
      "status": "draft"
    },
    {
      "id": "10700001-1070-4070-8070-000000000004",
      "slug": "pwn-mitigation-audit",
      "category": "binary-exploitation",
      "title": "The Mitigation Audit",
      "difficulty": "expert",
      "points": 500,
      "estimatedMinutes": 100,
      "summary": "Evaluate a fictional binary's mitigation profile and identify the missing stack-overwrite detection layer.",
      "objective": "Distinguish enabled exploit mitigations from the absent guard relevant to an unchecked stack copy.",
      "scenario": "A software assurance team supplied compiler and loader metadata for a fictional 64-bit application. The challenge is a defensive build review, not an exploit-development task.",
      "artifact": "Binary = report-parser (ELF64)\n\nBuild metadata:\n  PIE = enabled\n  NX = enabled\n  RELRO = full\n  stack protector = disabled\n\nRuntime profile:\n  ASLR = enabled\n\nStack layout from the static frame report:\n  local buffer = 64 bytes\n  saved RBP = 8 bytes\n  saved RIP follows saved RBP\n\nCode review note:\n  a length-controlled copy can exceed the local buffer\n  no explicit bounds check is present",
      "task": "Calculate the byte offset from the start of the buffer to saved RIP, then name the missing compiler mitigation that detects a stack overwrite before return. Join the offset and mitigation with an underscore.",
      "prerequisites": ["Stack frames and local buffers", "Compiler hardening", "PIE, NX, RELRO and ASLR", "Memory-safety principles"],
      "hints": ["Add the 64-byte buffer and the 8-byte saved RBP to find where saved RIP begins.", "The build profile shows stack protector is disabled; the other listed mitigations do not replace that guard.", "Join the calculated offset and the name stack_canary with an underscore."],
      "safety": "Defensive build-metadata review only. No payload, executable or exploitation procedure is provided.",
      "tags": ["memory-safety", "stack-protector", "compiler-hardening", "mitigations"],
      "status": "draft"
    },
    {
      "id": "10700001-1070-4070-8070-000000000005",
      "slug": "forensics-evidence-ledger",
      "category": "forensics",
      "title": "The Evidence Ledger",
      "difficulty": "expert",
      "points": 500,
      "estimatedMinutes": 100,
      "summary": "Compare evidence hashes across a fictional custody trail and identify the first integrity discrepancy.",
      "objective": "Locate the earliest custody record whose digest no longer matches the original acquisition manifest.",
      "scenario": "A fictional incident-response team received an evidence package for independent review. The supplied custody ledger uses synthetic filenames, operators and SHA-256 values.",
      "artifact": "Original acquisition manifest:\n  artifact = auth.log\n  sha256 = a4c19f02...77d1\n\nCustody records:\n  08:10 collection_manifest  sha256=a4c19f02...77d1\n  08:12 acquisition_receipt  sha256=a4c19f02...77d1\n  08:19 transfer_receipt     sha256=b83d10aa...4c20\n  08:24 analyst_working_copy sha256=b83d10aa...4c20\n\nReview fragments:\n  03 -> document_and_investigate\n  01 -> transfer_receipt\n  02 -> first_digest_mismatch",
      "task": "Identify the first custody stage with a digest mismatch, then order fragments 01–03 and join them with underscores inside CB{...}.",
      "prerequisites": ["SHA-256 integrity checks", "Evidence acquisition", "Chain of custody", "Forensic documentation"],
      "hints": ["Use the original acquisition manifest as the comparison baseline.", "The collection and acquisition records match; compare the next custody record.", "The first mismatch occurs at the transfer receipt, before the analyst working copy."],
      "safety": "Fictional evidence ledger only. No real user files, devices or forensic images are involved.",
      "tags": ["digital-forensics", "chain-of-custody", "sha256", "evidence-integrity"],
      "status": "draft"
    },
    {
      "id": "10700001-1070-4070-8070-000000000006",
      "slug": "osint-mirror-provenance",
      "category": "osint-misc",
      "title": "The Mirror Provenance",
      "difficulty": "expert",
      "points": 500,
      "estimatedMinutes": 95,
      "summary": "Corroborate fictional software release metadata and distinguish authoritative provenance from mirror repetition.",
      "objective": "Identify the artifact digest independently supported by the signed release record and official release note.",
      "scenario": "A fictional open-source project is checking whether several mirrors contain the same release artifact. The exercise concerns software provenance only, not personal identity or private accounts.",
      "artifact": "Official release note:\n  version = 5.2.0\n  artifact_sha256 = 9f31c7a4b2e8065d1a47c8b0d4e29f63c1a0b8d7e5f4a2c6d9e1b3f7a8c0d2e4\n  publisher_signature = verified\n\nSigned tag record:\n  tag = v5.2.0\n  target_sha256 = 9f31c7a4b2e8065d1a47c8b0d4e29f63c1a0b8d7e5f4a2c6d9e1b3f7a8c0d2e4\n  signature = valid\n\nMirror A:\n  label = stable\n  artifact_sha256 = 9f31c7a4b2e8065d1a47c8b0d4e29f63c1a0b8d7e5f4a2c6d9e1b3f7a8c0d2e4\n\nMirror B:\n  label = stable\n  artifact_sha256 = 4c20a8e1d77f903b...81aa\n\nArchive index:\n  display_name = stable-release\n  digest = not recorded",
      "task": "Which artifact digest is corroborated by both authoritative records? Submit the visible digest value exactly as shown.",
      "prerequisites": ["Source hierarchy", "Digital signatures", "Cryptographic hashes", "Software supply-chain provenance"],
      "hints": ["A mirror label is not proof of authenticity, even when two mirrors agree.", "Use the official release note and the independently signed tag record.", "Both authoritative records show the digest beginning 9f31c7a4b2e8065d."],
      "safety": "All project names and release records are fictional. No real person, repository or private account is investigated.",
      "tags": ["osint", "software-provenance", "digital-signatures", "artifact-verification"],
      "status": "draft"
    }
,
  {
    id:"10800001-1080-4080-8080-000000000001",slug:"web-policy-composition",category:"web-exploitation",
    title:"The Policy Composition Trap",difficulty:"expert",points:600,estimatedMinutes:110,
    summary:"Audit a fictional API policy assembled from route, tenant and resource checks.",
    objective:"Find the missing authorization invariant across a multi-step request trace.",
    scenario:"A fictional document service uses three independent policy helpers. Review only the supplied pseudocode and fixed audit trace; no service exists.",
    artifact:"Policy trace:\n  principal.tenant = tenant-4\n  route.tenant = tenant-4\n  document.id = DOC-88\n  document.owner_tenant = tenant-9\n  route_check = PASS\n  role_check = PASS\n  resource_lookup = PASS\n  owner_tenant_check = NOT_EXECUTED\n  response = 200\n\nReview fragments:\n  01 -> principal_and_route\n  02 -> loaded_resource\n  03 -> ownership_invariant",
    task:"Order the three review fragments and join them with underscores inside CB{...}.",
    prerequisites:["Object-level authorization","Multi-tenant data models","Policy composition"],
    hints:["A route check only compares the principal with the requested tenant.","Inspect the tenant recorded on the resource returned by the lookup.","The missing invariant compares the verified principal tenant with the loaded resource owner."],
    safety:"Static fictional policy trace only. No request is sent and no real tenant data is accessed.",
    tags:["authorization","multi-tenant","policy-review","trust-boundary"],status:"draft"
  },
  {
    id:"10800001-1080-4080-8080-000000000002",slug:"crypto-nonce-collision-audit",category:"cryptography",
    title:"Collision at the Telemetry Vault",difficulty:"expert",points:600,estimatedMinutes:120,
    summary:"Audit nonce uniqueness across a synthetic authenticated-encryption key lifecycle.",
    objective:"Identify the key epoch with a repeated nonce and determine which records must be quarantined.",
    scenario:"A fictional device fleet reports duplicate nonce metadata. No keys or ciphertext are provided; this is a protocol-design and evidence-correlation exercise.",
    artifact:"Key epoch K-21:\n  R-101 nonce=0a17c2\n  R-102 nonce=0a17c3\n  R-103 nonce=0a17c2\nKey epoch K-22:\n  R-201 nonce=0a17c2\n  R-202 nonce=0a17c4\n\nRotation ledger:\n  K-21 active: 09:00–10:30\n  K-22 active: 10:30–12:00\n\nReview fragments:\n  A -> same_key_epoch\n  B -> duplicate_nonce\n  C -> isolate_affected_records",
    task:"Select the affected records from the same key epoch, then order fragments A–C inside CB{...}.",
    prerequisites:["Authenticated encryption","Nonce uniqueness","Key epochs and rotation","Evidence correlation"],
    hints:["Nonce reuse is evaluated within the same key and algorithm context.","K-22 has no duplicate nonce in the supplied records.","Compare R-101 and R-103 under K-21."],
    safety:"Synthetic nonce metadata only. No encryption keys, ciphertext or operational cryptographic service is supplied.",
    tags:["cryptography","nonce-reuse","key-management","protocol-audit"],status:"draft"
  },
  {
    id:"10800001-1080-4080-8080-000000000003",slug:"re-static-control-flow",category:"reverse-engineering",
    title:"The Branch That Never Returns",difficulty:"expert",points:600,estimatedMinutes:125,
    summary:"Reconstruct control flow from a fictional disassembly excerpt and symbol map.",
    objective:"Identify the branch condition that makes the validation-success block unreachable for the supplied input.",
    scenario:"A toy command-line validator was compiled for a reverse-engineering class. The excerpt is invented and contains no real software or executable.",
    artifact:"Toy disassembly:\n  0x1000  LOAD R1, [input_len]\n  0x1004  CMP  R1, #8\n  0x1008  JLE  0x1018\n  0x100C  CALL validate_checksum\n  0x1010  JMP  0x1020\n  0x1018  CALL reject_short_input\n  0x101C  JMP  0x1030\n  0x1020  CALL accept_input\n\nInput metadata:\n  input_len = 8\n\nSymbol map:\n  0x1018 = short_input_path\n  0x1020 = accept_path",
    task:"Determine whether the exact-length input reaches the checksum call or the short-input branch. Submit the branch mnemonic and destination address joined by an underscore inside CB{...}.",
    prerequisites:["Registers and flags","Compare and conditional branches","Basic assembly reading"],
    hints:["JLE means jump when less than or equal.","The comparison is against 8 and the input length is exactly 8.","Follow the branch target before reading the next sequential instruction."],
    safety:"Invented instruction trace only. No binary, exploit, malware or third-party program is involved.",
    tags:["reverse-engineering","assembly","control-flow","static-analysis"],status:"draft"
  },
  {
    id:"10800001-1080-4080-8080-000000000004",slug:"binary-stack-layout-review",category:"binary-exploitation",
    title:"A Stack Frame Under the Microscope",difficulty:"expert",points:600,estimatedMinutes:130,
    summary:"Reason about a synthetic stack-frame diagram, bounds and compiler mitigations.",
    objective:"Identify the violated memory-safety invariant and the relevant defensive compiler control.",
    scenario:"A training binary has already been reduced to a stack-layout worksheet. You are reviewing source-level bounds and a debugger snapshot, not attacking a live process.",
    artifact:"Toy source:\n  char label[16];\n  read_input(label, sizeof(label));\n\nDebugger worksheet:\n  local label: 16 bytes\n  saved frame pointer: above local buffer\n  return address: above saved frame pointer\n  input length accepted by wrapper: 16 bytes maximum\n  compiler: stack protector enabled\n  build: PIE enabled\n  NX: enabled\n\nReview fragments:\n  01 -> bounded_input\n  02 -> preserve_buffer_capacity\n  03 -> verify_return_path_integrity",
    task:"Choose the core source-level safety rule and order the three fragments inside CB{...}.",
    prerequisites:["C arrays and pointers","Stack and heap","Calling conventions","Compiler mitigations"],
    hints:["The supplied wrapper limit equals the declared buffer capacity.","Do not infer an exploit from a stack diagram alone; review the input contract.","The fragments describe the safe input invariant and the integrity checks."],
    safety:"Static toy stack worksheet only. No executable payload, shellcode, target process or exploit chain is provided.",
    tags:["memory-safety","stack-frame","compiler-hardening","secure-c"],status:"draft"
  },
  {
    id:"10800001-1080-4080-8080-000000000005",slug:"forensics-clock-skew-reconstruction",category:"forensics",
    title:"The Clock Drift Incident",difficulty:"expert",points:600,estimatedMinutes:115,
    summary:"Reconstruct an incident timeline across hosts with documented clock offsets.",
    objective:"Normalize event times and identify the first confirmed privileged action.",
    scenario:"A fictional enterprise incident contains endpoint, identity and cloud audit records. Each host's measured clock offset is supplied; no real logs or accounts are involved.",
    artifact:"Clock calibration (host clock minus UTC):\n  WS-14 = +00:02:00\n  IDP-1 = -00:01:00\n  CLOUD-A = +00:00:30\n\nEvents (host time):\n  WS-14  09:14:00 process_start user=analyst\n  IDP-1  09:16:30 token_issued role=admin\n  CLOUD-A 09:18:00 policy_changed actor=svc-build\n  WS-14  09:17:00 archive_created user=analyst\n\nReview fragments:\n  01 -> normalize_offsets\n  02 -> sort_by_utc\n  03 -> correlate_identity_and_action",
    task:"Normalize the timestamps, identify the earliest confirmed privileged action, and submit the event name inside CB{...}.",
    prerequisites:["Timestamp formats and time zones","Clock drift","Windows and cloud audit events","Incident timelines"],
    hints:["Subtract positive host offsets and add negative host offsets to recover UTC.","The IDP clock is one minute behind UTC.","Compare the normalized time of token issuance and the policy change."],
    safety:"Fictional logs and fixed clock offsets only. No real identity provider or cloud tenant is accessed.",
    tags:["digital-forensics","timeline","clock-skew","cloud-audit"],status:"draft"
  },
  {
    id:"10800001-1080-4080-8080-000000000006",slug:"osint-artifact-provenance-chain",category:"osint-misc",
    title:"The Artifact Provenance Maze",difficulty:"expert",points:600,estimatedMinutes:120,
    summary:"Correlate a fictional release's signed tag, build attestation and independent mirror metadata.",
    objective:"Determine which artifact has a complete provenance chain and which evidence source is insufficient.",
    scenario:"A fictional project has three candidate release archives. The challenge is about public software provenance, not identifying people or accessing private systems.",
    artifact:"Candidate A:\n  release digest = 7a91...c210\n  signed tag digest = 7a91...c210\n  build attestation subject = 7a91...c210\n  builder identity = verified\n\nCandidate B:\n  release digest = 88b2...d901\n  signed tag digest = 88b2...d901\n  build attestation = missing\n  mirror count = 12\n\nCandidate C:\n  release digest = 4cc0...a122\n  signed tag digest = mismatch\n  build attestation subject = 4cc0...a122\n  builder identity = unverified",
    task:"Select the candidate with a complete matching provenance chain and submit its letter inside CB{...}.",
    prerequisites:["Cryptographic hashes","Signed tags","Build attestations","Software supply-chain security"],
    hints:["Popularity or mirror count does not establish provenance.","Compare the release digest, signed tag and attestation subject.","The builder identity must also be verified."],
    safety:"All projects, releases and signatures are synthetic. No real person, repository or private account is investigated.",
    tags:["osint","software-provenance","sbom","build-attestation"],status:"draft"
  }
  ] satisfies Challenge[]),
];

export function getPublishedChallenges(): Challenge[] {
  return challengeCatalog.filter((challenge) => challenge.status !== "draft");
}

export function findChallenge(slug: string | undefined): Challenge | undefined {
  return getPublishedChallenges().find((challenge) => challenge.slug === slug);
}

export function getChallengesForCategory(category: string): Challenge[] {
  return getPublishedChallenges().filter((challenge) => challenge.category === category);
}

export function getChallengeCounts() {
  const published = getPublishedChallenges();
  return {
    total: published.length,
    medium: published.filter((challenge) => challenge.difficulty === "medium").length,
    hard: published.filter((challenge) => challenge.difficulty === "hard").length,
    expert: published.filter((challenge) => challenge.difficulty === "expert").length,
  };
}
