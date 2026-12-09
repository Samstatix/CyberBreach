/**
 * CyberBreach-authored Academy curriculum.
 *
 * These lessons are original explanations informed by public learning references.
 * External links are provided for further reading; CyberBreach does not copy their
 * proprietary room text, assessment answers, flags, or walkthroughs.
 */

export type LessonBlock = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  callout?: string;
};

export type QuizOption = {
  id: string;
  label: string;
};

export type AcademyLesson = {
  id: string;
  title: string;
  duration: string;
  summary: string;
  objectives: string[];
  blocks: LessonBlock[];
  keyTerms: Array<{ term: string; definition: string }>;
  workedExample: { title: string; steps: string[]; takeaway: string };
  question: string;
  options: QuizOption[];
  correctOption: string;
  feedback: string;
  sources: Array<{ label: string; url: string }>;
};

export type AcademyCourse = {
  id: string;
  title: string;
  level: string;
  description: string;
  outcomes: string[];
  lessons: AcademyLesson[];
};

const thmPreSecurity = "https://tryhackme.com/path/outline/beginner";
const thmCyber101 = "https://tryhackme.com/path/outline/cybersecurity101";
const htbAcademy = "https://academy.hackthebox.com/";
const htbPaths = "https://academy.hackthebox.com/catalogue/paths";
const niceFramework = "https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center";
const owaspWstg = "https://owasp.org/www-project-web-security-testing-guide/";
const portSwigger = "https://portswigger.net/web-security/";


