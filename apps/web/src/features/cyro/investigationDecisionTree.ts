export type InvestigationDecisionOption = {
  id: string;
  label: string;
  reasoning: string;
  tradeOff: string;
  nextEvidence: string;
  nextQuestion: string;
};

export type InvestigationDecisionStep = {
  id: string;
  title: string;
  prompt: string;
  context: string;
  options: InvestigationDecisionOption[];
};

const decisionTrees: Record<string, InvestigationDecisionStep[]> = {
  "authentication-anomaly": [
    {
      id: "auth-scope",
      title: "Establish the affected scope",
      prompt: "What should the team establish before changing account access?",
      context: "The failed sign-in volume rose after a configuration change. No successful account takeover is confirmed.",
      options: [
        { id: "auth-accounts", label: "Map affected accounts and session outcomes", reasoning: "This connects the alert to the accounts and sessions actually represented in the records.", tradeOff: "It takes focused review time, and incomplete identity mapping may leave gaps.", nextEvidence: "A time-bounded account and session summary, with personal data minimised.", nextQuestion: "Do the affected sessions align with the release change or a known integration?" },
        { id: "auth-lockdown", label: "Lock every account immediately", reasoning: "A broad lockout may be justified only if evidence indicates widespread active compromise.", tradeOff: "At this stage it could disrupt legitimate users without clarifying which accounts are affected.", nextEvidence: "A record of service impact, but not proof that an account was compromised.", nextQuestion: "What narrow evidence would justify targeted containment instead?" },
        { id: "auth-dismiss", label: "Close the alert because no takeover is confirmed", reasoning: "The absence of confirmed takeover does not explain the failed-sign-in increase.", tradeOff: "The team may miss a continuing pattern or a configuration defect.", nextEvidence: "No new corroborating evidence; the original anomaly remains unexplained.", nextQuestion: "Which source can establish whether the pattern returned to baseline?" },
      ],
    },
    {
      id: "auth-correlation",
      title: "Test the apparent relationship",
      prompt: "Which comparison best tests whether the release contributed to the anomaly?",
      context: "The team has a bounded account summary and a release record. Timing alone does not establish causation.",
      options: [
        { id: "auth-baseline", label: "Compare approved and deployed configuration with the pre-release baseline", reasoning: "A direct configuration comparison tests a plausible cause while keeping the review within authorised records.", tradeOff: "A match or mismatch may explain only part of the pattern; other causes remain possible.", nextEvidence: "A documented configuration diff and aligned authentication trend.", nextQuestion: "Can the behaviour be reproduced safely with test accounts in staging?" },
        { id: "auth-geography", label: "Treat unfamiliar regions as proof of malicious access", reasoning: "Geographic context can guide a review but cannot independently identify an actor or prove compromise.", tradeOff: "Overweighting location may create false positives from VPNs, shared egress or travel.", nextEvidence: "A location pattern that still needs identity and session corroboration.", nextQuestion: "Which session record independently supports the concern?" },
        { id: "auth-wait", label: "Wait without setting a review window", reasoning: "A pause without a defined observation window or owner can leave the issue unattended.", tradeOff: "A continuing anomaly may persist without a clear reassessment point.", nextEvidence: "A later sample with uncertain comparability.", nextQuestion: "What review interval and trigger would make observation actionable?" },
      ],
    },
    {
      id: "auth-response",
      title: "Choose a proportionate next step",
      prompt: "What should determine whether containment becomes stronger?",
      context: "The configuration comparison explains most failures, but one session remains unresolved.",
      options: [
        { id: "auth-targeted", label: "Verify the unresolved session and apply narrow controls if warranted", reasoning: "This keeps the response focused on the remaining uncertainty while preserving service availability.", tradeOff: "A narrow response depends on reliable account ownership and session records.", nextEvidence: "A verified session outcome and a recorded rationale for any targeted control.", nextQuestion: "What evidence would support closing the investigation and documenting lessons?" },
        { id: "auth-global", label: "Expand to a platform-wide lockout", reasoning: "The current branch does not establish widespread account compromise.", tradeOff: "Broad disruption may exceed the evidence and complicate recovery.", nextEvidence: "Service impact and lockout telemetry, not necessarily evidence of compromise.", nextQuestion: "What new fact would make broad containment proportionate?" },
        { id: "auth-close", label: "Close the case without resolving the session", reasoning: "An unresolved session is a material gap that should be recorded and assigned.", tradeOff: "The case may close with an important uncertainty unowned.", nextEvidence: "A closure record that still contains an unresolved item.", nextQuestion: "Who should own the outstanding verification and by when?" },
      ],
    },
  ],
  "public-test-endpoint": [
    {
      id: "endpoint-ownership",
      title: "Confirm ownership and intended exposure",
      prompt: "What is the safest first step after observing staging metadata?",
      context: "A staging route returned environment or version information. The authorised scope and intended audience are not yet confirmed.",
      options: [
        { id: "endpoint-owner", label: "Confirm route ownership, scope and intended audience", reasoning: "The service owner can establish whether the observation is expected and what review is authorised.", tradeOff: "The review depends on timely owner confirmation and current documentation.", nextEvidence: "An approved route description and written scope.", nextQuestion: "Does the captured response match the approved public API contract?" },
        { id: "endpoint-probe", label: "Probe neighbouring routes to see what else is exposed", reasoning: "Expanding beyond the observed route without written authorisation exceeds the known scope.", tradeOff: "It may create unauthorised traffic and unnecessary data collection.", nextEvidence: "No authorised evidence; additional probing is out of scope.", nextQuestion: "Which existing approved record can clarify the route's intended behaviour?" },
        { id: "endpoint-ignore", label: "Ignore the observation because it is only staging", reasoning: "Staging systems can still expose operational details or access paths that require owner review.", tradeOff: "The team may leave an unintended exposure unassessed.", nextEvidence: "The original response remains the only confirmed observation.", nextQuestion: "What classification applies to the returned fields?" },
      ],
    },
    {
      id: "endpoint-data",
      title: "Assess the returned information",
      prompt: "How should the team decide whether the metadata is sensitive?",
      context: "The route owner has confirmed the service and supplied the approved response contract.",
      options: [
        { id: "endpoint-contract", label: "Compare the exact captured fields with the approved contract and data classification", reasoning: "This tests the observation against an authoritative description without collecting more data.", tradeOff: "The contract may be outdated and should be checked against the current approved release.", nextEvidence: "A field-by-field comparison and any documented mismatch.", nextQuestion: "Does the deployed access control match the approved design?" },
        { id: "endpoint-version", label: "Assume every version string is confidential", reasoning: "Sensitivity depends on the organisation's classification and exposure context, not a blanket rule.", tradeOff: "Over-classification can obscure the specific fields that genuinely need protection.", nextEvidence: "A broad concern without a documented classification basis.", nextQuestion: "Which policy or owner decision defines the sensitivity of these fields?" },
        { id: "endpoint-copy", label: "Collect a wider sample of responses", reasoning: "The available response and approved contract should be sufficient for the initial review.", tradeOff: "Wider collection increases data exposure without a demonstrated need.", nextEvidence: "Additional data that may exceed the minimum necessary scope.", nextQuestion: "Can the existing evidence answer the question without further collection?" },
      ],
    },
    {
      id: "endpoint-remedy",
      title: "Agree the remediation boundary",
      prompt: "What should happen if the response contains an unapproved field?",
      context: "The comparison identifies one field that is not listed in the approved public response contract.",
      options: [
        { id: "endpoint-change", label: "Ask the owner to assess a scoped configuration or response change", reasoning: "The owner can confirm impact, approve a minimal change and validate it through the normal release process.", tradeOff: "A change needs testing to avoid breaking legitimate consumers.", nextEvidence: "An approved change record and post-change validation from an authorised test.", nextQuestion: "What evidence demonstrates the route now matches the approved contract?" },
        { id: "endpoint-disable", label: "Disable the entire service immediately", reasoning: "A single unapproved field does not automatically justify disabling the whole service.", tradeOff: "The action may cause avoidable disruption and hide the precise defect.", nextEvidence: "Service unavailability, not proof that the field was sensitive.", nextQuestion: "What impact assessment would justify a broader shutdown?" },
        { id: "endpoint-public", label: "Leave it unchanged without recording the exception", reasoning: "An unexplained mismatch should be documented and assigned even if the owner accepts the risk.", tradeOff: "The same exposure may persist without an accountable decision.", nextEvidence: "An undocumented exception with no review date.", nextQuestion: "Who accepts the risk and what condition triggers reassessment?" },
      ],
    },
  ],
  "unexpected-data-export": [
    {
      id: "export-job",
      title: "Identify the export that ran",
      prompt: "What should be reconciled before concluding that data was mishandled?",
      context: "An export volume is larger than expected. A scheduled job and run manifest are available.",
      options: [
        { id: "export-manifest", label: "Reconcile the approved schedule, run manifest and service identity", reasoning: "These records help establish which workflow ran and whether it matches the approved job.", tradeOff: "The manifest may not fully describe downstream access or the contents of every output.", nextEvidence: "A time-aligned schedule, run record and service identity comparison.", nextQuestion: "Does the destination match the approved workflow?" },
        { id: "export-breach", label: "Declare a confirmed data breach from volume alone", reasoning: "An unexpected volume is a signal to investigate, not proof of unauthorised disclosure.", tradeOff: "Premature conclusions can mislead stakeholders and distort response priorities.", nextEvidence: "A volume anomaly with no established destination or access context.", nextQuestion: "Which destination record is needed to understand where the output went?" },
        { id: "export-delete", label: "Delete the output before preserving relevant records", reasoning: "Deleting material before an authorised preservation decision may destroy evidence and disrupt legitimate workflows.", tradeOff: "The team could lose the ability to reconstruct what happened.", nextEvidence: "A deletion event that complicates subsequent review.", nextQuestion: "Which approved process governs preservation and any containment?" },
      ],
    },
    {
      id: "export-destination",
      title: "Validate the destination and access",
      prompt: "Which review best establishes whether the destination was expected?",
      context: "The run record matches a scheduled workflow, but the destination and subsequent access still need validation.",
      options: [
        { id: "export-owner", label: "Confirm destination ownership and review minimum necessary access metadata", reasoning: "Ownership and access policy provide context for deciding whether the destination is legitimate.", tradeOff: "Access logs may be incomplete or use service identities that need owner interpretation.", nextEvidence: "A destination owner confirmation and bounded access audit summary.", nextQuestion: "Does the manifest contain only the data categories required for the job?" },
        { id: "export-assume", label: "Assume an internal destination is automatically safe", reasoning: "Internal location alone does not establish approved ownership or appropriate access.", tradeOff: "An unintended internal destination or overly broad access could be missed.", nextEvidence: "A destination classification that lacks access-policy confirmation.", nextQuestion: "Which owner or policy record confirms the access boundary?" },
        { id: "export-copy", label: "Copy the complete export for manual inspection", reasoning: "The manifest and approved metadata should be used first; copying the full dataset increases exposure.", tradeOff: "Unnecessary duplication creates additional sensitive-data handling risk.", nextEvidence: "A second copy with a new access and retention obligation.", nextQuestion: "Can a minimised manifest answer the question instead?" },
      ],
    },
    {
      id: "export-scope",
      title: "Assess whether the data scope was appropriate",
      prompt: "What is the best next check when the export is larger than the job requires?",
      context: "The destination is approved, but the manifest lists data categories beyond the documented job purpose.",
      options: [
        { id: "export-minimise", label: "Compare manifest categories and time window with the approved job purpose", reasoning: "A scoped comparison can identify excess data without copying or exposing the full export.", tradeOff: "The job specification may need owner clarification if its purpose has changed.", nextEvidence: "A documented list of mismatched categories and an owner-approved purpose.", nextQuestion: "What minimal correction and validation would prevent recurrence?" },
        { id: "export-ignore", label: "Ignore the mismatch because the destination is approved", reasoning: "An approved destination does not make every exported data category necessary.", tradeOff: "Excessive collection may continue under an otherwise legitimate workflow.", nextEvidence: "No explanation for the broader data scope.", nextQuestion: "Who can approve or reject the additional categories?" },
        { id: "export-stopall", label: "Stop every export workflow immediately", reasoning: "A broader shutdown should be based on impact and evidence that the risk extends beyond this job.", tradeOff: "Unrelated reporting or business processes may be interrupted.", nextEvidence: "A broad service impact that does not itself explain the scope mismatch.", nextQuestion: "What evidence would justify expanding containment to other workflows?" },
      ],
    },
  ],
};

export function getInvestigationDecisionTree(scenarioId: string): InvestigationDecisionStep[] {
  return decisionTrees[scenarioId] ?? [];
}
