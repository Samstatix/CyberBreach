import { useMemo,useState } from "react";
import { ArrowLeft,ArrowRight,CheckCircle2,ChevronDown,Globe2,Layers,Network,RefreshCw,ShieldCheck,Workflow } from "lucide-react";
import { Link } from "react-router-dom";
import { explainTrainingPort,isValidTrainingIpv4,lookupTrainingDns,simulateTrainingHttp,websitePacketJourney } from "./networkingLabLogic";

type Tab="journey"|"dns"|"ports"|"http";
const tabs:Array<{id:Tab;label:string;description:string}>=[
 {id:"journey",label:"HOW THE WEB WORKS",description:"Follow a request from browser to server"},
 {id:"dns",label:"DNS EXPLORER",description:"Resolve names into addresses"},
 {id:"ports",label:"PORT EXPLORER",description:"Understand ports and services"},
 {id:"http",label:"HTTP PLAYGROUND",description:"Send safe simulated requests"},
];
const layerNotes=[
 {name:"Application",number:"7",detail:"The layer closest to the user. Protocols such as HTTP and DNS provide network services to applications."},
 {name:"Transport",number:"4",detail:"TCP and UDP move data between application endpoints using port numbers."},
 {name:"Network",number:"3",detail:"IP addressing and routing move packets between networks."},
 {name:"Data Link",number:"2",detail:"Frames move across a local link using technologies such as Ethernet and Wi-Fi."},
 {name:"Physical",number:"1",detail:"Signals travel through radio, copper, fibre or other physical media."},
];

