export type PrivilegeSeverity="critical"|"high"|"medium";
export type PrivilegeFinding={
 id:string;category:string;title:string;severity:PrivilegeSeverity;
 evidence:string;whyItMatters:string;remediation:string;indicator:string;
};
export const privilegeFindings:PrivilegeFinding[]=[
 {id:"suid-unexpected",category:"SUID / SGID",title:"Unexpected SUID executable",severity:"critical",evidence:"/usr/local/bin/backup-helper  -rwsr-xr-x  root root",whyItMatters:"A root-owned SUID program runs with its file owner's effective identity. An unreviewed custom binary can create a privilege boundary failure.",remediation:"Remove the SUID bit unless formally required, review the binary's source and ownership, and monitor changes to privileged executables.",indicator:"Unexpected SUID bit on a custom executable"},
 {id:"sudo-editor",category:"Sudo policy",title:"Overly broad sudo command delegation",severity:"critical",evidence:"analyst ALL=(root) NOPASSWD: /usr/bin/vi",whyItMatters:"An unrestricted interactive editor launched with elevated privileges can undermine the intended command restriction.",remediation:"Replace broad interactive-tool delegation with a narrowly scoped, non-interactive administrative command. Require approval and log privileged use.",indicator:"NOPASSWD rule grants an interactive editor as root"},
 {id:"cron-writable",category:"Scheduled tasks",title:"Privileged cron script is writable by a non-admin group",severity:"high",evidence:"/etc/cron.d/backup-job  root:ops  mode 0664",whyItMatters:"A privileged scheduled task that an untrusted group can modify may execute unauthorised changes at its next run.",remediation:"Set root ownership and restrictive permissions on the cron definition and every script or parent directory it references.",indicator:"Group write permission on a privileged scheduled-task definition"},
 {id:"capability-setuid",category:"Linux capabilities",title:"Unnecessary CAP_SETUID capability",severity:"high",evidence:"/usr/local/bin/diag-agent = cap_setuid+ep",whyItMatters:"CAP_SETUID allows a process to change its user identity. Unnecessary assignment weakens least privilege even without a SUID bit.",remediation:"Remove the capability if not required. If required, document the need and tightly constrain the executable, owner and deployment path.",indicator:"Identity-changing capability on a custom utility"},
 {id:"path-cron",category:"PATH integrity",title:"Privileged job uses an unsafe PATH",severity:"high",evidence:"PATH=/usr/local/bin:/usr/bin:/bin in /etc/cron.d/rotate",whyItMatters:"A privileged script that calls programs without absolute paths can resolve an unintended executable if a searched directory is writable by less-trusted users.",remediation:"Use a fixed trusted PATH, ensure every directory is root-owned and not writable by untrusted users, and use absolute executable paths.",indicator:"Privileged scheduled job resolves commands through an unverified search path"},
 {id:"ssh-persistence",category:"SSH persistence",title:"Unrecognised SSH authorised key",severity:"medium",evidence:"/home/analyst/.ssh/authorized_keys contains an unverified key comment: temp-access",whyItMatters:"An unknown public key can provide persistent remote access even after a password reset.",remediation:"Verify key ownership and business purpose, revoke unapproved keys, review file permissions and correlate authentication logs before closing the case.",indicator:"Unverified authorised key and unfamiliar successful SSH session"},
];
export const privilegeEvidence=[
 {id:"evidence-suid",source:"find /usr -perm -4000 -type f",summary:"Inventory shows a custom root-owned SUID executable under /usr/local/bin.",findingId:"suid-unexpected"},
 {id:"evidence-sudo",source:"sudo -l -U analyst",summary:"Policy output includes a passwordless root rule for an interactive editor.",findingId:"sudo-editor"},
 {id:"evidence-cron",source:"stat /etc/cron.d/backup-job",summary:"The scheduled-task definition is group-writable by ops.",findingId:"cron-writable"},
 {id:"evidence-cap",source:"getcap -r /usr/local/bin",summary:"A custom diagnostic utility carries CAP_SETUID.",findingId:"capability-setuid"},
 {id:"evidence-path",source:"systemctl cat rotate.service",summary:"A privileged job uses a PATH containing a custom directory that needs ownership review.",findingId:"path-cron"},
 {id:"evidence-ssh",source:"authorized_keys + auth.log",summary:"A key comment is unfamiliar and authentication logs show a successful session outside the approved change window.",findingId:"ssh-persistence"},
];
export function getOpenPrivilegeFindings(remediatedIds:string[]):PrivilegeFinding[]{
 const done=new Set(remediatedIds);
 return privilegeFindings.filter(finding=>!done.has(finding.id));
}
export function getPrivilegeRiskSummary(findings:PrivilegeFinding[]){
 return {critical:findings.filter(f=>f.severity==="critical").length,high:findings.filter(f=>f.severity==="high").length,medium:findings.filter(f=>f.severity==="medium").length,total:findings.length};
}
export function validateRemediationIds(ids:string[]):boolean{
 return ids.every(id=>privilegeFindings.some(finding=>finding.id===id))&&new Set(ids).size===ids.length;
}
