import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, BookOpen, Check, ChevronDown, Code2, ExternalLink, Play, RotateCcw, ShieldCheck, Terminal, TimerReset } from "lucide-react";
import { Link } from "react-router-dom";

type Exercise = { id:string; title:string; level:string; objective:string; task:string; starter:string; expected:string; };
const exercises:Exercise[] = [
 {id:"basics",title:"Count failed events",level:"BEGINNER",objective:"Practise variables, lists, loops, conditions and built-in functions.",task:"Count how many entries have the value FAILED. Print the total using the label shown in the starter code.",starter:`events = ["SUCCESS", "FAILED", "FAILED", "SUCCESS", "FAILED"]

failed_count = 0
for event in events:
    if event == "FAILED":
        failed_count += 1

print("Failed events:", failed_count)`,expected:"Failed events: 3"},
 {id:"logs",title:"Find repeated login failures",level:"BEGINNER",objective:"Use collections.Counter and string processing to summarise synthetic authentication logs.",task:"Count failed logins by source address. The output should list each source and its count.",starter:`from collections import Counter

logs = [
    "FAILED 10.0.0.8",
    "SUCCESS 10.0.0.4",
    "FAILED 10.0.0.8",
    "FAILED 10.0.0.9",
    "FAILED 10.0.0.8",
]

failed_sources = [
    line.split()[1]
    for line in logs
    if line.startswith("FAILED")
]

for address, count in Counter(failed_sources).most_common():
    print(f"{address}: {count} failed logins")`,expected:"10.0.0.8: 3 failed logins\n10.0.0.9: 1 failed logins"},
 {id:"json",title:"Parse a JSON security event",level:"BEGINNER",objective:"Use json to turn structured text into Python data.",task:"Read the event type and username from the decoded record and print them.",starter:`import json

raw_event = '{"event_type": "login_failed", "username": "analyst01"}'
event = json.loads(raw_event)

print("Event:", event["event_type"])
print("User:", event["username"])`,expected:"Event: login_failed\nUser: analyst01"},
 {id:"hash",title:"Verify file integrity with SHA-256",level:"INTERMEDIATE",objective:"Use hashlib to calculate a cryptographic digest for known training evidence.",task:"Calculate and print the SHA-256 digest of the supplied byte string.",starter:`import hashlib

evidence = b"CyberBreach training evidence"
digest = hashlib.sha256(evidence).hexdigest()

print("SHA-256:", digest)`,expected:"A 64-character hexadecimal SHA-256 digest."},
 {id:"network",title:"Validate an IP address and subnet",level:"INTERMEDIATE",objective:"Use ipaddress to validate addresses and check subnet membership without contacting a network.",task:"Check whether the supplied address belongs to the training network.",starter:`import ipaddress

training_network = ipaddress.ip_network("192.168.10.0/24")
candidate = ipaddress.ip_address("192.168.10.42")

print("Address:", candidate)
print("Inside training network:", candidate in training_network)`,expected:"Inside training network: True"},
];
const runnerDocument = `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net; connect-src https://cdn.jsdelivr.net; style-src 'unsafe-inline'; img-src data:; font-src data:; worker-src blob:; base-uri 'none'; form-action 'none'; object-src 'none'"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><script>
const send=(type,payload={})=>parent.postMessage({channel:"cyberbreach-python",type,...payload},"*");
const workerSource = [
"importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');",
"let runtime=null;",
"(async()=>{try{runtime=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});self.postMessage({type:'READY'});}catch(error){self.postMessage({type:'BOOT_ERROR',message:String(error)});}})();",
"self.onmessage=async(event)=>{if(!runtime||event.data?.type!=='RUN')return;let output='',errors='';runtime.setStdout({batched:(line)=>{output+=line+'\\n';}});runtime.setStderr({batched:(line)=>{errors+=line+'\\n';}});try{const result=await runtime.runPythonAsync(event.data.code);if(result!==undefined&&String(result)!=='None')output+=String(result)+'\\n';self.postMessage({type:'RESULT',output:output.trimEnd(),errors:errors.trimEnd()});}catch(error){self.postMessage({type:'RESULT',output:output.trimEnd(),errors:(errors+'\\n'+String(error)).trim()});}};"
].join('\\n');
const workerUrl=URL.createObjectURL(new Blob([workerSource],{type:"text/javascript"}));
let worker=null, timeout=null, busy=false;
function startWorker(){
 worker=new Worker(workerUrl);
 worker.onmessage=(event)=>{const data=event.data||{};if(data.type==="READY")send("READY");else if(data.type==="BOOT_ERROR")send("BOOT_ERROR",{message:data.message});else if(data.type==="RESULT"){clearTimeout(timeout);busy=false;send("RESULT",{output:data.output,errors:data.errors});}};
 worker.onerror=(event)=>send("BOOT_ERROR",{message:event.message||"Python worker failed to start."});
}
startWorker();
window.addEventListener("message",(event)=>{if(event.source!==parent||!event.data||event.data.channel!=="cyberbreach-python"||event.data.type!=="RUN"||!worker||busy)return;busy=true;send("STARTED");worker.postMessage({type:"RUN",code:event.data.code});timeout=setTimeout(()=>{worker.terminate();busy=false;send("RESULT",{output:"",errors:"Execution exceeded 10 seconds. The isolated Python worker was terminated."});startWorker();},10000);});
</script></body></html>`;