export default function NetworkingFoundationsLabPage(){
 const [active,setActive]=useState<Tab>("journey");
 const [step,setStep]=useState(0);
 const [hostname,setHostname]=useState("portal.cyberlab.test");
 const [dnsSubmitted,setDnsSubmitted]=useState(false);
 const dnsResult=useMemo(()=>dnsSubmitted?lookupTrainingDns(hostname):null,[dnsSubmitted,hostname]);
 const [port,setPort]=useState("443");
 const portResult=useMemo(()=>explainTrainingPort(port),[port]);
 const [method,setMethod]=useState("GET");
 const [path,setPath]=useState("/");
 const [sent,setSent]=useState(false);
 const httpResult=sent?simulateTrainingHttp(method,path):null;
 const [quizAnswer,setQuizAnswer]=useState("");
 const [quizChecked,setQuizChecked]=useState(false);
 const [showLayers,setShowLayers]=useState(false);
 const [completed,setCompleted]=useState(false);
 const correct=quizAnswer==="transport"&&quizChecked;
 return <section className="section-page networking-lab-page">
  <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
  <div className="eyebrow">CYBER ACADEMY / FOUNDATIONAL PRACTICE</div>
  <div className="networking-lab-hero"><span><Network size={25}/></span><div><h1>Networking Foundations Lab</h1><p className="section-description">Learn how devices find each other and exchange information. Explore DNS, IP addresses, ports, TCP, UDP and HTTP using a safe, fictional network.</p></div></div>
  <div className="networking-safety"><ShieldCheck size={16}/><span>Simulation only. No live DNS queries, internet requests, packet captures or real systems are contacted. All addresses and services are fictional training data.</span></div>
  <div className="networking-tabs" role="tablist" aria-label="Networking exercises">{tabs.map(tab=><button type="button" key={tab.id} role="tab" aria-selected={active===tab.id} className={active===tab.id?"active":""} onClick={()=>setActive(tab.id)}><strong>{tab.label}</strong><small>{tab.description}</small></button>)}</div>
  {active==="journey"&&<div className="networking-panel">
   <div className="networking-panel-heading"><span className="eyebrow">INTERACTIVE WALKTHROUGH</span><h2>What happens when you open a website?</h2><p>Move through the six stages. Notice that DNS, IP, transport and application protocols solve different problems.</p></div>
   <div className="networking-journey-layout"><div className="networking-step-list">{websitePacketJourney.map((item,index)=><button type="button" key={item.number} onClick={()=>setStep(index)} className={step===index?"selected":""}><span>{String(item.number).padStart(2,"0")}</span><div><strong>{item.protocol}</strong><small>{item.layer} layer</small></div><ArrowRight size={14}/></button>)}</div><article className="networking-step-detail"><span className="eyebrow">STEP {String(step+1).padStart(2,"0")} / 06</span><h3>{websitePacketJourney[step].protocol}</h3><div className="networking-packet"><span>{websitePacketJourney[step].source}</span><ArrowRight size={18}/><span>{websitePacketJourney[step].destination}</span></div><div className="networking-layer-tag">{websitePacketJourney[step].layer} LAYER</div><p>{websitePacketJourney[step].explanation}</p><div className="networking-step-controls"><button type="button" className="secondary-button" disabled={step===0} onClick={()=>setStep(value=>Math.max(0,value-1))}>PREVIOUS</button><button type="button" className="primary-button" onClick={()=>setStep(value=>(value+1)%websitePacketJourney.length)}>{step===5?"RESTART":"NEXT STEP"} <ArrowRight size={14}/></button></div></article></div>
   <button type="button" className="networking-accordion-trigger" onClick={()=>setShowLayers(value=>!value)}><Layers size={16}/> Understand the OSI model <ChevronDown size={16}/></button>{showLayers&&<div className="networking-layer-list">{layerNotes.map(layer=><article key={layer.number}><span> LAYER {layer.number}</span><strong>{layer.name}</strong><p>{layer.detail}</p></article>)}</div>}
  </div>}
  {active==="dns"&&<div className="networking-panel"><div className="networking-panel-heading"><span className="eyebrow">DNS EXPLORER</span><h2>Find the address behind a name.</h2><p>DNS is like a directory: it helps a device find the IP address associated with a hostname.</p></div><div className="networking-control"><label htmlFor="training-hostname">Training hostname</label><div><input id="training-hostname" value={hostname} onChange={event=>{setHostname(event.target.value);setDnsSubmitted(false);}} onKeyDown={event=>{if(event.key==="Enter")setDnsSubmitted(true);}}/><button type="button" className="primary-button" onClick={()=>setDnsSubmitted(true)}>LOOK UP <ArrowRight size={14}/></button></div><small>Try portal.cyberlab.test, api.cyberlab.test or unknown.cyberlab.test</small></div>{dnsResult&&<div className="networking-result"><span className={dnsResult.found?"result-ok":"result-warn"}>{dnsResult.found?"RECORD FOUND":"NXDOMAIN"}</span><h3>{dnsResult.hostname}</h3>{dnsResult.records.length>0&&<div className="networking-records">{dnsResult.records.map((record,index)=><div key={record.hostname+record.type}><span>{record.type}</span><strong>{record.hostname}</strong><code>{record.value}</code><small>TTL {record.ttl}s</small></div>)}</div>}<p>{dnsResult.explanation}</p></div>}</div>}
  {active==="ports"&&<div className="networking-panel"><div className="networking-panel-heading"><span className="eyebrow">PORT EXPLORER</span><h2>A port points to an application endpoint.</h2><p>IP addresses identify hosts. Port numbers help the transport layer deliver data to the right application process.</p></div><div className="networking-control"><label htmlFor="training-port">Enter a port number</label><div><input id="training-port" inputMode="numeric" value={port} onChange={event=>setPort(event.target.value)}/></div><small>Try 22, 53, 80, 123, 443, 3389 or 8080</small></div><div className="networking-port-result"><span className="eyebrow">PORT ANALYSIS</span><strong>{portResult.name}</strong><div><span>PORT</span><code>{portResult.port||"—"}</code><span>TRANSPORT</span><code>{portResult.transport}</code></div><p>{portResult.description}</p></div></div>}
  {active==="http"&&<div className="networking-panel"><div className="networking-panel-heading"><span className="eyebrow">HTTP PLAYGROUND</span><h2>Make a request. Read the response.</h2><p>Choose a fictional route and see how an HTTP status code communicates the result.</p></div><div className="networking-http-grid"><div className="networking-control"><label htmlFor="training-method">Method</label><select id="training-method" value={method} onChange={event=>{setMethod(event.target.value);setSent(false);}}><option>GET</option><option>HEAD</option><option>POST</option></select><label htmlFor="training-path">Fictional route</label><select id="training-path" value={path} onChange={event=>{setPath(event.target.value);setSent(false);}}><option value="/">/</option><option value="/courses">/courses</option><option value="/profile">/profile</option><option value="/admin">/admin</option><option value="/missing">/missing</option></select><button type="button" className="primary-button" onClick={()=>setSent(true)}>SEND SIMULATED REQUEST <ArrowRight size={14}/></button></div><div className="networking-http-response"><span className="eyebrow">SERVER RESPONSE</span>{httpResult?<><strong className={httpResult.status<400?"result-ok":"result-warn"}>HTTP {httpResult.status} {httpResult.statusText}</strong><code>{httpResult.contentType}</code><pre>{httpResult.body||"(no response body)"}</pre><p>{httpResult.explanation}</p></>:<p>Choose a method and route, then send your request.</p>}</div></div></div>}
  <div className="networking-knowledge-check"><div><span className="eyebrow">QUICK KNOWLEDGE CHECK</span><h2>Which layer uses port numbers to direct data to an application?</h2></div><div className="networking-quiz-options">{[{id:"application",label:"Application layer"},{id:"transport",label:"Transport layer"},{id:"network",label:"Network layer"}].map(option=><button type="button" key={option.id} className={quizAnswer===option.id?"selected":""} onClick={()=>{setQuizAnswer(option.id);setQuizChecked(false);}}>{option.label}</button>)}</div>{!quizChecked?<button type="button" className="primary-button" disabled={!quizAnswer} onClick={()=>setQuizChecked(true)}>CHECK ANSWER</button>:<div className={correct?"networking-feedback correct":"networking-feedback"} role="status"><strong>{correct?"Correct!":"Not quite. Try again."}</strong><p>{correct?"TCP and UDP use port numbers to identify application endpoints on a host.":"Think about the layer that manages end-to-end communication between applications."}</p>{!correct&&<button type="button" className="text-button" onClick={()=>{setQuizAnswer("");setQuizChecked(false);}}>TRY AGAIN</button>}{correct&&<button type="button" className="primary-button" onClick={()=>setCompleted(true)}>{completed?"COMPLETED":"MARK PRACTICE COMPLETE"} <CheckCircle2 size={14}/></button>}</div>}</div>
  <div className="networking-footer"><span><Globe2 size={15}/> LEARN THE CONCEPT · EXPLORE THE SIMULATION · CHECK YOUR UNDERSTANDING</span><Link to="/academy/courses/networking-essentials">READ THE NETWORKING COURSE <ArrowRight size={14}/></Link></div>
 </section>;
}
