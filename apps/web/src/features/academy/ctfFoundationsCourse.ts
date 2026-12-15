import type { AcademyCourse, AcademyLesson } from "./academyContent";

type LessonSeed = Omit<AcademyLesson, "duration">;
function lesson(seed: LessonSeed): AcademyLesson {
  return { ...seed, duration: "10–12 min" };
}

const OW_API = "https://owasp.org/www-project-api-security/";
const OW_WSTG = "https://owasp.org/www-project-web-security-testing-guide/";
const NIST_HASH = "https://csrc.nist.gov/pubs/fips/180-4/upd1/final";
const NIST_CRYPTO = "https://csrc.nist.gov/projects/cryptographic-standards-and-guidelines";
const GHIDRA = "https://ghidra-sre.org/";
const ELF_ABI = "https://refspecs.linuxfoundation.org/elf/gabi4+/contents.html";
const CWE_120 = "https://cwe.mitre.org/data/definitions/120.html";
const CWE_787 = "https://cwe.mitre.org/data/definitions/787.html";
const NIST_FORENSICS = "https://csrc.nist.gov/pubs/sp/800/86/final";
const RFC_3339 = "https://www.rfc-editor.org/rfc/rfc3339";
const BELLINGCAT = "https://bellingcat.gitbook.io/toolkit";
const NIST_PRIVACY = "https://www.nist.gov/privacy-framework";