const moduleGroups = [
 {title:"Built-in functions",items:[["len()","Count items"],["enumerate()","Loop with an index"],["zip()","Pair collections"],["sorted()","Sort records"],["sum()","Add numeric values"],["any() / all()","Check conditions"],["isinstance()","Validate types"],["open()","Read and write files"]]},
 {title:"Files and data",items:[["pathlib","Portable file paths"],["os","Environment and OS interfaces"],["shutil","Copy and archive files"],["json / csv","Structured event data"],["sqlite3","Local case databases"],["zipfile / tempfile","Archive and temporary-file handling"]]},
 {title:"Security and analysis",items:[["re","Pattern matching"],["collections","Counters and grouping"],["datetime","Incident timelines"],["hashlib / hmac","Integrity and authentication"],["secrets","Secure random tokens"],["ipaddress","IP and subnet validation"]]},
 {title:"Automation and reliability",items:[["argparse","Command-line interfaces"],["logging","Audit-friendly logs"],["subprocess","Approved local tool execution"],["unittest","Automated tests"],["asyncio","Asynchronous I/O"],["concurrent.futures","Bounded parallel tasks"]]}
];
const starter = exercises[0].starter;

export default function PythonWorkshopPage(){
 const frameRef=useRef<HTMLIFrameElement>(null);
 const [exerciseId,setExerciseId]=useState(exercises[0].id);
 const exercise=useMemo(()=>exercises.find(item=>item.id===exerciseId)??exercises[0],[exerciseId]);
 const [code,setCode]=useState(starter);
 const [runnerReady,setRunnerReady]=useState(false);
 const [runnerVersion,setRunnerVersion]=useState(0);
 const [runState,setRunState]=useState<"idle"|"running"|"ready"|"error"|"timeout">("idle");
 const [output,setOutput]=useState("");
 const [errorOutput,setErrorOutput]=useState("");
 const [showExpected,setShowExpected]=useState(false);
 const [showModules,setShowModules]=useState(true);

 useEffect(()=>{setCode(exercise.starter);setOutput("");setErrorOutput("");setShowExpected(false);setRunState("idle");},[exerciseId,exercise]);
 useEffect(()=>{
  const onMessage=(event:MessageEvent)=>{if(event.source!==frameRef.current?.contentWindow||event.data?.channel!=="cyberbreach-python")return;
   if(event.data.type==="READY"){setRunnerReady(true);setRunState("ready");}
   if(event.data.type==="BOOT_ERROR"){setRunnerReady(false);setRunState("error");setErrorOutput("The Python runtime could not load. Check your connection and try resetting the runner. "+event.data.message);}
   if(event.data.type==="STARTED")setRunState("running");
   if(event.data.type==="RESULT"){setOutput(event.data.output||"");setErrorOutput(event.data.errors||"");setRunState(event.data.errors?"error":"ready");}
  };
  window.addEventListener("message",onMessage);return()=>window.removeEventListener("message",onMessage);
 },[]);
 useEffect(()=>{if(runState!=="running")return;const timer=window.setTimeout(()=>{setRunnerVersion(v=>v+1);setRunnerReady(false);setRunState("timeout");setErrorOutput("The Python worker did not respond. The isolated runner was restarted.");},15000);return()=>window.clearTimeout(timer);},[runState]);
 const runCode=useCallback(()=>{if(!runnerReady||!frameRef.current?.contentWindow)return;setOutput("");setErrorOutput("");setRunState("running");frameRef.current.contentWindow.postMessage({channel:"cyberbreach-python",type:"RUN",code},"*");},[runnerReady,code]);
 const resetRunner=useCallback(()=>{setRunnerReady(false);setRunState("idle");setOutput("");setErrorOutput("");setRunnerVersion(v=>v+1);},[]);
 return <section className="section-page python-workshop-page">
  <Link className="back-link" to="/academy/courses/python-for-security-automation"><ArrowLeft size={14}/> BACK TO PYTHON COURSE</Link>
  <div className="eyebrow">CYBER ACADEMY / PROGRAMMING LAB</div>
  <div className="python-workshop-hero"><div><span className="course-level">PYTHON · HANDS-ON WORKSHOP</span><h1>Python Programming &amp; Automation Lab</h1><p className="section-description">Learn by writing and running real Python. Start with the basics, explore useful standard-library modules and build small defensive security utilities.</p></div><div className="python-hero-icon"><Code2 size={34}/></div></div>
  <div className="python-safety-note"><ShieldCheck size={18}/><div><strong>Isolated browser environment</strong><p>Code runs inside a sandboxed WebAssembly Python runtime. It cannot read your computer's files or access CyberBreach accounts. Network access is restricted by the runner's content policy. The filesystem is temporary and resets when the runner restarts.</p></div></div>
  <div className="python-workshop-grid">
   <aside className="python-exercise-panel"><span className="eyebrow">PRACTICE MISSIONS</span><h2>Choose an exercise</h2>{exercises.map((item,index)=><button type="button" key={item.id} className={item.id===exerciseId?"python-exercise active":"python-exercise"} onClick={()=>setExerciseId(item.id)}><span>{String(index+1).padStart(2,"0")}</span><div><strong>{item.title}</strong><small>{item.level}</small></div></button>)}<div className="python-exercise-objective"><span className="eyebrow">YOUR OBJECTIVE</span><p>{exercise.objective}</p><p>{exercise.task}</p></div><button type="button" className="python-expected-toggle" onClick={()=>setShowExpected(v=>!v)}><span>{showExpected?"Hide expected result":"Show expected result"}</span><ChevronDown size={15}/></button>{showExpected&&<pre className="python-expected">{exercise.expected}</pre>}</aside>
   <div className="python-editor-panel"><div className="python-editor-heading"><div><span className="eyebrow">PYTHON EDITOR</span><strong>{exercise.title}</strong></div><span className={runnerReady?"python-runtime-status ready":"python-runtime-status"}>{runnerReady?"PYTHON READY":"LOADING PYTHON…"}</span></div><textarea className="python-code-editor" aria-label="Python code editor" spellCheck={false} autoCapitalize="off" autoCorrect="off" value={code} onChange={event=>setCode(event.target.value)}/><div className="python-editor-actions"><button type="button" className="primary-button" onClick={runCode} disabled={!runnerReady||runState==="running"}><Play size={15}/>{runState==="running"?"RUNNING…":"RUN CODE"}</button><button type="button" className="python-secondary-button" onClick={()=>setCode(exercise.starter)}><RotateCcw size={14}/> RESET CODE</button><button type="button" className="python-secondary-button" onClick={resetRunner}><TimerReset size={14}/> RESTART PYTHON</button></div><div className="python-console"><div className="python-console-heading"><Terminal size={14}/> OUTPUT <span>{runState==="running"?"EXECUTING":runState==="ready"?"COMPLETED":runState==="timeout"?"TIMED OUT":runState==="error"?"ERROR":"WAITING"}</span></div><pre>{output||"Your program output will appear here."}</pre>{errorOutput&&<pre className="python-console-error">{errorOutput}</pre>}</div></div>
  </div>
  <div className="python-module-library"><button type="button" className="python-module-heading" onClick={()=>setShowModules(v=>!v)}><div><span className="eyebrow">PYTHON REFERENCE LIBRARY</span><h2>What can you build with Python's built-in tools?</h2></div><ChevronDown size={18}/></button>{showModules&&<div className="python-module-groups">{moduleGroups.map(group=><article className="python-module-group" key={group.title}><h3>{group.title}</h3><div>{group.items.map(([name,description])=><div className="python-module-item" key={name}><code>{name}</code><span>{description}</span></div>)}</div></article>)}</div>}</div>
  <div className="python-runtime-limits"><strong>Know the browser-runtime limits</strong><p>This playground uses WebAssembly Python with a temporary virtual filesystem. It does not expose your computer's operating system, local files, raw network sockets or process launcher. Modules such as <code>subprocess</code> and live <code>socket</code> operations are taught with offline examples here and practised later in dedicated, isolated Linux or Windows labs.</p></div>
  <div className="python-next-steps"><BookOpen size={18}/><div><strong>Continue learning</strong><p>Complete the 13-lesson Python course to understand each module, then return here to practise and build your own tools.</p><Link to="/academy/courses/python-for-security-automation">OPEN PYTHON COURSE <ExternalLink size={13}/></Link></div></div>
  <iframe key={runnerVersion} ref={frameRef} title="Isolated Python WebAssembly runtime" className="python-runner-frame" sandbox="allow-scripts" srcDoc={runnerDocument} />
 </section>;
}
