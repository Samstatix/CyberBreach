import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Binary, Bug, Code2, Fingerprint, Globe2, KeyRound, ShieldCheck, TerminalSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import {
  assessBuffer, decodeBase64, decodeCaesarCipher, forensicEvents,
  simulateInvoiceRequest, summarizeFailedLogins,
} from "./labWorkbenchLogic";
import { checkLabAnswer, getLabHint, guidedLabExercises, type LabExerciseId } from "./guidedLabExercises";
import { assessSessionCookie, escapeHtmlForDisplay, simulateSqlLogin, simulateWebRequest, type WebRequestMode } from "./webSecurityLabLogic";

type LabModule = "web" | "crypto" | "reverse" | "memory" | "forensics" | "osint";
const modules: Array<{ id: LabModule; label: string; icon: typeof Bug; description: string }> = [
  { id: "web", label: "Web security", icon: Bug, description: "Object-level authorization" },
  { id: "crypto", label: "Cryptography", icon: KeyRound, description: "Encoding and classical ciphers" },
  { id: "reverse", label: "Reverse engineering", icon: Binary, description: "Static file inspection" },
  { id: "memory", label: "Binary / Pwn", icon: TerminalSquare, description: "Memory boundaries" },
  { id: "forensics", label: "Forensics", icon: Fingerprint, description: "Log investigation" },
  { id: "osint", label: "OSINT", icon: Globe2, description: "Source verification" },
];

