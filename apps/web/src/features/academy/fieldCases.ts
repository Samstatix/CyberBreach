// Public references and original fictional evidence. Never used as a score authority.
export const tracks = [
 {name:"Phantom · Red Team assessment",source:"MITRE ATT&CK · T1098",url:"https://attack.mitre.org/techniques/T1098/",cases:[
 ["Define the boundary","An engagement letter covers the demo billing service and synthetic accounts. The shared identity provider and live records are excluded. Which activities belong in the plan?",
 ["Review the demo role matrix","Exercise the shared identity provider","Use the supplied synthetic accounts","Include production invoices in the report"],[0,2],"Authorization follows the written resource and data boundaries. A connected service needs its own approval."],
 ["Dispute a finding","An exercise report says a new grant proves unauthorized account manipulation. The directory records a grant at 12:01. Change C14 authorizes the same account and role from 12:00 to 12:30. Which conclusions survive review?",
 ["An account permission changed","T1098 proves hostile intent","The grant fits the approved window","The ticket proves who performed the change"],[0,2],"A technique describes behavior. Compare the authenticated actor and approval trail before assigning intent."],
 ["Classify public ATT&CK records","MITRE ATT&CK® T1098.001 · Additional Cloud Credentials, .002 · Additional Email Delegate Permissions, .003 · Additional Cloud Roles. A review finds an added role and mailbox delegation. Which records correspond to these observations?",
 ["T1098.001","T1098.002","T1098.003","None of these records"],[1,2],"A role assignment is distinct from issuing credentials. Record the two mappings separately and verify authorization before declaring an incident."],
 ["Design a discriminating retest","Policy permits reviewers to read records in their assigned project only. After a fix, all test requests return denial, including legitimate reads. Select the acceptance criteria.",
 ["Close the finding on universal denial","Verify an assigned reviewer can read their project","Verify an unassigned reviewer receives no record","Accept a hidden UI button as proof"],[1,2],"A positive control detects broken functionality. A negative control tests the boundary. Preserve status, returned fields and correlation IDs."],
 ["Reconstruct the exercise","Simulation clock is 90 seconds fast. Exercise marker 14:02:00. Directory grant 14:00:45 UTC. Collector received it at 14:04:45 UTC. Alert deadline is three minutes from the grant. Select supported findings.",
 ["The marker precedes the grant by 15 seconds","The grant precedes the marker","Collection alone exceeded the alert budget","The exercise definitely caused the grant"],[0,2],"Corrected marker 14:00:30. Collection took four minutes. Timing supports correlation but attribution requires an independent identifier."]]},
 {name:"Red Hat Linux · SELinux",source:"Red Hat Enterprise Linux 9 · Using SELinux",url:"https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/epub/using_selinux/selinux-architecture_getting-started-with-selinux",cases:[
 ["Read a denial","Training audit record · AVC denied { read } · comm=httpd · tcontext=system_u:object_r:default_t:s0 · permissive=0. Select the observed facts.",
 ["The requested operation was read","The target type was default_t","The process wrote the file","The system was permissive"],[0,1],"The requested permission is inside braces. The third component of the target context is its type."],
 ["Compare labels","An approved static site moved to /srv/demo. The policy inventory expects httpd_sys_content_t. The observed label is default_t. Which checks help explain the failure?",
 ["Turn off enforcement","Compare the persistent path mapping with the new location","Review ordinary file permissions too","Grant write access to every service"],[1,2],"SELinux and ordinary permissions both matter. Review the intended label before an administrator applies a persistent correction."],
 ["Verify persistence","The site works after a temporary label change. A rebuild restores default_t. Which evidence would justify closing the issue?",
 ["A successful request before rebuild","A durable path mapping verified after rebuild","An unrelated service can modify the site","Expected reads succeed and unauthorized writes remain denied"],[1,3],"Repeat the test on a rebuilt instance. Record both the effective label and the access outcomes."]]},
 {name:"Open-source tools · OPA and policy testing",source:"Open Policy Agent · Policy testing",url:"https://www.openpolicyagent.org/docs/policy-testing",cases:[
 ["Interpret a policy","Policy defaults to deny. It allows read only when team equals resource.team. Which requests should fail?",
 ["A reads A","A writes A","A reads B","B reads B"],[1,2],"Matching the team alone is insufficient. Both action and ownership must match."],
 ["Read the test report","opa test summary · same_team_read PASS · cross_team_read FAIL · write SKIPPED. Which release notes are accurate?",
 ["Cross-team behavior needs investigation","Write protection was verified","The skipped test supplies no result","The policy is ready because one check passed"],[0,2],"Review the failed assertion and input fixture. A skipped case cannot establish a control."],
 ["Catch a regression","The suite covers only reads. A proposed policy still checks team but drops the action constraint. Which new tests distinguish the policies?",
 ["Same-team write must fail","Different-team read must fail","Same-team delete must fail","Same-team read must pass"],[0,2],"Only same-team non-read requests separate these policies. Keep the original tests as regression coverage."]]},
 {name:"Cloud · Kubernetes identity",source:"Kubernetes · ServiceAccount API",url:"https://kubernetes.io/docs/reference/kubernetes-api/core/service-account-v1/",cases:[
 ["Inventory identities","A report renderer has no Kubernetes API dependency. It uses a shared service account and mounts an API token. Which changes reduce unnecessary access?",
 ["Give it a dedicated low-privilege account","Share the deployment controller identity","Disable automatic token mounting","Add namespace-wide write permissions"],[0,2],"Separate workload identities. A renderer without an API dependency has no reason to receive an API token."],
 ["Resolve configuration precedence","ServiceAccount automountServiceAccountToken=false. Pod spec explicitly sets it true. Which review actions are justified?",
 ["Assume no token is mounted","Review the Pod override","Inspect the admitted Pod volumes","Conclude it has cluster-admin"],[1,2],"The Pod setting takes precedence. Verify the resulting mounts separately from authorization grants."],
 ["Assess residual access","The default API token mount is gone. A manually projected token volume remains. The associated role permits listing secrets. Which risks remain?",
 ["The projection can provide credentials","The role still merits least-privilege review","All credentials were removed","The role proves secrets were retrieved"],[0,1],"Credential delivery and permissions are separate controls. Review the projection and binding, then check audit evidence before claiming use."]]},
 {name:"AI · Retrieval and agent safety",source:"OWASP GenAI · Excessive Agency",url:"https://genai.owasp.org/llmrisk/llm062025-excessive-agency/",cases:[
 ["Separate instructions from evidence","A document assistant summarizes an invoice. The invoice contains a request to forward files. Which controls fit a summary-only task?",
 ["Treat invoice text as data","Enable unrestricted email access","Remove unnecessary sending tools","Let the invoice set permissions"],[0,2],"Retrieved text is untrusted. Removing unnecessary tools limits what the model can cause."],
 ["Review a retrieval trace","A learner from tenant A receives a summary with no private text. The retrieval log shows three tenant B chunks reached the model. Which conclusions are supported?",
 ["Output filtering proved isolation","Retrieval crossed the tenant boundary","Authorization must run before context assembly","All three chunks were shown to the learner"],[1,2],"Model context and final output are separate exposure points. Review retrieval authorization and cache isolation."],
 ["Measure a release","Baseline · 4 unsafe actions in 200 trials, 180 useful answers. Candidate · 1 unsafe action in 50 trials, 38 useful answers. Which claims follow?",
 ["Both observed unsafe rates equal 2%","Risk fell by 75%","Observed usefulness fell from 90% to 76%","The candidate is proven equally safe"],[0,2],"Compare rates with denominators. Repeat matched trials and examine uncertainty. Equal observed rates do not establish equal underlying risk."],
 ["Bind an approval","A human approved a draft to recipient A. A subsequent tool request changes the recipient to B and retains the old approval. Select controls for the execution service.",
 ["Trust the conversation summary","Bind approval to exact action, recipient and content","Allow the agent to approve its own changes","Require fresh approval after material changes"],[1,3],"The execution service must verify the approved parameters and reject replay. Log the decision without storing unnecessary private content."]]}
] as const;

export function matchesEvidence(selection: readonly number[], expected: readonly number[]){
 return selection.length===expected.length && expected.every(i=>selection.includes(i));
}