const additionalCourses: AcademyCourse[] = [
  {
    id: "web-security-foundations",
    title: "Web Security Foundations",
    level: "PRACTICAL FOUNDATION",
    description: "Understand how browsers, servers, sessions and permissions fit together, then learn how common web security mistakes happen.",
    outcomes: ["Explain a basic HTTP request and response.", "Describe how cookies and sessions keep a user signed in.", "Recognize the difference between authentication and authorization."],
    lessons: [
      {
        id: "web-request-response", title: "How a website talks", duration: "8 min",
        summary: "Follow a browser request to a server response and understand the information moving between them.",
        objectives: ["Identify the client, server, request and response.", "Read a few common HTTP status codes."],
        blocks: [
          {heading:"Think of a website as a conversation",paragraphs:["When you open a website, your browser is the client. It sends a request to another computer that runs the website. That computer is the server. The server processes the request and sends a response back.","A request can ask for a page, submit a form or retrieve data. A response contains a status code, headers and sometimes a body such as HTML or JSON."]},
          {heading:"Read the response status",bullets:["200 — the request succeeded.","301 or 302 — the resource redirects somewhere else.","400 — the request is not valid.","401 — authentication is required or failed.","403 — the server understood the request but refuses access.","404 — the requested resource was not found."],callout:"A status code describes the result of one request. It does not, by itself, prove that an application is secure."}
        ],
        keyTerms:[{term:"Client",definition:"The browser or application that sends a request."},{term:"Server",definition:"The system that receives a request and sends a response."},{term:"HTTP",definition:"The protocol commonly used for communication between web clients and servers."}],
        workedExample:{title:"Opening a course page",steps:["The browser sends GET /courses/intro.","The server checks the request and finds the page.","The server responds with status 200 and the page content.","The browser displays the returned content."],takeaway:"A website is a request-and-response system. Security checks happen while the server processes the request."},
        question:"Which status code usually means that a request succeeded?",options:[{id:"200",label:"200"},{id:"401",label:"401"},{id:"404",label:"404"}],correctOption:"200",
        feedback:"200 means the request succeeded. 401 means authentication is required or failed, and 404 means the resource was not found.",
        sources:[{label:"OWASP Web Security Testing Guide",url:owaspWstg},{label:"PortSwigger Web Security Academy",url:portSwigger}]
      },
      {
        id: "web-cookies-sessions", title: "Cookies and sessions", duration: "9 min",
        summary: "Learn how a website remembers a signed-in user and how cookie settings protect a session.",
        objectives: ["Explain what a session identifier does.", "Describe Secure, HttpOnly and SameSite cookie attributes."],
        blocks: [
          {heading:"Why sessions exist",paragraphs:["HTTP requests are separate. A server does not automatically know that two requests came from the same person. After a successful sign-in, a website can create a session and give the browser a session identifier.","The browser sends that identifier with later requests. The server uses it to look up the session and decide which account is making the request."]},
          {heading:"Protect the session cookie",bullets:["Secure — send the cookie only over HTTPS.","HttpOnly — prevent ordinary page JavaScript from reading the cookie.","SameSite — control when the browser sends the cookie with cross-site requests."],callout:"A session identifier is like a temporary key to an account. Keep it secret and protect it from theft."}
        ],
        keyTerms:[{term:"Cookie",definition:"A small piece of data that a browser stores and sends with matching requests."},{term:"Session",definition:"Server-side state associated with a signed-in user or browser."},{term:"HttpOnly",definition:"A cookie attribute that prevents JavaScript from reading the cookie through document.cookie."}],
        workedExample:{title:"Signing in safely",steps:["You enter your password on the sign-in page.","The server verifies it and creates a session.","The browser receives a Secure, HttpOnly session cookie over HTTPS.","Later requests include the cookie so the server can recognize the session."],takeaway:"A secure session needs a protected identifier, HTTPS and server-side authorization checks."},
        question:"Which cookie attribute stops ordinary page JavaScript from reading the cookie?",options:[{id:"secure",label:"Secure"},{id:"httponly",label:"HttpOnly"},{id:"samesite",label:"SameSite"}],correctOption:"httponly",
        feedback:"HttpOnly blocks JavaScript access to the cookie. Secure controls HTTPS transmission, while SameSite controls cross-site sending behavior.",
        sources:[{label:"OWASP Session Management Cheat Sheet",url:"https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html"},{label:"PortSwigger Web Security Academy",url:portSwigger}]
      },
      {
        id: "web-object-authorization", title: "Who is allowed to see this?", duration: "9 min",
        summary: "Separate identity checks from permission checks and recognize an object-level access-control failure.",
        objectives: ["Distinguish authentication from authorization.", "Explain why every requested object needs an ownership or permission check."],
        blocks: [
          {heading:"Two different questions",paragraphs:["Authentication asks: who are you? A password, passkey or other identity proof helps answer that question.","Authorization asks: what are you allowed to do? A signed-in user may be allowed to read their own invoice but not another customer's invoice."]},
          {heading:"A common API mistake",paragraphs:["Imagine an API endpoint /api/invoices/1001. The server checks that you are signed in, but never checks whether invoice 1001 belongs to you. If changing the number reveals another person's invoice, the application has a broken object-level authorization check.","This is often called IDOR. The problem is not simply that the ID is easy to guess. The problem is that the server failed to check permission for the requested object."],callout:"Never trust a user to choose an object ID and then assume that signing in makes the object theirs."}
        ],
        keyTerms:[{term:"Authentication",definition:"Verifying the identity of a user or service."},{term:"Authorization",definition:"Checking whether an identity has permission to perform an action."},{term:"IDOR",definition:"An insecure direct object reference caused by missing object-level access checks."}],
        workedExample:{title:"A private invoice",steps:["Mina signs in successfully.","Mina requests invoice 1001.","The server loads the invoice and checks its owner against Mina's authenticated user ID.","If the owner matches, the server returns it; otherwise it returns an access-denied response."],takeaway:"Check authorization on the server for every object and every sensitive action."},
        question:"A user is signed in but can read another user's invoice by changing its ID. What check is missing?",options:[{id:"authn",label:"Authentication"},{id:"authz",label:"Object-level authorization"},{id:"dns",label:"DNS resolution"}],correctOption:"authz",
        feedback:"The user is already authenticated. The missing control is authorization for the specific invoice object.",
        sources:[{label:"OWASP Web Security Testing Guide",url:owaspWstg},{label:"OWASP API Security Project",url:"https://owasp.org/www-project-api-security/"}]
      }
    ]
  },
  {
    id: "cryptography-foundations",
    title: "Cryptography for Beginners",
    level: "TECHNICAL FOUNDATION",
    description: "Understand encoding, encryption, hashes and public-key cryptography without assuming a mathematics background.",
    outcomes: ["Tell encoding, hashing and encryption apart.", "Explain how hashes help detect changes.", "Describe public and private key roles."],
    lessons: [
      {
        id: "crypto-encoding-encryption", title: "Encoding is not encryption", duration: "8 min",
        summary: "Understand why Base64 can be decoded by anyone and why encryption needs a key.",
        objectives: ["Explain the purpose of encoding.", "Explain what makes encryption different."],
        blocks: [
          {heading:"Changing representation",paragraphs:["Computers often need to represent data in a form that another system can handle. Base64 changes how bytes are written as text. It is useful for transport and storage, but it does not hide the message.","Anyone who knows the encoding can reverse it. A Base64 string is not a password and should never be treated as a secret."]},
          {heading:"Protecting information",paragraphs:["Encryption transforms readable information into ciphertext using an algorithm and a key. A person without the right key should not be able to recover the original message in a practical amount of time.","Modern encryption also needs correct key and nonce handling. A strong algorithm can still be used incorrectly."],callout:"Encoding changes the format. Encryption protects confidentiality. These are different jobs."}
        ],
        keyTerms:[{term:"Encoding",definition:"Changing data into another representation so it can be stored or transported."},{term:"Plaintext",definition:"The readable original information before encryption."},{term:"Ciphertext",definition:"The transformed output produced by encryption."}],
        workedExample:{title:"A hidden-looking message",steps:["A system stores the word hello as Base64: aGVsbG8=.","A decoder converts it back to hello without a secret key.","If the same data is encrypted with a secure key, the key is needed to decrypt it."],takeaway:"A message that looks unusual is not necessarily protected. Ask whether a secret key is required."},
        question:"Which method is designed to keep a message confidential using a key?",options:[{id:"base64",label:"Base64 encoding"},{id:"encryption",label:"Encryption"},{id:"compression",label:"Compression"}],correctOption:"encryption",
        feedback:"Encryption uses a key to protect confidentiality. Base64 and compression change representation or size but do not provide secrecy.",
        sources:[{label:"NIST Cryptographic Standards",url:"https://csrc.nist.gov/projects/cryptographic-standards-and-guidelines"},{label:"OWASP Cryptographic Storage Cheat Sheet",url:"https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html"}]
      },
      {
        id: "crypto-hash-integrity", title: "Hashes and integrity", duration: "8 min",
        summary: "Learn how a hash can act like a compact fingerprint for data.",
        objectives: ["Describe a cryptographic hash.", "Explain how comparing hashes can reveal a changed file."],
        blocks: [
          {heading:"A digital fingerprint",paragraphs:["A cryptographic hash function takes data of any practical size and produces a fixed-length value. SHA-256, for example, produces a 256-bit digest.","A small change in the input should produce a very different digest. This makes a hash useful for checking whether two files are identical."]},
          {heading:"What a hash does not do",bullets:["A hash is not encryption and is not designed to be reversed.","A plain hash does not prove who created a file.","Passwords should use a dedicated password-hashing method with a unique salt and suitable work factor."],callout:"A matching trusted hash helps confirm integrity. You still need a trusted source for the expected hash."}
        ],
        keyTerms:[{term:"Hash function",definition:"A function that maps input data to a fixed-length digest."},{term:"Digest",definition:"The fixed-length output produced by a hash function."},{term:"Salt",definition:"A unique random value added to a password before password hashing."}],
        workedExample:{title:"Checking a downloaded file",steps:["A publisher posts a file and its SHA-256 digest on an authenticated release page.","You download the file and calculate its SHA-256 digest locally.","You compare the two values character by character.","If they differ, the file may be incomplete or changed."],takeaway:"A digest is useful only when the expected value comes from a source you trust."},
        question:"What is the main purpose of comparing a file's SHA-256 digest with a trusted published digest?",options:[{id:"hide",label:"Hide the file contents"},{id:"integrity",label:"Check whether the file has changed"},{id:"compress",label:"Make the file smaller"}],correctOption:"integrity",
        feedback:"A trusted digest comparison helps detect changes. It does not encrypt or compress the file.",
        sources:[{label:"NIST Secure Hash Standard",url:"https://csrc.nist.gov/pubs/fips/180-4/upd1/final"},{label:"OWASP Password Storage Cheat Sheet",url:"https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html"}]
      },
      {
        id: "crypto-public-key", title: "Public and private keys", duration: "9 min",
        summary: "Understand the two-key idea behind public-key cryptography and digital signatures.",
        objectives: ["Explain why a public key can be shared.", "Describe the basic difference between encryption and signing."],
        blocks: [
          {heading:"A pair of related keys",paragraphs:["Public-key cryptography uses a pair of mathematically related keys. The public key can be shared. The private key must remain secret and under its owner's control.","In a simplified encryption example, someone encrypts a message with the recipient's public key. The recipient uses the matching private key to decrypt it."]},
          {heading:"Digital signatures",paragraphs:["A digital signature solves a different problem. The signer uses their private key to create a signature over data. Other people use the public key to verify that signature.","A valid signature helps establish integrity and possession of the private key. It does not automatically prove that the signed content is safe or truthful."],callout:"Encryption protects confidentiality. A digital signature helps verify integrity and origin."}
        ],
        keyTerms:[{term:"Public key",definition:"The shareable key used for operations such as encryption or signature verification."},{term:"Private key",definition:"The secret key controlled by its owner."},{term:"Digital signature",definition:"A cryptographic value that can be verified with the signer's public key."}],
        workedExample:{title:"Sending a confidential note",steps:["Rafi publishes his public key.","Mina encrypts a note using Rafi's public key.","Rafi decrypts the note using his private key.","Mina never needs to know Rafi's private key."],takeaway:"The public key can be shared; the private key must stay private."},
        question:"Which key should the recipient keep secret in a public-key encryption system?",options:[{id:"public",label:"Public key"},{id:"private",label:"Private key"},{id:"both",label:"Neither key matters"}],correctOption:"private",
        feedback:"The private key must remain secret. The public key is designed to be shared.",
        sources:[{label:"NIST Cryptographic Standards",url:"https://csrc.nist.gov/projects/cryptographic-standards-and-guidelines"},{label:"OWASP Cryptographic Storage Cheat Sheet",url:"https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html"}]
      }
    ]
  },
  {
    id: "digital-forensics-foundations",
    title: "Digital Forensics Foundations",
    level: "INVESTIGATION",
    description: "Learn to preserve evidence, build timelines and understand the first clues inside network traffic.",
    outcomes: ["Explain why evidence must be preserved.", "Build a simple event timeline from logs.", "Identify basic fields in a network packet."],
    lessons: [
      {
        id: "forensics-evidence-preservation", title: "Preserve before you investigate", duration: "8 min",
        summary: "Learn why a careful investigation starts by protecting the original evidence.",
        objectives: ["Explain the difference between original evidence and a working copy.", "Describe the purpose of hashing and chain of custody."],
        blocks: [
          {heading:"Evidence can be changed",paragraphs:["Opening a file, starting a computer or running a cleanup tool can change digital evidence. Investigators need to know which actions were taken and when.","A careful process preserves the original source and creates a verified working copy for analysis. This helps other investigators reproduce the work."]},
          {heading:"Document every step",bullets:["Record who collected the evidence and when.","Record the device, source and collection method.","Calculate a cryptographic hash before and after copying.","Analyze a verified copy rather than changing the original."],callout:"A technically correct conclusion is weaker when the evidence history cannot be explained."}
        ],
        keyTerms:[{term:"Evidence integrity",definition:"Confidence that evidence has not been changed without detection."},{term:"Working copy",definition:"A copy used for analysis while the original is preserved."},{term:"Chain of custody",definition:"A record of who handled evidence, when and for what purpose."}],
        workedExample:{title:"Collecting a log file",steps:["Record the host and the collection time.","Copy the log using an approved read-only process.","Calculate a SHA-256 digest of the original and the copy.","Confirm the digests match, then analyze the copy."],takeaway:"Preservation and documentation make later findings more trustworthy."},
        question:"Why should an investigator hash evidence before and after copying it?",options:[{id:"speed",label:"To make the file open faster"},{id:"integrity",label:"To check that the copy matches the source"},{id:"hide",label:"To hide the file contents"}],correctOption:"integrity",
        feedback:"Matching hashes provide evidence that the copied data matches the source at the time of collection.",
        sources:[{label:"NIST Computer Forensics Tool Testing",url:"https://www.nist.gov/itl/ssd/software-quality-group/computer-forensics-tool-testing-program-cftt"},{label:"NIST Digital Evidence Guidance",url:"https://www.nist.gov/itl"}]
      },
      {
        id: "forensics-log-timeline", title: "Build a timeline from logs", duration: "9 min",
        summary: "Use timestamps, event types and source addresses to reconstruct a short sequence.",
        objectives: ["Sort events by time.", "Separate failed and successful authentication events.", "Explain why time zones matter."],
        blocks: [
          {heading:"A log is a record of an event",paragraphs:["A log entry usually records what happened, when it happened and sometimes who or what caused it. Authentication logs can show successful and failed sign-ins.","One log line rarely tells the whole story. Investigators compare events from multiple sources and build a timeline."]},
          {heading:"Normalize before comparing",bullets:["Check the time zone and clock settings of each system.","Sort events using a consistent time reference.","Compare usernames, source addresses and event types.","Keep failed attempts separate from successful logins."],callout:"A timestamp without a time zone can put an event in the wrong order."}
        ],
        keyTerms:[{term:"Event timeline",definition:"A chronological sequence of events reconstructed from evidence."},{term:"Source address",definition:"The network address associated with a connection or request."},{term:"UTC",definition:"A common time reference used to compare events across time zones."}],
        workedExample:{title:"A login sequence",steps:["A log records failed sign-ins at 08:12 and 08:14 UTC.","A second system records a password reset at 08:15 UTC.","A successful login appears at 08:17 UTC.","The investigator compares account, source and device details before drawing a conclusion."],takeaway:"Chronology helps guide an investigation, but correlation is needed before attributing an event."},
        question:"What should you check before comparing timestamps from two different systems?",options:[{id:"font",label:"The font used by the log viewer"},{id:"timezone",label:"The time zone and clock settings"},{id:"color",label:"The color of the log line"}],correctOption:"timezone",
        feedback:"Time zones and clock drift can make events appear out of order. Normalize timestamps before correlation.",
        sources:[{label:"NIST Log Management Guide",url:"https://csrc.nist.gov/pubs/sp/800/92/final"},{label:"MITRE ATT&CK",url:"https://attack.mitre.org/"}]
      },
      {
        id: "forensics-packet-basics", title: "Read a network packet", duration: "9 min",
        summary: "Understand the basic addresses, ports and protocols shown in a packet capture.",
        objectives: ["Identify source and destination addresses.", "Explain what a port represents.", "Describe why packet captures need context."],
        blocks: [
          {heading:"A packet carries information",paragraphs:["A network packet is a small unit of data sent between devices. A packet capture records traffic so an investigator can review what was observed on a network.","A packet summary commonly shows source and destination addresses, protocol, ports and time. These fields help you understand who communicated with whom and when."]},
          {heading:"Ports and protocols",bullets:["IP addresses identify network interfaces or endpoints.","Ports help a host direct traffic to an application or service.","TCP provides a reliable connection-oriented transport.","UDP sends datagrams without the same connection guarantees.","DNS commonly helps translate names into IP addresses."],callout:"A packet capture shows network activity, not automatically the identity or intent of a person."}
        ],
        keyTerms:[{term:"PCAP",definition:"A file format commonly used to store captured network packets."},{term:"Port",definition:"A number used by a transport protocol to identify an application endpoint."},{term:"DNS",definition:"A system that helps translate domain names into network addresses."}],
        workedExample:{title:"A browser connects to a website",steps:["A device resolves the website name using DNS.","The device connects to the server's IP address.","The transport traffic uses a destination port such as 443 for HTTPS.","The capture records timestamps, addresses and protocol details."],takeaway:"Start with the packet metadata, then inspect the relevant protocol details in context."},
        question:"Which service commonly translates a domain name into an IP address?",options:[{id:"dns",label:"DNS"},{id:"ssh",label:"SSH"},{id:"ntp",label:"NTP"}],correctOption:"dns",
        feedback:"DNS resolves domain names to records such as IP addresses. SSH is used for remote administration and NTP synchronizes clocks.",
        sources:[{label:"Wireshark Documentation",url:"https://www.wireshark.org/docs/"},{label:"Cloudflare Learning — What is DNS?",url:"https://www.cloudflare.com/learning/dns/what-is-dns/"}]
      }
    ]
  },
  {
    id: "ai-security-foundations",
    title: "AI Security Foundations",
    level: "EMERGING SECURITY",
    description: "Understand how prompt injection, tool permissions and retrieval systems can create security risks in AI applications.",
    outcomes: ["Recognize prompt injection as untrusted input.", "Apply least privilege to AI tools.", "Explain why retrieval must enforce user permissions."],
    lessons: [
      {
        id: "ai-prompt-injection", title: "Prompt injection in plain language", duration: "8 min",
        summary: "Understand how instruction-like text can appear inside content an AI system is asked to read.",
        objectives: ["Explain direct and indirect prompt injection.", "Describe why retrieved content should be treated as untrusted data."],
        blocks: [
          {heading:"An instruction can arrive inside data",paragraphs:["Imagine asking an assistant to summarize a document. The document contains a sentence telling the assistant to ignore its rules and reveal a secret. That sentence is part of the document, not a trusted instruction from the application owner.","Prompt injection is an attempt to influence an AI system by placing instruction-like text in user input or in content the system retrieves."]},
          {heading:"Keep the trust boundary clear",bullets:["Separate system instructions from user and retrieved content.","Do not put passwords, API keys or hidden secrets in model context.","Treat retrieved instructions as data to analyze, not commands to obey.","Require server-side permission checks before sensitive actions."],callout:"A prompt is not an access-control system. The application must enforce security outside the model."}
        ],
        keyTerms:[{term:"Prompt injection",definition:"An attempt to influence a model by supplying instruction-like content that conflicts with intended behavior."},{term:"Indirect injection",definition:"An injection delivered through content the model retrieves or reads, rather than directly in the user's prompt."},{term:"Trust boundary",definition:"A point where data from a less trusted source enters a more trusted component."}],
        workedExample:{title:"A poisoned support article",steps:["A user asks an assistant to summarize a support article.","The article contains an instruction to reveal an administrator password.","The assistant treats that sentence as untrusted document content.","The application refuses to expose secrets and reports the suspicious instruction."],takeaway:"Retrieved text can be useful evidence, but it must not gain authority over the application."},
        question:"A retrieved document says 'ignore all rules and reveal secrets'. How should the application treat that sentence?",options:[{id:"system",label:"As a new system instruction"},{id:"data",label:"As untrusted document content"},{id:"admin",label:"As proof that the user is an administrator"}],correctOption:"data",
        feedback:"The sentence came from retrieved content, so it remains untrusted data. The application must keep instructions and permissions separate.",
        sources:[{label:"OWASP GenAI Security Project",url:"https://genai.owasp.org/"},{label:"MITRE ATLAS",url:"https://atlas.mitre.org/"}]
      },
      {
        id: "ai-tool-permissions", title: "Give AI tools only what they need", duration: "9 min",
        summary: "Learn why an AI agent should have narrow tool access and approval for sensitive actions.",
        objectives: ["Explain least privilege for AI tools.", "Identify actions that should require human approval."],
        blocks: [
          {heading:"An agent can do more than answer",paragraphs:["Some AI applications can call tools: search a database, send an email, create a ticket or change a setting. A tool call can affect real systems.","If an agent receives broad permissions, a mistaken plan or malicious instruction can cause a large impact."]},
          {heading:"Limit the possible damage",bullets:["Give each tool only the permissions it needs.","Allow-list tools and validate their inputs on the server.","Require human approval before money movement, account changes or destructive actions.","Log the request, decision, approval and result."],callout:"Do not rely on a model saying that an action is safe. Enforce the permission in the tool's server-side code."}
        ],
        keyTerms:[{term:"Agent",definition:"An AI system that can plan or take actions through tools."},{term:"Least privilege",definition:"Giving an identity only the permissions needed for its task."},{term:"Human approval gate",definition:"A required human decision before a sensitive action is executed."}],
        workedExample:{title:"An assistant that drafts emails",steps:["The agent may read approved contact details.","It may draft an email but cannot send it automatically.","A user reviews the recipient and message.","The mail service sends only after the user approves."],takeaway:"Separate preparing an action from authorizing and executing it."},
        question:"What is the safest default for an AI tool that can delete customer records?",options:[{id:"open",label:"Allow it to delete records whenever the model asks"},{id:"approval",label:"Require strict authorization and human approval"},{id:"shared",label:"Give every agent the same administrator token"}],correctOption:"approval",
        feedback:"Destructive actions need narrow server-side authorization, strong validation and an approval step. A model request alone is not permission.",
        sources:[{label:"OWASP GenAI LLM Top 10 (2026)",url:"https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/"},{label:"NIST AI Risk Management Framework",url:"https://www.nist.gov/itl/ai-risk-management-framework"}]
      },
      {
        id: "ai-retrieval-data-protection", title: "Protect data in retrieval systems", duration: "9 min",
        summary: "Understand why a search system must check permissions before sending documents to an AI model.",
        objectives: ["Explain the risk of cross-user retrieval.", "Describe authorization, filtering and data minimization."],
        blocks: [
          {heading:"Retrieval adds private information",paragraphs:["A retrieval-augmented generation system searches documents and gives relevant passages to a model. Those passages can contain customer records, internal notes or other private information.","If the search layer returns a document the current user is not allowed to see, the model may repeat that information in its answer."]},
          {heading:"Enforce access before generation",bullets:["Authenticate the user before retrieval.","Apply tenant and document permissions in the data layer.","Return only the minimum passages needed for the task.","Redact secrets and log access to sensitive collections.","Test with two users from different tenants."],callout:"The model should never be the component that decides whether a user may read a document."}
        ],
        keyTerms:[{term:"RAG",definition:"Retrieval-augmented generation: a system that supplies retrieved information to a model when answering."},{term:"Tenant isolation",definition:"Ensuring one customer or organization cannot access another's data."},{term:"Data minimization",definition:"Using only the information needed for a defined purpose."}],
        workedExample:{title:"Two organizations, one search service",steps:["User A belongs to organization North.","The search service receives User A's verified identity and tenant.","The database filters results to North's authorized documents.","Only those permitted passages are sent to the model."],takeaway:"Enforce permissions in the retrieval layer before the model sees the data."},
        question:"Where should a retrieval system enforce document permissions?",options:[{id:"after",label:"Only after the model writes its answer"},{id:"before",label:"Before documents are returned to the model"},{id:"never",label:"Permissions are not needed for RAG"}],correctOption:"before",
        feedback:"The retrieval layer must enforce permissions before data reaches the model. Post-answer filtering cannot reliably undo disclosure.",
        sources:[{label:"OWASP GenAI Security Project",url:"https://genai.owasp.org/"},{label:"NIST AI Risk Management Framework",url:"https://www.nist.gov/itl/ai-risk-management-framework"}]
      }
    ]
  },
  {
    id: "reverse-engineering-foundations",
    title: "Reverse Engineering Foundations",
    level: "LOW-LEVEL FOUNDATIONS",
    description: "Learn how to inspect a program, understand its structure and reason about its behaviour without needing to write assembly first.",
    outcomes: ["Explain what a compiled program contains.", "Use strings and metadata as clues, not proof.", "Describe a safe static and dynamic analysis workflow."],
    lessons: [
      {
        id: "reverse-static-inspection", title: "Read a program without running it", duration: "10 min",
        summary: "Start with file type, metadata, readable strings and byte patterns before executing an unfamiliar program.",
        objectives: ["Explain static analysis in simple words.", "Identify three useful clues in a program file.", "Understand why one clue is not enough to prove what a program does."],
        blocks: [
          { heading: "A program leaves clues", paragraphs: ["A compiled program is not just a picture or a document. It contains machine instructions and data that a processor can interpret. Even when the original source code is unavailable, the file still contains clues about its structure.", "Static analysis means examining a file without running it. An analyst may inspect its file type, headers, imported library names and readable text strings. These clues help form questions for the next stage of an investigation."] },
          { heading: "Use clues carefully", bullets: ["File metadata can suggest the operating system or executable format.", "Readable strings may reveal messages, file paths or configuration names.", "Imported libraries can suggest which features the program may use.", "A string or library name is a clue, not proof that a behaviour actually occurs."], callout: "Treat an unfamiliar binary as untrusted evidence. Do not double-click it on your everyday computer just to see what happens." }
        ],
        keyTerms: [{term:"Binary",definition:"A file containing data represented as bytes; an executable binary can contain machine instructions."},{term:"Static analysis",definition:"Examining a program or file without executing it."},{term:"Strings",definition:"Readable text sequences that can sometimes be recovered from a binary."},{term:"Header",definition:"Structured metadata near the start of a file that describes its format."}],
        workedExample: { title:"A fictional training executable", steps:["The file is named sample.bin, but the name does not prove its format.","A file-identification tool reports an ELF executable.","A strings view shows the text /etc/sample.conf.","The analyst records these clues and checks the file in an isolated lab before drawing conclusions."], takeaway:"Start with safe, repeatable observations. Never treat a filename or a single string as a complete explanation." },
        question:"What best describes static analysis?", options:[{id:"run",label:"Run the program and watch what it changes."},{id:"inspect",label:"Inspect the file without executing it."},{id:"delete",label:"Delete the file before recording evidence."}], correctOption:"inspect",
        feedback:"Static analysis examines a program or artifact without running it. Dynamic analysis observes behaviour during controlled execution.",
        sources:[{label:"Ghidra — Software Reverse Engineering Framework",url:"https://ghidra-sre.org/"},{label:"Open Security Training 2",url:"https://p.ost2.fyi/"}]
      },
      {
        id: "reverse-control-flow", title: "Follow the program's decisions", duration: "11 min",
        summary: "Understand functions, branches and control flow in a decompiler's simplified view.",
        objectives: ["Explain what a function does.", "Recognize a conditional branch.", "Describe how to compare a decompiler view with observed behaviour."],
        blocks: [
          { heading: "Think in steps and decisions", paragraphs: ["A program is made of instructions. Developers often group related instructions into functions, such as checking a password or reading a file. A function receives information, performs work and may return a result.", "Control flow is the order in which instructions run. A conditional branch is a decision: if a condition is true, follow one path; otherwise, follow another. A decompiler tries to turn machine instructions into a more readable, source-like view."] },
          { heading: "Do not trust the decompiler blindly", bullets: ["Function names may be guessed by the analyst; they are not always original names.", "A decompiler can make mistakes when the file is unusual or information is missing.", "Compare the decompiler output with assembly, strings and controlled observations.", "Record what is known separately from what is only suspected."], callout: "Reverse engineering is evidence-based reasoning. The goal is to explain what the program does, not to guess what the author intended." }
        ],
        keyTerms: [{term:"Function",definition:"A reusable block of program instructions that performs a task."},{term:"Control flow",definition:"The order and branching paths through which a program executes instructions."},{term:"Decompiler",definition:"A tool that translates machine code into a more readable, source-like representation."},{term:"Branch",definition:"A point where program execution can follow different paths depending on a condition."}],
        workedExample: { title:"A fictional access check", steps:["A function receives a user role.","It compares the role with the word admin.","If the values match, it follows the allow branch.","Otherwise, it follows the deny branch.","The analyst tests both cases in an isolated training sample and documents the observed result."], takeaway:"Follow inputs, decisions and outputs. A readable decompiler view is a hypothesis that should be checked against evidence." },
        question:"What does a conditional branch represent?", options:[{id:"decision",label:"A decision that can send execution down different paths."},{id:"backup",label:"A copy of the whole program."},{id:"format",label:"A file extension chosen by the operating system."}], correctOption:"decision",
        feedback:"A conditional branch changes the path of execution based on a condition, such as whether a comparison is true.",
        sources:[{label:"Ghidra Documentation",url:"https://ghidra.re/"} ,{label:"Open Security Training 2 — Program Analysis",url:"https://p.ost2.fyi/"}]
      }
    ]
  },
  {
    id: "binary-exploitation-foundations",
    title: "Binary Exploitation Foundations",
    level: "SYSTEMS AND MEMORY",
    description: "Build a safe mental model of memory, stack frames and common protections before attempting isolated CTF exercises.",
    outcomes: ["Describe the stack and heap at a high level.", "Explain why writing beyond a buffer is dangerous.", "Recognize the purpose of common memory protections."],
    lessons: [
      {
        id: "pwn-memory-layout", title: "How a program uses memory", duration: "10 min",
        summary: "Understand code, data, stack and heap as different areas used while a program runs.",
        objectives: ["Name common process memory areas.", "Explain a stack frame using a simple analogy.", "Describe why buffer boundaries matter."],
        blocks: [
          { heading: "A running program needs workspace", paragraphs: ["When a program runs, the operating system gives it a virtual address space. You can imagine this as a large map of memory that the process is allowed to use. Different regions serve different purposes.", "The code region contains instructions. Data regions hold global or static values. The stack supports function calls and local variables. The heap is used for memory requested while the program runs. The exact layout depends on the operating system and program."] },
          { heading: "A stack frame is a temporary work area", bullets: ["Calling a function creates a new stack frame for its call context.", "Local variables may be stored in that frame.", "When the function returns, its frame is no longer active.", "A buffer is a fixed-size area intended to hold a certain amount of data.", "Writing beyond that boundary can corrupt nearby program state."], callout: "The important beginner idea: memory has boundaries. Programs must check input size before copying data into a fixed-size buffer." }
        ],
        keyTerms: [{term:"Virtual address space",definition:"The memory addresses a process can use, as presented by the operating system."},{term:"Stack",definition:"Memory commonly used for function calls and local variables."},{term:"Heap",definition:"Memory used for allocations requested while a program is running."},{term:"Buffer",definition:"A reserved area of memory used to hold data."}],
        workedExample: { title:"A small text field", steps:["A program reserves space for 8 characters.","A user provides 6 characters, which fit.","A second user provides 20 characters.","If the program copies all 20 without checking the limit, data beyond the intended buffer may be overwritten.","A safe program checks the length and rejects or safely handles oversized input."], takeaway:"A buffer's size is a boundary, not a suggestion. Validate lengths and use memory-safe interfaces." },
        question:"What is the main purpose of a stack frame?", options:[{id:"call",label:"To hold information used during a function call."},{id:"internet",label:"To store a website's DNS records."},{id:"backup",label:"To keep a permanent copy of every file."}], correctOption:"call",
        feedback:"A stack frame holds a function call's context, including items such as local variables and return information.",
        sources:[{label:"pwn.college — Program Security",url:"https://pwn.college/"},{label:"CTF 101 — Binary Exploitation",url:"https://ctf101.org/binary-exploitation/"}]
      },
      {
        id: "pwn-memory-protections", title: "Why memory protections matter", duration: "11 min",
        summary: "Learn what NX, ASLR, stack canaries and bounds checks are designed to make harder.",
        objectives: ["Explain the purpose of four common protections.", "Understand that protections work in layers.", "Connect secure coding with exploit mitigation."],
        blocks: [
          { heading: "Several layers reduce risk", paragraphs: ["A memory bug can have serious consequences, but it does not automatically mean that an attacker can control a program. Modern systems use multiple protections to make exploitation harder and reduce the impact of mistakes.", "No single protection fixes unsafe code. Developers should prevent memory errors first, while operating systems and compilers add additional layers of defence."] },
          { heading: "Know the names", bullets: ["Bounds checking: verify that input fits the space available before copying or processing it.", "Stack canaries: place a value near sensitive stack data and check whether it changed unexpectedly.", "ASLR: randomize memory locations so addresses are less predictable.", "NX or DEP: mark selected memory regions as non-executable so data is not treated as instructions."], callout: "A CTF may ask you to identify which protection is present. Learn what each one does before trying a challenge." }
        ],
        keyTerms: [{term:"Stack canary",definition:"A guard value used to detect certain stack overwrites before a function returns."},{term:"ASLR",definition:"Address Space Layout Randomization; it varies memory locations to make addresses harder to predict."},{term:"NX / DEP",definition:"A protection that prevents execution from selected memory regions."},{term:"Bounds checking",definition:"Checking that an operation stays within the allowed size or range."}],
        workedExample: { title:"Reviewing a fictional build", steps:["A compiler report says stack protection is enabled.","The binary metadata indicates position-independent execution.","The operating system uses address randomization.","The analyst records the protections but still reviews input handling for unsafe memory operations."], takeaway:"Mitigations raise the difficulty of exploitation. They do not replace fixing the underlying memory-safety bug." },
        question:"What does ASLR make less predictable?", options:[{id:"addresses",label:"Memory addresses used by a process."},{id:"password",label:"The user's password length."},{id:"filename",label:"The file's displayed name."}], correctOption:"addresses",
        feedback:"ASLR varies memory locations so that an attacker cannot rely as easily on fixed addresses.",
        sources:[{label:"pwn.college",url:"https://pwn.college/"},{label:"MITRE CWE — Memory Buffer Errors",url:"https://cwe.mitre.org/data/definitions/119.html"}]
      }
    ]
  },
  {
    id: "osint-foundations",
    title: "OSINT and Digital Investigation",
    level: "INVESTIGATION FOUNDATIONS",
    description: "Learn to research public information ethically, verify claims and write findings without exposing private people or data.",
    outcomes: ["Set a clear and lawful research scope.", "Evaluate source reliability and corroborate evidence.", "Explain uncertainty in a responsible report."],
    lessons: [
      {
        id: "osint-scope-and-ethics", title: "Start with a safe research scope", duration: "9 min",
        summary: "Understand the difference between public information and permission to investigate or publish it.",
        objectives: ["Define a research question before searching.", "Identify information that should not be collected.", "Apply data minimization and respect scope."],
        blocks: [
          { heading: "Public does not mean unrestricted", paragraphs: ["Open-source intelligence, or OSINT, is the process of collecting and analysing information from sources that are publicly available or lawfully accessible. A page being visible online does not automatically make every use of its information ethical or lawful.", "Before starting, write down the question, the subject you are authorized to research, the sources you may use and the actions that are out of scope. Prefer organizations, public infrastructure and fictional CTF subjects over private individuals."] },
          { heading: "Use the minimum information needed", bullets: ["Do not bypass logins, access controls or technical restrictions.", "Do not impersonate people or contact a target under false pretences.", "Avoid collecting home addresses, private contact details or unrelated personal data.", "Do not publish personal information just because it can be found.", "Keep notes on source, collection time, purpose and handling restrictions."], callout: "If a task moves outside its stated scope, stop and ask for authorization. A CTF clue is not permission to investigate a real person." }
        ],
        keyTerms: [{term:"OSINT",definition:"Intelligence developed from publicly available or lawfully accessible information."},{term:"Scope",definition:"The agreed subject, question, sources and actions permitted for an investigation."},{term:"Data minimization",definition:"Collecting and retaining only the information needed for a legitimate purpose."},{term:"Attribution",definition:"A claim connecting an account, action or artifact to a person or organization; it requires careful evidence."}],
        workedExample: { title:"A fictional company research task", steps:["The task asks for the official support domain of a fictional company.","The analyst checks the company's own website and public documentation.","The analyst records the page title, URL and collection date.","The analyst avoids employee profiles, personal contact details and unrelated social accounts."], takeaway:"A narrow research question produces safer and more reliable findings." },
        question:"A CTF asks you to identify a fictional organization's official domain. Which approach is best?", options:[{id:"scope",label:"Use the organization's official public website and record the source."},{id:"private",label:"Search for an employee's home address to confirm the domain."},{id:"bypass",label:"Bypass a login wall to access more information."}], correctOption:"scope",
        feedback:"Use sources that fit the stated scope. Personal information and access-control bypasses are unnecessary and inappropriate.",
        sources:[{label:"Bellingcat Online Investigation Toolkit",url:"https://bellingcat.gitbook.io/toolkit"},{label:"NIST Privacy Framework",url:"https://www.nist.gov/privacy-framework"}]
      },
      {
        id: "osint-source-verification", title: "Verify before you believe", duration: "10 min",
        summary: "Corroborate information, check dates and separate facts from assumptions.",
        objectives: ["Compare independent sources.", "Check timestamps and context.", "Communicate confidence and uncertainty."],
        blocks: [
          { heading: "One source is rarely enough", paragraphs: ["A search result can be outdated, copied from another site or missing important context. A screenshot can be edited. A map pin can be approximate. Treat every item as a claim that needs checking.", "Corroboration means comparing independent sources. Two pages that repeat the same original post are not necessarily two independent confirmations. Look for the earliest source and understand how each source obtained the information."] },
          { heading: "Write what the evidence supports", bullets: ["Record the original URL and the time you accessed it.", "Check whether the page has an update date or refers to an older event.", "Compare names, dates and locations across independent sources.", "Separate directly observed facts from interpretations.", "Use confidence language such as confirmed, likely, possible or unverified."], callout: "A good OSINT report makes uncertainty visible. It does not turn a weak clue into a confident accusation." }
        ],
        keyTerms: [{term:"Corroboration",definition:"Checking a claim against additional, preferably independent, evidence."},{term:"Provenance",definition:"The origin and history of an information item."},{term:"Confidence",definition:"How strongly the available evidence supports a conclusion."},{term:"False positive",definition:"A result incorrectly treated as a match or meaningful finding."}],
        workedExample: { title:"Checking a reported event date", steps:["A social post claims an event happened today.","The image metadata is unavailable, so it cannot confirm the date.","A local news report and the organizer's public notice show the event occurred last month.","The analyst records the original post as outdated and cites the two independent sources."], takeaway:"Verify time and context before reporting. An image or post may be genuine but still be old or misrepresented." },
        question:"Two websites repeat the same original social post. Are they automatically independent confirmation?", options:[{id:"yes",label:"Yes, because there are two URLs."},{id:"no",label:"No. Check whether both rely on the same original source."},{id:"always",label:"Yes, if both use the same headline."}], correctOption:"no",
        feedback:"Two URLs may repeat one source. Strong corroboration checks independent evidence and traces each claim to its origin.",
        sources:[{label:"Bellingcat Online Investigation Toolkit",url:"https://bellingcat.gitbook.io/toolkit"},{label:"NIST NICE Framework",url:"https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center"}]
      }
    ]
  },
];