function WebSecurityLab() {
  const [tool, setTool] = useState<"request" | "sql" | "session" | "xss">("request");
  const [mode, setMode] = useState<WebRequestMode>("vulnerable");
  const [method, setMethod] = useState("GET");
  const [path, setPath] = useState("/api/invoices/INV-204");
  const [sessionUser, setSessionUser] = useState("maya");
  const [requestSent, setRequestSent] = useState(false);
  const [sqlUser, setSqlUser] = useState("' OR '1'='1");
  const [sqlPassword, setSqlPassword] = useState("anything");
  const [sqlChecked, setSqlChecked] = useState(false);
  const [httpOnly, setHttpOnly] = useState(false);
  const [secure, setSecure] = useState(false);
  const [sameSite, setSameSite] = useState<"Strict" | "Lax" | "None">("None");
  const [xssInput, setXssInput] = useState("<img src=x onerror=alert(1)>");
  const response = requestSent ? simulateWebRequest(method, path, sessionUser, mode) : null;
  const sqlResult = sqlChecked ? simulateSqlLogin(sqlUser, sqlPassword, mode) : null;
  const cookieFindings = assessSessionCookie({ httpOnly, secure, sameSite });
  const tools = [
    { id: "request", label: "HTTP REQUESTS" },
    { id: "sql", label: "SQL INJECTION" },
    { id: "session", label: "SESSIONS & COOKIES" },
    { id: "xss", label: "XSS & OUTPUT" },
  ] as const;
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">WEB SECURITY / CONTROLLED PRACTICE</span><h2>Inspect the request. Understand the weakness. Apply the fix.</h2><p>Explore four fixed-data web security exercises. Every request is handled by local training logic; no live server, database or external target is contacted.</p></div>
      <div className="web-security-tool-tabs" role="tablist" aria-label="Web security exercises">
        {tools.map((item) => <button type="button" key={item.id} role="tab" aria-selected={tool === item.id} className={tool === item.id ? "selected" : ""} onClick={() => setTool(item.id)}>{item.label}</button>)}
      </div>
      <div className="workbench-learning compact"><strong>Training mode</strong><div className="workbench-choice-row"><button type="button" className={mode === "vulnerable" ? "selected" : ""} onClick={() => { setMode("vulnerable"); setRequestSent(false); setSqlChecked(false); }}>VULNERABLE EXAMPLE</button><button type="button" className={mode === "secure" ? "selected" : ""} onClick={() => { setMode("secure"); setRequestSent(false); setSqlChecked(false); }}>SECURE IMPLEMENTATION</button></div><p>{mode === "vulnerable" ? "Observe the deliberately weak control in a toy scenario." : "Compare the same input with server-side validation or parameterized handling."}</p></div>
      {tool === "request" && <div className="workbench-grid">
        <div className="workbench-control-card">
          <span className="eyebrow">REQUEST EDITOR / LOCAL API</span>
          <label>HTTP method<select value={method} onChange={event => { setMethod(event.target.value); setRequestSent(false); }}><option>GET</option><option>POST</option></select></label>
          <label>Request path<select value={path} onChange={event => { setPath(event.target.value); setRequestSent(false); }}><option value="/api/profile">/api/profile</option><option value="/api/invoices/INV-101">/api/invoices/INV-101</option><option value="/api/invoices/INV-204">/api/invoices/INV-204</option><option value="/api/invoices/INV-999">/api/invoices/INV-999</option><option value="/admin">/admin (unknown route)</option></select></label>
          <label>Signed-in session<select value={sessionUser} onChange={event => { setSessionUser(event.target.value); setRequestSent(false); }}><option value="maya">maya</option><option value="ravi">ravi</option><option value="">signed out</option></select></label>
          <button className="primary-button" type="button" onClick={() => setRequestSent(true)}>SEND SIMULATED REQUEST <ArrowRight size={14}/></button>
        </div>
        <div className="workbench-result-card"><span className="eyebrow">HTTP RESPONSE</span>{response ? <><strong className={response.status === 200 ? "web-status-ok" : "web-status-error"}>HTTP {response.status} {response.statusText}</strong><pre className="web-security-code">{JSON.stringify(response.body, null, 2)}</pre></> : <div className="workbench-empty"><Code2 size={24}/><p>Choose a route and session, then send the request.</p></div>}</div>
      </div>}
      {tool === "sql" && <div className="workbench-grid">
        <div className="workbench-control-card"><span className="eyebrow">LOGIN FORM / TOY QUERY</span><label>Username or test input<input value={sqlUser} onChange={event => { setSqlUser(event.target.value); setSqlChecked(false); }}/></label><label>Password<input value={sqlPassword} onChange={event => { setSqlPassword(event.target.value); setSqlChecked(false); }}/></label><div className="terminal-suggestions"><strong>Try:</strong><button type="button" onClick={() => { setSqlUser("' OR '1'='1"); setSqlChecked(false); }}>Boolean-style test input</button><button type="button" onClick={() => { setSqlUser("maya"); setSqlPassword("training-only-password"); setSqlChecked(false); }}>Valid training account</button></div><button className="primary-button" type="button" onClick={() => setSqlChecked(true)}>TEST LOGIN <ArrowRight size={14}/></button></div>
        <div className="workbench-result-card"><span className="eyebrow">AUTHENTICATION RESULT</span>{sqlResult ? <><strong className={sqlResult.authenticated ? "web-status-error" : "web-status-ok"}>{sqlResult.authenticated ? "AUTHENTICATED" : "LOGIN REJECTED"} · {sqlResult.principal}</strong><p>{sqlResult.explanation}</p><div className="workbench-code-block"><small>SECURE DEVELOPMENT NOTE</small><code>Use parameterized queries; never concatenate untrusted input into SQL.</code></div></> : <div className="workbench-empty"><KeyRound size={24}/><p>Test the same input in vulnerable and secure modes.</p></div>}</div>
      </div>}
      {tool === "session" && <div className="workbench-grid">
        <div className="workbench-control-card"><span className="eyebrow">SESSION COOKIE SETTINGS</span><label className="web-security-toggle"><input type="checkbox" checked={httpOnly} onChange={event => setHttpOnly(event.target.checked)}/> HttpOnly <small>Prevent JavaScript access to the cookie</small></label><label className="web-security-toggle"><input type="checkbox" checked={secure} onChange={event => setSecure(event.target.checked)}/> Secure <small>Send the cookie only over HTTPS</small></label><label>SameSite policy<select value={sameSite} onChange={event => setSameSite(event.target.value as "Strict" | "Lax" | "None")}><option>Strict</option><option>Lax</option><option>None</option></select></label></div>
        <div className="workbench-result-card"><span className="eyebrow">CONFIGURATION REVIEW</span>{cookieFindings.map((finding, index) => <p className={finding.startsWith("The selected") ? "web-status-ok" : "web-status-error"} key={index}>{finding}</p>)}<p className="workbench-hint">Cookie flags are only one layer. Also use short-lived sessions, rotate identifiers after authentication and invalidate sessions on logout.</p></div>
      </div>}
      {tool === "xss" && <div className="workbench-grid">
        <div className="workbench-control-card"><span className="eyebrow">UNTRUSTED INPUT</span><label>Example user-controlled text<textarea rows={4} value={xssInput} onChange={event => setXssInput(event.target.value)}/></label><p className="workbench-hint">Try HTML-looking text. The preview below deliberately renders it as text, never as executable markup.</p><div className="workbench-code-block"><small>ENCODED FOR HTML TEXT CONTEXT</small><code>{escapeHtmlForDisplay(xssInput)}</code></div></div>
        <div className="workbench-result-card"><span className="eyebrow">SAFE TEXT PREVIEW</span><div className="web-xss-preview">{xssInput || "Your text preview appears here."}</div><p className="workbench-hint">React escapes text children by default. Do not pass untrusted strings to dangerouslySetInnerHTML. Context-appropriate output encoding and a restrictive Content Security Policy provide additional protection.</p></div>
      </div>}
      <div className="workbench-learning"><strong>Key defensive takeaway</strong><p>Enforce object-level authorization on every request, use parameterized database queries, protect session cookies, and render untrusted content as text or encode it for the correct output context.</p></div>
    </div>
  );
}

