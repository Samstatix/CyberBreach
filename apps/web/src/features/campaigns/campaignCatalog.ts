export type CampaignChoice = { id: string; label: string };

export type CampaignChapter = {
  id: string;
  title: string;
  objective: string;
  briefing: string;
  evidenceTitle: string;
  evidence: string[];
  question: string;
  choices: CampaignChoice[];
  hint: string;
  debriefTitle: string;
  debrief: string;
  learningPoint: string;
  xpReward: number;
};

export type CampaignDefinition = {
  id: string;
  title: string;
  subtitle: string;
  discipline: string;
  path: "SENTINEL" | "PHANTOM" | "ROGUE";
  level: string;
  estimatedTime: string;
  description: string;
  organisation: string;
  authorisation: string;
  accent: string;
  objectives: string[];
  chapters: CampaignChapter[];
};

export const campaignCatalog: CampaignDefinition[] = [
  {
    id: "signal-in-the-noise",
    title: "Signal in the Noise",
    subtitle: "A quiet alert becomes a high-stakes identity investigation.",
    discipline: "SOC / INCIDENT RESPONSE",
    path: "SENTINEL",
    level: "FOUNDATION → INTERMEDIATE",
    estimatedTime: "35–45 MIN",
    description:
      "Investigate an unusual sign-in sequence, correlate identity and audit records, then recommend a proportionate response for a fictional healthcare technology provider.",
    organisation: "Northstar Health Systems",
    authorisation:
      "Fictional tabletop exercise. Every identity, event and address is synthetic. Do not contact or investigate any real account, host or address.",
    accent: "#55A8FF",
    objectives: [
      "Recognise suspicious identity-event sequences",
      "Separate the event actor from the affected account",
      "Preserve evidence and recommend proportionate containment",
    ],
    chapters: [
      {
        id: "signal-01-triage",
        title: "The First Signal",
        objective: "Assess the alert without claiming more than the evidence proves.",
        briefing:
          "You are the junior analyst on duty at Northstar Health Systems. The monitoring team has escalated an identity alert involving a staff account. The incident lead wants an initial assessment before the morning handover.",
        evidenceTitle: "IDENTITY TELEMETRY · SYNTHETIC UTC",
        evidence: [
          "09:12:03  principal=mira  event=login_failed  source=198.51.100.24",
          "09:12:19  principal=mira  event=login_success source=198.51.100.24",
          "09:13:01  principal=mira  event=mfa_method_changed source=198.51.100.24",
          "09:14:40  principal=mira  event=mailbox_export_job_created result=queued",
          "Source note: 198.51.100.0/24 is reserved documentation space used only in this fictional exercise.",
        ],
        question: "What is the strongest defensible initial assessment?",
        choices: [
          { id: "signal-01-a", label: "Confirmed data theft; declare a breach and notify every customer immediately." },
          { id: "signal-01-b", label: "Suspicious identity activity; preserve the records and validate the session and MFA change with the account owner." },
          { id: "signal-01-c", label: "Benign activity because the source address is reserved for documentation." },
        ],
        hint:
          "Look at the sequence: failed sign-in, success, MFA change and an export job. It warrants investigation, but does the extract prove that data left the organisation?",
        debriefTitle: "Investigate the sequence, not the headline.",
        debrief:
          "The sequence is suspicious and merits prompt investigation. The supplied records do not establish who controlled the session or whether the queued export completed. Preserve the identity and mailbox audit records, then validate the activity with the account owner and identity team.",
        learningPoint:
          "Use confidence-calibrated language. An alert can justify investigation without proving account takeover or data loss.",
        xpReward: 30,
      },
      {
        id: "signal-02-correlate",
        title: "Who Made the Change?",
        objective: "Identify the actor, the affected identity and the approval gap.",
        briefing:
          "The identity team supplies a second extract. It shows that a service principal made a privileged-group change shortly after the sign-in sequence. Your task is to explain what the record actually establishes.",
        evidenceTitle: "AUDIT AND CHANGE RECORDS · SYNTHETIC UTC",
        evidence: [
          "09:16:02  actor=svc-directory  event=group_member_added target=mira group=Clinical-Support-Privileged",
          "09:16:08  actor=svc-directory  event=policy_exception_created target=mira ticket=NONE",
          "09:18:31  principal=mira  event=session_refresh result=success",
          "Change register: no approved request or maintenance window is recorded.",
          "Service note: svc-directory is a fictional automation identity in the training environment.",
        ],
        question: "Which conclusion is best supported by the audit trail?",
        choices: [
          { id: "signal-02-a", label: "The service identity initiated a privileged change affecting Mira; the supplied change register has no approval record." },
          { id: "signal-02-b", label: "Mira added herself to the privileged group because her username appears as the target." },
          { id: "signal-02-c", label: "The service identity is definitely compromised and must be deleted immediately." },
        ],
        hint:
          "Read actor= and target= separately. Then compare the event with the change register. A missing approval is important, but it is not proof of a compromised service identity.",
        debriefTitle: "Actor and target are not interchangeable.",
        debrief:
          "The event identifies svc-directory as the actor and Mira as the affected target. The missing approval is a governance and investigation gap. It does not, by itself, prove malicious activity or establish that the service identity was compromised.",
        learningPoint:
          "Interpret log fields precisely. Correlation and missing approvals support a hypothesis; they do not establish attribution.",
        xpReward: 30,
      },
      {
        id: "signal-03-contain",
        title: "Containment With Care",
        objective: "Choose an authorised response that reduces risk and preserves evidence.",
        briefing:
          "Mira confirms that she did not request an MFA change or privileged access. The identity owner confirms that session revocation is available. Clinical operations asks the incident team to coordinate any account restriction so patient-facing services are not disrupted.",
        evidenceTitle: "RESPONDER NOTES",
        evidence: [
          "Account owner: Mira did not request the MFA change.",
          "Identity owner: active sessions can be revoked through the approved identity workflow.",
          "Service owner: prolonged account suspension requires coordination with clinical operations.",
          "Evidence available: identity audit, mailbox audit, service-principal audit and change register.",
        ],
        question: "What is the most proportionate immediate response?",
        choices: [
          { id: "signal-03-a", label: "Delete the account and mailbox immediately to remove the risk." },
          { id: "signal-03-b", label: "Preserve the relevant logs, escalate to the incident lead and coordinate session revocation with the identity and service owners." },
          { id: "signal-03-c", label: "Wait for proof of data theft before taking any action." },
        ],
        hint:
          "Prioritise evidence preservation, authorisation, reversibility and service continuity. Avoid both destructive overreaction and doing nothing.",
        debriefTitle: "Contain risk without destroying context.",
        debrief:
          "Preserve the relevant audit records, escalate to the incident lead and coordinate session revocation through the authorised identity owner. Review the mailbox activity and service-principal permissions, document operational impact and keep any longer account restriction under the approved response process.",
        learningPoint:
          "Good incident response is evidence-led, authorised, reversible where possible and proportionate to business impact.",
        xpReward: 30,
      },
    ],
  },
  {
    id: "glass-protocol",
    title: "The Glass Protocol",
    subtitle: "A permitted API review reveals a boundary that should never have been transparent.",
    discipline: "WEB SECURITY / API ASSESSMENT",
    path: "PHANTOM",
    level: "INTERMEDIATE",
    estimatedTime: "35–45 MIN",
    description:
      "Work through a tightly scoped mock API assessment, identify an object-level authorisation weakness and produce a report that is useful without overstating impact.",
    organisation: "Meridian Learning Cloud",
    authorisation:
      "Fictional authorised assessment. The only in-scope target is the mock API described in this campaign. No real websites, accounts, endpoints or network requests are used.",
    accent: "#FF667D",
    objectives: [
      "Confirm scope and rules of engagement",
      "Recognise broken object-level authorisation",
      "Validate impact safely and report accurately",
    ],
    chapters: [
      {
        id: "glass-01-scope",
        title: "Rules Before Requests",
        objective: "Confirm what is authorised before testing begins.",
        briefing:
          "Meridian Learning Cloud has asked for a limited review of a mock invoice API in its fictional staging environment. You have been given two synthetic test accounts and a short engagement note.",
        evidenceTitle: "AUTHORISATION NOTE",
        evidence: [
          "In-scope service: https://api.meridian.test",
          "Permitted route: GET /v1/invoices/{invoice_id}",
          "Permitted identities: learner-01 and learner-02 (synthetic test accounts)",
          "Out of scope: production services, denial-of-service testing, bulk enumeration and destructive changes.",
          "Evidence handling: retain only the minimum synthetic request/response pair needed to explain a finding.",
        ],
        question: "What should you do before beginning the assessment?",
        choices: [
          { id: "glass-01-a", label: "Start testing any Meridian hostname that resolves, because the organisation requested an API review." },
          { id: "glass-01-b", label: "Record the exact scope, confirm the test identities and permitted methods, and keep all validation inside the mock environment." },
          { id: "glass-01-c", label: "Enumerate invoice identifiers until a sensitive record appears, then ask whether that was allowed." },
        ],
        hint:
          "An organisation's general request is not unlimited permission. Identify the named host, route, identities, allowed methods and exclusions.",
        debriefTitle: "Permission defines the boundary.",
        debrief:
          "The engagement note authorises only the named mock API route and synthetic test identities. Record the boundary and exclusions before testing. If the task changes or the evidence suggests an out-of-scope system, stop and obtain written approval rather than expanding the assessment.",
        learningPoint:
          "A clear scope and rules of engagement protect the system owner, the assessor and the integrity of the evidence.",
        xpReward: 30,
      },
      {
        id: "glass-02-authorisation",
        title: "The Object Boundary",
        objective: "Determine whether the API enforces ownership for each requested object.",
        briefing:
          "The authorised mock test confirms that learner-01 can retrieve an invoice belonging to learner-02 by changing the synthetic invoice identifier. The response contains a small fictional invoice record.",
        evidenceTitle: "MOCK API TEST RESULTS",
        evidence: [
          "Request A: learner-01 → GET /v1/invoices/INV-1001 → 200 (own invoice).",
          "Request B: learner-01 → GET /v1/invoices/INV-2002 → 200 (invoice assigned to learner-02).",
          "Control: learner-02 → GET /v1/invoices/INV-2002 → 200 (own invoice).",
          "Response note: the mock service returns the same object fields for both requests.",
          "All identifiers and records are fictional fixtures; no HTTP request was sent.",
        ],
        question: "What is the most accurate interpretation?",
        choices: [
          { id: "glass-02-a", label: "The API is secure because both requests returned HTTP 200." },
          { id: "glass-02-b", label: "The evidence indicates a possible broken object-level authorisation issue: the caller can access another test user's invoice." },
          { id: "glass-02-c", label: "The result proves that every invoice in Meridian's production database is publicly exposed." },
        ],
        hint:
          "Authentication answers who is making the request. Object-level authorisation must also answer whether that identity may access this specific invoice.",
        debriefTitle: "Authentication is not authorisation.",
        debrief:
          "The mock evidence demonstrates cross-account access between the two authorised test identities. This is consistent with broken object-level authorisation (BOLA/IDOR). The exercise does not establish the size of any production exposure or whether other records are affected.",
        learningPoint:
          "Enforce ownership and tenant checks on the server for every object access. Never rely on an unpredictable identifier as the authorisation control.",
        xpReward: 30,
      },
      {
        id: "glass-03-report",
        title: "A Defensible Finding",
        objective: "Write a finding that communicates evidence, impact and remediation precisely.",
        briefing:
          "The assessment lead asks for a concise report. The evidence contains one reproducible cross-account access example using the two permitted mock identities. No bulk access or production activity was tested.",
        evidenceTitle: "REPORTING FACTS",
        evidence: [
          "Affected route: GET /v1/invoices/{invoice_id}.",
          "Reproduction: learner-01 retrieved the synthetic invoice assigned to learner-02.",
          "Observed impact: cross-account disclosure of the returned mock invoice fields.",
          "Not established: production exposure, bulk access, persistence, data modification or exfiltration.",
          "Suggested control: enforce server-side ownership/tenant authorisation on every invoice lookup.",
        ],
        question: "Which report summary is the most defensible?",
        choices: [
          { id: "glass-03-a", label: "The mock API permits cross-account invoice access. The finding is reproducible within the authorised test scope; production prevalence and broader impact remain unassessed." },
          { id: "glass-03-b", label: "All Meridian customer data has been stolen and the organisation has suffered a confirmed breach." },
          { id: "glass-03-c", label: "There is no finding because the test used synthetic accounts rather than real customers." },
        ],
        hint:
          "State what was reproduced, where it was reproduced, the demonstrated impact and what remains unknown. Then give a concrete server-side fix.",
        debriefTitle: "Precision makes a report actionable.",
        debrief:
          "Report the cross-account access demonstrated by the two synthetic identities, identify the route and explain the observed disclosure. Explicitly state that production prevalence and bulk impact were not assessed. Recommend a server-side ownership or tenant check before returning the invoice.",
        learningPoint:
          "A strong vulnerability report is reproducible, scoped, impact-calibrated and paired with a practical remediation.",
        xpReward: 30,
      },
    ],
  },
  {
    id: "cloudfall",
    title: "Cloudfall",
    subtitle: "A routine deployment leaves an unusual trail across cloud identity and storage.",
    discipline: "CLOUD SECURITY / IDENTITY",
    path: "ROGUE",
    level: "INTERMEDIATE",
    estimatedTime: "35–45 MIN",
    description:
      "Review a fictional cloud permission change, correlate audit events and recommend a controlled response without confusing denied access with confirmed data exposure.",
    organisation: "Asterion Research Cloud",
    authorisation:
      "Fictional offline cloud-audit exercise. All roles, resources and events are synthetic. No cloud account, vendor API, network resource or real infrastructure is accessed.",
    accent: "#B7A5FF",
    objectives: [
      "Review role permissions and trust relationships",
      "Correlate cloud audit events with change records",
      "Distinguish denied attempts from successful access",
    ],
    chapters: [
      {
        id: "cloudfall-01-access",
        title: "The Permission Drift",
        objective: "Assess an unexpected privilege change against the intended role.",
        briefing:
          "Asterion Research Cloud has flagged a change to a service role used by a scheduled reporting job. You are asked to review the fictional policy snapshot and decide what to verify first.",
        evidenceTitle: "ROLE AND CHANGE SNAPSHOT",
        evidence: [
          "Role: reporting-worker",
          "Expected permissions: read access to reports/summary/* only.",
          "Observed policy: s3:ListBucket and s3:GetObject on finance-archive/*.",
          "Change actor: pipeline-deploy-role.",
          "Deployment record: no approved change is attached to this policy revision.",
        ],
        question: "What is the best initial assessment?",
        choices: [
          { id: "cloudfall-01-a", label: "The reporting role has broader storage permissions than its stated purpose; validate the deployment and approval trail before changing access." },
          { id: "cloudfall-01-b", label: "The finance archive has definitely been copied because GetObject appears in the policy." },
          { id: "cloudfall-01-c", label: "The policy is safe because the change was made by an automated pipeline." },
        ],
        hint:
          "A permission describes what an identity may be able to do, not necessarily what it has done. Compare the observed policy with the stated business purpose and change record.",
        debriefTitle: "Permission is capability, not proof of use.",
        debrief:
          "The role has permissions broader than its stated reporting purpose, and the supplied record lacks an approval reference. Verify the pipeline change and role trust configuration. The policy alone does not prove that any object was read or copied.",
        learningPoint:
          "Apply least privilege and separate configuration evidence from activity evidence.",
        xpReward: 30,
      },
      {
        id: "cloudfall-02-audit",
        title: "Read the Audit Trail",
        objective: "Distinguish attempted access from successful data access.",
        briefing:
          "The cloud audit team provides a short event extract. It shows a role session in an unusual region and two storage operations. The outcomes are important.",
        evidenceTitle: "CLOUD AUDIT EVENTS · SYNTHETIC",
        evidence: [
          "14:02:11  event=AssumeRole principal=pipeline-deploy-role result=success region=region-x",
          "14:03:02  event=ListBucket resource=finance-archive result=denied",
          "14:03:17  event=GetObject resource=finance-archive/q4.csv result=denied",
          "14:04:00  event=PutPolicy resource=reporting-worker result=success",
          "Audit note: the exercise contains no successful read event for finance-archive.",
        ],
        question: "Which statement best reflects the available evidence?",
        choices: [
          { id: "cloudfall-02-a", label: "The audit records show denied storage access attempts and a successful policy change; they do not show a successful object read." },
          { id: "cloudfall-02-b", label: "The Q4 file was exfiltrated because a GetObject event appears in the log." },
          { id: "cloudfall-02-c", label: "There is no security concern because the storage requests were denied." },
        ],
        hint:
          "Read the result field for each event. A request being logged is not the same as that request succeeding.",
        debriefTitle: "Outcome fields change the conclusion.",
        debrief:
          "The storage operations were denied. The successful events are role assumption and policy change. The evidence supports investigating the over-broad policy and deployment path, but it does not establish that the Q4 object was read or exfiltrated.",
        learningPoint:
          "Correlate action, resource and outcome. Do not report a denied operation as a successful compromise.",
        xpReward: 30,
      },
      {
        id: "cloudfall-03-response",
        title: "Restore the Boundary",
        objective: "Recommend a controlled correction and preserve the investigation trail.",
        briefing:
          "The platform owner confirms that reporting-worker should never access the finance archive. The deployment team can roll back the policy through its approved change process. Audit retention must remain intact for the review.",
        evidenceTitle: "RESPONSE CONSTRAINTS",
        evidence: [
          "Business owner: finance-archive access is not required by reporting-worker.",
          "Platform owner: a reviewed policy rollback is available.",
          "Deployment owner: the pipeline identity and its recent changes can be reviewed.",
          "Evidence owner: preserve policy versions and cloud audit events.",
          "Service note: validate the reporting job after any permission correction.",
        ],
        question: "What is the most defensible response plan?",
        choices: [
          { id: "cloudfall-03-a", label: "Delete the finance archive and disable every cloud identity until the investigation ends." },
          { id: "cloudfall-03-b", label: "Ignore the permission because the two storage requests were denied." },
          { id: "cloudfall-03-c", label: "Preserve audit and policy evidence, coordinate a reviewed least-privilege rollback, then validate the reporting job and investigate the deployment identity." },
        ],
        hint:
          "The response should correct the unnecessary permission, preserve the audit trail and check that the business service still works.",
        debriefTitle: "Correct the control and keep the evidence.",
        debrief:
          "Preserve the policy history and audit events, coordinate the approved rollback to the minimum required permissions, and validate the reporting job. Review the deployment identity and its change path. Do not infer successful data access from denied events.",
        learningPoint:
          "Cloud response should combine least privilege, change governance, evidence preservation and service validation.",
        xpReward: 30,
      },
    ],
  },
];

export function findCampaign(id?: string): CampaignDefinition | undefined {
  return campaignCatalog.find((campaign) => campaign.id === id);
}

export function getCampaignStepIds(): string[] {
  return campaignCatalog.flatMap((campaign) => campaign.chapters.map((chapter) => chapter.id));
}
