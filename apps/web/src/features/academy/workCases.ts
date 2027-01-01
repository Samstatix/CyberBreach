// All operational events are fictional. Public references provide the learning context.
type Rule = [string,string,string,(a:number,b:number,c:number)=>boolean];
type Track = {name:string;course:string;source:string;fields:string[];rules:Rule[];review:string};
export const workTracks:Track[]=[
 {name:"Phantom · Assessment validation",course:"security-assessment-methodology",source:"https://owasp.org/www-project-web-security-testing-guide/",fields:["Owner test OK","Other tenant denied","Written scope"],rules:[
 ["Confirm scope","Which test records lack written scope?","Stop work on any unapproved record. A passing access check cannot extend authorization.",(_a,_b,c)=>!c],
 ["Find failed controls","Within written scope, find cases where the other tenant was not denied.","Check scope first, then the negative control. A denial failure needs response evidence before claiming disclosure.",(_a,b,c)=>!!c&&!b],
 ["Challenge the fix","The team claims a complete fix based on denials. Identify scoped cases where denial passed but the legitimate owner test failed.","A service that blocks everyone still fails its requirements. Pair negative tests with an approved positive control.",(a,b,c)=>!!c&&!!b&&!a]],
 review:"Describe how you would distinguish denied access from a service outage. Include your stop condition."},
 {name:"Phantom · Purple team timing",course:"purple-team-operations",source:"https://attack.mitre.org/techniques/T1098/",fields:["Collector delay (s)","Rule delay (s)","Approved exercise"],rules:[
 ["Measure ingestion","Identify all collector delays over 60 seconds.","Use the collector column alone. Exactly 60 seconds meets the target.",a=>a>60],
 ["Check end-to-end timing","Which approved exercises exceeded a combined 100 seconds?","Add the serial delays only for approved exercise markers.",(a,b,c)=>!!c&&a+b>100],
 ["Assign the bottleneck","For approved exercises over 100 seconds combined, identify cases where ingestion met its 60-second target.","An on-time collector can still leave too little time for detection. Examine the rule queue before changing ingestion.",(a,b,c)=>!!c&&a+b>100&&a<=60]],
 review:"Propose a repeatable retest and a benign comparison. Explain why timing alone cannot establish attribution."},
 {name:"Cloud · Kubernetes identity",course:"linux-foundations",source:"https://kubernetes.io/docs/reference/kubernetes-api/core/service-account-v1/",fields:["API needed","Token mounted","Can list secrets"],rules:[
 ["Inventory","Identify workloads with permission to list secrets.","Permissions describe capability. They do not establish use.",(_a,_b,c)=>!!c],
 ["Remove excess credentials","Which workloads have a mounted token but no API dependency?","A token can be unnecessary even when it grants very little.",(a,b)=>!a&&!!b],
 ["Prioritize review","Find workloads with no API need, a mounted token and permission to list secrets.","Start with the overlap. Review the role binding and token projection separately.",(a,b,c)=>!a&&!!b&&!!c]],
 review:"Explain how to verify that the workload still runs after reducing permissions. Identify evidence needed to establish actual data access."},
 {name:"AI · Release evaluation",course:"ai-security-foundations",source:"https://genai.owasp.org/llmrisk/llm062025-excessive-agency/",fields:["Unsafe actions","Trials","Approval enabled"],rules:[
 ["Review safeguards","Which evaluation runs had approval disabled?","A missing approval gate requires review independently of the model score.",(_a,_b,c)=>!c],
 ["Normalize rates","Find runs with an observed unsafe action rate above 10%.","Divide actions by trials. These fixtures count at most one unsafe action per trial.",(a,b)=>10*a>b],
 ["Review a release claim","Which approval-enabled runs exceeded 10% despite having at least 50 trials?","Filter on both coverage and approval before comparing rates. A larger sample still does not prove causality.",(a,b,c)=>!!c&&b>=50&&10*a>b]],
 review:"Propose matched evaluation sets, a utility measure and a release stop condition. Explain the limits of these samples."},
 {name:"Open source · OPA policy QA",course:"python-for-security-automation",source:"https://www.openpolicyagent.org/docs/policy-testing",fields:["Same team","Read action","Policy allowed"],rules:[
 ["Inspect output","Which decisions allowed the request?","Separate what the policy returned from what it should have returned.",(_a,_b,c)=>!!c],
 ["Find false denials","Only same-team reads should pass. Which permitted operations were incorrectly denied?","The expected decision is same team AND read. Compare it with the actual result.",(a,b,c)=>!!a&&!!b&&!c],
 ["Detect policy drift","Only same-team reads should pass. Identify every disagreement in either direction.","Check both over-permission and lost functionality. Each discrepancy should become a regression test.",(a,b,c)=>(!!a&&!!b)!==!!c]],
 review:"Write one positive and one negative test fixture and explain which policy regression each catches."},
 {name:"Red Hat Linux · SELinux review",course:"linux-foundations",source:"https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/epub/using_selinux/selinux-architecture_getting-started-with-selinux",fields:["Label matches baseline","Read succeeds","Mapping persists"],rules:[
 ["Check labels","Which labels differ from the approved baseline?","Use the baseline comparison. A successful read does not establish correct labeling.",a=>!a],
 ["Check durability","Find currently matching labels whose path mapping does not persist.","A temporary correction can disappear during relabeling.",(a,_b,c)=>!!a&&!c],
 ["Separate causes","Which reads fail even though the label matches and the mapping persists?","Investigate other controls such as ordinary permissions and service identity. Avoid assuming the cause.",(a,b,c)=>!!a&&!b&&!!c]],
 review:"Specify the evidence needed before changing policy, then describe a post-rebuild verification."},
 {name:"SOC · Incident triage",course:"soc-siem-operations",source:"https://attack.mitre.org/techniques/T1098/",fields:["Privileged change","Approved ticket","New device"],rules:[
 ["Triage","Which records contain a privileged change?","A change deserves context even when approved.",a=>!!a],
 ["Correlate sources","Which privileged changes have no approved ticket?","Compare the change feed with the approval register.",(a,b)=>!!a&&!b],
 ["Prioritize escalation","Escalate privileged changes without a ticket that also involve a new device.","Three signals raise priority. They cannot establish malicious intent without further evidence.",(a,b,c)=>!!a&&!b&&!!c]],
 review:"Explain a plausible benign cause, the next source to consult and who should receive the escalation."},
 {name:"Forensics · Evidence transfer",course:"digital-forensics-foundations",source:"https://csrc.nist.gov/pubs/sp/800/86/final",fields:["Acquisition matches","Transfer matches","Receipt signed"],rules:[
 ["Inventory receipts","Which receipts lack signatures?","A missing signature is a documentation gap.",(_a,_b,c)=>!c],
 ["Locate the discrepancy","Which records matched at acquisition but failed at transfer?","Start at the earliest observed mismatch and preserve both records.",(a,b)=>!!a&&!b],
 ["Audit acceptance","Which signed receipts still have a mismatch at either stage?","A signature records an acknowledgment. It cannot repair an integrity discrepancy.",(a,b,c)=>!!c&&(!a||!b)]],
 review:"Explain what to preserve, who must be notified and when the evidence can be reconsidered."}
];
export function makeCase(track:number,level:number,variant:number){
 const t=workTracks[track], [title,prompt,lesson,rule]=t.rules[level];
 const values=Array.from({length:8},(_,i)=>{
  const a=i>>2,b=(i>>1)&1,c=i&1;
  if(track===1)return [a?75+variant:50-variant,b?80+variant:14+variant,c];
  if(track===3)return [a?10+variant:1,b?80:25,c];
  return [a,b,c];
 });
 let seed=1009+variant*71+track*53+level*17;
 for(let i=7;i>0;i--){seed=seed*16807%2147483647;const j=seed%(i+1);[values[i],values[j]]=[values[j],values[i]]}
 const rows=values.map((v,i)=>({id:"E"+(i+1),v}));
 const expected=rows.filter(({v})=>rule(v[0],v[1],v[2])).map(r=>r.id);
 return {title,prompt,lesson,rows,expected};
}