function CryptographyLab() {
  const [cipherText, setCipherText] = useState("KHOOR ZRUOG");
  const [shift, setShift] = useState(3);
  const [base64Text, setBase64Text] = useState("Q1lCRVJCUkVBQ0g=");
  const decoded = useMemo(() => decodeCaesarCipher(cipherText, shift), [cipherText, shift]);
  let base64Result = "";
  try { base64Result = decodeBase64(base64Text); } catch { base64Result = ""; }
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">CRYPTOGRAPHY / ENCODING VS ENCRYPTION</span><h2>Decode the message</h2><p>Encoding changes how data is represented. Encryption uses a key to protect confidentiality. These small tools demonstrate the difference.</p></div>
      <div className="workbench-grid">
        <div className="workbench-control-card">
          <span className="eyebrow">TOOL 01 / CAESAR SHIFT</span><label>Ciphertext<input value={cipherText} onChange={(event) => setCipherText(event.target.value)} spellCheck={false}/></label>
          <label>Shift amount <strong>{shift}</strong><input type="range" min="0" max="25" value={shift} onChange={(event) => setShift(Number(event.target.value))}/></label>
          <div className="workbench-output"><small>DECODED TEXT</small><strong>{decoded || "—"}</strong></div>
          <p className="workbench-hint">A Caesar cipher moves each letter by a fixed number of places. It is useful for learning, not for protecting real data.</p>
        </div>
        <div className="workbench-control-card">
          <span className="eyebrow">TOOL 02 / BASE64</span><label>Encoded text<input value={base64Text} onChange={(event) => setBase64Text(event.target.value)} spellCheck={false}/></label>
          <div className="workbench-output"><small>DECODED TEXT</small><strong>{base64Result || "No valid output"}</strong></div>
          {base64Text && !base64Result && <p className="workbench-error">This is not valid Base64 text.</p>}
          <p className="workbench-hint">Base64 is not encryption. Anyone with the encoded text can decode it without a secret key.</p>
        </div>
      </div>
    </div>
  );
}

const reverseSamples = {
  "license-checker": {
    name: "license-checker.elf", type: "ELF 64-bit LSB executable", architecture: "x86-64", entry: "0x401080",
    hex: "7f 45 4c 46 02 01 01 00 00 00 00 00 00 00 00 00",
    strings: ["Welcome to the training program", "check_license", "license_valid", "Access granted", "Access denied"],
  },
  "network-tool": {
    name: "network-tool.elf", type: "ELF 64-bit LSB PIE executable", architecture: "x86-64", entry: "0x000010a0",
    hex: "7f 45 4c 46 02 01 01 00 03 00 3e 00 01 00 00 00",
    strings: ["Usage: nettool <host>", "connect_to_host", "resolve_hostname", "timeout_seconds", "Connection failed"],
  },
};

