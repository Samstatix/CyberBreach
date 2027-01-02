export type TrainingUser = { name:string; role:"admin"|"analyst"|"web"; groups:string[]; sudo:boolean };
export type TrainingService = { name:string; description:string; enabled:boolean; running:boolean; critical:boolean };
export type FirewallRule = { port:number; protocol:"tcp"|"udp"; action:"allow"|"deny"; source:string };
export const initialTrainingUsers:TrainingUser[]=[
 {name:"root",role:"admin",groups:["root"],sudo:true},
 {name:"analyst",role:"analyst",groups:["analyst","sudo-lab"],sudo:true},
 {name:"websvc",role:"web",groups:["www-data"],sudo:false},
];
export const initialTrainingServices:TrainingService[]=[
 {name:"ssh",description:"Secure remote administration",enabled:true,running:true,critical:true},
 {name:"nginx",description:"Public web service",enabled:true,running:true,critical:true},
 {name:"telnet",description:"Legacy plaintext remote login",enabled:true,running:true,critical:false},
 {name:"ftp",description:"Legacy file transfer service",enabled:true,running:false,critical:false},
 {name:"cron",description:"Scheduled system tasks",enabled:true,running:true,critical:true},
];
export const initialFirewallRules:FirewallRule[]=[
 {port:22,protocol:"tcp",action:"allow",source:"192.0.2.0/24"},
 {port:80,protocol:"tcp",action:"allow",source:"any"},
 {port:23,protocol:"tcp",action:"allow",source:"any"},
];
export type FileAccessInput={owner:string;group:string;ownerBits:string;groupBits:string;otherBits:string;user:string;groups:string[]};
export function canAccessFile(input:FileAccessInput,action:"read"|"write"|"execute"):boolean{
 const index={read:0,write:1,execute:2}[action];
 const bit=["r","w","x"][index];
 const selected=input.user===input.owner?input.ownerBits:input.groups.includes(input.group)?input.groupBits:input.otherBits;
 return selected.length===3&&selected[index]===bit;
}
export type HardeningFinding={id:string;title:string;severity:"critical"|"high"|"medium";detail:string;remediation:string};
export function assessServerHardening(services:TrainingService[],rules:FirewallRule[],users:TrainingUser[]):HardeningFinding[]{
 const findings:HardeningFinding[]=[];
 const telnet=services.find(s=>s.name==="telnet");
 if(telnet?.running)findings.push({id:"telnet",title:"Telnet is running",severity:"critical",detail:"Telnet sends session data without modern transport encryption.",remediation:"Stop and disable Telnet; use SSH with key-based authentication."});
 const ftp=services.find(s=>s.name==="ftp");
 if(ftp?.running)findings.push({id:"ftp",title:"FTP service is running",severity:"high",detail:"Traditional FTP can expose credentials and transferred data.",remediation:"Disable FTP or replace it with a securely configured transfer service."});
 if(!rules.some(r=>r.port===22&&r.protocol==="tcp"&&r.action==="allow"&&r.source!=="any"))findings.push({id:"ssh-scope",title:"SSH access is not source-restricted",severity:"high",detail:"SSH is not explicitly restricted to a trusted source range.",remediation:"Allow TCP/22 only from the approved administration network."});
 if(rules.some(r=>r.port===23&&r.action==="allow"))findings.push({id:"telnet-port",title:"Firewall permits Telnet",severity:"critical",detail:"An allow rule exposes the legacy Telnet port.",remediation:"Remove the TCP/23 allow rule and keep Telnet disabled."});
 if(users.some(u=>u.name!=="root"&&u.sudo&&u.name!=="analyst"))findings.push({id:"sudo-review",title:"Unexpected privileged account",severity:"medium",detail:"An additional non-standard account has sudo privileges.",remediation:"Review the account's business need and remove unnecessary sudo access."});
 if(rules.some(r=>r.port===22&&r.action==="allow"&&r.source==="any"))findings.push({id:"ssh-any",title:"SSH is exposed to any source",severity:"high",detail:"A broad SSH rule permits connections from all source addresses.",remediation:"Replace broad access with a trusted administration CIDR."});
 return findings;
}
export function validateFirewallRule(portText:string,protocol:string,source:string):string|null{
 const port=Number(portText);
 if(!Number.isInteger(port)||port<1||port>65535)return "Enter a valid port between 1 and 65535.";
 if(protocol!=="tcp"&&protocol!=="udp")return "Invalid protocol. Choose TCP or UDP.";
 if(!source.trim())return "Enter a source address or 'any'.";
 if(source.trim().length>64)return "Source range is too long.";
 return null;
}
