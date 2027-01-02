export type ProcessRisk="high"|"medium"|"low";
export type MemoryProcess={pid:number;ppid:number;name:string;user:string;path:string;signature:"valid"|"unsigned"|"system";risk:ProcessRisk;note:string};
export type MemoryConnection={id:string;pid:number;process:string;local:string;remote:string;state:"ESTABLISHED"|"LISTENING"|"CLOSED";risk:ProcessRisk;note:string};
export type MemoryModule={id:string;pid:number;process:string;name:string;publisher:string;signature:"valid"|"unsigned"|"system";note:string};
export type MemoryFinding={id:string;severity:"critical"|"high"|"medium";title:string;observed:string;interpretation:string;nextStep:string};
export const memorySnapshot={caseId:"MEM-073",host:"FIN-WS-067",acquiredAt:"2026-12-02 09:10 UTC",analyst:"IR-Analyst-02",size:"16 GB (training snapshot)",trainingChecksum:"SIM-MEM-73A1-88C2",status:"Synthetic snapshot metadata"};
export const memoryProcesses:MemoryProcess[]=[
{pid:4,ppid:0,name:"System",user:"NT AUTHORITY\\SYSTEM",path:"System",signature:"system",risk:"low",note:"Core operating-system process."},
{pid:512,ppid:4,name:"smss.exe",user:"NT AUTHORITY\\SYSTEM",path:"C:\\Windows\\System32\\smss.exe",signature:"valid",risk:"low",note:"Expected Windows Session Manager process."},
{pid:640,ppid:512,name:"wininit.exe",user:"NT AUTHORITY\\SYSTEM",path:"C:\\Windows\\System32\\wininit.exe",signature:"valid",risk:"low",note:"Expected Windows initialisation process."},
{pid:720,ppid:640,name:"services.exe",user:"NT AUTHORITY\\SYSTEM",path:"C:\\Windows\\System32\\services.exe",signature:"valid",risk:"low",note:"Windows Service Control Manager process."},
{pid:900,ppid:720,name:"svchost.exe",user:"NT AUTHORITY\\SYSTEM",path:"C:\\Windows\\System32\\svchost.exe",signature:"valid",risk:"low",note:"Expected service host; validate service grouping in context."},
{pid:1600,ppid:720,name:"winlogon.exe",user:"NT AUTHORITY\\SYSTEM",path:"C:\\Windows\\System32\\winlogon.exe",signature:"valid",risk:"low",note:"Expected interactive logon process."},
{pid:1800,ppid:1600,name:"explorer.exe",user:"alex.chen",path:"C:\\Windows\\explorer.exe",signature:"valid",risk:"low",note:"Expected user desktop shell."},
{pid:2500,ppid:1800,name:"WINWORD.EXE",user:"alex.chen",path:"C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE",signature:"valid",risk:"medium",note:"Office application in the user session; review document provenance."},
{pid:2644,ppid:2500,name:"powershell.exe",user:"alex.chen",path:"C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",signature:"valid",risk:"high",note:"PowerShell launched by a document editor; validate user activity and script-block evidence."},
{pid:2800,ppid:720,name:"RemoteAssist-Update.exe",user:"NT AUTHORITY\\SYSTEM",path:"C:\\ProgramData\\RemoteAssist\\RemoteAssist-Update.exe",signature:"unsigned",risk:"high",note:"Unsigned service-related process with unverified publisher and change record."},
{pid:2812,ppid:2644,name:"rundll32.exe",user:"alex.chen",path:"C:\\Windows\\System32\\rundll32.exe",signature:"valid",risk:"high",note:"Child of the PowerShell process; inspect module provenance and correlate with event records."}
];
export const memoryConnections:MemoryConnection[]=[
{id:"mc1",pid:900,process:"svchost.exe",local:"10.10.5.67:53120",remote:"192.0.2.53:53",state:"ESTABLISHED",risk:"low",note:"Training DNS resolver connection."},
{id:"mc2",pid:2644,process:"powershell.exe",local:"10.10.5.67:53144",remote:"192.0.2.44:443",state:"ESTABLISHED",risk:"high",note:"Documentation-reserved destination; correlate with script and proxy telemetry."},
{id:"mc3",pid:2800,process:"RemoteAssist-Update.exe",local:"10.10.5.67:53160",remote:"198.51.100.17:443",state:"ESTABLISHED",risk:"high",note:"Unverified service process with an outbound connection in the training snapshot."},
{id:"mc4",pid:720,process:"services.exe",local:"0.0.0.0:135",remote:"0.0.0.0:0",state:"LISTENING",risk:"low",note:"Illustrative local service endpoint."},
{id:"mc5",pid:2644,process:"powershell.exe",local:"10.10.5.67:53144",remote:"192.0.2.44:443",state:"CLOSED",risk:"medium",note:"Closed connection record retained for timeline correlation."}
];
export const memoryModules:MemoryModule[]=[
{id:"mm1",pid:2644,process:"powershell.exe",name:"System.Management.Automation.dll",publisher:"Microsoft Windows",signature:"valid",note:"Expected PowerShell runtime module; verify version and host context."},
{id:"mm2",pid:2812,process:"rundll32.exe",name:"WindowsCodecs.dll",publisher:"Microsoft Windows",signature:"valid",note:"Signed Windows module in the synthetic snapshot."},
{id:"mm3",pid:2800,process:"RemoteAssist-Update.exe",name:"RemoteAssistHook.dll",publisher:"Unknown publisher",signature:"unsigned",note:"Unsigned module loaded by an unverified service-related process."},
{id:"mm4",pid:2500,process:"WINWORD.EXE",name:"vbe7.dll",publisher:"Microsoft Windows",signature:"valid",note:"Office runtime module; interpret with document and process context."},
{id:"mm5",pid:2644,process:"powershell.exe",name:"amsi.dll",publisher:"Microsoft Windows",signature:"valid",note:"Antimalware Scan Interface module; its presence alone is not proof of effective protection."}
];
export const memoryFindings:MemoryFinding[]=[
{id:"mf1",severity:"critical",title:"Suspicious document-to-script process lineage",observed:"WINWORD.EXE (PID 2500) spawned powershell.exe (PID 2644), which spawned rundll32.exe (PID 2812).",interpretation:"This parent-child sequence is unusual for the finance workstation and requires correlation with document provenance and script-block records.",nextStep:"Preserve process lineage, document metadata and corresponding PowerShell and endpoint events before making attribution claims."},
{id:"mf2",severity:"high",title:"Unsigned service-related process",observed:"RemoteAssist-Update.exe (PID 2800) runs as SYSTEM from ProgramData and has no trusted publisher in the training snapshot.",interpretation:"An unsigned service binary with elevated context may represent an unapproved remote-access component.",nextStep:"Verify file provenance, service configuration, change approval and central endpoint telemetry."},
{id:"mf3",severity:"high",title:"Unusual outbound connection from PowerShell",observed:"PID 2644 has a synthetic outbound connection to 192.0.2.44:443.",interpretation:"Network activity from a script host deserves review, but the reserved documentation address is fictional and not a real threat indicator.",nextStep:"Correlate with proxy, DNS, firewall and script-block records; validate the destination against approved network documentation."},
{id:"mf4",severity:"high",title:"Unsigned module loaded by service process",observed:"RemoteAssistHook.dll is listed as unsigned and loaded by RemoteAssist-Update.exe.",interpretation:"The module and its parent process have not been tied to an approved software installation.",nextStep:"Preserve module metadata and compare file identity, publisher and deployment records with the software inventory."},
{id:"mf5",severity:"medium",title:"Memory evidence requires corroboration",observed:"The snapshot contains process and connection metadata but does not include verified acquisition details beyond the training case label.",interpretation:"A memory view is only as reliable as its acquisition context, integrity documentation and interpretation limits.",nextStep:"Document acquisition method, time source, analyst, integrity verification and analysis tool versions in a real investigation."}
];
export function filterMemoryProcesses(processes:MemoryProcess[],query="",riskOnly=false){const q=query.trim().toLowerCase();return processes.filter(p=>(!riskOnly||p.risk!=="low")&&(!q||[p.name,p.user,p.path,String(p.pid),String(p.ppid),p.note].join(" ").toLowerCase().includes(q))).sort((a,b)=>a.pid-b.pid);}
export function getProcessLineage(pid:number,processes=memoryProcesses){const chain:MemoryProcess[]=[];const seen=new Set<number>();let current=processes.find(p=>p.pid===pid);while(current&&!seen.has(current.pid)){seen.add(current.pid);chain.push(current);current=processes.find(p=>p.pid===current!.ppid);}return chain.reverse();}
export function getConnectionsForProcess(pid:number,connections=memoryConnections){return connections.filter(c=>c.pid===pid);}
export function summarizeMemoryRisk(findings=memoryFindings){return {critical:findings.filter(f=>f.severity==="critical").length,high:findings.filter(f=>f.severity==="high").length,medium:findings.filter(f=>f.severity==="medium").length,total:findings.length};}
export function isKnownMemoryProcess(pid:number){return memoryProcesses.some(p=>p.pid===pid);}