function ReverseEngineeringLab() {
  const [sampleId, setSampleId] = useState<keyof typeof reverseSamples>("license-checker");
  const sample = reverseSamples[sampleId];
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">REVERSE ENGINEERING / STATIC INSPECTION</span><h2>Read the clues before running anything</h2><p>Inspect a fictional executable's metadata, hexadecimal header and readable strings. No file is executed or uploaded.</p></div>
      <div className="workbench-control-card">
        <label>Training artifact<select value={sampleId} onChange={(event) => setSampleId(event.target.value as keyof typeof reverseSamples)}><option value="license-checker">license-checker.elf</option><option value="network-tool">network-tool.elf</option></select></label>
        <div className="workbench-metadata-grid"><div><small>FILE TYPE</small><strong>{sample.type}</strong></div><div><small>ARCHITECTURE</small><strong>{sample.architecture}</strong></div><div><small>ENTRY POINT</small><strong>{sample.entry}</strong></div></div>
        <div className="workbench-code-block"><small>HEX HEADER</small><code>{sample.hex}</code></div>
        <div className="workbench-string-list"><small>RECOVERED STRINGS</small>{sample.strings.map((value) => <code key={value}>{value}</code>)}</div>
      </div>
      <div className="workbench-learning"><strong>Investigation question</strong><p>{sampleId === "license-checker" ? "Which recovered string most strongly suggests a license-validation routine? Look for a name that describes a check, then confirm it with other evidence." : "Which recovered string suggests that the program performs a DNS lookup? A function name is a clue, not proof of runtime behaviour."}</p></div>
    </div>
  );
}

function BinaryMemoryLab() {
  const [inputLength, setInputLength] = useState(10);
  const [boundsCheck, setBoundsCheck] = useState(false);
  const assessment = assessBuffer(inputLength, 8, boundsCheck);
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">BINARY EXPLOITATION / MEMORY SAFETY</span><h2>See where a buffer ends</h2><p>A buffer has a fixed size. If a program copies more bytes than it reserved, nearby memory may be overwritten. This visualizer uses no real memory or executable.</p></div>
      <div className="workbench-grid">
        <div className="workbench-control-card">
          <label>Input length <strong>{inputLength} bytes</strong><input type="range" min="0" max="16" value={inputLength} onChange={(event) => setInputLength(Number(event.target.value))}/></label>
          <div className="workbench-label">Bounds checking</div>
          <div className="workbench-choice-row"><button type="button" className={!boundsCheck ? "selected" : ""} onClick={() => setBoundsCheck(false)}>DISABLED</button><button type="button" className={boundsCheck ? "selected" : ""} onClick={() => setBoundsCheck(true)}>ENABLED</button></div>
          <div className={`workbench-http-result ${assessment.status === "overflow" ? "warning" : assessment.status === "rejected" ? "success" : ""}`}>
            <strong>{assessment.status === "overflow" ? "BOUNDARY CROSSED" : assessment.status === "rejected" ? "INPUT REJECTED SAFELY" : "INPUT FITS"}</strong>
            <p>{assessment.status === "overflow" ? `${assessment.overwrittenBytes} byte(s) would reach memory outside the buffer.` : assessment.status === "rejected" ? "The program checks the length and rejects the oversized input before copying it." : "The input fits inside the reserved buffer."}</p>
          </div>
        </div>
        <div className="workbench-control-card">
          <span className="eyebrow">SIMULATED MEMORY MAP</span>
          <div className="memory-map-labels"><span>BUFFER · 8 BYTES</span><span>ADJACENT DATA</span></div>
          <div className="memory-map">
            {Array.from({ length: 12 }, (_, index) => {
              const inBuffer = index < 8;
              const filled = !boundsCheck && index < inputLength;
              return <div key={index} className={`memory-cell ${inBuffer ? "buffer-cell" : "adjacent-cell"} ${filled ? (inBuffer ? "filled" : "overwritten") : ""}`}>{filled ? "XX" : "··"}</div>;
            })}
          </div>
          <p className="workbench-hint">The first eight cells are the buffer. The remaining cells represent nearby data only for teaching; no actual overwrite occurs.</p>
        </div>
      </div>
    </div>
  );
}