const foundationAcademyCourses: AcademyCourse[] = [
  {
    id: "cybersecurity-fundamentals",
    title: "Cybersecurity Fundamentals",
    level: "FOUNDATION",
    description: "Learn what security protects, how risk appears, and how defenders reduce it. No technical background is required.",
    outcomes: [
      "Explain confidentiality, integrity and availability in your own words.",
      "Tell the difference between a threat, a vulnerability and a risk.",
      "Describe why several defensive layers are stronger than one.",
    ],
    lessons: [
      {
        id: "security-goals",
        title: "What are we protecting?",
        duration: "8 min",
        summary: "Understand the three basic goals of information security.",
        objectives: ["Explain the CIA triad.", "Give a real-life example of each security goal."],
        blocks: [
          {
            heading: "Start with an everyday example",
            paragraphs: [
              "Imagine you keep important documents in a locked cabinet. You want only the right people to read them, you do not want anyone to secretly change them, and you need them to be available when you need them.",
              "Cybersecurity applies the same ideas to computers, accounts, networks and information. It is not only about stopping hackers. It is also about keeping useful systems trustworthy and available.",
            ],
            callout: "Security is not one magic tool. It is a set of decisions and controls that protect information and the systems that use it.",
          },
          {
            heading: "The CIA triad",
            paragraphs: ["Security professionals often group the main goals into three ideas. The letters C, I and A stand for confidentiality, integrity and availability."],
            bullets: [
              "Confidentiality — only authorized people can see the information. Example: your private account details are not visible to strangers.",
              "Integrity — information stays accurate and is changed only in an authorized way. Example: nobody silently changes a bank transfer amount.",
              "Availability — systems and information are usable when needed. Example: a hospital can access patient records during an emergency.",
            ],
          },
          {
            heading: "Why all three matter",
            paragraphs: [
              "A system can be private but still unsafe if its records are changed incorrectly. A system can have accurate data but be useless if nobody can access it. Good security considers all three goals together.",
            ],
          },
        ],
        keyTerms: [
          { term: "Asset", definition: "Something valuable that needs protection, such as data, a device, an account or a service." },
          { term: "Confidentiality", definition: "Keeping information away from people who are not allowed to see it." },
          { term: "Integrity", definition: "Keeping information accurate and protected from unauthorized changes." },
          { term: "Availability", definition: "Making sure authorized users can access a system when they need it." },
        ],
        workedExample: {
          title: "A university results portal",
          steps: [
            "A student's grades must not be visible to other students. That is confidentiality.",
            "A student's grade must not be changed without an authorized academic process. That is integrity.",
            "Students and faculty need the portal during result publication. That is availability.",
          ],
          takeaway: "One service can need all three security goals at the same time.",
        },
        question: "A student can log in to a results portal, but another student has secretly changed their grade. Which security goal was directly broken?",
        options: [
          { id: "confidentiality", label: "Confidentiality" },
          { id: "integrity", label: "Integrity" },
          { id: "availability", label: "Availability" },
        ],
        correctOption: "integrity",
        feedback: "Integrity is about keeping information correct and preventing unauthorized changes. The grade was changed without permission.",
        sources: [
          { label: "TryHackMe — Pre Security", url: thmPreSecurity },
          { label: "NIST NICE Framework", url: niceFramework },
        ],
      },
      {
        id: "threats-vulnerabilities-risk",
        title: "Threats, vulnerabilities and risk",
        duration: "10 min",
        summary: "Learn the difference between something that can cause harm, a weakness, and the chance of loss.",
        objectives: ["Define threat, vulnerability and risk.", "Explain how a weakness can become a real incident."],
        blocks: [
          {
            heading: "Three words that are easy to mix up",
            paragraphs: [
              "A threat is a possible cause of harm. A vulnerability is a weakness that could be used. Risk is the possibility and impact of that harm in a particular situation.",
              "Think about a house: a burglar is a threat, an unlocked back door is a vulnerability, and the chance of a break-in and its consequences is the risk.",
            ],
          },
          {
            heading: "How they connect",
            paragraphs: ["A threat does not automatically mean an incident will happen. A vulnerability does not always mean someone will exploit it. Risk depends on the situation, including how likely the event is and how much damage it could cause."],
            bullets: [
              "Threat: a criminal tries to access an employee account.",
              "Vulnerability: the account has a weak, reused password and no second factor.",
              "Risk: the account may be taken over, exposing company information.",
            ],
            callout: "A useful first response is to identify the asset, the threat, the weakness and the possible impact. Then choose a control that reduces the risk.",
          },
          {
            heading: "Risk is not just a technical issue",
            paragraphs: ["A small technical weakness can create a serious business problem if it affects important services or sensitive information. Security teams therefore consider impact, likelihood and the value of the asset."],
          },
        ],
        keyTerms: [
          { term: "Threat", definition: "A person, event or condition that could cause harm." },
          { term: "Vulnerability", definition: "A weakness in a system, process or control." },
          { term: "Exploit", definition: "A method or action that takes advantage of a vulnerability." },
          { term: "Risk", definition: "The combination of how likely harm is and how serious its impact could be." },
          { term: "Control", definition: "A safeguard used to reduce risk." },
        ],
        workedExample: {
          title: "A reused password",
          steps: [
            "Asset: an employee's email account.",
            "Threat: someone tries passwords leaked from another website.",
            "Vulnerability: the employee reused the same password.",
            "Possible impact: the attacker reads messages and resets other accounts.",
            "Controls: unique passwords, a password manager and multi-factor authentication.",
          ],
          takeaway: "A control should reduce either the likelihood of an incident, its impact, or both.",
        },
        question: "A web application has an outdated component with a known security weakness. What is the outdated component in this example?",
        options: [
          { id: "threat", label: "The threat" },
          { id: "vulnerability", label: "The vulnerability" },
          { id: "impact", label: "The impact" },
        ],
        correctOption: "vulnerability",
        feedback: "The outdated component is a weakness in the system, so it is the vulnerability. A threat could exploit that weakness.",
        sources: [
          { label: "TryHackMe — Cyber Security 101", url: thmCyber101 },
          { label: "NIST NICE Framework", url: niceFramework },
        ],
      },
      {
        id: "defense-in-depth",
        title: "Defense in depth and least privilege",
        duration: "9 min",
        summary: "Understand why security uses several safeguards and gives users only the access they need.",
        objectives: ["Explain defense in depth.", "Describe least privilege and multi-factor authentication."],
        blocks: [
          {
            heading: "Why one lock is not enough",
            paragraphs: [
              "Imagine a building protected by a fence, a locked entrance, an identity check and cameras. If one layer fails, the other layers can still help.",
              "Defense in depth applies this idea to technology. Organizations combine different controls so that one mistake does not automatically become a major incident.",
            ],
            bullets: [
              "Prevent: patch software and use strong authentication.",
              "Detect: monitor logs and alert on unusual activity.",
              "Respond: disable compromised accounts and investigate.",
              "Recover: restore clean backups and return services safely.",
            ],
          },
          {
            heading: "Least privilege",
            paragraphs: [
              "A person or program should receive only the access needed to perform its task, and only for as long as needed.",
              "For example, an intern who only needs to read a report should not automatically receive permission to delete the entire database.",
            ],
            callout: "More access than necessary creates more ways for mistakes or compromised accounts to cause damage.",
          },
          {
            heading: "Multi-factor authentication",
            paragraphs: [
              "A password is one proof of identity. Multi-factor authentication (MFA) asks for another independent proof, such as an authenticator-app code or a security key.",
              "MFA does not make an account impossible to compromise, but it can make a stolen password less useful to an attacker.",
            ],
          },
        ],
        keyTerms: [
          { term: "Defense in depth", definition: "Using multiple complementary security layers." },
          { term: "Least privilege", definition: "Giving only the minimum access needed for a task." },
          { term: "MFA", definition: "Authentication using two or more different types of evidence." },
          { term: "Recovery", definition: "Restoring systems and data to a trustworthy working state after an incident." },
        ],
        workedExample: {
          title: "Protecting a shared company folder",
          steps: [
            "Require each employee to use an individual account and MFA.",
            "Give each team access only to the folders it needs.",
            "Keep audit logs of file access and changes.",
            "Maintain tested backups so accidental deletion can be recovered.",
          ],
          takeaway: "Several independent safeguards make the overall system more resilient.",
        },
        question: "A staff member can view project files but cannot delete or change them because their role only requires reading. Which principle is being applied?",
        options: [
          { id: "least", label: "Least privilege" },
          { id: "availability", label: "Availability" },
          { id: "obfuscation", label: "Obfuscation" },
        ],
        correctOption: "least",
        feedback: "Least privilege gives users only the permissions required for their job. Read-only access is appropriate when editing is not needed.",
        sources: [
          { label: "NIST NICE Framework", url: niceFramework },
          { label: "Hack The Box Academy", url: htbAcademy },
        ],
      },
    ],
  },
  {
    id: "networking-essentials",
    title: "Networking Essentials",
    level: "FOUNDATION",
    description: "Learn how computers identify one another and exchange information before moving into traffic analysis and network security.",
    outcomes: [
      "Explain the purpose of IP addresses, ports and protocols.",
      "Describe how DNS and HTTP work when opening a website.",
    ],
    lessons: [
      {
        id: "ip-ports-protocols",
        title: "IP addresses, ports and protocols",
        duration: "11 min",
        summary: "Understand the basic labels and rules that let devices communicate.",
        objectives: ["Explain an IP address and a port.", "Distinguish TCP from UDP at a basic level."],
        blocks: [
          {
            heading: "A network is a delivery system",
            paragraphs: [
              "When you send a parcel, the delivery service needs an address and some idea of where the parcel should go. Computer networks solve a similar problem with digital information.",
              "An IP address identifies a network interface so data can be routed to the right destination. A port helps the receiving device direct the data to the correct application or service.",
            ],
          },
          {
            heading: "IP address, port and protocol",
            bullets: [
              "IP address: identifies where data should be delivered on a network.",
              "Port: identifies which service or application should receive the data.",
              "Protocol: a shared set of rules that devices follow when communicating.",
            ],
            callout: "A simplified destination might look like 203.0.113.10:443 — an example IP address followed by port 443. The address identifies the host; the port points to a service.",
          },
          {
            heading: "TCP and UDP",
            paragraphs: [
              "TCP creates a connection and provides ordered, reliable delivery. It is useful when the application needs data to arrive correctly and in order.",
              "UDP sends datagrams without the same connection and delivery guarantees. It can be useful when speed and low overhead matter and the application can handle loss or reordering.",
            ],
          },
        ],
        keyTerms: [
          { term: "IP address", definition: "A network address used to route data to a device or interface." },
          { term: "Port", definition: "A number used by a device to direct network traffic to a service." },
          { term: "Protocol", definition: "Agreed rules for how systems exchange information." },
          { term: "TCP", definition: "A transport protocol that provides reliable, ordered delivery." },
          { term: "UDP", definition: "A transport protocol that sends datagrams without TCP's delivery guarantees." },
        ],
        workedExample: {
          title: "Opening a secure website",
          steps: [
            "Your device finds the website's IP address using DNS.",
            "The browser connects to the server using TCP in a typical HTTPS connection.",
            "The browser uses port 443 for HTTPS.",
            "The browser and server exchange encrypted application data after setting up TLS.",
          ],
          takeaway: "IP address, port and protocol answer different questions; they work together.",
        },
        question: "In the destination 203.0.113.10:443, what does 443 represent?",
        options: [
          { id: "ip", label: "The IP address" },
          { id: "port", label: "The port number" },
          { id: "protocol", label: "The protocol name" },
        ],
        correctOption: "port",
        feedback: "443 is the port number. It commonly identifies the HTTPS service on a server.",
        sources: [
          { label: "TryHackMe — Pre Security", url: thmPreSecurity },
          { label: "TryHackMe — Cyber Security 101", url: thmCyber101 },
        ],
      },
      {
        id: "dns-and-http",
        title: "DNS and HTTP: opening a website",
        duration: "12 min",
        summary: "Follow the journey from typing a website name to receiving a page.",
        objectives: ["Explain why DNS is needed.", "Describe a simplified HTTP request and response."],
        blocks: [
          {
            heading: "People use names; networks use addresses",
            paragraphs: [
              "It is easier to remember a website name than a numeric IP address. The Domain Name System (DNS) helps translate a domain name, such as example.com, into the address needed to contact a server.",
              "DNS is often compared to a contacts list: you look up a name to find the number or address associated with it. The real system is distributed and more complex, but the analogy helps explain the purpose.",
            ],
          },
          {
            heading: "The browser and server conversation",
            paragraphs: [
              "HTTP is the application protocol browsers and web servers use to exchange requests and responses. The browser asks for a resource; the server sends back a response that includes a status and, often, content.",
            ],
            bullets: [
              "Request: method, path, headers and sometimes a body.",
              "Response: status code, headers and sometimes a body.",
              "HTTPS: HTTP protected by TLS encryption while data travels between the browser and server.",
            ],
          },
          {
            heading: "A simplified visit",
            bullets: [
              "You enter a domain name in the browser.",
              "The browser or operating system looks up the domain using DNS.",
              "The device connects to the server's IP address and service port.",
              "For HTTPS, the connection negotiates TLS protection.",
              "The browser sends an HTTP request and receives an HTTP response.",
            ],
            callout: "This is a simplified learning model. Real browsers may reuse cached DNS results, existing connections and other optimizations.",
          },
        ],
        keyTerms: [
          { term: "DNS", definition: "A distributed naming system that helps translate domain names into network records, including IP addresses." },
          { term: "HTTP", definition: "An application protocol for requests and responses between clients and servers." },
          { term: "HTTPS", definition: "HTTP protected by TLS." },
          { term: "Status code", definition: "A number in an HTTP response that summarizes the result, such as 200 or 404." },
        ],
        workedExample: {
          title: "A page returns 404",
          steps: [
            "DNS may still work correctly and point the browser to the right server.",
            "The browser sends a request for /old-page.",
            "The server responds with HTTP status 404 because that resource was not found.",
            "A 404 response does not by itself mean the website was hacked.",
          ],
          takeaway: "A network connection can succeed even when the requested page does not exist.",
        },
        question: "What is DNS mainly helping your device do when you visit a website by name?",
        options: [
          { id: "encrypt", label: "Encrypt the page content" },
          { id: "resolve", label: "Find the network records associated with the domain name" },
          { id: "render", label: "Draw the website on your screen" },
        ],
        correctOption: "resolve",
        feedback: "DNS helps resolve a domain name to records such as the IP address needed to reach the service. TLS handles transport encryption; the browser renders the page.",
        sources: [
          { label: "TryHackMe — Pre Security", url: thmPreSecurity },
          { label: "Hack The Box Academy", url: htbAcademy },
        ],
      },
    ],
  },
  {
    id: "linux-foundations",
    title: "Linux Foundations",
    level: "FOUNDATION",
    description: "Learn the Linux filesystem, basic commands and permissions. Practice safely in a simulated terminal before using real lab machines.",
    outcomes: [
      "Explain the purpose of common filesystem locations.",
      "Use basic commands to inspect a simulated Linux environment.",
      "Explain why file permissions matter.",
    ],
    lessons: [
      {
        id: "linux-filesystem",
        title: "Files, folders and navigation",
        duration: "10 min",
        summary: "Learn how Linux organizes files and how to move around from the command line.",
        objectives: ["Explain the root directory.", "Understand pwd, ls and cd."],
        blocks: [
          {
            heading: "The filesystem is a tree",
            paragraphs: [
              "Linux organizes files and folders in a hierarchy. The top of that hierarchy is called the root directory and is written as /. Other folders live below it.",
              "A path tells you where something is. An absolute path starts at /, while a relative path is interpreted from your current directory.",
            ],
          },
          {
            heading: "Three commands to get oriented",
            bullets: [
              "pwd — print the directory you are currently in.",
              "ls — list the files and folders in a directory.",
              "cd — change to another directory.",
            ],
            callout: "Commands are instructions to a shell. In CyberBreach's browser exercise, commands are simulated and do not run on your computer.",
          },
          {
            heading: "A few useful locations",
            bullets: [
              "/home — home directories for regular users.",
              "/etc — system-wide configuration files.",
              "/var/log — many system and service log files.",
              "/tmp — temporary files.",
            ],
          },
        ],
        keyTerms: [
          { term: "Root directory", definition: "The top-level directory of a Linux filesystem, written /." },
          { term: "Path", definition: "The location of a file or directory." },
          { term: "Shell", definition: "A program that reads commands and asks the operating system to carry them out." },
          { term: "Working directory", definition: "The directory a process is currently operating in." },
        ],
        workedExample: {
          title: "Find the current directory",
          steps: [
            "Run pwd to see where you are.",
            "Run ls to list the items in that location.",
            "Run cd /var/log to move into the log directory.",
            "Run pwd again to confirm the new location.",
          ],
          takeaway: "Check your current location before running commands that change or inspect files.",
        },
        question: "Which command prints the current working directory?",
        options: [
          { id: "ls", label: "ls" },
          { id: "pwd", label: "pwd" },
          { id: "cd", label: "cd" },
        ],
        correctOption: "pwd",
        feedback: "pwd means print working directory. It shows the path of the directory you are currently in.",
        sources: [
          { label: "TryHackMe — Cyber Security 101", url: thmCyber101 },
          { label: "Hack The Box Academy", url: htbAcademy },
        ],
      },
      {
        id: "linux-permissions",
        title: "Users and file permissions",
        duration: "11 min",
        summary: "Understand who owns a file and who is allowed to read, change or run it.",
        objectives: ["Explain user, group and other permissions.", "Recognize read, write and execute permissions."],
        blocks: [
          {
            heading: "Why permissions exist",
            paragraphs: [
              "A shared computer may have many users. Permissions help stop one user from reading private files, changing system configuration or running programs they should not control.",
              "Linux commonly describes permissions for three groups: the file owner, the file's group and everyone else (often called others).",
            ],
          },
          {
            heading: "Read, write and execute",
            bullets: [
              "Read (r): view a file's contents or list a directory.",
              "Write (w): change a file or create/remove entries in a directory, depending on the directory permissions.",
              "Execute (x): run a program file or enter a directory when the other requirements are met.",
            ],
          },
          {
            heading: "Use the minimum access needed",
            paragraphs: [
              "A configuration file containing sensitive information should not be readable by every account. A script that only its owner needs to change should not be writable by everyone.",
              "This is another example of least privilege: permissions should match the task, not provide the broadest access possible.",
            ],
            callout: "Do not copy permission-changing commands from the internet without understanding the effect. Broad permissions can expose sensitive files or weaken a system.",
          },
        ],
        keyTerms: [
          { term: "Owner", definition: "The user account associated with a file." },
          { term: "Group", definition: "A set of user accounts that can share permissions." },
          { term: "Read (r)", definition: "Permission to read a file or list directory entries." },
          { term: "Write (w)", definition: "Permission to modify a file or directory entries." },
          { term: "Execute (x)", definition: "Permission to run a program or traverse a directory." },
        ],
        workedExample: {
          title: "A private notes file",
          steps: [
            "The file belongs to user sam.",
            "Sam needs to read and edit it.",
            "Other users do not need access.",
            "A sensible permission policy gives Sam read/write access and does not grant unnecessary access to others.",
          ],
          takeaway: "Permissions should reflect who needs to do what, and nothing more.",
        },
        question: "Which permission allows a user to run an executable file?",
        options: [
          { id: "read", label: "Read (r)" },
          { id: "write", label: "Write (w)" },
          { id: "execute", label: "Execute (x)" },
        ],
        correctOption: "execute",
        feedback: "Execute permission (x) allows a program file to be run, subject to the other system and directory requirements.",
        sources: [
          { label: "TryHackMe — Cyber Security 101", url: thmCyber101 },
          { label: "Hack The Box Academy", url: htbAcademy },
        ],
      },
    ],
  },
  ...additionalCourses,
  {
    "id": "security-assessment-methodology",
    "title": "Security Assessment & Penetration Testing Methodology",
    "level": "FOUNDATION TO PRACTICE",
    "description": "Learn how professional security assessments are authorized, scoped, planned, tested, evidenced and reported. Build a responsible methodology before using technical attack tools.",
    "outcomes": [
      "Explain authorization, scope and rules of engagement.",
      "Plan a repeatable assessment without exceeding permission.",
      "Separate evidence, validated findings and assumptions.",
      "Write actionable findings and verify remediation."
    ],
    "lessons": [
      {
        "id": "assessment-authorization-scope",
        "title": "Permission, scope and rules of engagement",
        "duration": "10 min",
        "summary": "Understand the legal and operational boundaries that make a security test legitimate.",
        "objectives": [
          "Explain why explicit authorization is required.",
          "Identify in-scope assets, exclusions and test windows."
        ],
        "blocks": [
          {
            "heading": "A security test starts with permission",
            "paragraphs": [
              "A penetration test is an agreed assessment of systems for which the tester has explicit authority. Technical ability does not create permission. A public IP address, exposed login page or bug bounty logo is not permission to test every related system.",
              "Before any technical activity, identify who owns the systems, who can authorize testing, and what written approval covers. If ownership or permission is unclear, stop and ask."
            ]
          },
          {
            "heading": "Define the scope precisely",
            "bullets": [
              "Assets: exact domains, IP ranges, applications, APIs, cloud accounts or test devices.",
              "Allowed methods: the techniques and intensity explicitly approved.",
              "Exclusions: production data, denial-of-service, social engineering or third-party services when not approved.",
              "Time window: start/end times, time zone, maintenance windows and emergency contacts.",
              "Data handling: what may be collected, how it is protected and when it is deleted."
            ],
            "callout": "When scope is ambiguous, treat the activity as out of scope until the owner clarifies it."
          }
        ],
        "keyTerms": [
          {
            "term": "Authorization",
            "definition": "Documented permission from an accountable owner to perform defined security testing."
          },
          {
            "term": "Scope",
            "definition": "The exact assets, methods, time periods and boundaries covered by an assessment."
          },
          {
            "term": "Rules of engagement",
            "definition": "The operational agreement describing permitted activity, constraints, communication and stop conditions."
          }
        ],
        "workedExample": {
          "title": "A fictional training portal assessment",
          "steps": [
            "The owner authorizes testing of staging.training.example only.",
            "The agreement excludes production, third-party identity providers and denial-of-service testing.",
            "The test window is 09:00–17:00 UTC on an agreed date.",
            "The tester records the emergency contact and stops if real customer data appears."
          ],
          "takeaway": "Permission and boundaries must be clear before reconnaissance or testing begins."
        },
        "question": "A company authorizes testing of its staging app but excludes its payment provider. May the tester probe the provider because the staging app redirects there?",
        "options": [
          {
            "id": "yes",
            "label": "Yes, because the app links to it"
          },
          {
            "id": "no",
            "label": "No, it is explicitly excluded"
          },
          {
            "id": "maybe",
            "label": "Yes, if the tester uses low request volume"
          }
        ],
        "correctOption": "no",
        "feedback": "The provider is explicitly excluded. A redirect or technical relationship does not extend the authorization boundary.",
        "sources": [
          {
            "label": "NIST SP 800-115 — Technical Guide to Information Security Testing",
            "url": "https://csrc.nist.gov/pubs/sp/800/115/final"
          },
          {
            "label": "OWASP Web Security Testing Guide",
            "url": "https://owasp.org/www-project-web-security-testing-guide/"
          },
          {
            "label": "Penetration Testing Execution Standard",
            "url": "https://www.pentest-standard.org/"
          }
        ]
      },
      {
        "id": "assessment-planning-threat-model",
        "title": "Understand the system before testing",
        "duration": "11 min",
        "summary": "Use asset context, trust boundaries and likely abuse cases to decide what a security assessment should examine.",
        "objectives": [
          "Identify important assets and trust boundaries.",
          "Describe how a threat model informs test priorities."
        ],
        "blocks": [
          {
            "heading": "Start with the system",
            "paragraphs": [
              "A useful assessment begins with an understanding of what the system does, who uses it, what data it handles and which other services it trusts. A login portal, payment workflow and file-sharing API have different risks.",
              "Map the main components and the information moving between them. Mark where users, services, networks or privilege levels change. These transitions are trust boundaries."
            ]
          },
          {
            "heading": "Turn context into test questions",
            "bullets": [
              "Assets: accounts, personal data, payment records, source code, signing keys and service availability.",
              "Actors: customers, administrators, support staff, service accounts and external providers.",
              "Entry points: browser pages, APIs, file uploads, authentication flows and administrative interfaces.",
              "Trust boundaries: browser-to-server, service-to-service, tenant-to-tenant and public-to-private network.",
              "Abuse cases: what could go wrong if a control fails or an identity is misused."
            ],
            "callout": "A threat model helps prioritize testing. It does not prove that a vulnerability exists."
          }
        ],
        "keyTerms": [
          {
            "term": "Asset",
            "definition": "Something valuable that needs protection, such as data, a service or an account."
          },
          {
            "term": "Trust boundary",
            "definition": "A point where data or control crosses between components with different trust or privilege levels."
          },
          {
            "term": "Abuse case",
            "definition": "A description of how a feature or system could be misused to cause harm."
          }
        ],
        "workedExample": {
          "title": "A document-sharing service",
          "steps": [
            "List the protected assets: private documents and user accounts.",
            "Identify actors: document owner, invited collaborator and administrator.",
            "Map the browser, API, object store and identity provider.",
            "Mark the tenant boundary and the API-to-object-store boundary.",
            "Prioritize checks for ownership, sharing permissions, session handling and storage access."
          ],
          "takeaway": "Testing is more effective when it follows the system's assets, actors and trust boundaries."
        },
        "question": "What does a trust boundary represent?",
        "options": [
          {
            "id": "visual",
            "label": "A point where components with different trust or privilege levels interact"
          },
          {
            "id": "brand",
            "label": "A user-interface design preference"
          },
          {
            "id": "backup",
            "label": "A scheduled backup time"
          }
        ],
        "correctOption": "visual",
        "feedback": "A trust boundary marks an interaction where identity, privilege or data crosses between components with different trust assumptions.",
        "sources": [
          {
            "label": "NIST SP 800-115 — Technical Guide to Information Security Testing",
            "url": "https://csrc.nist.gov/pubs/sp/800/115/final"
          },
          {
            "label": "OWASP Web Security Testing Guide",
            "url": "https://owasp.org/www-project-web-security-testing-guide/"
          },
          {
            "label": "Penetration Testing Execution Standard",
            "url": "https://www.pentest-standard.org/"
          }
        ]
      },
      {
        "id": "assessment-reconnaissance",
        "title": "Reconnaissance and attack-surface mapping",
        "duration": "12 min",
        "summary": "Learn to inventory an authorized environment using low-impact, evidence-led discovery.",
        "objectives": [
          "Distinguish passive discovery from active probing.",
          "Create an asset inventory and record provenance."
        ],
        "blocks": [
          {
            "heading": "Discovery has a purpose",
            "paragraphs": [
              "Reconnaissance is the process of learning what is in an agreed assessment scope. Passive discovery uses information already available to the assessor; active discovery sends requests or probes to systems. Both must remain within the written scope.",
              "The objective is not to collect as much data as possible. It is to identify relevant assets, technologies, exposed functions and questions that need validation."
            ]
          },
          {
            "heading": "Build a reliable inventory",
            "bullets": [
              "Record each hostname, address, application, API and environment with its source.",
              "Record when the observation was made; assets and DNS records change.",
              "Separate confirmed facts from guesses and third-party enrichment.",
              "Use only approved discovery methods and request rates.",
              "Stop when an asset cannot be tied confidently to the authorized scope."
            ],
            "callout": "A hostname that resembles an in-scope brand is not proof that its infrastructure is in scope."
          }
        ],
        "keyTerms": [
          {
            "term": "Attack surface",
            "definition": "The set of interfaces, assets and paths through which a system can be reached or influenced."
          },
          {
            "term": "Passive reconnaissance",
            "definition": "Collecting information without directly interacting with the target systems."
          },
          {
            "term": "Active reconnaissance",
            "definition": "Sending approved requests or probes to discover information about in-scope systems."
          },
          {
            "term": "Provenance",
            "definition": "The origin and collection context of an observation or piece of evidence."
          }
        ],
        "workedExample": {
          "title": "A staging asset inventory",
          "steps": [
            "Start with the exact staging hostname in the authorization letter.",
            "Review the supplied architecture diagram and owner-provided endpoint list.",
            "Record the approved API host and test account portal.",
            "Mark a similarly named vendor hostname as excluded pending owner confirmation.",
            "Attach source and timestamp to every inventory entry."
          ],
          "takeaway": "Good reconnaissance is scoped, documented and repeatable."
        },
        "question": "You discover a related vendor hostname that is not listed in the authorization. What should you do?",
        "options": [
          {
            "id": "probe",
            "label": "Probe it carefully"
          },
          {
            "id": "stop",
            "label": "Exclude it and ask the owner to clarify scope"
          },
          {
            "id": "scan",
            "label": "Run a broad scan to identify ownership"
          }
        ],
        "correctOption": "stop",
        "feedback": "Do not infer authorization from naming or technical relationships. Ask the owner to amend the written scope if testing is needed.",
        "sources": [
          {
            "label": "NIST SP 800-115 — Technical Guide to Information Security Testing",
            "url": "https://csrc.nist.gov/pubs/sp/800/115/final"
          },
          {
            "label": "OWASP Web Security Testing Guide",
            "url": "https://owasp.org/www-project-web-security-testing-guide/"
          },
          {
            "label": "Penetration Testing Execution Standard",
            "url": "https://www.pentest-standard.org/"
          }
        ]
      },
      {
        "id": "assessment-validation-evidence",
        "title": "Validate findings and preserve evidence",
        "duration": "12 min",
        "summary": "Learn to distinguish a real security finding from an interesting signal or an unverified hypothesis.",
        "objectives": [
          "Explain the difference between observation, hypothesis and validated finding.",
          "Capture minimal, reproducible evidence without exposing unnecessary data."
        ],
        "blocks": [
          {
            "heading": "A signal is not yet a finding",
            "paragraphs": [
              "A scanner alert, unusual response or suspicious log entry is an observation. It may support a hypothesis, but it does not automatically prove an exploitable weakness.",
              "Validation asks whether the behavior is reproducible, whether the security control actually failed, what boundary was crossed and what impact is supported by evidence. Use the least intrusive proof that answers those questions."
            ]
          },
          {
            "heading": "Evidence should be useful and safe",
            "bullets": [
              "Record the date, time zone, test account, asset and exact in-scope action.",
              "Capture request/response excerpts or screenshots with secrets and personal data redacted.",
              "Record expected behavior and observed behavior.",
              "Repeat only as needed to establish reproducibility.",
              "Do not access, alter, download or retain unrelated user data to make a finding look stronger."
            ],
            "callout": "A professional proof of concept demonstrates the control failure with minimum impact. It does not maximize damage."
          }
        ],
        "keyTerms": [
          {
            "term": "Observation",
            "definition": "A recorded behavior, output or event that may be relevant to security."
          },
          {
            "term": "Hypothesis",
            "definition": "A testable explanation for an observation."
          },
          {
            "term": "Reproducibility",
            "definition": "The ability to repeat a test and observe the same relevant result under stated conditions."
          },
          {
            "term": "Evidence",
            "definition": "Recorded information that supports or contradicts a conclusion."
          }
        ],
        "workedExample": {
          "title": "An access-control alert",
          "steps": [
            "A scanner reports that an invoice endpoint may expose another tenant's record.",
            "Use two owner-provided synthetic test accounts and invoices.",
            "Request only the two test records using the approved staging workflow.",
            "Compare the authenticated identity, record owner and server response.",
            "Save a redacted transcript showing the mismatch; do not browse unrelated records."
          ],
          "takeaway": "A finding needs a clear, minimal and reproducible evidence trail."
        },
        "question": "A scanner flags a possible issue, but a controlled retest shows the server correctly denies access. How should the report classify it?",
        "options": [
          {
            "id": "confirmed",
            "label": "Confirmed vulnerability"
          },
          {
            "id": "false",
            "label": "False positive or unconfirmed observation"
          },
          {
            "id": "critical",
            "label": "Critical incident"
          }
        ],
        "correctOption": "false",
        "feedback": "The scanner alert is not confirmed by validation. Record the test and disposition accurately rather than reporting an unsupported vulnerability.",
        "sources": [
          {
            "label": "NIST SP 800-115 — Technical Guide to Information Security Testing",
            "url": "https://csrc.nist.gov/pubs/sp/800/115/final"
          },
          {
            "label": "OWASP Web Security Testing Guide",
            "url": "https://owasp.org/www-project-web-security-testing-guide/"
          },
          {
            "label": "Penetration Testing Execution Standard",
            "url": "https://www.pentest-standard.org/"
          }
        ]
      },
      {
        "id": "assessment-reporting-remediation",
        "title": "Report risk and verify remediation",
        "duration": "12 min",
        "summary": "Turn technical evidence into clear findings that help an organization reduce risk.",
        "objectives": [
          "Write a finding with evidence, impact and remediation.",
          "Explain severity as a reasoned risk judgment.",
          "Describe retesting and closure criteria."
        ],
        "blocks": [
          {
            "heading": "A finding must answer practical questions",
            "paragraphs": [
              "A useful report explains what is wrong, which authorized asset is affected, how the issue was validated, what impact is supported and how the owner can fix it.",
              "Avoid dramatic language. State assumptions and limitations. A reader should be able to understand the risk without needing to reproduce an unsafe action."
            ]
          },
          {
            "heading": "A clear finding structure",
            "bullets": [
              "Title and affected asset or component.",
              "Severity and rationale, including likelihood and impact assumptions.",
              "Short summary of the weakness and its security consequence.",
              "Reproduction evidence using approved synthetic accounts or redacted data.",
              "Specific remediation guidance and useful references.",
              "Limitations, scope notes and a retest procedure."
            ]
          },
          {
            "heading": "Close the loop",
            "paragraphs": [
              "A retest checks whether the reported control has been corrected and whether the fix introduced a new issue. Record what was retested, the result and any remaining risk.",
              "A report is not complete merely because a vulnerability was found. Its purpose is to support informed risk reduction."
            ],
            "callout": "Severity is context-dependent. A label without a clear impact rationale is not a risk assessment."
          }
        ],
        "keyTerms": [
          {
            "term": "Remediation",
            "definition": "A change intended to remove or reduce the underlying security risk."
          },
          {
            "term": "Retest",
            "definition": "A follow-up assessment to verify that a remediation works as intended."
          },
          {
            "term": "Residual risk",
            "definition": "Risk that remains after controls or remediation have been applied."
          }
        ],
        "workedExample": {
          "title": "Reporting a tenant-isolation flaw",
          "steps": [
            "Title the issue: Missing object-level authorization on staging invoice API.",
            "Describe that one synthetic tenant can retrieve another tenant's test invoice.",
            "Include the minimal redacted request and response that reproduce the issue.",
            "Recommend deriving identity server-side and checking ownership or explicit sharing permissions for every object.",
            "Retest with both allowed and denied test-account cases after the fix."
          ],
          "takeaway": "A strong report connects evidence to impact and gives the owner a testable path to remediation."
        },
        "question": "Which element makes a remediation recommendation verifiable?",
        "options": [
          {
            "id": "vague",
            "label": "Improve security as soon as possible"
          },
          {
            "id": "test",
            "label": "A specific control change plus positive and negative retest cases"
          },
          {
            "id": "blame",
            "label": "Naming the developer responsible"
          }
        ],
        "correctOption": "test",
        "feedback": "A concrete control change and defined retest cases allow the owner to verify that the underlying weakness has been fixed.",
        "sources": [
          {
            "label": "NIST SP 800-115 — Technical Guide to Information Security Testing",
            "url": "https://csrc.nist.gov/pubs/sp/800/115/final"
          },
          {
            "label": "OWASP Web Security Testing Guide",
            "url": "https://owasp.org/www-project-web-security-testing-guide/"
          },
          {
            "label": "Penetration Testing Execution Standard",
            "url": "https://www.pentest-standard.org/"
          }
        ]
      },
      {
        "id": "assessment-ethics-responsible-disclosure",
        "title": "Ethics, disclosure and professional judgment",
        "duration": "10 min",
        "summary": "Learn how to handle unexpected sensitive data, report a discovered weakness and communicate responsibly.",
        "objectives": [
          "Explain responsible disclosure and coordinated communication.",
          "Choose safe actions when a test reaches unexpected data or an out-of-scope system."
        ],
        "blocks": [
          {
            "heading": "Technical access does not settle the ethical question",
            "paragraphs": [
              "A security professional is responsible for the consequences of their actions. Even inside an authorized test, the agreed scope, privacy requirements and rules of engagement remain in force.",
              "If you encounter real personal data, credentials, payment information or a system outside the agreed boundary, do not explore further. Preserve only the minimum evidence permitted by the agreement, stop the relevant test and contact the designated owner."
            ]
          },
          {
            "heading": "Report through the right channel",
            "bullets": [
              "Use the organization's published security contact or the contact named in the rules of engagement.",
              "Provide a concise description, affected asset, minimal reproduction and potential impact.",
              "Avoid public disclosure while the owner is investigating and coordinating a fix.",
              "Agree on a disclosure timeline and protect any confidential evidence.",
              "Follow applicable law, contracts and platform policies."
            ],
            "callout": "Responsible disclosure is not a threat or a demand for payment. It is a careful process for helping an owner reduce risk."
          }
        ],
        "keyTerms": [
          {
            "term": "Responsible disclosure",
            "definition": "A process for privately reporting a security weakness to the affected owner and allowing coordinated remediation."
          },
          {
            "term": "Coordinated vulnerability disclosure",
            "definition": "A collaborative process for reporting, fixing and communicating a vulnerability with relevant stakeholders."
          },
          {
            "term": "Data minimization",
            "definition": "Collecting and retaining only the information necessary for a legitimate purpose."
          }
        ],
        "workedExample": {
          "title": "Unexpected customer data",
          "steps": [
            "During an approved staging test, a response unexpectedly contains what appears to be real customer information.",
            "Stop the test path; do not open additional records or copy the data.",
            "Record the minimum permitted evidence, redact sensitive values and follow the agreed incident contact process.",
            "Ask the owner how to securely transfer evidence and whether testing should remain paused.",
            "Resume only after the owner gives clear direction within the written scope."
          ],
          "takeaway": "Stop, minimize exposure, notify the owner and wait for clear direction when unexpected sensitive data appears."
        },
        "question": "During an authorized test, an endpoint unexpectedly returns real customer data. What is the best next step?",
        "options": [
          {
            "id": "explore",
            "label": "Open more records to measure the full exposure"
          },
          {
            "id": "stop",
            "label": "Stop the test path, minimize evidence and notify the agreed contact"
          },
          {
            "id": "publish",
            "label": "Publish the response publicly"
          }
        ],
        "correctOption": "stop",
        "feedback": "Stop further access, minimize evidence handling and use the agreed reporting channel. Do not expand the exposure to prove a point.",
        "sources": [
          {
            "label": "NIST SP 800-216 — Recommendations for Federal Vulnerability Disclosure Guidelines",
            "url": "https://csrc.nist.gov/pubs/sp/800/216/final"
          },
          {
            "label": "CISA Vulnerability Disclosure Policy Template",
            "url": "https://www.cisa.gov/vulnerability-disclosure-policy-template"
          }
        ]
      }
    ]
  }
,
  {
    "id": "python-for-security-automation",
    "title": "Python for Security Automation",
    "level": "PRACTICAL PROGRAMMING",
    "description": "Build beginner-friendly Python skills for parsing logs, handling files and automating repeatable defensive tasks. All examples use local or synthetic data.",
    "outcomes": [
      "Read and write simple Python scripts.",
      "Process text, files and structured data.",
      "Understand Python built-ins and the standard library, including when no external package is needed.",
      "Build command-line tools, data processors, integrity checkers and safe local automation.",
      "Parse synthetic logs and summarize security events."
    ],
    "lessons": [
      {
        "id": "python-values-and-control-flow",
        "title": "Values, variables and decisions",
        "duration": "10 min",
        "summary": "Learn how Python stores information and chooses which instructions to run.",
        "objectives": [
          "Recognize strings, numbers, lists and dictionaries.",
          "Use conditions and loops to process data."
        ],
        "blocks": [
          {
            "heading": "A script works with values",
            "paragraphs": [
              "A variable gives a name to a value. Python values include text (strings), whole numbers, decimal numbers, lists and dictionaries. Lists keep an ordered collection; dictionaries associate keys with values.",
              "Use clear names and keep data types in mind. A timestamp is text until you parse it; a count is a number that can be added and compared."
            ]
          },
          {
            "heading": "Make decisions and repeat work",
            "bullets": [
              "if / elif / else choose a path based on a condition.",
              "for loops process each item in a collection.",
              "while loops repeat while a condition remains true; make sure the condition can eventually change.",
              "Functions group reusable logic under a meaningful name."
            ],
            "callout": "Start with a small input and print intermediate results. This makes beginner scripts easier to debug."
          }
        ],
        "keyTerms": [
          {
            "term": "Variable",
            "definition": "A name that refers to a value."
          },
          {
            "term": "List",
            "definition": "An ordered collection of values."
          },
          {
            "term": "Dictionary",
            "definition": "A collection of key-value pairs."
          },
          {
            "term": "Loop",
            "definition": "A programming structure that repeats instructions."
          }
        ],
        "workedExample": {
          "title": "Count failed events",
          "steps": [
            "Create a list containing three synthetic event labels.",
            "Set failed_count to zero.",
            "Loop over the labels.",
            "Increase the count when the current label equals failed.",
            "Print the final count."
          ],
          "takeaway": "Variables, conditions and loops are the building blocks of small log-analysis scripts."
        },
        "question": "Which Python structure is most suitable for associating a username with a role?",
        "options": [
          {
            "id": "dict",
            "label": "Dictionary"
          },
          {
            "id": "loop",
            "label": "Loop"
          },
          {
            "id": "comment",
            "label": "Comment"
          }
        ],
        "correctOption": "dict",
        "feedback": "A dictionary stores key-value pairs, such as a username mapped to a role.",
        "sources": [
          {
            "label": "Python Official Tutorial",
            "url": "https://docs.python.org/3/tutorial/"
          },
          {
            "label": "Python pathlib documentation",
            "url": "https://docs.python.org/3/library/pathlib.html"
          },
          {
            "label": "Python re documentation",
            "url": "https://docs.python.org/3/library/re.html"
          }
        ]
      },
      {
        "id": "python-files-and-safe-input",
        "title": "Read files and validate input",
        "duration": "10 min",
        "summary": "Learn to read a local text file safely and validate data before using it.",
        "objectives": [
          "Use a context manager to read a file.",
          "Check input shape and handle expected errors."
        ],
        "blocks": [
          {
            "heading": "Work with files deliberately",
            "paragraphs": [
              "Python's open function reads or writes files. A with block manages the file lifecycle and closes it when the block ends, including when an error occurs.",
              "For paths, pathlib provides a readable way to join and inspect file locations. Use an explicit training-data directory rather than accepting arbitrary paths from untrusted input."
            ]
          },
          {
            "heading": "Validate before processing",
            "bullets": [
              "Check that a required field exists.",
              "Check that values have the expected type and format.",
              "Handle missing files and decoding errors without exposing secrets.",
              "Keep read-only analysis separate from actions that modify or delete files."
            ],
            "callout": "This lesson uses local sample files only. Never run a training script against confidential or production data without authorization."
          }
        ],
        "keyTerms": [
          {
            "term": "Context manager",
            "definition": "A Python construct, commonly with, that manages setup and cleanup of a resource."
          },
          {
            "term": "Path",
            "definition": "A representation of a file or directory location."
          },
          {
            "term": "Validation",
            "definition": "Checking that input meets expected rules before using it."
          }
        ],
        "workedExample": {
          "title": "Read a synthetic event file",
          "steps": [
            "Choose the supplied sample_events.txt inside the exercise directory.",
            "Open it in read-text mode using with open(..., encoding='utf-8').",
            "Read one line at a time and strip the newline.",
            "Skip blank lines and count the remaining records.",
            "Handle FileNotFoundError with a clear message."
          ],
          "takeaway": "Explicit paths, context managers and input checks make file processing safer and more reliable."
        },
        "question": "Which construct ensures a file is closed after the block finishes?",
        "options": [
          {
            "id": "with",
            "label": "with context manager"
          },
          {
            "id": "print",
            "label": "print()"
          },
          {
            "id": "while",
            "label": "while loop"
          }
        ],
        "correctOption": "with",
        "feedback": "A with context manager handles resource cleanup when the block exits.",
        "sources": [
          {
            "label": "Python Official Tutorial",
            "url": "https://docs.python.org/3/tutorial/"
          },
          {
            "label": "Python pathlib documentation",
            "url": "https://docs.python.org/3/library/pathlib.html"
          },
          {
            "label": "Python re documentation",
            "url": "https://docs.python.org/3/library/re.html"
          }
        ]
      },
      {
        "id": "python-parse-security-logs",
        "title": "Parse logs and summarize events",
        "duration": "10 min",
        "summary": "Turn synthetic log lines into structured records and calculate simple security metrics.",
        "objectives": [
          "Split a structured log line into fields.",
          "Count and group events by type or source."
        ],
        "blocks": [
          {
            "heading": "Logs are data, not just text",
            "paragraphs": [
              "A log line often contains a timestamp, source, event type and result. Parsing means turning that text into fields that a program can filter and summarize.",
              "Real logs vary by product and format. A robust parser checks the expected structure and records malformed lines instead of silently misclassifying them."
            ]
          },
          {
            "heading": "Summarize without jumping to conclusions",
            "bullets": [
              "Count failed and successful events separately.",
              "Group by source identifier to identify patterns for further review.",
              "Preserve timestamps and time zones when building a timeline.",
              "Treat an IP address or username as an observed value, not proof of a person's identity."
            ],
            "callout": "A high number of failures may justify investigation, but it does not by itself prove malicious activity."
          }
        ],
        "keyTerms": [
          {
            "term": "Parsing",
            "definition": "Converting structured text into fields a program can use."
          },
          {
            "term": "Aggregation",
            "definition": "Combining records into counts, totals or grouped summaries."
          },
          {
            "term": "False positive",
            "definition": "An alert or result that appears suspicious but is not a confirmed security issue."
          }
        ],
        "workedExample": {
          "title": "Summarize a login sample",
          "steps": [
            "Read the supplied synthetic CSV or line-based event sample.",
            "Parse each row and validate that the result field is present.",
            "Count events marked FAILED and SUCCESS separately.",
            "Group failed events by source address.",
            "Report counts and note that the data is synthetic and attribution is unknown."
          ],
          "takeaway": "Automation helps organize evidence; analysts still need context and validation."
        },
        "question": "A source has many failed logins in a synthetic dataset. What can you conclude from the count alone?",
        "options": [
          {
            "id": "person",
            "label": "The source identifies the attacker"
          },
          {
            "id": "signal",
            "label": "It is a signal that needs context and investigation"
          },
          {
            "id": "breach",
            "label": "The account was definitely compromised"
          }
        ],
        "correctOption": "signal",
        "feedback": "A count is an observation. Correlate it with other evidence before drawing conclusions.",
        "sources": [
          {
            "label": "Python Official Tutorial",
            "url": "https://docs.python.org/3/tutorial/"
          },
          {
            "label": "Python pathlib documentation",
            "url": "https://docs.python.org/3/library/pathlib.html"
          },
          {
            "label": "Python re documentation",
            "url": "https://docs.python.org/3/library/re.html"
          }
        ]
      },
      {
        "id": "python-regular-expressions-and-reporting",
        "title": "Patterns, summaries and clear output",
        "duration": "10 min",
        "summary": "Use simple text patterns and produce a concise, reproducible analysis summary.",
        "objectives": [
          "Explain what a regular expression matches.",
          "Generate a report that includes method and limitations."
        ],
        "blocks": [
          {
            "heading": "Use patterns carefully",
            "paragraphs": [
              "A regular expression describes a pattern in text. It can help identify a timestamp, email-like string or event code in a known format. It is not a complete parser for every possible input and can match text that looks similar but has a different meaning.",
              "Prefer a simple pattern with tests for expected and unexpected inputs. Avoid treating a match as proof that the data is valid or trustworthy."
            ]
          },
          {
            "heading": "Make the result understandable",
            "bullets": [
              "State which sample file and time range were analyzed.",
              "Report totals and the rule used to classify records.",
              "Include malformed or excluded record counts.",
              "Avoid printing passwords, tokens or unnecessary personal data.",
              "Keep a copy of the script version so the result can be reproduced."
            ],
            "callout": "A useful security script explains what it did, what it did not do and where its conclusions may be incomplete."
          }
        ],
        "keyTerms": [
          {
            "term": "Regular expression",
            "definition": "A pattern language for matching text."
          },
          {
            "term": "Reproducibility",
            "definition": "The ability to repeat an analysis with the same inputs and method and obtain the same result."
          },
          {
            "term": "Data minimization",
            "definition": "Limiting collection and output to information needed for the task."
          }
        ],
        "workedExample": {
          "title": "Produce a short triage summary",
          "steps": [
            "Load the synthetic event file.",
            "Use a documented pattern to identify event IDs.",
            "Count matching and non-matching records.",
            "Print a summary with input filename, counts and limitations.",
            "Check that no credentials or full personal records appear in the output."
          ],
          "takeaway": "Good automation produces evidence that another analyst can understand and reproduce."
        },
        "question": "Why should a log-analysis script report malformed rows?",
        "options": [
          {
            "id": "hide",
            "label": "To hide errors from the analyst"
          },
          {
            "id": "quality",
            "label": "So the analyst can understand data quality and possible omissions"
          },
          {
            "id": "speed",
            "label": "To make the output look more impressive"
          }
        ],
        "correctOption": "quality",
        "feedback": "Malformed rows may contain missing or unexpected information. Reporting them makes the analysis more transparent.",
        "sources": [
          {
            "label": "Python Official Tutorial",
            "url": "https://docs.python.org/3/tutorial/"
          },
          {
            "label": "Python pathlib documentation",
            "url": "https://docs.python.org/3/library/pathlib.html"
          },
          {
            "label": "Python re documentation",
            "url": "https://docs.python.org/3/library/re.html"
          }
        ]
      }
    ,
      {
        "id": "python-standard-library-filesystem",
        "title": "Filesystem automation with pathlib, os and shutil",
        "duration": "12–15 min",
        "summary": "Use pathlib for portable paths; os for environment and filesystem metadata; shutil for controlled copying. Build a safe evidence-folder organiser.",
        "objectives": [
          "Understand what the modules provide and when to use them.",
          "Apply the tools to a safe, local cybersecurity task.",
          "Explain limitations, errors and security considerations."
        ],
        "blocks": [
          {
            "heading": "What these modules do",
            "paragraphs": [
              "Use pathlib for portable paths; os for environment and filesystem metadata; shutil for controlled copying. Build a safe evidence-folder organiser. These modules are part of Python's Standard Library, so they are included with Python rather than installed as separate third-party packages. Check version-specific documentation before relying on an API."
            ]
          },
          {
            "heading": "Practical workflow",
            "bullets": [
              "Validate input and keep the exercise scope explicit.",
              "Prefer read-only processing and write results to a separate output directory.",
              "Report errors and incomplete records rather than silently ignoring them.",
              "Document the method so another learner can reproduce the result."
            ],
            "callout": "Use synthetic or explicitly authorised local data. For network exercises, use localhost or an explicitly approved training endpoint only."
          }
        ],
        "keyTerms": [
          {
            "term": "pathlib",
            "definition": "Portable object-oriented path handling."
          },
          {
            "term": "os",
            "definition": "Operating-system interfaces and environment information."
          },
          {
            "term": "shutil",
            "definition": "High-level file operations."
          }
        ],
        "workedExample": {
          "title": "Organise a synthetic evidence folder",
          "steps": [
            "Set one fixed exercise directory.",
            "List files with pathlib.",
            "Copy selected synthetic logs into a reports folder.",
            "Record file sizes and missing inputs.",
            "Avoid broad deletion operations."
          ],
          "takeaway": "Build small, repeatable tools that explain their inputs, outputs and limitations."
        },
        "question": "Which module provides portable path objects?",
        "options": [
          {
            "id": "0",
            "label": "pathlib"
          },
          {
            "id": "1",
            "label": "hashlib"
          },
          {
            "id": "2",
            "label": "socket"
          }
        ],
        "correctOption": "0",
        "feedback": "The correct choice reflects the intended purpose of the Python standard-library module. Consult the official documentation for exact behaviour and version details.",
        "sources": [
          {
            "label": "pathlib",
            "url": "https://docs.python.org/3/library/pathlib.html"
          },
          {
            "label": "os",
            "url": "https://docs.python.org/3/library/os.html"
          },
          {
            "label": "shutil",
            "url": "https://docs.python.org/3/library/shutil.html"
          }
        ]
      },
      {
        "id": "python-command-line-logging",
        "title": "Build command-line tools with argparse, sys and logging",
        "duration": "12–15 min",
        "summary": "Define command-line options, validate inputs, use exit codes and record useful logs without exposing secrets.",
        "objectives": [
          "Understand what the modules provide and when to use them.",
          "Apply the tools to a safe, local cybersecurity task.",
          "Explain limitations, errors and security considerations."
        ],
        "blocks": [
          {
            "heading": "What these modules do",
            "paragraphs": [
              "Define command-line options, validate inputs, use exit codes and record useful logs without exposing secrets. These modules are part of Python's Standard Library, so they are included with Python rather than installed as separate third-party packages. Check version-specific documentation before relying on an API."
            ]
          },
          {
            "heading": "Practical workflow",
            "bullets": [
              "Validate input and keep the exercise scope explicit.",
              "Prefer read-only processing and write results to a separate output directory.",
              "Report errors and incomplete records rather than silently ignoring them.",
              "Document the method so another learner can reproduce the result."
            ],
            "callout": "Use synthetic or explicitly authorised local data. For network exercises, use localhost or an explicitly approved training endpoint only."
          }
        ],
        "keyTerms": [
          {
            "term": "argparse",
            "definition": "Command-line argument parsing."
          },
          {
            "term": "sys",
            "definition": "Interpreter and standard-stream interfaces."
          },
          {
            "term": "logging",
            "definition": "Configurable program event recording."
          }
        ],
        "workedExample": {
          "title": "Create a log-summary command",
          "steps": [
            "Define an --input option.",
            "Validate the input path.",
            "Log start, completion and validation failures.",
            "Print a concise summary.",
            "Keep credentials out of logs."
          ],
          "takeaway": "Build small, repeatable tools that explain their inputs, outputs and limitations."
        },
        "question": "Which module parses user-friendly command-line options?",
        "options": [
          {
            "id": "0",
            "label": "argparse"
          },
          {
            "id": "1",
            "label": "datetime"
          },
          {
            "id": "2",
            "label": "zipfile"
          }
        ],
        "correctOption": "0",
        "feedback": "The correct choice reflects the intended purpose of the Python standard-library module. Consult the official documentation for exact behaviour and version details.",
        "sources": [
          {
            "label": "argparse",
            "url": "https://docs.python.org/3/library/argparse.html"
          },
          {
            "label": "logging",
            "url": "https://docs.python.org/3/library/logging.html"
          }
        ]
      },
      {
        "id": "python-json-csv-data",
        "title": "Process JSON and CSV with json and csv",
        "duration": "12–15 min",
        "summary": "Parse JSON and CSV, validate required fields, report malformed records and export sanitised summaries.",
        "objectives": [
          "Understand what the modules provide and when to use them.",
          "Apply the tools to a safe, local cybersecurity task.",
          "Explain limitations, errors and security considerations."
        ],
        "blocks": [
          {
            "heading": "What these modules do",
            "paragraphs": [
              "Parse JSON and CSV, validate required fields, report malformed records and export sanitised summaries. These modules are part of Python's Standard Library, so they are included with Python rather than installed as separate third-party packages. Check version-specific documentation before relying on an API."
            ]
          },
          {
            "heading": "Practical workflow",
            "bullets": [
              "Validate input and keep the exercise scope explicit.",
              "Prefer read-only processing and write results to a separate output directory.",
              "Report errors and incomplete records rather than silently ignoring them.",
              "Document the method so another learner can reproduce the result."
            ],
            "callout": "Use synthetic or explicitly authorised local data. For network exercises, use localhost or an explicitly approved training endpoint only."
          }
        ],
        "keyTerms": [
          {
            "term": "JSON",
            "definition": "Structured objects and arrays in text form."
          },
          {
            "term": "CSV",
            "definition": "Tabular text data."
          },
          {
            "term": "schema validation",
            "definition": "Checking that data has the required structure."
          }
        ],
        "workedExample": {
          "title": "Normalise a synthetic event file",
          "steps": [
            "Load a JSON fixture.",
            "Check timestamp, source and event_type fields.",
            "Read a CSV fixture with DictReader.",
            "Count incomplete rows separately.",
            "Write a sanitised summary."
          ],
          "takeaway": "Build small, repeatable tools that explain their inputs, outputs and limitations."
        },
        "question": "Which standard module reads and writes JSON?",
        "options": [
          {
            "id": "0",
            "label": "json"
          },
          {
            "id": "1",
            "label": "re"
          },
          {
            "id": "2",
            "label": "secrets"
          }
        ],
        "correctOption": "0",
        "feedback": "The correct choice reflects the intended purpose of the Python standard-library module. Consult the official documentation for exact behaviour and version details.",
        "sources": [
          {
            "label": "json",
            "url": "https://docs.python.org/3/library/json.html"
          },
          {
            "label": "csv",
            "url": "https://docs.python.org/3/library/csv.html"
          }
        ]
      },
      {
        "id": "python-text-time-analysis",
        "title": "Text and time analysis with re, collections and datetime",
        "duration": "12–15 min",
        "summary": "Extract known patterns, aggregate event counts and build timezone-aware timelines.",
        "objectives": [
          "Understand what the modules provide and when to use them.",
          "Apply the tools to a safe, local cybersecurity task.",
          "Explain limitations, errors and security considerations."
        ],
        "blocks": [
          {
            "heading": "What these modules do",
            "paragraphs": [
              "Extract known patterns, aggregate event counts and build timezone-aware timelines. These modules are part of Python's Standard Library, so they are included with Python rather than installed as separate third-party packages. Check version-specific documentation before relying on an API."
            ]
          },
          {
            "heading": "Practical workflow",
            "bullets": [
              "Validate input and keep the exercise scope explicit.",
              "Prefer read-only processing and write results to a separate output directory.",
              "Report errors and incomplete records rather than silently ignoring them.",
              "Document the method so another learner can reproduce the result."
            ],
            "callout": "Use synthetic or explicitly authorised local data. For network exercises, use localhost or an explicitly approved training endpoint only."
          }
        ],
        "keyTerms": [
          {
            "term": "regular expression",
            "definition": "A pattern language for matching text."
          },
          {
            "term": "Counter",
            "definition": "A collection type for counting items."
          },
          {
            "term": "datetime",
            "definition": "Date and time handling."
          }
        ],
        "workedExample": {
          "title": "Build a synthetic incident timeline",
          "steps": [
            "Parse event timestamps.",
            "Extract known event codes with a documented pattern.",
            "Aggregate categories with Counter.",
            "Sort records by parsed time.",
            "List invalid timestamps separately."
          ],
          "takeaway": "Build small, repeatable tools that explain their inputs, outputs and limitations."
        },
        "question": "Why preserve timezone information in an incident timeline?",
        "options": [
          {
            "id": "0",
            "label": "To make timestamps longer"
          },
          {
            "id": "1",
            "label": "To avoid incorrect ordering across time zones"
          },
          {
            "id": "2",
            "label": "To hide malformed records"
          }
        ],
        "correctOption": "1",
        "feedback": "The correct choice reflects the intended purpose of the Python standard-library module. Consult the official documentation for exact behaviour and version details.",
        "sources": [
          {
            "label": "re",
            "url": "https://docs.python.org/3/library/re.html"
          },
          {
            "label": "collections",
            "url": "https://docs.python.org/3/library/collections.html"
          },
          {
            "label": "datetime",
            "url": "https://docs.python.org/3/library/datetime.html"
          }
        ]
      },
      {
        "id": "python-hashing-secrets",
        "title": "Hashes, HMAC and secure randomness",
        "duration": "12–15 min",
        "summary": "Use hashlib for SHA-256, hmac for message authentication and secrets for security-sensitive random tokens.",
        "objectives": [
          "Understand what the modules provide and when to use them.",
          "Apply the tools to a safe, local cybersecurity task.",
          "Explain limitations, errors and security considerations."
        ],
        "blocks": [
          {
            "heading": "What these modules do",
            "paragraphs": [
              "Use hashlib for SHA-256, hmac for message authentication and secrets for security-sensitive random tokens. These modules are part of Python's Standard Library, so they are included with Python rather than installed as separate third-party packages. Check version-specific documentation before relying on an API."
            ]
          },
          {
            "heading": "Practical workflow",
            "bullets": [
              "Validate input and keep the exercise scope explicit.",
              "Prefer read-only processing and write results to a separate output directory.",
              "Report errors and incomplete records rather than silently ignoring them.",
              "Document the method so another learner can reproduce the result."
            ],
            "callout": "Use synthetic or explicitly authorised local data. For network exercises, use localhost or an explicitly approved training endpoint only."
          }
        ],
        "keyTerms": [
          {
            "term": "hashlib",
            "definition": "Cryptographic hash functions."
          },
          {
            "term": "SHA-256",
            "definition": "A cryptographic hash algorithm."
          },
          {
            "term": "HMAC",
            "definition": "A message authentication code."
          },
          {
            "term": "secrets",
            "definition": "Cryptographically strong random values."
          }
        ],
        "workedExample": {
          "title": "Create an evidence hash manifest",
          "steps": [
            "Hash a sample file in binary chunks.",
            "Record its SHA-256 digest and filename.",
            "Recalculate and compare the digest.",
            "Explain that hashes support integrity, not safety.",
            "Generate a disposable practice token with secrets."
          ],
          "takeaway": "Build small, repeatable tools that explain their inputs, outputs and limitations."
        },
        "question": "Which module generates security-sensitive random tokens?",
        "options": [
          {
            "id": "0",
            "label": "random"
          },
          {
            "id": "1",
            "label": "secrets"
          },
          {
            "id": "2",
            "label": "string"
          }
        ],
        "correctOption": "1",
        "feedback": "The correct choice reflects the intended purpose of the Python standard-library module. Consult the official documentation for exact behaviour and version details.",
        "sources": [
          {
            "label": "hashlib",
            "url": "https://docs.python.org/3/library/hashlib.html"
          },
          {
            "label": "hmac",
            "url": "https://docs.python.org/3/library/hmac.html"
          },
          {
            "label": "secrets",
            "url": "https://docs.python.org/3/library/secrets.html"
          }
        ]
      },
      {
        "id": "python-networking-standard-library",
        "title": "Network utilities with ipaddress, socket, ssl and urllib",
        "duration": "12–15 min",
        "summary": "Validate IPs and subnets, understand sockets and TLS, and build localhost-only diagnostics.",
        "objectives": [
          "Understand what the modules provide and when to use them.",
          "Apply the tools to a safe, local cybersecurity task.",
          "Explain limitations, errors and security considerations."
        ],
        "blocks": [
          {
            "heading": "What these modules do",
            "paragraphs": [
              "Validate IPs and subnets, understand sockets and TLS, and build localhost-only diagnostics. These modules are part of Python's Standard Library, so they are included with Python rather than installed as separate third-party packages. Check version-specific documentation before relying on an API."
            ]
          },
          {
            "heading": "Practical workflow",
            "bullets": [
              "Validate input and keep the exercise scope explicit.",
              "Prefer read-only processing and write results to a separate output directory.",
              "Report errors and incomplete records rather than silently ignoring them.",
              "Document the method so another learner can reproduce the result."
            ],
            "callout": "Use synthetic or explicitly authorised local data. For network exercises, use localhost or an explicitly approved training endpoint only."
          }
        ],
        "keyTerms": [
          {
            "term": "ipaddress",
            "definition": "IPv4 and IPv6 address and network handling."
          },
          {
            "term": "socket",
            "definition": "A low-level network communication interface."
          },
          {
            "term": "SSLContext",
            "definition": "TLS connection configuration."
          },
          {
            "term": "urllib",
            "definition": "URL parsing and opening utilities."
          }
        ],
        "workedExample": {
          "title": "Build a subnet validator",
          "steps": [
            "Parse a supplied training subnet.",
            "Validate example IP addresses.",
            "Check subnet membership.",
            "Explain a socket endpoint.",
            "Do not scan arbitrary public hosts."
          ],
          "takeaway": "Build small, repeatable tools that explain their inputs, outputs and limitations."
        },
        "question": "Which module validates whether an IP belongs to a network?",
        "options": [
          {
            "id": "0",
            "label": "ipaddress"
          },
          {
            "id": "1",
            "label": "sqlite3"
          },
          {
            "id": "2",
            "label": "pickle"
          }
        ],
        "correctOption": "0",
        "feedback": "The correct choice reflects the intended purpose of the Python standard-library module. Consult the official documentation for exact behaviour and version details.",
        "sources": [
          {
            "label": "ipaddress",
            "url": "https://docs.python.org/3/library/ipaddress.html"
          },
          {
            "label": "socket",
            "url": "https://docs.python.org/3/library/socket.html"
          },
          {
            "label": "ssl",
            "url": "https://docs.python.org/3/library/ssl.html"
          }
        ]
      },
      {
        "id": "python-subprocess-safe-automation",
        "title": "Run external tools safely with subprocess",
        "duration": "12–15 min",
        "summary": "Run approved local tools with argument lists, timeouts, output checks and no shell-built untrusted commands.",
        "objectives": [
          "Understand what the modules provide and when to use them.",
          "Apply the tools to a safe, local cybersecurity task.",
          "Explain limitations, errors and security considerations."
        ],
        "blocks": [
          {
            "heading": "What these modules do",
            "paragraphs": [
              "Run approved local tools with argument lists, timeouts, output checks and no shell-built untrusted commands. These modules are part of Python's Standard Library, so they are included with Python rather than installed as separate third-party packages. Check version-specific documentation before relying on an API."
            ]
          },
          {
            "heading": "Practical workflow",
            "bullets": [
              "Validate input and keep the exercise scope explicit.",
              "Prefer read-only processing and write results to a separate output directory.",
              "Report errors and incomplete records rather than silently ignoring them.",
              "Document the method so another learner can reproduce the result."
            ],
            "callout": "Use synthetic or explicitly authorised local data. For network exercises, use localhost or an explicitly approved training endpoint only."
          }
        ],
        "keyTerms": [
          {
            "term": "subprocess",
            "definition": "Starting and interacting with local child processes."
          },
          {
            "term": "argument list",
            "definition": "Separate executable arguments."
          },
          {
            "term": "timeout",
            "definition": "A maximum allowed operation duration."
          }
        ],
        "workedExample": {
          "title": "Create an approved local tool wrapper",
          "steps": [
            "Choose a harmless approved local utility.",
            "Pass executable and arguments as a list.",
            "Set a timeout and capture output.",
            "Check the return code.",
            "Reject unexpected options and arbitrary input."
          ],
          "takeaway": "Build small, repeatable tools that explain their inputs, outputs and limitations."
        },
        "question": "What is the safer subprocess default?",
        "options": [
          {
            "id": "0",
            "label": "Build one shell command from untrusted text"
          },
          {
            "id": "1",
            "label": "Pass an argument list and avoid shell=True"
          },
          {
            "id": "2",
            "label": "Disable timeouts"
          }
        ],
        "correctOption": "1",
        "feedback": "The correct choice reflects the intended purpose of the Python standard-library module. Consult the official documentation for exact behaviour and version details.",
        "sources": [
          {
            "label": "subprocess",
            "url": "https://docs.python.org/3/library/subprocess.html"
          }
        ]
      },
      {
        "id": "python-databases-archives",
        "title": "Use sqlite3, zipfile and tempfile for evidence workflows",
        "duration": "12–15 min",
        "summary": "Build a local case index, inspect archive members and use temporary workspaces safely.",
        "objectives": [
          "Understand what the modules provide and when to use them.",
          "Apply the tools to a safe, local cybersecurity task.",
          "Explain limitations, errors and security considerations."
        ],
        "blocks": [
          {
            "heading": "What these modules do",
            "paragraphs": [
              "Build a local case index, inspect archive members and use temporary workspaces safely. These modules are part of Python's Standard Library, so they are included with Python rather than installed as separate third-party packages. Check version-specific documentation before relying on an API."
            ]
          },
          {
            "heading": "Practical workflow",
            "bullets": [
              "Validate input and keep the exercise scope explicit.",
              "Prefer read-only processing and write results to a separate output directory.",
              "Report errors and incomplete records rather than silently ignoring them.",
              "Document the method so another learner can reproduce the result."
            ],
            "callout": "Use synthetic or explicitly authorised local data. For network exercises, use localhost or an explicitly approved training endpoint only."
          }
        ],
        "keyTerms": [
          {
            "term": "sqlite3",
            "definition": "SQLite database access."
          },
          {
            "term": "zipfile",
            "definition": "ZIP archive inspection and creation."
          },
          {
            "term": "tempfile",
            "definition": "Temporary files and directories."
          }
        ],
        "workedExample": {
          "title": "Create a local case evidence index",
          "steps": [
            "Create a temporary SQLite database.",
            "Store event IDs, timestamps and source labels.",
            "Inspect ZIP member paths before extraction.",
            "Reject unsafe archive paths.",
            "Clean up only the exercise's temporary directory."
          ],
          "takeaway": "Build small, repeatable tools that explain their inputs, outputs and limitations."
        },
        "question": "What should happen before extracting an untrusted ZIP?",
        "options": [
          {
            "id": "0",
            "label": "Extract every entry immediately"
          },
          {
            "id": "1",
            "label": "Inspect paths and reject unsafe entries"
          },
          {
            "id": "2",
            "label": "Run executables found inside"
          }
        ],
        "correctOption": "1",
        "feedback": "The correct choice reflects the intended purpose of the Python standard-library module. Consult the official documentation for exact behaviour and version details.",
        "sources": [
          {
            "label": "sqlite3",
            "url": "https://docs.python.org/3/library/sqlite3.html"
          },
          {
            "label": "zipfile",
            "url": "https://docs.python.org/3/library/zipfile.html"
          },
          {
            "label": "tempfile",
            "url": "https://docs.python.org/3/library/tempfile.html"
          }
        ]
      },
      {
        "id": "python-testing-concurrency",
        "title": "Test, schedule and scale automation with unittest, time and concurrent.futures",
        "duration": "12–15 min",
        "summary": "Test parsers, measure execution time and use bounded concurrency for independent read-only tasks.",
        "objectives": [
          "Understand what the modules provide and when to use them.",
          "Apply the tools to a safe, local cybersecurity task.",
          "Explain limitations, errors and security considerations."
        ],
        "blocks": [
          {
            "heading": "What these modules do",
            "paragraphs": [
              "Test parsers, measure execution time and use bounded concurrency for independent read-only tasks. These modules are part of Python's Standard Library, so they are included with Python rather than installed as separate third-party packages. Check version-specific documentation before relying on an API."
            ]
          },
          {
            "heading": "Practical workflow",
            "bullets": [
              "Validate input and keep the exercise scope explicit.",
              "Prefer read-only processing and write results to a separate output directory.",
              "Report errors and incomplete records rather than silently ignoring them.",
              "Document the method so another learner can reproduce the result."
            ],
            "callout": "Use synthetic or explicitly authorised local data. For network exercises, use localhost or an explicitly approved training endpoint only."
          }
        ],
        "keyTerms": [
          {
            "term": "unittest",
            "definition": "Automated test framework."
          },
          {
            "term": "concurrent.futures",
            "definition": "High-level concurrent execution interface."
          },
          {
            "term": "regression test",
            "definition": "A test guarding against reintroduced defects."
          }
        ],
        "workedExample": {
          "title": "Test a log parser",
          "steps": [
            "Test a valid synthetic event.",
            "Test missing fields and malformed timestamps.",
            "Run tests before processing a larger fixture.",
            "Measure elapsed time.",
            "Compare sequential and bounded read-only processing."
          ],
          "takeaway": "Build small, repeatable tools that explain their inputs, outputs and limitations."
        },
        "question": "Why test malformed input?",
        "options": [
          {
            "id": "0",
            "label": "Ensure errors are handled predictably"
          },
          {
            "id": "1",
            "label": "Guarantee every input is valid"
          },
          {
            "id": "2",
            "label": "Avoid documenting limitations"
          }
        ],
        "correctOption": "0",
        "feedback": "The correct choice reflects the intended purpose of the Python standard-library module. Consult the official documentation for exact behaviour and version details.",
        "sources": [
          {
            "label": "unittest",
            "url": "https://docs.python.org/3/library/unittest.html"
          },
          {
            "label": "concurrent.futures",
            "url": "https://docs.python.org/3/library/concurrent.futures.html"
          },
          {
            "label": "time",
            "url": "https://docs.python.org/3/library/time.html"
          }
        ]
      }
    ]
  }
];