export const ctfFoundationsCourse: AcademyCourse = {
  id: "ctf-foundations",
  title: "CTF Foundations: Solve with Evidence",
  level: "BEGINNER CTF PATH",
  description: "A practical starter course for all six CyberBreach CTF disciplines. Learn to read evidence, make a defensible decision, verify your answer and explain the security lesson before entering scored challenges.",
  outcomes: [
    "Read a supplied artifact and identify what it does and does not prove.",
    "Solve beginner web, cryptography, reverse-engineering, binary-safety, forensics and OSINT tasks.",
    "Use a repeatable method: observe, hypothesize, verify, record and explain.",
    "Connect technical findings to defensive controls and responsible investigation.",
  ],
  lessons: [
    lesson({
      id: "ctf-web-request-triage",
      title: "Read a web request like an analyst",
      summary: "Break a request into method, path, identity context and response so you know exactly what the evidence shows.",
      objectives: ["Identify important parts of an HTTP request and response.", "Distinguish an observed response from an assumption about authorization."],
      blocks: [
        {heading:"Read the whole transaction",paragraphs:["A web request is more than a URL. The method describes the requested action, the path identifies a resource, headers carry context, and the body may contain submitted data. The response has a status code, headers and sometimes a body.","When a challenge gives you a transcript, record who made the request, which object was requested, what identity was authenticated and what the server returned. A 200 response does not prove that the access decision was correct."]},
        {heading:"Separate observation from interpretation",bullets:["Observed: the server returned HTTP 200 for GET /api/reports/44.","Not yet proven: the requester was allowed to read report 44.","Observed: the response contains owner_id=learner-9.","Next question: does learner-9 match the authenticated identity or an authorized group?"],callout:"A strong answer points to a specific line of evidence. Do not infer more than the transcript supports."}
      ],
      keyTerms:[{term:"Method",definition:"The HTTP action requested, such as GET, POST, PATCH or DELETE."},{term:"Path",definition:"The route identifying a resource or operation on the server."},{term:"Status code",definition:"A response code describing the result of an HTTP request."},{term:"Authorization",definition:"The server-side decision about whether an identity may perform an action on a resource."}],
      workedExample:{title:"A report request",steps:["Read the request: GET /api/reports/44.","Record the authenticated identity: learner-12.","Read the response: HTTP 200 and owner_id=learner-9.","Compare the identities. The response exposes a record owned by someone else, so investigate a possible object-level authorization failure."],takeaway:"Read the request, identity and returned object together. A successful response is not proof of correct authorization."},
      question:"A user receives HTTP 200 for a report whose owner_id belongs to another learner. What should the analyst investigate first?",
      options:[{id:"dns",label:"Whether DNS resolved the hostname"},{id:"object-authz",label:"Whether the server checked permission for that specific report"},{id:"font",label:"Whether the page uses the correct font"}],
      correctOption:"object-authz",
      feedback:"The key issue is object-level authorization. The server must check whether the authenticated user may access the specific report that was loaded.",
      sources:[{label:"OWASP API Security Top 10",url:OW_API},{label:"OWASP Web Security Testing Guide",url:OW_WSTG}]
    }),
    lesson({
      id: "ctf-web-authorization-matrix",
      title: "Build a simple authorization matrix",
      summary: "Use roles, resources and actions to spot excessive permissions without guessing from role names.",
      objectives: ["Represent permissions as role-resource-action decisions.", "Explain deny-by-default and least privilege."],
      blocks: [
        {heading:"A role name is not a permission",paragraphs:["An application may call someone an analyst, editor or administrator. Those labels do not tell you exactly what the person can do. A useful review lists the resource, action and role, then records whether the action is allowed.","The same role may be allowed to read an incident but not delete it. Permission should be checked on the server for every sensitive operation."]},
        {heading:"Use least privilege",bullets:["Give each role only the actions required for its work.","Deny access unless a specific policy grants it.","Check ownership and tenant boundaries for individual objects.","Test both allowed and denied cases, including a user from another tenant."],callout:"A good authorization test includes a positive case and a negative case."}
      ],
      keyTerms:[{term:"Role",definition:"A named collection of permissions assigned to a user or service."},{term:"Permission",definition:"Authorization to perform a defined action on a resource."},{term:"Least privilege",definition:"Granting only the minimum access needed for an approved task."},{term:"Deny by default",definition:"Rejecting an action unless an explicit rule permits it."}],
      workedExample:{title:"A fictional report portal",steps:["List the resource: incident report.","List the actions: read, update, delete.","Define the analyst role: read and add notes, but not delete.","Compare the observed policy with the intended matrix; an analyst delete permission is excessive.","Recommend a server-side policy change and regression tests for allow and deny cases."],takeaway:"Evaluate the exact role-resource-action combination. Do not rely on a role label or a hidden button."},
      question:"Which design best follows deny-by-default?",
      options:[{id:"all",label:"Allow every action unless a user complains"},{id:"explicit",label:"Allow only actions covered by an explicit permission rule"},{id:"client",label:"Hide buttons in the browser but trust all API requests"}],
      correctOption:"explicit",
      feedback:"Deny-by-default means the server rejects actions unless a specific permission rule allows them. Client-side hiding is not authorization.",
      sources:[{label:"OWASP Authorization Cheat Sheet",url:"https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"},{label:"OWASP API Security Top 10",url:OW_API}]
    }),
    lesson({
      id: "ctf-crypto-bytes-and-encodings",
      title: "Bytes, hexadecimal and Base64",
      summary: "Recognize common data representations and decode them without confusing encoding with encryption.",
      objectives: ["Explain why the same bytes can have different text representations.", "Distinguish hexadecimal and Base64 from encryption."],
      blocks: [
        {heading:"Computers store bytes, not letters",paragraphs:["Text is represented using bytes. A byte is a group of eight bits. Hexadecimal writes each byte using two characters from 0–9 and A–F. Base64 represents groups of bytes using a printable alphabet and may use padding characters such as =.","Both formats are reversible representations. They do not require a secret key. Anyone who recognizes the encoding can decode the data."]},
        {heading:"Choose the right operation",bullets:["Hex: two hexadecimal characters commonly represent one byte.","Base64: often uses A–Z, a–z, 0–9, + and /, with optional = padding.","Encryption: uses a cryptographic algorithm and key to protect confidentiality.","Hashing: produces a fixed-length digest for integrity checking; it is not designed to be decoded."],callout:"Do not call every unreadable string encrypted. First identify the representation."}
      ],
      keyTerms:[{term:"Byte",definition:"A unit of digital data consisting of eight bits."},{term:"Hexadecimal",definition:"A base-16 representation using 0–9 and A–F."},{term:"Base64",definition:"A text representation that encodes binary data using 64 printable symbols."},{term:"Ciphertext",definition:"Data produced by encryption and intended to be unreadable without the required key."}],
      workedExample:{title:"Recognize two encodings",steps:["Observe 48656c6c6f. Its characters are hexadecimal digits and appear in pairs.","Decode the bytes: 48 65 6c 6c 6f.","The bytes represent the text Hello.","Observe SGVsbG8=. Its alphabet and padding are consistent with Base64.","Decode it and compare the result: it also represents Hello."],takeaway:"Different encodings can represent the same bytes. Decoding is not the same as breaking encryption."},
      question:"Which statement about Base64 is correct?",
      options:[{id:"secret",label:"It protects data with a secret cryptographic key"},{id:"representation",label:"It changes how bytes are represented as text"},{id:"hash",label:"It creates a one-way integrity digest"}],
      correctOption:"representation",
      feedback:"Base64 is reversible encoding and provides no confidentiality. Encryption and hashing solve different problems.",
      sources:[{label:"RFC 4648 — Base-N Encodings",url:"https://www.rfc-editor.org/rfc/rfc4648"},{label:"NIST Cryptographic Standards and Guidelines",url:NIST_CRYPTO}]
    }),
    lesson({
      id: "ctf-crypto-hash-integrity",
      title: "Verify a file with a cryptographic hash",
      summary: "Compare a known-good digest with a supplied file digest and understand what a match can establish.",
      objectives: ["Explain the purpose of a cryptographic hash.", "Compare digests carefully and state the limits of a hash match."],
      blocks: [
        {heading:"A digest is a fingerprint of data",paragraphs:["A cryptographic hash function takes input of any practical length and produces a fixed-length digest. SHA-256 produces a 256-bit output. A small change to the input should produce a very different digest.","An analyst can calculate a digest for a file and compare it with a trusted reference. A matching digest is strong evidence that the byte sequences are the same, assuming the reference is trustworthy."]},
        {heading:"Integrity is not authenticity by itself",bullets:["Compare the entire digest, not only the first few characters.","Use a reference obtained from a trusted source.","Record the algorithm name with the digest.","A hash match does not prove who created a file or whether it is safe.","A hash mismatch means the byte content differs and should be investigated."],callout:"A hash can help verify integrity. It does not encrypt a file or prove that the original source was trustworthy."}
      ],
      keyTerms:[{term:"Hash function",definition:"A deterministic function that maps input data to a fixed-length digest."},{term:"Digest",definition:"The output value produced by a hash function."},{term:"SHA-256",definition:"A SHA-2 algorithm that produces a 256-bit digest."},{term:"Integrity",definition:"Confidence that information has not been changed without authorization."}],
      workedExample:{title:"Compare a downloaded training file",steps:["Obtain the expected SHA-256 digest from the official training manifest.","Calculate or read the SHA-256 digest of the downloaded file.","Compare all 64 hexadecimal characters.","If every character matches, record that the file matches the manifest digest.","Verify the manifest's origin and signature before treating it as authoritative."],takeaway:"A digest comparison is only as trustworthy as the reference value and how it was obtained."},
      question:"A file's SHA-256 digest matches the value in a signed release manifest. What is the strongest supported conclusion?",
      options:[{id:"safe",label:"The file is guaranteed to be harmless"},{id:"match",label:"The file bytes match the artifact identified by that trusted manifest"},{id:"author",label:"The hash proves which person wrote the file"}],
      correctOption:"match",
      feedback:"A trusted signed manifest can establish provenance for the expected digest; a matching digest supports file integrity. It does not prove the file is harmless or identify its author.",
      sources:[{label:"NIST FIPS 180-4 — Secure Hash Standard",url:NIST_HASH},{label:"NIST Cryptographic Standards and Guidelines",url:NIST_CRYPTO}]
    }),
    lesson({
      id: "ctf-re-file-identification",
      title: "Identify a file before analysing it",
      summary: "Use file signatures and metadata as initial evidence instead of trusting a filename or extension.",
      objectives: ["Explain why file extensions are not reliable proof of file type.", "Recognize the purpose of magic bytes and static inspection."],
      blocks: [
        {heading:"A filename can lie",paragraphs:["A file named report.pdf is not necessarily a PDF. The extension is a label chosen by whoever created or renamed the file. File formats have internal structure and identifying byte patterns.","Analysts start with a hash, file size, signature or magic bytes, and format metadata. This is static inspection: examining an artifact without executing it."]},
        {heading:"Use multiple clues",bullets:["ELF files commonly begin with bytes 7F 45 4C 46.","Windows PE files use the MZ signature and a later PE header.","PNG files begin with a distinctive eight-byte signature.","A signature suggests a format; malformed or polyglot files may require deeper validation.","Never run an unknown executable on your everyday computer just to identify it."],callout:"Record the source and hash of an artifact before analysis. Work from a controlled copy and keep the original unchanged."}
      ],
      keyTerms:[{term:"Magic bytes",definition:"A byte pattern near a file's beginning that can help identify its format."},{term:"ELF",definition:"Executable and Linkable Format, commonly used on Linux and Unix-like systems."},{term:"PE",definition:"Portable Executable format used by Windows executable files."},{term:"Static analysis",definition:"Examining a file without executing it."}],
      workedExample:{title:"A suspicious file attachment",steps:["Record the attachment's original filename, size and SHA-256 digest.","Inspect its first bytes in a safe analysis tool.","Compare the signature with known format documentation.","Record whether the signature and internal metadata agree with the claimed extension.","Do not execute the file; use an approved isolated workflow if deeper inspection is authorized."],takeaway:"File identification is an evidence step, not a safety verdict."},
      question:"A file is named invoice.pdf but begins with ELF magic bytes. What should you conclude first?",
      options:[{id:"extension",label:"It must be a valid PDF because of its name"},{id:"signature",label:"The signature suggests an ELF file, so the extension and content disagree"},{id:"safe",label:"It is safe because ELF is a known format"}],
      correctOption:"signature",
      feedback:"The internal signature is evidence of file format. The filename alone is not reliable, and the mismatch deserves investigation.",
      sources:[{label:"System V ABI — ELF Object File Format",url:ELF_ABI},{label:"Ghidra Software Reverse Engineering Framework",url:GHIDRA}]
    }),
    lesson({
      id: "ctf-re-control-flow-tracing",
      title: "Trace a simple program branch",
      summary: "Follow conditions and function calls in a small pseudocode trace without needing to read assembly.",
      objectives: ["Identify a condition and its true and false branches.", "Trace the function reached for a given set of input values."],
      blocks: [
        {heading:"A program makes decisions",paragraphs:["A program often checks a condition before continuing. If the condition is true, execution follows one branch. If it is false, another branch runs. A function groups instructions that perform a particular task.","A control-flow trace records the order of decisions and calls. Read conditions literally and follow only the path supported by the supplied values."]},
        {heading:"Do not skip a condition",bullets:["Write down the input values first.","Evaluate the first condition as true or false.","Follow the matching branch only.","Continue until the trace reaches a return or output.","If evidence is incomplete, say which branch cannot be determined."],callout:"A trace is a small proof. Show the condition, its value and the path you followed."}
      ],
      keyTerms:[{term:"Function",definition:"A named block of program instructions that performs a task."},{term:"Branch",definition:"A point where execution can follow different paths based on a condition."},{term:"Control flow",definition:"The order and possible paths through a program."},{term:"Call graph",definition:"A representation of which functions call other functions."}],
      workedExample:{title:"Follow an access check",steps:["Input: role=analyst and length=12.","First condition: length > 16. It is false, so the program does not reject the input.","Second condition: role == analyst. It is true, so execution enters the review branch.","The function review_record is called and its result is returned."],takeaway:"Evaluate conditions in order. Do not infer a path from function names alone."},
      question:"A program checks if length is greater than 16 and the supplied length is 12. Which branch should be followed?",
      options:[{id:"true",label:"The condition is true, so reject"},{id:"false",label:"The condition is false, so follow the else or next check"},{id:"unknown",label:"The result cannot be determined"}],
      correctOption:"false",
      feedback:"12 is not greater than 16, so the condition is false. Follow the false branch or continue to the next condition.",
      sources:[{label:"Ghidra Documentation",url:GHIDRA},{label:"System V ABI — ELF Object File Format",url:ELF_ABI}]
    }),
    lesson({
      id: "ctf-pwn-buffer-boundaries",
      title: "Understand buffer boundaries",
      summary: "Calculate when input exceeds a fixed buffer and connect the finding to safe input handling.",
      objectives: ["Calculate the amount by which an input exceeds a buffer.", "Explain why bounds checks and memory-safe APIs matter."],
      blocks: [
        {heading:"A buffer has a capacity",paragraphs:["A buffer is a region of memory reserved for data. If a program allocates 16 bytes, it can safely store at most 16 bytes in that buffer. An input length larger than the capacity must be rejected or handled safely.","A write beyond the end of an allocated object is an out-of-bounds write. It can corrupt nearby data and cause a crash or a security vulnerability."]},
        {heading:"Do the arithmetic carefully",bullets:["Capacity: the number of bytes the destination can hold.","Input length: the number of bytes the program attempts to copy.","Excess: input length minus capacity, when input length is larger.","Check bytes, not just visible characters; text encodings may use more than one byte per character.","Validate lengths and use interfaces that know the destination capacity."],callout:"This lesson uses arithmetic and static review only. Do not test memory corruption against software without explicit permission."}
      ],
      keyTerms:[{term:"Buffer",definition:"A reserved memory area used to hold data."},{term:"Capacity",definition:"The maximum number of bytes a buffer can safely contain."},{term:"Out-of-bounds write",definition:"A write that attempts to modify memory outside the destination object's permitted range."},{term:"Bounds check",definition:"A validation that ensures an index or length stays within an allowed range."}],
      workedExample:{title:"Review a 16-byte field",steps:["The destination buffer has a capacity of 16 bytes.","The supplied input contains 21 bytes.","Calculate 21 minus 16: the input exceeds capacity by 5 bytes.","Recommend rejecting the oversized input or using a safe bounded operation.","Add regression tests for 16 bytes and 17 bytes."],takeaway:"The boundary case matters. Test the exact limit and the first value beyond it."},
      question:"A 16-byte buffer receives a 21-byte input. How many bytes exceed the buffer capacity?",
      options:[{id:"3",label:"3 bytes"},{id:"5",label:"5 bytes"},{id:"16",label:"16 bytes"}],
      correctOption:"5",
      feedback:"21 minus 16 equals 5 bytes beyond capacity. A safe implementation checks the length before copying.",
      sources:[{label:"MITRE CWE-120 — Buffer Copy without Checking Size",url:CWE_120},{label:"MITRE CWE-787 — Out-of-bounds Write",url:CWE_787}]
    }),
    lesson({
      id: "ctf-pwn-mitigation-basics",
      title: "Map common memory protections",
      summary: "Recognize stack canaries, ASLR, NX, PIE and RELRO and understand what each one does not solve.",
      objectives: ["Match common binary mitigations to their purpose.", "Explain why mitigations complement rather than replace secure coding."],
      blocks: [
        {heading:"Different controls address different risks",paragraphs:["A binary's security profile may list compiler and operating-system protections. A stack canary can detect some stack overwrites; ASLR makes memory locations less predictable; NX marks selected memory as non-executable; PIE allows the main program image to be relocated.","RELRO hardens relocation-related structures. These protections can make exploitation harder, but they do not repair an unsafe copy or a missing bounds check."]},
        {heading:"Read the report, not the label",bullets:["Stack protector: adds a guard value checked before certain function returns.","ASLR: randomizes memory locations.","NX / DEP: prevents execution from selected data regions.","PIE: supports relocating the main executable image.","RELRO: protects relocation-related structures from unintended writes."],callout:"A mitigation report tells you which layers are enabled. Always inspect the underlying code and input validation too."}
      ],
      keyTerms:[{term:"Stack canary",definition:"A guard value intended to detect certain stack overwrites."},{term:"ASLR",definition:"Address Space Layout Randomization; varies memory locations."},{term:"NX",definition:"A protection that marks selected memory regions as non-executable."},{term:"PIE",definition:"Position-independent executable support that allows the main program image to be relocated."},{term:"RELRO",definition:"A linker hardening feature that protects relocation-related memory."}],
      workedExample:{title:"Review a build summary",steps:["Read the report: PIE enabled, NX enabled, full RELRO enabled.","Read the stack-protector field: disabled.","The report therefore lacks the stack-canary layer.","Record the gap and inspect input handling for the underlying memory-safety defect.","Recommend enabling appropriate compiler protection and fixing unsafe input handling."],takeaway:"Mitigations are defence in depth. They do not make unsafe code safe by themselves."},
      question:"Which mitigation is intended to detect certain stack overwrites before a function returns?",
      options:[{id:"aslr",label:"ASLR"},{id:"canary",label:"Stack canary / stack protector"},{id:"pie",label:"PIE"}],
      correctOption:"canary",
      feedback:"A stack canary is checked before a function returns and can detect certain stack corruption. ASLR randomizes locations; PIE enables relocation.",
      sources:[{label:"MITRE CWE-120",url:CWE_120},{label:"MITRE CWE-787",url:CWE_787}]
    }),
    lesson({
      id: "ctf-forensics-time-normalization",
      title: "Build a reliable event timeline",
      summary: "Normalize timestamps with time-zone offsets before deciding which event happened first.",
      objectives: ["Interpret an ISO 8601 timestamp and its UTC offset.", "Convert events to a common time zone before sorting them."],
      blocks: [
        {heading:"Clock time is not enough",paragraphs:["Digital evidence may come from systems configured in different time zones. A timestamp such as 09:00+02:00 is not the same instant as 09:00Z. The offset tells you how local time relates to UTC.","A reliable timeline normalizes timestamps to one time standard, usually UTC, while preserving the original value and source."]},
        {heading:"Keep the timeline defensible",bullets:["Record the original timestamp exactly as collected.","Record the source system and its configured time zone if known.","Convert each event to UTC using its stated offset.","Sort the normalized values, not the displayed clock times.","Note clock drift or missing time-zone information as limitations."],callout:"Preserve original values and make every conversion reproducible."}
      ],
      keyTerms:[{term:"UTC",definition:"Coordinated Universal Time, a common reference for timestamps."},{term:"Offset",definition:"The difference between local time and UTC, such as +02:00."},{term:"ISO 8601",definition:"An international standard for representing dates and times."},{term:"Clock drift",definition:"A clock's deviation from the correct time over a period."}],
      workedExample:{title:"Sort three events",steps:["Event A: 09:10+02:00 converts to 07:10Z.","Event B: 08:00+03:00 converts to 05:00Z.","Event C: 07:05Z is already in UTC.","Sort: B at 05:00Z, C at 07:05Z, A at 07:10Z.","Record the original timestamps alongside the normalized timeline."],takeaway:"Convert to a common time zone before sorting. A later-looking local clock can represent an earlier UTC event."},
      question:"Which instant occurs first: 09:00+02:00 or 08:00Z?",
      options:[{id:"first",label:"09:00+02:00"},{id:"second",label:"08:00Z"},{id:"same",label:"They are the same instant"}],
      correctOption:"first",
      feedback:"09:00+02:00 is 07:00Z, which is earlier than 08:00Z.",
      sources:[{label:"RFC 3339 — Date and Time on the Internet",url:RFC_3339},{label:"NIST SP 800-86",url:NIST_FORENSICS}]
    }),
    lesson({
      id: "ctf-forensics-chain-of-custody",
      title: "Protect evidence integrity",
      summary: "Use hashes and custody records to identify when evidence changed during collection or transfer.",
      objectives: ["Explain why original evidence should remain unchanged.", "Identify a hash mismatch and record the stage where it first appears."],
      blocks: [
        {heading:"Preserve before you analyse",paragraphs:["Digital evidence can change when it is copied, transferred or opened by software. A forensic workflow records what was collected, when it was collected, who handled it and which copies were created.","A cryptographic hash helps compare byte-for-byte integrity. Compare the digest after transfer with the acquisition digest. If it changes, stop and investigate before treating the copy as reliable."]},
        {heading:"A hash is one part of custody",bullets:["Record the evidence identifier and source.","Record acquisition time and responsible person or process.","Hash the original or forensic image using an approved method.","Verify the digest after transfer and before analysis.","Keep a working copy separate from the preserved original."],callout:"A matching hash supports integrity between two points. It does not prove that the original evidence was collected correctly."}
      ],
      keyTerms:[{term:"Chain of custody",definition:"A record of who collected, handled, transferred and stored evidence."},{term:"Acquisition",definition:"The controlled process of collecting a forensic copy or evidence item."},{term:"Working copy",definition:"A duplicate used for analysis while the preserved original remains unchanged."},{term:"Digest mismatch",definition:"A difference between calculated and reference hash values."}],
      workedExample:{title:"Review an evidence transfer",steps:["The acquisition manifest records digest A.","The collection receipt also records digest A.","The transfer receipt records digest B, which differs from A.","The analyst working copy also records digest B.","The first mismatch is at transfer; preserve the records and investigate that stage."],takeaway:"Compare each custody stage in order. The first mismatch narrows where the integrity problem appeared."},
      question:"The collection and acquisition hashes match, but the transfer receipt has a different digest. What should you do?",
      options:[{id:"ignore",label:"Ignore it because the working copy opens"},{id:"investigate",label:"Preserve the records and investigate the transfer stage"},{id:"overwrite",label:"Overwrite the original manifest with the new digest"}],
      correctOption:"investigate",
      feedback:"The first mismatch appears at transfer. Preserve the original records and investigate; do not overwrite the original manifest.",
      sources:[{label:"NIST SP 800-86",url:NIST_FORENSICS},{label:"NIST NICE Framework",url:"https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center"}]
    }),
    lesson({
      id: "ctf-osint-source-provenance",
      title: "Check source provenance",
      summary: "Rank official records, signed statements, mirrors and reposts without confusing repetition with independent confirmation.",
      objectives: ["Identify a primary source and a secondary copy.", "Explain how signatures and independent corroboration strengthen a claim."],
      blocks: [
        {heading:"Ask where the information came from",paragraphs:["Open-source research often begins with search results, public documents and posts. The first result is not necessarily the most reliable. A mirror may copy a file from an unknown source, and several websites may repeat the same original claim.","Provenance is the origin and history of an information item. For a software release, an official project page and a verifiable signed tag provide stronger evidence than an unlabeled mirror or social post."]},
        {heading:"Corroborate independently",bullets:["Prefer the source responsible for publishing the original record.","Verify signatures using a trusted public key or documented process.","Compare version, date and full artifact digest.","Check whether sources are independent or repeat the same original source.","Record uncertainty rather than claiming more than the evidence proves."],callout:"Verify origin, integrity, context and independence."}
      ],
      keyTerms:[{term:"Provenance",definition:"The origin and history of an information item."},{term:"Primary source",definition:"A record published by the party directly responsible for the information."},{term:"Mirror",definition:"A copy of content hosted at another location."},{term:"Corroboration",definition:"Checking a claim against additional independent evidence."}],
      workedExample:{title:"Verify a fictional software release",steps:["Find the release note on the project's official domain.","Locate the signed tag or signature record for the same version.","Verify the signature using the project's published key.","Compare the complete artifact digest in both authoritative records.","Treat third-party mirrors as distribution copies, not independent proof of authenticity."],takeaway:"Verify the source and signature before trusting a digest or mirror label."},
      question:"Two mirror sites show the same checksum, but neither links to an official signed release. What is the best next step?",
      options:[{id:"trust",label:"Trust them because two sites agree"},{id:"official",label:"Find and verify the project's authoritative signed release record"},{id:"share",label:"Publish the checksum as confirmed"}],
      correctOption:"official",
      feedback:"Two mirrors may copy the same unverified source. Verify the official release record and its signature before treating the digest as authoritative.",
      sources:[{label:"Bellingcat Online Investigation Toolkit",url:BELLINGCAT},{label:"NIST NICE Framework",url:"https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center"}]
    }),
    lesson({
      id: "ctf-osint-metadata-limits",
      title: "Understand the limits of file metadata",
      summary: "Read synthetic metadata carefully and avoid unsupported claims about a person, place or event.",
      objectives: ["Identify what common file metadata can and cannot establish.", "Apply privacy and data-minimization principles when reporting findings."],
      blocks: [
        {heading:"Metadata is context, not a complete story",paragraphs:["A file may contain a creation timestamp, software name, device model or location field. These values can be useful clues, but they may be missing, altered, copied from another file or set by an export tool.","A filename is not proof of location. A timestamp may describe an export rather than the original capture. A device model does not identify a person. State exactly which field supports each conclusion."]},
        {heading:"Respect the scope and the people involved",bullets:["Use synthetic or explicitly authorized files for training.","Do not attempt to identify a private person from incidental metadata.","Avoid collecting or publishing home addresses, private coordinates or unrelated personal details.","Record the metadata field, source file and uncertainty.","Remove unnecessary personal metadata before sharing a file when policy requires it."],callout:"The correct answer may be that the evidence does not support a location or identity claim."}
      ],
      keyTerms:[{term:"Metadata",definition:"Information describing a file or other data, such as format, timestamp or software."},{term:"EXIF",definition:"Metadata commonly stored in image files, including camera settings and sometimes location fields."},{term:"Data minimization",definition:"Collecting and retaining only information necessary for a legitimate purpose."},{term:"Inference",definition:"A conclusion drawn from evidence; it should not be presented as a directly observed fact."}],
      workedExample:{title:"Review a fictional image record",steps:["Read the metadata: DateTimeOriginal=2026-12-12T08:00:00Z.","Read the location field: GPS data is absent.","Read the software field: export-tool 2.1 is listed.","The evidence supports that the file records a timestamp and an export-software label.","It does not establish where the image was taken or who created it."],takeaway:"Report only what the metadata supports. Missing location data is not permission to infer a person's whereabouts."},
      question:"A synthetic image record has a timestamp but no GPS fields. Which statement is justified?",
      options:[{id:"location",label:"The image was definitely taken in the city named in its filename"},{id:"time",label:"The metadata records a timestamp, but it does not establish the capture location"},{id:"identity",label:"The device model identifies the photographer"}],
      correctOption:"time",
      feedback:"A timestamp is a metadata value. Without reliable location evidence, the capture location cannot be established, and a device model does not identify a person.",
      sources:[{label:"Bellingcat Online Investigation Toolkit",url:BELLINGCAT},{label:"NIST Privacy Framework",url:NIST_PRIVACY}]
    })
  ]
};