function ForensicsLab() {
  const summaries = summarizeFailedLogins(forensicEvents);
  const [selectedIp, setSelectedIp] = useState("all");
  const filtered = selectedIp === "all" ? forensicEvents : forensicEvents.filter((event) => event.sourceIp === selectedIp);
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">FORENSICS / LOG INVESTIGATION</span><h2>Build a timeline from authentication logs</h2><p>Filter synthetic host events and identify repeated failed login attempts. The IP addresses are reserved documentation examples.</p></div>
      <div className="workbench-grid">
        <div className="workbench-control-card">
          <label>Filter source IP<select value={selectedIp} onChange={(event) => setSelectedIp(event.target.value)}><option value="all">All sources</option>{summaries.map((item) => <option value={item.sourceIp} key={item.sourceIp}>{item.sourceIp}</option>)}</select></label>
          <div className="workbench-evidence-list"><small>FAILED LOGIN COUNTS</small>{summaries.map((item) => <div key={item.sourceIp}><code>{item.sourceIp}</code><strong>{item.count}</strong></div>)}</div>
          <div className="workbench-learning compact"><strong>Leading failed-login source</strong><p>{summaries[0]?.sourceIp} · {summaries[0]?.count} failed attempts in this sample.</p></div>
        </div>
        <div className="workbench-control-card">
          <span className="eyebrow">EVENT TIMELINE / {filtered.length} RECORDS</span>
          <div className="forensic-timeline">{filtered.map((event) => <div className="forensic-event" key={event.time + event.sourceIp}><time>{event.time}</time><div><strong>{event.event}</strong><small>{event.sourceIp}</small></div><span className={`event-outcome ${event.outcome}`}>{event.outcome.toUpperCase()}</span></div>)}</div>
        </div>
      </div>
    </div>
  );
}

function OsintLab() {
  const [showAnalysis, setShowAnalysis] = useState(false);
  return (
    <div className="workbench-module">
      <div className="workbench-module-heading"><span className="eyebrow">OSINT / SOURCE VERIFICATION</span><h2>Is this really independent evidence?</h2><p>Use this fictional event report to compare an official notice, a repost and an independent municipal record. The goal is to verify a claim without investigating a real person.</p></div>
      <div className="osint-source-grid">
        <article><span className="source-kind primary">PRIMARY SOURCE</span><h3>Harbor Skills Day — Official Notice</h3><p>Published 12 November 2026. The event is scheduled for Pier Nine on 18 November.</p><small>Original organizer announcement</small></article>
        <article><span className="source-kind repost">REPOST</span><h3>Community Calendar Mirror</h3><p>Published 20 November 2026. Repeats the organizer's notice and original event date.</p><small>Copied from the official notice</small></article>
        <article><span className="source-kind independent">INDEPENDENT RECORD</span><h3>Municipal Venue Register</h3><p>Updated 13 November 2026. Lists Pier Nine as reserved for Harbor Skills Day on 18 November.</p><small>Separate municipal record</small></article>
      </div>
      <button className="secondary-button" type="button" onClick={() => setShowAnalysis((value) => !value)}>{showAnalysis ? "HIDE SOURCE ANALYSIS" : "COMPARE THE SOURCES"} <ArrowRight size={14}/></button>
      {showAnalysis && <div className="workbench-learning"><strong>What is independently corroborated?</strong><p>The official organizer notice and municipal venue register support the same venue and date through separate sources. The calendar mirror is a repost, so it is not independent confirmation. Its 20 November publication date is not the event date.</p><p>Record the original URL, access time and confidence level. Do not treat a repeated claim as a second independent source.</p></div>}
    </div>
  );
}

