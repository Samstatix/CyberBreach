import {useState} from "react";
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,ClipboardList,Command,Lock,Monitor,Play,RefreshCw,ShieldCheck,Terminal} from "lucide-react";
import {Link} from "react-router-dom";
import {powerShellCommands,runPowerShellTrainingCommand,type PowerShellResult} from "./powerShellDefensiveLogic";
const examples=[
{label:"Host information",command:"Get-ComputerInfo",topic:"System inventory"},
{label:"Local accounts",command:"Get-LocalUser",topic:"Identity review"},
{label:"Administrator members",command:'Get-LocalGroupMember -Group "Administrators"',topic:"Privileged access"},
{label:"Services",command:"Get-Service",topic:"Service inspection"},
{label:"Firewall profiles",command:"Get-NetFirewallProfile",topic:"Network protection"},
{label:"Defender status",command:"Get-MpComputerStatus",topic:"Endpoint protection"},
{label:"Security events",command:"Get-WinEvent -LogName Security -MaxEvents 10",topic:"Event investigation"},
{label:"Execution policy",command:"Get-ExecutionPolicy",topic:"PowerShell basics"},
];
export default function PowerShellDefensivePage(){
 const [command,setCommand]=useState("Get-ComputerInfo");
 const [result,setResult]=useState<PowerShellResult|null>(()=>runPowerShellTrainingCommand("Get-ComputerInfo"));
 const [history,setHistory]=useState<string[]>(["Get-ComputerInfo"]);
 const [selected,setSelected]=useState("Get-ComputerInfo");
 function run(raw=command){const next=runPowerShellTrainingCommand(raw);setResult(next);setCommand(raw);setHistory(prev=>[...prev,raw]);}
 function reset(){setCommand("");setResult(null);setHistory([]);setSelected("");}
 return <section className="section-page powershell-defensive-page">
 <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
 <div className="eyebrow">CYBER ACADEMY / WINDOWS ADMINISTRATION</div>
 <div className="powershell-defensive-hero"><span><Terminal size={27}/></span><div><h1>PowerShell Defensive Workbench</h1><p className="section-description">Learn the PowerShell commands defenders use to inspect Windows systems, review accounts, check endpoint protections and investigate event logs.</p></div></div>
 <div className="powershell-defensive-safety"><ShieldCheck size={17}/> Safe command simulator. It accepts only exact training examples and returns fixed synthetic output. No PowerShell, scripts, pipelines or commands run on your computer.</div>
 <div className="powershell-defensive-layout">
 <aside className="powershell-defensive-sidebar"><div className="eyebrow">COMMAND LIBRARY / {examples.length} EXAMPLES</div>{examples.map(item=><button key={item.command} type="button" className={selected===item.command?"active":""} onClick={()=>{setSelected(item.command);setCommand(item.command);run(item.command);}}><span><strong>{item.label}</strong><small>{item.topic}</small></span><ArrowRight size={14}/></button>)}<div className="powershell-defensive-note"><BookOpen size={16}/><p>Start with Get-Help, then inspect host identity, users, services and security events.</p></div></aside>
 <div className="powershell-defensive-main"><div className="powershell-defensive-console-head"><span><Command size={15}/> POWERSHELL TRAINING CONSOLE</span><span><i/> SIMULATED</span></div><form className="powershell-defensive-input" onSubmit={e=>{e.preventDefault();run();}}><label htmlFor="powershell-command">PS C:\Training&gt;</label><input id="powershell-command" value={command} onChange={e=>setCommand(e.target.value)} placeholder="Enter an exact training command" autoComplete="off"/><button type="submit" aria-label="Run training command"><Play size={15}/></button></form><div className="powershell-defensive-output"><div className="eyebrow">OUTPUT</div>{result?<><div className={result.status==="success"?"powershell-result-ok":"powershell-result-error"}>{result.output.map((line,i)=><div key={i}>{line}</div>)}</div><div className="powershell-defensive-explanation"><strong>{result.status==="success"?"WHAT THIS COMMAND TEACHES":"SIMULATOR RESPONSE"}</strong><p>{result.explanation}</p></div></>:<div className="powershell-defensive-empty">Choose a command from the library or enter an exact example.</div>}</div><div className="powershell-defensive-history"><div className="eyebrow">SESSION HISTORY</div>{history.length?history.slice(-6).map((item,i)=><button type="button" key={item+"-"+i} onClick={()=>{setCommand(item);run(item);}}>PS C:\Training&gt; {item}</button>):<small>No commands entered yet.</small>}</div><button className="powershell-defensive-reset" type="button" onClick={reset}><RefreshCw size={14}/> CLEAR TRAINING SESSION</button></div>
 </div>
 <div className="powershell-defensive-learning"><div><span className="eyebrow">LEARNING CHECKLIST</span><h2>What you should learn</h2></div><div className="powershell-defensive-checks"><article><CheckCircle2/><strong>Read system inventory</strong><p>Identify OS, version and device context.</p></article><article><Lock/><strong>Review privileged users</strong><p>Check local administrators and service identities.</p></article><article><ShieldCheck/><strong>Inspect security posture</strong><p>Review Defender and firewall configuration.</p></article><article><ClipboardList/><strong>Investigate event records</strong><p>Understand why event IDs need context.</p></article></div></div>
 <div className="powershell-defensive-footer"><div><span className="eyebrow">PREVIOUS PHASE</span><h3>Windows Foundations &amp; Endpoint Security</h3><p>Understand the settings and evidence that these commands inspect.</p></div><Link className="primary-button" to="/labs/windows-foundations">REVISIT WINDOWS FOUNDATIONS <ArrowRight size={14}/></Link></div>
 <p className="practice-only-note">All output is fixed training data. This workbench is not a real terminal or PowerShell host.</p>
 </section>;
}