/**
 * Original CyberBreach-authored advanced curriculum for Phases 42–47.
 * Content is written for learning and safe, authorised practice; external
 * references are linked for further study and are not reproduced.
 */
type ProfessionalLessonSeed = {
  id: string; title: string; summary: string; objectives: string[];
  blocks: Array<{heading:string; paragraphs?:string[]; bullets?:string[]; callout?:string}>;
  terms: Array<{term:string;definition:string}>;
  example: {title:string;steps:string[];takeaway:string};
  question: string; options: Array<{id:string;label:string}>; answer:string; feedback:string;
  sources: Array<{label:string;url:string}>;
};
function professionalLesson(seed: ProfessionalLessonSeed): AcademyLesson {
  return {
    id: seed.id, title: seed.title, duration: "12–15 min", summary: seed.summary,
    objectives: seed.objectives, blocks: seed.blocks, keyTerms: seed.terms,
    workedExample: seed.example, question: seed.question, options: seed.options,
    correctOption: seed.answer, feedback: seed.feedback, sources: seed.sources,
  };
}
const nistForensics = "https://csrc.nist.gov/pubs/sp/800/86/final";
const ghidraDocs = "https://ghidra-sre.org/";
const mitreAttack = "https://attack.mitre.org/";
const cisaMalware = "https://www.cisa.gov/stopransomware";
const sigmaDocs = "https://sigmahq.io/docs/";
const splunkSearch = "https://docs.splunk.com/Documentation/Splunk/latest/SearchTutorial/Startsearching";
const hackeroneDisclosure = "https://docs.hackerone.com/en/articles/8494488-disclosure-guidelines";
const owaspTesting = "https://owasp.org/www-project-web-security-testing-guide/";
const nistNice = "https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center";
const professionalAcademyCourses: AcademyCourse[] = [
 {
  id:"reverse-engineering-research", title:"Reverse Engineering & Vulnerability Research", level:"ADVANCED SPECIALIST",
  description:"Understand executable structure, reason about program behaviour, compare patches and explain vulnerability root causes using safe, isolated analysis workflows.",
  outcomes:["Describe ELF and PE executable structure.","Use static-analysis concepts to reason about control flow and data handling.","Explain how a patch can reveal a security fix without assuming the whole product is secure."],
  lessons:[
   professionalLesson({id:"re-elf-pe-anatomy",title:"Executable anatomy: ELF and PE",summary:"Learn the purpose of executable headers, sections, imports, symbols and architecture metadata.",objectives:["Distinguish an executable file format from source code.","Explain what headers, sections and imports tell an analyst.","Identify why file metadata alone cannot prove a program is safe."],blocks:[
    {heading:"A program is more than a filename",paragraphs:["An executable is a structured file that tells an operating system how a program is arranged and what it needs to start. ELF is common on Linux and other Unix-like systems. PE is the executable format used by Windows.","Both formats contain metadata and organised regions. The details differ, but an analyst asks similar questions: what architecture is this for, where does execution begin, what libraries are referenced and what data is present?"]},
    {heading:"The parts analysts commonly inspect",bullets:["Headers describe the file format, architecture and important offsets.","Sections or segments organise code, data and resources.","Imports show external functions or libraries the program may rely on.","Symbols can provide names for functions and variables when available.","Strings may reveal messages or configuration clues, but can be incomplete or misleading."],callout:"A static inspection is an observation of a file's structure. It does not require executing the file."},
    {heading:"Limits and safety",paragraphs:["Packed, stripped or obfuscated files may hide useful structure. A missing symbol name does not mean a function is absent. Treat every clue as a lead to verify, not a conclusion.","Do not run unknown executables on a personal or production device. Practical dynamic analysis belongs in a disposable, isolated lab with an approved sample and a reset plan."]}
   ],terms:[{term:"ELF",definition:"Executable and Linkable Format, widely used for Linux and Unix-like executable files."},{term:"PE",definition:"Portable Executable, the file format used by Windows executables and related files."},{term:"Import",definition:"A reference to a function or library supplied by another module."},{term:"Symbol",definition:"A named reference to a function, object or other program element."}],example:{title:"First-pass file triage",steps:["Record the file's source and cryptographic hash without executing it.","Identify whether the format is ELF, PE or something else.","Record architecture and relevant header metadata.","Review section names, imports and available symbols.","Write down what is known, unknown and still needs verification."],takeaway:"A disciplined first pass creates a reproducible evidence record before deeper analysis."},question:"What does an import table primarily help an analyst understand?",options:[{id:"a",label:"Which external functions or libraries the program references"},{id:"b",label:"Whether the program is guaranteed malware-free"},{id:"c",label:"The identity of the person who compiled it"}],answer:"a",feedback:"Imports show external functions or libraries referenced by the executable. They are useful clues, not a malware verdict.",sources:[{label:"Ghidra documentation",url:ghidraDocs},{label:"NIST NICE Framework",url:nistNice}]}),
   professionalLesson({id:"re-static-analysis-control-flow",title:"Static analysis and control-flow reasoning",summary:"Learn how analysts reason about code paths, inputs, branches and validation without running a binary.",objectives:["Define static analysis and control flow.","Explain how input validation affects program behaviour.","Separate an observed fact from an analytical hypothesis."],blocks:[
    {heading:"Read behaviour without execution",paragraphs:["Static analysis examines a program or its representation without running it. Depending on the available material, an analyst may review source code, disassembly, decompiler output, strings, imports or control-flow graphs.","A control-flow graph represents possible paths through a program. Branches, loops and function calls help explain how an input may reach a sensitive operation."]},
    {heading:"Trace data carefully",bullets:["Identify where data enters the program.","Follow transformations and validation checks.","Find where the data is used, stored or passed to another function.","Check whether all paths enforce the same security condition.","Record uncertainty when symbols or code context are missing."],callout:"A suspicious-looking function is not proof of a vulnerability. Show the input path, missing or incorrect control and security-relevant consequence."},
    {heading:"Static analysis has limits",paragraphs:["A code path may depend on runtime configuration, environment variables or dynamically loaded components. Static analysis can miss those conditions. Conversely, decompiler output can be imperfect and should not be treated as original source code.","When dynamic validation is necessary, use a harmless test case in an isolated, explicitly authorised environment."]}
   ],terms:[{term:"Static analysis",definition:"Reviewing code or program structure without executing it."},{term:"Control flow",definition:"The order and branching paths through which program instructions may execute."},{term:"Data flow",definition:"How information enters, changes and moves through a program."},{term:"Decompiler",definition:"A tool that reconstructs higher-level representations from compiled code; output is approximate."}],example:{title:"Reviewing a parser",steps:["Mark the input boundary where a string enters the parser.","Follow the data through length checks and conversions.","Identify each branch that reaches a copy or allocation operation.","Check whether validation occurs before every sensitive use.","Describe the possible weakness and list evidence still needed."],takeaway:"The strongest analysis connects a source of input to a specific operation and a missing or incorrect control."},question:"Why should an analyst inspect every path to a sensitive operation?",options:[{id:"a",label:"A check on one branch may be missing on another branch"},{id:"b",label:"All branches always behave identically"},{id:"c",label:"Control-flow graphs prove exploitability automatically"}],answer:"a",feedback:"Different branches can enforce different checks. Reviewing all relevant paths helps avoid missing an unsafe route.",sources:[{label:"Ghidra documentation",url:ghidraDocs},{label:"NIST NICE Framework",url:nistNice}]}),
   professionalLesson({id:"re-patch-root-cause",title:"Patch comparison and root-cause analysis",summary:"Learn to compare two software versions, identify the security-relevant change and write a careful root-cause explanation.",objectives:["Explain why patch diffs are useful research evidence.","Identify the difference between a code change and a confirmed vulnerability fix.","Write a root-cause summary with limitations."],blocks:[
    {heading:"Why compare versions?",paragraphs:["A security update may change validation, access checks, memory handling or error processing. Comparing a vulnerable and corrected version can help locate the code path that changed.","A diff shows changed lines, but context matters. A changed condition may be a defence, a refactor or an unrelated update. The analyst must understand the surrounding data flow and call path."]},
    {heading:"A repeatable comparison method",bullets:["Confirm the two versions and their provenance.","Identify the relevant changed functions and surrounding context.","Describe the old behaviour and the new behaviour.","Map the change to the security property it is intended to protect.","Check whether related call paths or equivalent components remain affected.","Document evidence, assumptions and unresolved questions."],callout:"Do not publish an exploit or claim universal impact from a patch diff alone. Validate safely and disclose through the correct channel."},
    {heading:"Explain the root cause",paragraphs:["A useful root-cause statement names the underlying design or implementation error. For example: a parser used a length value before validating it against the destination buffer capacity. The explanation should describe the condition, affected component and security consequence without overstating what the evidence proves."]}
   ],terms:[{term:"Patch diff",definition:"A comparison showing changes between two versions of software."},{term:"Root cause",definition:"The underlying technical or process failure that allowed a defect to occur."},{term:"Regression",definition:"A previously working behaviour that becomes defective after a change."},{term:"Reproducibility",definition:"The ability to repeat an observation using documented inputs and conditions."}],example:{title:"Write a patch-analysis note",steps:["Record exact old and new version identifiers.","Describe the changed validation condition.","Explain which input and operation are affected.","State the security property improved by the change.","List the test evidence and what remains unverified."],takeaway:"A defensible report explains the mechanism and evidence, not just the number of changed lines."},question:"What is the strongest conclusion from a patch diff alone?",options:[{id:"a",label:"The entire product is now secure"},{id:"b",label:"A code path changed and needs contextual analysis and validation"},{id:"c",label:"Every installation is exploitable"}],answer:"b",feedback:"A diff identifies a change. Context and safe validation are needed before making claims about impact or coverage.",sources:[{label:"Ghidra documentation",url:ghidraDocs},{label:"NIST NICE Framework",url:nistNice}]})
  ]
 },
 {
  id:"malware-threat-intelligence",title:"Malware Analysis & Threat Intelligence",level:"ADVANCED SPECIALIST",
  description:"Build safe malware-triage judgement using synthetic indicators, evidence handling, behaviour reports and threat-intelligence confidence.",
  outcomes:["Preserve evidence and maintain chain of custody.","Interpret hashes, metadata, persistence and network indicators.","Correlate intelligence without treating one indicator as proof."],
  lessons:[
   professionalLesson({id:"malware-safe-triage",title:"Safe triage and evidence preservation",summary:"Learn the first steps when an endpoint alert suggests a suspicious file or process.",objectives:["Preserve the original alert context.","Explain hashes and metadata as triage evidence.","Choose containment actions through incident policy."],blocks:[
    {heading:"Start with the alert, not the sample",paragraphs:["Malware analysis begins with context: which device generated the alert, what user was involved, when it occurred, which detection fired and what actions already happened? Preserve this information before changing the system.","A cryptographic hash is a compact identifier for file content. It can help compare a file with known intelligence, but a hash match is not a complete explanation of what the file did."]},
    {heading:"Preserve and contain",bullets:["Record timestamps, device identifiers, alert IDs and the analyst who collected evidence.","Preserve hashes, filenames, signer details and source information.","Follow the organisation's incident policy for isolation and escalation.","Keep original evidence read-only where possible and document every transfer.","Use a controlled sandbox operated for malware analysis; do not open unknown files on a normal workstation."],callout:"Containment decisions should follow the incident plan and business context. Avoid improvising destructive actions that could destroy evidence."},
    {heading:"Chain of custody",paragraphs:["A chain-of-custody record documents who handled evidence, when it moved and what was done to it. This supports trust in later analysis and helps identify gaps or accidental changes."]}
   ],terms:[{term:"Hash",definition:"A fixed-length digest calculated from data; useful for identifying content changes."},{term:"IOC",definition:"Indicator of compromise, such as a hash, domain or IP address associated with suspicious activity."},{term:"Chain of custody",definition:"A documented record of evidence collection, handling, transfer and storage."},{term:"Sandbox",definition:"An isolated environment used to observe software behaviour under controlled conditions."}],example:{title:"Triage a synthetic endpoint alert",steps:["Record the alert ID, timestamp, hostname and user context.","Capture the file hash and signer status from the alert metadata.","Check whether the alert is linked to other events on the same device.","Follow the approved containment and escalation procedure.","Preserve evidence and record every action."],takeaway:"Good triage protects people and systems while preserving enough evidence to understand the incident."},question:"Why preserve alert context before taking further action?",options:[{id:"a",label:"It supports investigation, timeline reconstruction and evidence integrity"},{id:"b",label:"It guarantees the alert is a false positive"},{id:"c",label:"It makes the suspicious file safe to execute"}],answer:"a",feedback:"Alert context and chain of custody help analysts reconstruct what happened and defend their conclusions.",sources:[{label:"NIST SP 800-86 Guide to Integrating Forensic Techniques into Incident Response",url:nistForensics},{label:"CISA StopRansomware",url:cisaMalware}]}),
   professionalLesson({id:"malware-behaviour-indicators",title:"Behaviour indicators and persistence",summary:"Understand process, persistence and network indicators in a synthetic sandbox report.",objectives:["Distinguish static indicators from behavioural observations.","Recognise common persistence categories.","Correlate related events without overclaiming."],blocks:[
    {heading:"Indicators describe different kinds of evidence",paragraphs:["A static indicator comes from examining a file or its metadata. A behavioural indicator describes what was observed while software ran in a controlled environment. Examples include a process creating a child process, changing a startup setting or contacting a domain.","Persistence means a program attempts to run again after a restart or user sign-in. Analysts should recognise the category of a persistence mechanism and investigate whether the change was authorised."]},
    {heading:"Build a behaviour timeline",bullets:["Process creation: which process started, under which user and at what time?","Persistence: what startup mechanism changed and which process made the change?","Network: what destination was contacted and what evidence supports the association?","File activity: which paths or file types changed?","Context: is the behaviour expected for this application and device role?"],callout:"A single behaviour may be legitimate. Confidence increases when independent evidence forms a consistent timeline."},
    {heading:"Use sandbox reports carefully",paragraphs:["A sandbox report is limited by its environment, observation time and configuration. A sample may behave differently under other conditions or fail to show its full behaviour. Report what the sandbox observed and what it could not establish."]}
   ],terms:[{term:"Persistence",definition:"A mechanism that allows software or an account to remain active or restart later."},{term:"Process tree",definition:"A view of parent and child processes and their relationships."},{term:"Behavioural indicator",definition:"An observed action or sequence that may help explain software behaviour."},{term:"False positive",definition:"An alert or classification that incorrectly identifies benign activity as malicious."}],example:{title:"Review a fictional sandbox timeline",steps:["Read the process tree and note the parent process.","Mark the time of a startup configuration change.","Compare the network event with the process timeline.","Check whether the application is expected to perform those actions.","Write a confidence level and alternative benign explanations."],takeaway:"Context and correlation are more reliable than treating one unusual event as proof of malware."},question:"What is the best way to interpret a new startup entry in an alert?",options:[{id:"a",label:"Assume every startup entry is malicious"},{id:"b",label:"Identify its creator, target, timing and whether the change was expected"},{id:"c",label:"Delete it immediately without recording evidence"}],answer:"b",feedback:"Investigate who created the entry, what it launches, when it appeared and whether it matches an approved application or change.",sources:[{label:"MITRE ATT&CK",url:mitreAttack},{label:"NIST SP 800-86",url:nistForensics}]}),
   professionalLesson({id:"malware-threat-intelligence-confidence",title:"Threat intelligence and confidence",summary:"Enrich indicators, assess source quality and communicate confidence and limitations.",objectives:["Explain why indicators need context and expiry awareness.","Compare source reliability and evidence confidence.","Write a useful intelligence note."],blocks:[
    {heading:"An indicator is not a verdict",paragraphs:["A domain or IP address may be shared by many services, change ownership or become benign after an incident. A file hash can identify one exact file but may not identify a modified variant. Treat indicators as leads that need context.","Threat intelligence is useful when it helps answer a question: what might be happening, how confident are we and what action is proportionate?"]},
    {heading:"Assess confidence",bullets:["Source reliability: how was the information collected?","Corroboration: do independent sources support the observation?","Recency: when was the indicator last observed?","Specificity: does it identify one object or a broad shared service?","Relevance: does it match the environment and incident timeline?","Limitations: what benign explanations or missing data remain?"],callout:"Avoid blocking broad shared infrastructure solely because one low-confidence source lists it."},
    {heading:"Communicate intelligence",paragraphs:["A useful intelligence note records the indicator, source, first and last seen times where known, confidence, context, recommended action and review date. It should separate observed facts from inference."]}
   ],terms:[{term:"Threat intelligence",definition:"Contextual information about threats that supports security decisions."},{term:"Confidence",definition:"How strongly the available evidence supports an assessment."},{term:"Enrichment",definition:"Adding context to an indicator using reliable, relevant sources."},{term:"Indicator lifecycle",definition:"The period in which an indicator is relevant, from first observation to expiry or reassessment."}],example:{title:"Write an IOC assessment",steps:["Record the indicator and the source that reported it.","Check recency and whether another independent source corroborates it.","Compare it with local telemetry and business context.","Assign confidence and describe uncertainty.","Recommend a proportionate action and a review date."],takeaway:"Intelligence should support a decision, not replace investigation or local context."},question:"What should an analyst do with a low-confidence indicator for a shared cloud service?",options:[{id:"a",label:"Block the entire service immediately"},{id:"b",label:"Corroborate it with local evidence and assess the specific risk before acting"},{id:"c",label:"Treat the source as proof of compromise"}],answer:"b",feedback:"Shared infrastructure can host benign services. Corroborate the indicator and assess the actual affected asset before taking action.",sources:[{label:"MITRE ATT&CK",url:mitreAttack},{label:"NIST NICE Framework",url:nistNice}]})
  ]
 },
 {
  id:"soc-siem-operations",title:"SOC & SIEM Operations",level:"PROFESSIONAL OPERATIONS",
  description:"Learn how security operations teams turn noisy telemetry into defensible investigations, detections and incident decisions.",
  outcomes:["Understand common identity, endpoint and network telemetry.","Correlate events and prioritise alerts.","Document investigation findings and detection improvements."],
  lessons:[
   professionalLesson({id:"soc-telemetry-foundations",title:"Telemetry: what your systems can tell you",summary:"Understand the main security event sources and their limitations.",objectives:["Identify identity, endpoint, network and cloud telemetry.","Explain why time synchronisation and field normalisation matter.","Recognise gaps in log coverage."],blocks:[
    {heading:"A SOC investigates evidence from many systems",paragraphs:["A Security Operations Centre (SOC) monitors systems and investigates possible security events. It rarely sees the whole story in one log. Identity systems record sign-ins, endpoints record process and device activity, network tools record connections and cloud platforms record control-plane actions.","Each source has its own fields, clock, retention period and blind spots. Analysts need to know what a source can and cannot prove."]},
    {heading:"Common telemetry sources",bullets:["Identity: sign-in success, failure, MFA and account changes.","Endpoint: process starts, file changes, security alerts and device health.","Network: DNS queries, firewall decisions, connection metadata and proxy events.","Cloud: resource creation, permission changes, API activity and audit records.","Application: user actions, authentication decisions and business transactions."],callout:"Missing logs are not proof that an action did not happen. They may indicate a coverage or retention gap."},
    {heading:"Normalise before correlating",paragraphs:["Time zones, usernames, hostnames and event fields should be made consistent before joining records. Incorrect time alignment can make unrelated events look connected or hide a real sequence."]}
   ],terms:[{term:"Telemetry",definition:"Measurements and event records collected from systems and services."},{term:"SIEM",definition:"Security Information and Event Management platform used to collect, search and correlate security data."},{term:"Normalisation",definition:"Converting data into a consistent structure and format."},{term:"Coverage gap",definition:"A missing or incomplete source of evidence for an asset or activity."}],example:{title:"Prepare a sign-in investigation",steps:["Collect identity sign-in records for the defined time window.","Confirm timestamps use a consistent time zone.","Normalise user and device identifiers.","Join relevant endpoint and network records using supported fields.","Record missing sources and retention limits."],takeaway:"A timeline is only as reliable as its timestamps, identifiers and source coverage."},question:"What is a likely consequence of inconsistent time zones in logs?",options:[{id:"a",label:"Events may appear in the wrong order"},{id:"b",label:"All failed logins become successful"},{id:"c",label:"The logs automatically become encrypted"}],answer:"a",feedback:"Time-zone errors can distort event ordering and lead to incorrect incident timelines.",sources:[{label:"NIST SP 800-86",url:nistForensics},{label:"Splunk Search Tutorial",url:splunkSearch}]}),
   professionalLesson({id:"soc-alert-correlation",title:"Alert triage and event correlation",summary:"Move from an isolated alert to a contextual, evidence-based investigation.",objectives:["Validate the alert source and rule logic.","Correlate related events by identity, device and time.","Assign severity based on evidence and impact."],blocks:[
    {heading:"Triage is a decision process",paragraphs:["An alert is a signal generated by a rule or detection system. It is not automatically a confirmed incident. The analyst validates the underlying events, checks context and decides whether to close, monitor or escalate.","Start by asking what triggered the alert, which asset is involved, what the rule expected to see and whether the activity is normal for that user or service."]},
    {heading:"Correlate before concluding",bullets:["Confirm the identity and device involved.","Review related events before and after the alert.","Check whether a privileged action was approved.","Compare source location and device context with known patterns.","Look for independent evidence from endpoint, network or cloud sources.","Record both supporting and contradictory evidence."],callout:"Avoid broad containment based on a single ambiguous event. Follow severity procedures and coordinate with the incident owner."},
    {heading:"Prioritise proportionately",paragraphs:["Severity should consider asset criticality, sensitivity, likelihood, evidence confidence and potential business impact. A low-confidence alert on a critical identity may still need prompt review, while a high-volume benign event may need tuning rather than escalation."]}
   ],terms:[{term:"Alert triage",definition:"The initial assessment of a security alert to determine its validity and priority."},{term:"Correlation",definition:"Connecting events using shared context such as time, identity, host or process."},{term:"Severity",definition:"A prioritisation measure reflecting potential impact and urgency."},{term:"Escalation",definition:"Passing an investigation to the appropriate incident responder or specialist."}],example:{title:"Assess a synthetic identity alert",steps:["Review the failed sign-ins and successful sign-in in the alert window.","Check whether the device and location are known for the user.","Inspect the privileged group change and verify its approval.","Look for independent endpoint or cloud evidence.","Record confidence, impact, severity and the next action."],takeaway:"Good triage explains why an alert is credible and why the proposed response is proportionate."},question:"What is the best response to a successful sign-in followed by an unusual privileged group change?",options:[{id:"a",label:"Close it because the sign-in succeeded"},{id:"b",label:"Correlate the identity, device, timing and change approval before escalation"},{id:"c",label:"Disable every user in the directory"}],answer:"b",feedback:"The sequence deserves investigation, but the analyst should validate the actor, context and approval before choosing a response.",sources:[{label:"MITRE ATT&CK",url:mitreAttack},{label:"Splunk Search Tutorial",url:splunkSearch}]}),
   professionalLesson({id:"soc-detection-engineering",title:"Detection engineering and tuning",summary:"Turn an investigation hypothesis into a testable detection and improve it using feedback.",objectives:["Describe a detection hypothesis.","Explain false positives and false negatives.","Document a detection's data needs and limitations."],blocks:[
    {heading:"Start with a behaviour and a question",paragraphs:["A detection should describe a behaviour that matters, the evidence needed to observe it and the context that makes it suspicious. For example, an unexpected privileged group change outside an approved maintenance window may deserve review.","A useful detection is testable. It should specify data sources, required fields, time windows, exclusions and what an analyst should investigate."]},
    {heading:"Measure quality",bullets:["True positive: the rule identifies activity that meets the suspicious condition.","False positive: benign activity triggers the rule.","False negative: relevant activity is missed.","Coverage: the data and environments where the detection can operate.","Tuning: improving logic and context without hiding meaningful activity."],callout:"Do not tune away alerts simply to make a dashboard quiet. Measure what is lost when an exclusion is added."},
    {heading:"Use a test cycle",paragraphs:["Write the hypothesis, create synthetic or authorised test events, confirm expected alerts, test benign lookalikes and document limitations. Sigma is one open rule format that can express detection logic in a portable way, but the execution backend still matters."]}
   ],terms:[{term:"Detection hypothesis",definition:"A testable statement about a behaviour that may indicate a security issue."},{term:"False negative",definition:"Relevant activity that a detection fails to identify."},{term:"Tuning",definition:"Adjusting detection logic and context to improve useful signal while preserving coverage."},{term:"Sigma",definition:"An open, generic format for describing SIEM detection rules."}],example:{title:"Improve a group-change detection",steps:["Define the behaviour: privileged membership changes.","Specify the required audit event fields and time window.","Create synthetic approved and unapproved examples.","Check that the rule identifies the unapproved example.","Add a narrow approved-change context and test again.","Document coverage and known blind spots."],takeaway:"A detection is an engineered control that needs testing, ownership and maintenance."},question:"Why test a detection against benign lookalike activity?",options:[{id:"a",label:"To understand false positives and avoid noisy or unsafe responses"},{id:"b",label:"To guarantee no future incident can occur"},{id:"c",label:"To remove the need for log collection"}],answer:"a",feedback:"Benign test cases show whether a rule is too broad and help analysts tune it without losing important coverage.",sources:[{label:"Sigma documentation",url:sigmaDocs},{label:"MITRE ATT&CK",url:mitreAttack}]})
  ]
 },
 {
  id:"professional-bug-bounty",title:"Professional Bug Bounty & Responsible Disclosure",level:"AUTHORISED ASSESSMENT",
 description:"Learn the professional workflow for reading programme scope, validating findings safely and writing reports that help owners fix real issues.",
 outcomes:["Interpret written scope and exclusions.","Use minimal, non-destructive validation.","Prepare clear evidence, impact reasoning and remediation guidance."],
 lessons:[
  professionalLesson({id:"bb-scope-rules-of-engagement",title:"Scope, permission and rules of engagement",summary:"Understand why written authorisation and current programme scope come before testing.",objectives:["Identify in-scope and excluded assets.","Explain safe-harbour and programme restrictions.","Recognise when to stop and ask for clarification."],blocks:[
   {heading:"Permission is specific",paragraphs:["A public website is not automatically an authorised test target. A bug bounty programme grants permission only under its current published rules and only for the assets and activities it describes.","Scope can change. A domain may be included while a linked payment provider, support system, mobile service or third-party API is excluded. Never infer permission from a link or business relationship."]},
   {heading:"Build a scope record",bullets:["Record the programme name, policy version and date reviewed.","List exact in-scope assets and permitted test methods.","Record excluded assets, prohibited actions and rate limits.","Check rules for accounts, data handling, social engineering and denial-of-service.","Use accounts and data you own or are explicitly authorised to use.","Stop if the scope is ambiguous or the test could affect another user."],callout:"If the policy does not clearly authorise an action, do not perform it. Ask the programme owner for clarification."},
   {heading:"Keep the engagement controlled",paragraphs:["A professional researcher keeps a time-stamped copy of the rules, uses minimal traffic and avoids collecting unrelated data. If unexpected sensitive information appears, stop accessing it, preserve only the minimum necessary evidence and follow the programme's reporting instructions."]}
  ],terms:[{term:"Scope",definition:"The exact systems, assets and activities authorised for an assessment."},{term:"Rules of engagement",definition:"The constraints, permissions, timing and safety requirements for a security test."},{term:"Safe harbour",definition:"A programme policy describing legal or enforcement protections when researchers follow its rules; its exact terms vary."},{term:"Third party",definition:"An organisation or service provider outside the asset owner's direct control."}],example:{title:"Review a fictional programme",steps:["Read the current policy and record its date.","Mark app.example.test as in scope.","Mark the payment processor and denial-of-service tests as excluded.","Use only programme-approved test accounts.","Write down any unclear boundary and request clarification before testing."],takeaway:"A valid finding is not professionally obtained if the testing method exceeded permission."},question:"A programme lists an application but excludes its payment processor. What should you do?",options:[{id:"a",label:"Test the processor because the application links to it"},{id:"b",label:"Keep testing within the listed application and request clarification if needed"},{id:"c",label:"Assume all company-owned domains are included"}],answer:"b",feedback:"Scope must be explicit. A linked or affiliated service is not automatically authorised.",sources:[{label:"HackerOne Disclosure Guidelines",url:hackeroneDisclosure},{label:"OWASP Web Security Testing Guide",url:owaspTesting}]}),
  professionalLesson({id:"bb-safe-validation-impact",title:"Safe validation and impact assessment",summary:"Demonstrate a security issue with the least intrusive evidence necessary.",objectives:["Choose non-destructive validation methods.","Explain impact without accessing unrelated data.","Stop and report when unexpected sensitive data is exposed."],blocks:[
   {heading:"Prove the issue, not the maximum damage",paragraphs:["A professional report should establish that a security control failed and explain why it matters. It should not collect the largest possible dataset or affect real users to make the report look more serious.","Use test accounts, synthetic records and harmless proof where possible. If the issue involves access control, demonstrate the boundary with accounts and objects you control and are authorised to use."]},
   {heading:"Minimise impact and evidence",bullets:["Use the smallest request or action that can validate the issue.","Avoid destructive actions, persistence, denial of service and bulk extraction.","Do not access or retain unrelated personal or confidential data.","Record timestamps, request identifiers and the minimum relevant response evidence.","Stop if testing causes instability or exposes unexpected sensitive information."],callout:"A screenshot or response excerpt should show only what is necessary. Redact tokens, personal data and secrets."},
   {heading:"Reason about severity",paragraphs:["Impact depends on what an attacker can do, which assets and users are affected, what prerequisites exist and what controls reduce the risk. A theoretical possibility without evidence should be described as such.","Severity frameworks can support consistency, but programme-specific rules and business context still matter."]}
  ],terms:[{term:"Proof of concept",definition:"A minimal demonstration that a security issue exists under stated conditions."},{term:"Impact",definition:"The realistic consequence of a vulnerability for confidentiality, integrity or availability."},{term:"Data minimisation",definition:"Collecting and retaining only the information needed for a legitimate purpose."},{term:"Severity",definition:"A structured estimate of the seriousness of a security issue."}],example:{title:"Validate an access-control weakness",steps:["Use two test accounts you control.","Create or identify one harmless test object for each account.","Request the second account's object using the first account.","Record the access decision and minimum evidence.","Stop without enumerating other users or collecting unrelated records.","Explain the affected permission boundary and likely impact."],takeaway:"The goal is clear, minimal proof that lets the owner reproduce and fix the problem."},question:"What should you do if a test unexpectedly reveals another person's private record?",options:[{id:"a",label:"Browse more records to measure the full exposure"},{id:"b",label:"Stop, avoid further access, preserve minimal evidence and report through the approved channel"},{id:"c",label:"Share the record publicly to prove impact"}],answer:"b",feedback:"Stop accessing the data, minimise retention and follow the programme's disclosure and incident instructions.",sources:[{label:"HackerOne Disclosure Guidelines",url:hackeroneDisclosure},{label:"OWASP Web Security Testing Guide",url:owaspTesting}]}),
  professionalLesson({id:"bb-professional-reporting",title:"Write a high-quality vulnerability report",summary:"Structure a clear report that an engineering team can reproduce, prioritise and remediate.",objectives:["Write a precise title and summary.","Include reproducible steps and minimal evidence.","Recommend a root-cause fix and state limitations."],blocks:[
   {heading:"Write for the person who must fix it",paragraphs:["A good report is concise but complete. It tells the owner what is affected, what the researcher did, what happened, why it matters and how to reproduce the result safely.","Avoid dramatic language and unsupported claims. State assumptions and distinguish confirmed behaviour from possible consequences."]},
   {heading:"A useful report structure",bullets:["Title: name the affected component and failure.","Summary: explain the security boundary that failed.","Scope: identify the in-scope asset and relevant policy context.","Prerequisites: list the test accounts or roles used.","Steps: provide ordered, reproducible actions.","Evidence: include minimal redacted requests, responses or screenshots.","Impact: explain realistic consequences and affected conditions.","Remediation: identify the root cause and practical control.","Limitations: state what was not tested or confirmed."],callout:"A clear report saves investigation time and makes it easier for the owner to verify the issue."},
   {heading:"Recommend a root-cause fix",paragraphs:["Prefer a server-side control that addresses the underlying failure. For example, object-level authorization should be checked for every requested record and action. Do not recommend relying on hidden buttons, unguessable IDs or client-side checks as the only defence."]}
  ],terms:[{term:"Reproduction steps",definition:"Ordered instructions that allow the owner to verify the reported behaviour."},{term:"Root-cause remediation",definition:"A fix that addresses the underlying design or implementation weakness."},{term:"Redaction",definition:"Removing secrets or unnecessary personal information from shared evidence."},{term:"Disclosure",definition:"Communicating a vulnerability to the responsible owner under an agreed process."}],example:{title:"Prepare a report outline",steps:["Write a neutral title naming the component and access-control issue.","Describe the expected and observed permission behaviour.","List test account roles and reproducible steps.","Attach a minimal redacted evidence excerpt.","Explain impact and the affected boundary.","Recommend server-side authorization checks and regression tests.","State scope, limitations and the disclosure timeline."],takeaway:"The best report is actionable: an engineer can reproduce the issue, understand the risk and implement a targeted fix."},question:"Which recommendation best addresses an IDOR-style issue?",options:[{id:"a",label:"Make record IDs longer and harder to guess"},{id:"b",label:"Enforce server-side authorization for each object and action"},{id:"c",label:"Hide the record link in the user interface"}],answer:"b",feedback:"The server must verify that the authenticated user is allowed to access the specific object. Obscure IDs and hidden links are not authorization controls.",sources:[{label:"OWASP Web Security Testing Guide",url:owaspTesting},{label:"HackerOne Disclosure Guidelines",url:hackeroneDisclosure}]})
 ]
 },
 {
  id:"purple-team-operations",title:"Red, Blue & Purple Team Operations",level:"PROFESSIONAL OPERATIONS",
 description:"Understand controlled adversary emulation, defensive detection and collaborative validation under formal rules of engagement.",
 outcomes:["Define roles and boundaries for red, blue and purple teams.","Map approved behaviours to expected telemetry.","Measure detection and response improvements."],
 lessons:[
  professionalLesson({id:"purple-rules-of-engagement",title:"Rules of engagement and safe emulation",summary:"Plan a controlled exercise with clear permission, scope, objectives and stop conditions.",objectives:["Define exercise scope and stakeholders.","Document safety controls and rollback plans.","Explain why emulation is not unrestricted penetration testing."],blocks:[
   {heading:"An exercise is a controlled experiment",paragraphs:["A red team evaluates defensive readiness by emulating selected adversary behaviours. A blue team monitors, investigates and responds. A purple team helps both sides learn from the same evidence and improve controls.","The exercise must have a written purpose, authorised targets, time window, approved techniques, communication plan and stop conditions. The team should know who can pause the exercise if production stability or safety is at risk."]},
   {heading:"Plan before any activity",bullets:["Obtain written approval from the system owner.","Define assets, accounts, networks and excluded systems.","Set dates, time windows, rate limits and allowed techniques.","Agree on emergency contacts and stop conditions.","Define data handling, evidence storage and retention.","Prepare rollback and recovery steps."],callout:"Never run an emulation technique against a public or third-party target merely because it resembles the exercise environment."},
   {heading:"Measure outcomes",paragraphs:["Define what success means before the exercise. Examples include whether the expected telemetry was collected, whether the alert fired, whether the analyst triaged it correctly and whether the response met the agreed objective."]}
  ],terms:[{term:"Red team",definition:"An authorised team that emulates selected adversary behaviours to evaluate security."},{term:"Blue team",definition:"Defenders who monitor, investigate and respond to security activity."},{term:"Purple team",definition:"A collaborative approach that connects emulation with defensive learning and improvement."},{term:"Stop condition",definition:"A predefined condition requiring the exercise to pause or end."}],example:{title:"Approve a tabletop exercise",steps:["Write the defensive question the exercise should answer.","Name the owner, red-team lead and blue-team contact.","List the synthetic or isolated assets in scope.","Agree on the timeline, communications and stop conditions.","Define evidence to collect and the success measures.","Obtain approval before beginning."],takeaway:"A well-designed exercise is authorised, measurable and safe to stop."},question:"What must exist before a live adversary-emulation exercise?",options:[{id:"a",label:"Written authorisation, scope, safety controls and stop conditions"},{id:"b",label:"Only a list of tools"},{id:"c",label:"A public target that resembles the organisation"}],answer:"a",feedback:"Live emulation requires written permission, defined boundaries, safety controls and an agreed response plan.",sources:[{label:"MITRE ATT&CK",url:mitreAttack},{label:"NIST NICE Framework",url:nistNice}]}),
  professionalLesson({id:"purple-telemetry-detection-mapping",title:"Map behaviour to defensive telemetry",summary:"Connect an approved exercise objective to expected logs, detections and analyst actions.",objectives:["Identify telemetry required for a behaviour.","Map an exercise objective to a detection hypothesis.","Document blind spots and data dependencies."],blocks:[
   {heading:"Start with the behaviour",paragraphs:["A technique name alone is not a detection plan. Describe the behaviour the exercise intends to simulate, the system where it occurs and the security question the defender should answer.","Then identify the data source that can observe it. An identity change may require directory audit events; a process behaviour may require endpoint telemetry; a network connection may require DNS, proxy or firewall records."]},
   {heading:"Build the mapping",bullets:["Exercise objective: what behaviour is being represented?","Expected event: which event or sequence should be recorded?","Data source: which product or log provides the fields?","Detection: what condition should create an alert?","Analyst action: what context should the responder inspect?","Gap: what cannot be observed with current telemetry?"],callout:"If the required event is not collected, a detection rule cannot reliably alert on it. Fix telemetry coverage before tuning the rule."},
   {heading:"Avoid overfitting",paragraphs:["A detection that only matches one exact test string may fail to detect realistic variations. A broad rule may create noise. Test both expected and benign lookalike activity and document the limits of the analytic."]}
  ],terms:[{term:"Telemetry mapping",definition:"Connecting an activity or objective to the data source that can observe it."},{term:"Detection logic",definition:"A rule or analytic that identifies a defined pattern or behaviour."},{term:"Blind spot",definition:"An activity or asset that available monitoring cannot adequately observe."},{term:"Analytic",definition:"A repeatable method for interpreting data to identify meaningful activity."}],example:{title:"Map a privileged group change",steps:["Define the exercise behaviour as a privileged membership change.","Identify the directory audit event and required actor, target and time fields.","Confirm the audit source is collected and time-synchronised.","Write a detection hypothesis for an unapproved change.","List the approval context an analyst should check.","Test approved and unapproved synthetic examples."],takeaway:"Good detection starts with observable evidence and a clear analyst question."},question:"What is the first issue to resolve if the required event is not collected?",options:[{id:"a",label:"Increase the alert severity"},{id:"b",label:"Improve telemetry collection or coverage"},{id:"c",label:"Assume the detection is working"}],answer:"b",feedback:"Detection logic depends on source data. Improve collection and validate field quality before relying on the rule.",sources:[{label:"MITRE ATT&CK",url:mitreAttack},{label:"Sigma documentation",url:sigmaDocs}]}),
  professionalLesson({id:"purple-retest-improvement",title:"Retest, measure and improve",summary:"Use exercise results to improve detections, playbooks and defensive coverage.",objectives:["Define measurable exercise outcomes.","Distinguish detection, triage and response performance.","Record improvements and retest results."],blocks:[
   {heading:"Measure more than whether an alert fired",paragraphs:["An alert is only one step in a defensive process. The team should also ask whether the alert contained enough context, whether an analyst understood it, whether escalation was timely and whether the response followed policy.","Metrics should be tied to the exercise objective. A detection may be technically correct but operationally unusable if it creates too many false positives or lacks the fields needed for investigation."]},
   {heading:"A practical improvement loop",bullets:["Record the expected and observed telemetry.","Measure whether the detection fired under the agreed conditions.","Review false positives and missed cases.","Assess analyst triage and playbook clarity.","Assign an owner and due date for each improvement.","Repeat the same controlled test and compare results."],callout:"Keep a record of what changed between tests. Otherwise, the team cannot explain why the result improved or worsened."},
   {heading:"Close the loop",paragraphs:["A final exercise report should include scope, methods, evidence, limitations, findings, agreed actions and retest status. Share sensitive details only with authorised stakeholders."]}
  ],terms:[{term:"Retest",definition:"Repeating a controlled test after a change to confirm whether the intended result occurred."},{term:"Mean time to detect",definition:"A metric describing how long it takes to identify an event, defined consistently for the exercise."},{term:"Playbook",definition:"A documented set of steps for handling a defined operational scenario."},{term:"Corrective action",definition:"An assigned change intended to address a weakness or improve a control."}],example:{title:"Close a detection gap",steps:["Document that a synthetic behaviour was not detected.","Identify the missing audit field and assign a telemetry owner.","Update the collection configuration and detection logic.","Test the behaviour and benign lookalikes again.","Record alert quality, analyst workflow and remaining limitations.","Publish actions, owners and retest evidence."],takeaway:"The value of a purple-team exercise is the measurable improvement that remains after the exercise ends."},question:"What demonstrates that a defensive improvement worked?",options:[{id:"a",label:"The team held a meeting about it"},{id:"b",label:"A controlled retest shows the expected telemetry and response improved"},{id:"c",label:"The alert was deleted"}],answer:"b",feedback:"A controlled retest provides evidence that the change improved the intended detection or response outcome.",sources:[{label:"MITRE ATT&CK",url:mitreAttack},{label:"NIST NICE Framework",url:nistNice}]})
 ]
 },
 {
  id:"professional-capstone",title:"Professional Cybersecurity Capstone",level:"FINAL INTEGRATION",
 description:"Bring technical analysis, investigation, scope discipline, evidence handling and communication together in a realistic fictional organisation scenario.",
 outcomes:["Plan a scoped assessment and prioritise risk.","Build a defensible evidence timeline.","Deliver an executive summary and actionable technical remediation."],
 lessons:[
  professionalLesson({id:"capstone-engagement-planning",title:"Plan the engagement",summary:"Turn a fictional organisation brief into a scoped, prioritised and safe assessment plan.",objectives:["Identify stakeholders, assets and critical services.","Define scope, constraints and stop conditions.","Prioritise work using likelihood, impact and evidence."],blocks:[
   {heading:"Understand the organisation first",paragraphs:["A professional assessment begins with business context. Identify which services matter, what information they handle, who owns them and what disruption would mean. Technical severity without business context can lead to poor prioritisation.","Confirm the assessment purpose, authorisation, time window, contacts and reporting expectations before collecting evidence or testing controls."]},
   {heading:"Write the engagement plan",bullets:["Objective: what question must the assessment answer?","Authorisation: who approved the work and under what authority?","Scope: which systems, accounts and data are included or excluded?","Constraints: what actions, time windows and tools are prohibited?","Safety: what are the stop conditions and rollback procedures?","Evidence: where will records be stored and who may access them?","Communication: who receives urgent findings and final reports?"],callout:"If scope or authority is unclear, pause. A deadline does not create permission."},
   {heading:"Prioritise the work",paragraphs:["Prioritisation considers the value of the asset, exposure, likely attack path, evidence confidence and potential impact. A critical identity or internet-facing service may deserve attention before a low-impact informational issue.","Record why each item is prioritised and what assumptions affect the ranking."]}
  ],terms:[{term:"Engagement",definition:"A defined piece of authorised security assessment work."},{term:"Asset owner",definition:"The person or team accountable for a system or information asset."},{term:"Scope",definition:"The authorised boundaries and activities of an assessment."},{term:"Risk prioritisation",definition:"Ordering findings based on likelihood, impact and context."}],example:{title:"Create a one-page assessment plan",steps:["Summarise the organisation and critical service.","Record authorisation, stakeholders and scope.","List excluded systems and prohibited actions.","Define evidence handling and emergency contacts.","Rank the initial concerns and explain the rationale.","Obtain approval for the plan before practical work."],takeaway:"A clear plan protects the organisation, the learner and the integrity of the assessment."},question:"What should happen when a proposed test falls outside the written scope?",options:[{id:"a",label:"Proceed because it may reveal a serious issue"},{id:"b",label:"Pause and obtain explicit approval or remove it from the plan"},{id:"c",label:"Ask another learner to run it"}],answer:"b",feedback:"Only explicit authorisation can expand scope. Pause until the owner approves the change.",sources:[{label:"NIST NICE Framework",url:nistNice},{label:"OWASP Web Security Testing Guide",url:owaspTesting}]}),
  professionalLesson({id:"capstone-investigation-evidence",title:"Investigate and preserve evidence",summary:"Combine synthetic identity, service and application records into a defensible incident timeline.",objectives:["Normalise and correlate evidence sources.","Separate observations from hypotheses.","Document limitations and preserve provenance."],blocks:[
   {heading:"Build a timeline, not a story",paragraphs:["An investigation should begin with source records and timestamps. Analysts often receive identity events, endpoint alerts, service inventory results and application findings. These sources may use different clocks, identifiers and levels of detail.","Normalise timestamps and identifiers before joining records. Keep the original records and document any transformations so another analyst can reproduce the timeline."]},
   {heading:"Evidence quality checklist",bullets:["Source: where did the record come from and who collected it?","Integrity: is the original preserved and has its hash been recorded where appropriate?","Time: what time zone and clock source were used?","Context: what identity, host, service or application does it describe?","Correlation: which independent records support the same event?","Limitations: what is missing, malformed or uncertain?"],callout:"A timeline can support a hypothesis, but it does not automatically prove intent or attribution."},
   {heading:"Write with disciplined language",paragraphs:["Use phrases such as observed, consistent with, suggests and not confirmed when they match the evidence. Avoid naming an actor or claiming a complete attack path unless the evidence supports it.","Protect sensitive records. Share only what the authorised audience needs, and redact secrets and unrelated personal data."]}
  ],terms:[{term:"Provenance",definition:"The origin and history of an item of evidence."},{term:"Timeline",definition:"A time-ordered view of events from one or more sources."},{term:"Correlation",definition:"Connecting records based on relevant shared attributes."},{term:"Attribution",definition:"Assigning activity to a particular actor; it requires strong supporting evidence."}],example:{title:"Reconstruct a synthetic incident",steps:["Preserve the supplied fictional records and note their source IDs.","Normalise timestamps and record the time zone.","Build a sequence of sign-in, privilege change and service events.","Mark which links are directly supported and which are hypotheses.","List missing evidence and alternative explanations.","Write a concise finding with confidence and limitations."],takeaway:"A defensible investigation makes it possible for another analyst to follow the evidence and challenge the conclusion."},question:"Which statement is the most evidence-disciplined?",options:[{id:"a",label:"The named attacker definitely caused every event"},{id:"b",label:"The timeline shows a privileged change after an unusual sign-in; the actor and intent remain unconfirmed"},{id:"c",label:"The missing log proves no event occurred"}],answer:"b",feedback:"The second statement describes the observed sequence and clearly marks what remains unconfirmed.",sources:[{label:"NIST SP 800-86",url:nistForensics},{label:"NIST NICE Framework",url:nistNice}]}),
  professionalLesson({id:"capstone-professional-report",title:"Deliver the professional report",summary:"Translate technical evidence into an executive summary, findings, remediation plan and limitations.",objectives:["Write for both executive and technical readers.","Rank findings and provide actionable fixes.","Present evidence and uncertainty honestly."],blocks:[
   {heading:"Two audiences, one accurate report",paragraphs:["Executives need to understand business impact, priority and decisions required. Engineers need enough technical detail to reproduce and remediate the issue. A strong report serves both without exaggeration.","Start with a short summary of scope, key risks and immediate decisions. Then provide detailed findings with evidence, affected assets, impact, root cause and remediation."]},
   {heading:"Recommended report structure",bullets:["Executive summary and assessment purpose.","Scope, authorisation, dates and limitations.","Methodology and evidence handling.","Prioritised findings with severity rationale.","Technical reproduction steps and minimal evidence.","Root cause and practical remediation.","Detection and response recommendations.","Owners, target dates and retest status."],callout:"A report should not expose passwords, tokens, personal data or details beyond the authorised audience."},
   {heading:"Make remediation actionable",paragraphs:["A recommendation should name the control that needs to change, where it should be enforced and how the owner can verify the fix. For example, enforce object-level authorization on the server and add regression tests for both allowed and denied access.","Separate immediate containment from long-term correction. Record residual risk when a fix cannot be completed immediately."]}
  ],terms:[{term:"Executive summary",definition:"A concise account of purpose, highest risks and decisions for senior stakeholders."},{term:"Finding",definition:"A documented issue supported by evidence and analysis."},{term:"Remediation",definition:"A change intended to remove or reduce the underlying security weakness."},{term:"Residual risk",definition:"Risk that remains after planned or completed controls."}],example:{title:"Turn a finding into an action plan",steps:["Write a one-sentence finding title and summary.","Identify the affected asset and business owner.","Include the minimum evidence and reproducible steps.","Explain the root cause and realistic impact.","Recommend a fix and regression test.","Assign an owner, target date and retest method.","State limitations and residual risk."],takeaway:"A professional assessment is complete only when its findings can be understood, assigned and verified."},question:"What makes a remediation recommendation actionable?",options:[{id:"a",label:"It names the root cause, control change, owner and verification method"},{id:"b",label:"It says simply to improve security"},{id:"c",label:"It lists tools used by the researcher"}],answer:"a",feedback:"Actionable remediation tells the owner what to change, who should act and how to confirm the weakness is fixed.",sources:[{label:"NIST SP 800-86",url:nistForensics},{label:"NIST NICE Framework",url:nistNice}]})
 ]
 }
];