function GuidedExercisePanel({ exerciseId }: { exerciseId: LabExerciseId }) {
  const exercise = guidedLabExercises.find((item) => item.id === exerciseId)!;
  const [answer, setAnswer] = useState("");
  const [hintLevel, setHintLevel] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [solved, setSolved] = useState(false);
  const [savedProgress, setSavedProgress] = useState(false);
  const correct = submitted && checkLabAnswer(exercise, answer);
  return (
    <section className="guided-exercise" aria-labelledby="guided-exercise-title">
      <div className="guided-exercise-heading"><span className="eyebrow">GUIDED PRACTICE / NOT SCORED</span><span>{solved ? "COMPLETED" : "LEARNING EXERCISE"}</span></div>
      <h2 id="guided-exercise-title">{exercise.title}</h2>
      <p>{exercise.objective}</p>
      <label className="guided-exercise-question" htmlFor="guided-exercise-answer">{exercise.question}</label>
      <div className="guided-exercise-answer-row">
        <input id="guided-exercise-answer" value={answer} onChange={(event) => { setAnswer(event.target.value); setSubmitted(false); }} placeholder="Type your answer..." disabled={solved}/>
        <button type="button" onClick={async () => { setSubmitted(true); if (checkLabAnswer(exercise, answer)) { setSolved(true); if (supabase) { const { data: auth } = await supabase.auth.getUser(); if (auth.user) { const { error } = await supabase.rpc("record_cyro_learning_activity", { p_activity_type: "guided_lab_completed", p_activity_id: exercise.id }); setSavedProgress(!error); } } } }} disabled={!answer.trim() || solved}>CHECK</button>
      </div>
      {submitted && <div className={correct ? "guided-exercise-feedback correct" : "guided-exercise-feedback"} role="status">{correct ? "Correct — well done." : "Not quite. Review a hint and try again."}</div>}
      {!solved && <div className="guided-exercise-hints"><button type="button" onClick={() => setHintLevel((level) => Math.min(2, level + 1))} disabled={hintLevel === 3}> {hintLevel === 0 ? "GET A HINT" : "NEXT HINT"} </button>{hintLevel > 0 && <p>{getLabHint(exercise, hintLevel - 1)}</p>}</div>}
      {solved && <div className="guided-exercise-feedback correct" role="status"><strong>Why this matters</strong><p>{exercise.explanation}</p>{savedProgress && <small>Progress saved to your account.</small>}{!savedProgress && <small>Practice complete in this session. Sign in and apply the learning-activity migration to sync progress.</small>}<button type="button" onClick={() => { setAnswer(""); setHintLevel(0); setSubmitted(false); setSolved(false); setSavedProgress(false); }}>TRY AGAIN</button></div>}
    </section>
  );
}

export default function LabWorkbenchPage() {
  const [active, setActive] = useState<LabModule>("web");
  return (
    <section className="section-page workbench-page">
      <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
      <div className="eyebrow">CYBER LABS / MULTI-DISCIPLINE WORKBENCH</div>
      <h1>Learn by testing ideas.</h1>
      <p className="section-description">Six safe, interactive practice rooms. Change an input, observe the result and understand the security concept before you take on a harder CTF challenge.</p>
      <div className="workbench-safety-note"><ShieldCheck size={17}/><span>All evidence and systems here are fictional simulations. No real targets, files, accounts or host commands are used. These practice rooms do not award competitive CTF points.</span></div>
      <div className="workbench-tabs" aria-label="Choose a practice room">
        {modules.map((module) => {
          const Icon = module.icon;
          return <button type="button" key={module.id} className={active === module.id ? "active" : ""} onClick={() => setActive(module.id)} aria-pressed={active === module.id}><Icon size={16}/><span><strong>{module.label}</strong><small>{module.description}</small></span></button>;
        })}
      </div>
      <div className="workbench-stage">
        {active === "web" && <WebSecurityLab/>}
        {active === "crypto" && <CryptographyLab/>}
        {active === "reverse" && <ReverseEngineeringLab/>}
        {active === "memory" && <BinaryMemoryLab/>}
        {active === "forensics" && <ForensicsLab/>}
        {active === "osint" && <OsintLab/>}
      </div>
      <GuidedExercisePanel key={active} exerciseId={active}/>
      <div className="workbench-next-step"><div><span className="eyebrow">READY FOR A CHALLENGE?</span><strong>Practice the concept, then solve an original CTF task.</strong></div><Link className="secondary-button" to="/ctf">OPEN CTF ARENA <ArrowRight size={14}/></Link></div>
    </section>
  );
}
