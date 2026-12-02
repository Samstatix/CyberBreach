export type PermissionBits = { owner:string; group:string; others:string; valid:boolean; octal:string };
const permissionDigits:Record<string,string>={"0":"---","1":"--x","2":"-w-","3":"-wx","4":"r--","5":"r-x","6":"rw-","7":"rwx"};
export function describeOctalPermissions(value:string):PermissionBits{
 const octal=value.trim();
 if(!/^[0-7]{3}$/.test(octal))return {owner:"---",group:"---",others:"---",valid:false,octal};
 return {owner:permissionDigits[octal[0]],group:permissionDigits[octal[1]],others:permissionDigits[octal[2]],valid:true,octal};
}
export function permissionMeaning(bits:string):string{
 if(!/^[r-][w-][x-]$/.test(bits))return "Invalid permission triplet.";
 const actions:string[]=[];
 if(bits[0]==="r")actions.push("read");
 if(bits[1]==="w")actions.push("write");
 if(bits[2]==="x")actions.push("execute");
 return actions.length?actions.join(", "):"no permissions";
}
export type TrainingProcess={pid:number;user:string;name:string;cpu:number;memory:number;state:"running"|"sleeping"};
export const trainingProcesses:TrainingProcess[]=[
 {pid:1,user:"root",name:"systemd",cpu:0.1,memory:1.2,state:"running"},
 {pid:412,user:"root",name:"sshd",cpu:0.3,memory:0.8,state:"running"},
 {pid:731,user:"analyst",name:"terminal",cpu:1.4,memory:2.1,state:"running"},
 {pid:802,user:"www-data",name:"nginx",cpu:0.7,memory:3.4,state:"running"},
 {pid:911,user:"analyst",name:"log-review",cpu:0.2,memory:1.6,state:"sleeping"},
 {pid:1044,user:"root",name:"cron",cpu:0.0,memory:0.4,state:"sleeping"},
];
export function searchTrainingProcesses(processes:TrainingProcess[],query:string):TrainingProcess[]{
 const needle=query.trim().toLowerCase();
 if(!needle)return processes;
 return processes.filter(process=>[String(process.pid),process.user,process.name,process.state].some(value=>value.toLowerCase().includes(needle)));
}
export type TrainingLog={time:string;level:"INFO"|"WARN"|"ERROR";message:string};
export const trainingLogs:TrainingLog[]=[
 {time:"09:11:02",level:"INFO",message:"SSH service started and is accepting connections"},
 {time:"09:12:11",level:"WARN",message:"Failed SSH password for invalid user admin from 192.0.2.44"},
 {time:"09:12:19",level:"WARN",message:"Failed SSH password for analyst from 192.0.2.44"},
 {time:"09:12:28",level:"WARN",message:"Failed SSH password for analyst from 192.0.2.44"},
 {time:"09:14:02",level:"INFO",message:"Public-key login accepted for analyst from 192.0.2.25"},
 {time:"09:16:43",level:"ERROR",message:"Backup job failed: destination volume is unavailable"},
 {time:"09:18:05",level:"INFO",message:"Log rotation completed"},
];
export function filterTrainingLogs(logs:TrainingLog[],level:"ALL"|"INFO"|"WARN"|"ERROR"):TrainingLog[]{
 return level==="ALL"?logs:logs.filter(log=>log.level===level);
}
export const filesystemEntries=[
 {path:"/",kind:"directory",description:"The root of the Linux filesystem. All absolute paths begin here."},
 {path:"/home/analyst",kind:"directory",description:"A user's personal working area, usually containing documents and configuration."},
 {path:"/etc",kind:"directory",description:"System-wide configuration files."},
 {path:"/var/log",kind:"directory",description:"Logs written by system services and applications."},
 {path:"/tmp",kind:"directory",description:"Temporary files. Contents may be removed automatically."},
 {path:"/usr/bin",kind:"directory",description:"Many user-facing executable programs."},
 {path:"/home/analyst/notes.txt",kind:"file",description:"A regular text file owned by the analyst account."},
 {path:"/var/log/auth.log",kind:"file",description:"Authentication events such as login successes and failures."},
 {path:"/etc/ssh/sshd_config",kind:"file",description:"Configuration for the OpenSSH server."},
];