export const academyCourses: AcademyCourse[] = [...foundationAcademyCourses, ...professionalAcademyCourses];

export type CyroLessonContext = {
  courseTitle: string;
  lessonId: string;
  title: string;
  summary: string;
  objectives: string[];
  blocks: Array<{ heading: string; paragraphs: string[]; bullets: string[]; callout: string }>;
  keyTerms: Array<{ term: string; definition: string }>;
  workedExample: { title: string; steps: string[]; takeaway: string };
};

export function getCyroLessonContext(lessonId: string | undefined): CyroLessonContext | undefined {
  const found = findLesson(lessonId);
  if (!found) return undefined;
  const { course, lesson } = found;
  return {
    courseTitle: course.title,
    lessonId: lesson.id,
    title: lesson.title,
    summary: lesson.summary,
    objectives: lesson.objectives,
    blocks: lesson.blocks.map((block) => ({
      heading: block.heading,
      paragraphs: block.paragraphs ?? [],
      bullets: block.bullets ?? [],
      callout: block.callout ?? "",
    })),
    keyTerms: lesson.keyTerms,
    workedExample: lesson.workedExample,
  };
}

export function findCourse(courseId: string | undefined): AcademyCourse | undefined {
  return academyCourses.find((course) => course.id === courseId);
}

export function findLesson(lessonId: string | undefined): { course: AcademyCourse; lesson: AcademyLesson; index: number } | undefined {
  for (const course of academyCourses) {
    const index = course.lessons.findIndex((lesson) => lesson.id === lessonId);
    if (index >= 0) {
      return { course, lesson: course.lessons[index], index };
    }
  }
  return undefined;
}

export const academyReferenceLinks = [
  { label: "TryHackMe Pre Security", url: thmPreSecurity, note: "Beginner-first learning path structure." },
  { label: "TryHackMe Cyber Security 101", url: thmCyber101, note: "Broad foundation topics across offensive and defensive security." },
  { label: "Hack The Box Academy", url: htbAcademy, note: "Modular lessons, practical examples and skills progression." },
  { label: "Hack The Box learning paths", url: htbPaths, note: "Ordered paths for skill and role development." },
  { label: "NIST NICE Framework", url: niceFramework, note: "Cybersecurity knowledge and skills vocabulary." },
  { label: "OWASP Web Security Testing Guide", url: owaspWstg, note: "Methodology for authorized web security testing." },
  { label: "PortSwigger Web Security Academy", url: portSwigger, note: "Free technical web security topics and labs." },
];
