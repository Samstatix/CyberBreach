export type AttackSurfaceReviewOption = {
  id: string;
  label: string;
  rationale: string;
  nextStep: string;
};

export type AttackSurfaceAsset = {
  id: string;
  name: string;
  assetType: string;
  owner: string;
  scope: string;
  observedExposure: string;
  evidence: string;
  unknown: string;
  options: AttackSurfaceReviewOption[];
};

const assetsByScenario: Record<string, AttackSurfaceAsset[]> = {
  "authentication-anomaly": [
    { id: "auth-idp", name: "Identity provider", assetType: "Identity service", owner: "Identity Operations", scope: "In-scope production service", observedExposure: "Public sign-in entry point; expected for this service.", evidence: "Approved service catalogue and current identity architecture record.", unknown: "Whether the recent configuration change altered session handling.", options: [
      { id: "idp-change", label: "Verify the approved configuration change", rationale: "The sign-in entry point is expected to be public; the unresolved question concerns the recent configuration change.", nextStep: "Compare the approved change record with the deployed configuration through the authorised service owner." },
      { id: "idp-disable", label: "Recommend disabling the public sign-in service", rationale: "Public reachability is an intended service requirement and is not itself evidence of compromise.", nextStep: "Keep the service available while the owner validates the configuration and session evidence." },
      { id: "idp-close", label: "Close the review because exposure is expected", rationale: "Expected exposure does not resolve the configuration anomaly or session question.", nextStep: "Record the expected exposure and keep the authentication anomaly under its separate investigation." },
    ]},
    { id: "auth-vpn", name: "Remote access gateway", assetType: "Access gateway", owner: "Network Operations", scope: "In-scope production service", observedExposure: "Restricted remote-access entry point with an approved user population.", evidence: "Network service inventory and approved remote-access standard.", unknown: "Whether the unfamiliar sign-in sources map to approved egress or travel.", options: [
      { id: "vpn-map", label: "Correlate source context with approved access records", rationale: "Known egress and authorised user context can explain unfamiliar source locations without assuming malicious activity.", nextStep: "Ask the owner to compare the bounded authentication summary with documented egress and access records." },
      { id: "vpn-block", label: "Block every unfamiliar region", rationale: "Location alone is weak attribution and broad blocking may affect legitimate users.", nextStep: "Identify specific corroborated indicators before proposing a narrow control." },
      { id: "vpn-ignore", label: "Treat all remote access as trusted", rationale: "An approved gateway still requires appropriate monitoring and access review.", nextStep: "Confirm the relevant access policy and session outcomes with the service owner." },
    ]},
    { id: "auth-test", name: "Authentication staging tenant", assetType: "Test environment", owner: "Quality Engineering", scope: "Approved staging environment", observedExposure: "Test tenant used for release validation.", evidence: "Release checklist identifies the tenant as a test dependency.", unknown: "Whether the test integration used an outdated setting during the observed window.", options: [
      { id: "test-reproduce", label: "Reproduce with test accounts in approved staging", rationale: "A controlled test can help distinguish a release-related defect from suspicious activity without involving real accounts.", nextStep: "Coordinate a bounded reproduction with Quality Engineering and retain the test run record." },
      { id: "test-prod", label: "Repeat the test against production accounts", rationale: "The existing staging environment is the safer authorised place to reproduce the behaviour.", nextStep: "Keep validation in staging and do not create unnecessary production authentication events." },
      { id: "test-remove", label: "Remove the integration immediately", rationale: "The integration's role and impact have not yet been established.", nextStep: "Confirm ownership, dependency and configuration before proposing a controlled change." },
    ]},
    { id: "auth-log", name: "Authentication log pipeline", assetType: "Monitoring service", owner: "Security Operations", scope: "In-scope monitoring dependency", observedExposure: "Receives authentication events for alerting and review.", evidence: "Monitoring source map and alert record.", unknown: "Whether parsing or threshold changes contributed to the alert volume.", options: [
      { id: "log-rule", label: "Review parser, threshold and source changes", rationale: "A monitoring change can alter alert volume without changing the underlying authentication behaviour.", nextStep: "Compare the alert rule and ingestion metadata with the same time window in the source records." },
      { id: "log-suppress", label: "Suppress the alert rule", rationale: "Suppressing the signal before understanding it may hide a genuine issue.", nextStep: "Keep alerting intact while testing the rule against known benign and source-record examples." },
      { id: "log-assume", label: "Assume every alert reflects an attack", rationale: "An alert is a prompt for investigation, not a confirmed incident finding.", nextStep: "Document the rule's evidence and corroborate it with independent authentication records." },
    ]},
  ],
  "public-test-endpoint": [
    { id: "endpoint-stage", name: "Staging API gateway", assetType: "API gateway", owner: "Application Platform", scope: "In-scope staging service", observedExposure: "Observed route returned environment and version metadata.", evidence: "One captured response and the staging service catalogue.", unknown: "Whether the route is intended to be publicly reachable.", options: [
      { id: "stage-owner", label: "Confirm route ownership and intended audience", rationale: "The service owner and approved design define whether the observed reachability is expected.", nextStep: "Compare the exact response with the approved route contract and written scope." },
      { id: "stage-probe", label: "Probe adjacent routes for more information", rationale: "The approved scope covers the observed route only; expanding it without permission is not appropriate.", nextStep: "Use existing approved records and request explicit authorisation before any wider test." },
      { id: "stage-disable", label: "Recommend shutting down the whole gateway", rationale: "A single metadata observation does not establish that the entire gateway is unsafe.", nextStep: "Ask the owner to assess the specific field and route before proposing a scoped correction." },
    ]},
    { id: "endpoint-docs", name: "Public API documentation", assetType: "Documentation portal", owner: "Developer Experience", scope: "Public-facing service", observedExposure: "Documents approved API routes and version information.", evidence: "Published API documentation and release notes.", unknown: "Whether the observed metadata duplicates information already approved for publication.", options: [
      { id: "docs-compare", label: "Compare observed fields with published documentation", rationale: "This checks whether the response reveals anything beyond already approved public information.", nextStep: "Record field-level differences and ask the data owner to confirm classification." },
      { id: "docs-hide", label: "Remove all version references", rationale: "Version information may be intentionally published and should not be removed without an owner decision.", nextStep: "Classify the exact fields and agree any minimal documentation or response change." },
      { id: "docs-ignore", label: "Assume all documented data is harmless", rationale: "A field's presence in documentation does not automatically approve its exposure in every endpoint.", nextStep: "Verify the route's response contract separately from the documentation." },
    ]},
    { id: "endpoint-cdn", name: "Static asset delivery", assetType: "Content delivery", owner: "Web Operations", scope: "In-scope public delivery service", observedExposure: "Serves public static assets for the application.", evidence: "Service catalogue and approved web architecture.", unknown: "Whether any staging-only metadata is included in public asset manifests.", options: [
      { id: "cdn-manifest", label: "Review the approved asset manifest", rationale: "A manifest review can identify unintended staging references without scanning unrelated routes.", nextStep: "Compare the published manifest with the approved release artifact and report only specific mismatches." },
      { id: "cdn-scan", label: "Enumerate all public storage paths", rationale: "Broad enumeration is outside the stated scope and may expose unrelated information.", nextStep: "Limit review to approved manifests and request a separately authorised assessment if needed." },
      { id: "cdn-block", label: "Disable public asset delivery", rationale: "Public delivery is an intended service function and the evidence does not justify disabling it.", nextStep: "Keep normal delivery intact while checking the specific staging metadata concern." },
    ]},
    { id: "endpoint-registry", name: "Service ownership registry", assetType: "Governance record", owner: "Platform Governance", scope: "Internal record", observedExposure: "Lists service owners, environments and approved endpoints.", evidence: "Current service registry export supplied for the exercise.", unknown: "Whether the registry reflects the latest staging route exception.", options: [
      { id: "registry-update", label: "Ask the owner to reconcile the route with the registry", rationale: "An accurate ownership record helps establish the expected boundary and accountable decision-maker.", nextStep: "Record the owner-confirmed route, environment and exception status with a review date." },
      { id: "registry-trust", label: "Treat the registry as proof of deployed state", rationale: "A governance record describes intended ownership but may lag behind deployment.", nextStep: "Cross-check the record with the approved change and current owner confirmation." },
      { id: "registry-copy", label: "Share the full registry outside the review team", rationale: "The exercise needs only the relevant service entry; broad distribution is unnecessary.", nextStep: "Share the minimum relevant metadata with authorised reviewers only." },
    ]},
  ],
  "unexpected-data-export": [
    { id: "export-job", name: "Scheduled export worker", assetType: "Data workflow", owner: "Data Operations", scope: "In-scope internal job", observedExposure: "Generated an export larger than the recent baseline.", evidence: "Approved job schedule and run manifest.", unknown: "Whether a backfill or schedule change explains the volume.", options: [
      { id: "job-reconcile", label: "Reconcile the manifest with the approved job schedule", rationale: "This tests whether the workflow ran as expected before concluding that data was mishandled.", nextStep: "Compare the run identity, time window, categories and approved change record with the job owner." },
      { id: "job-stop", label: "Stop every scheduled export", rationale: "A single unexpected run does not establish that all export workflows are affected.", nextStep: "Assess the specific job and use a scoped pause only if the owner and evidence justify it." },
      { id: "job-delete", label: "Delete the output immediately", rationale: "Deletion before an authorised preservation decision may destroy evidence and disrupt recovery.", nextStep: "Follow the approved preservation and containment process before any change to the output." },
    ]},
    { id: "export-storage", name: "Approved internal storage", assetType: "Storage service", owner: "Cloud Platform", scope: "In-scope internal destination", observedExposure: "Receives output from the scheduled workflow.", evidence: "Destination configuration and storage ownership record.", unknown: "Whether the observed output path and access group match the approved workflow.", options: [
      { id: "storage-access", label: "Verify destination ownership and access policy", rationale: "An internal destination still needs a confirmed owner and appropriate access boundary.", nextStep: "Review minimum necessary access metadata and confirm the destination with Cloud Platform." },
      { id: "storage-copy", label: "Copy the complete export for offline review", rationale: "A second copy creates additional sensitive-data handling and retention obligations.", nextStep: "Start with the manifest and minimised audit metadata; request a controlled sample only if necessary." },
      { id: "storage-trust", label: "Assume internal storage is automatically approved", rationale: "Internal location alone does not establish that the path or access group is appropriate.", nextStep: "Compare the actual destination with the approved workflow and owner record." },
    ]},
    { id: "export-catalogue", name: "Data catalogue", assetType: "Data governance", owner: "Data Governance", scope: "Internal governance record", observedExposure: "Describes approved data categories and business purposes.", evidence: "Data catalogue entry and job specification.", unknown: "Whether the export contains categories beyond the documented purpose.", options: [
      { id: "catalogue-compare", label: "Compare manifest categories with the approved purpose", rationale: "A minimised category comparison can identify excess scope without duplicating the dataset.", nextStep: "Document only the mismatched categories and ask the data owner to approve or reject the scope." },
      { id: "catalogue-accept", label: "Accept the export because its destination is approved", rationale: "An approved destination does not make every data category necessary for the job.", nextStep: "Assess purpose limitation separately from destination approval." },
      { id: "catalogue-copy", label: "Collect all underlying records to understand the scope", rationale: "The manifest and catalogue should be reviewed first to minimise unnecessary personal-data handling.", nextStep: "Use the minimum metadata needed to establish the category and time-window mismatch." },
    ]},
    { id: "export-audit", name: "Storage audit trail", assetType: "Audit service", owner: "Security Operations", scope: "In-scope monitoring dependency", observedExposure: "Records service access and relevant storage events.", evidence: "Audit source map and workflow run timestamp.", unknown: "Whether downstream access occurred outside the approved service identity.", options: [
      { id: "audit-correlate", label: "Correlate the run identity with bounded access records", rationale: "A time-bounded correlation can establish whether the output was accessed and by which authorised identities.", nextStep: "Ask the owner to review the minimum necessary audit fields and document any unresolved identity mapping." },
      { id: "audit-accuse", label: "Assume a named user exfiltrated the data", rationale: "An access record alone may not establish who controlled a service identity or why access occurred.", nextStep: "Separate the recorded identity from attribution and seek owner corroboration." },
      { id: "audit-disable", label: "Disable audit collection to reduce noise", rationale: "Disabling evidence collection would reduce visibility during an active review.", nextStep: "Preserve the existing audit configuration and tune only after the investigation is understood." },
    ]},
  ],
};

export function getAttackSurfaceAssets(scenarioId: string): AttackSurfaceAsset[] {
  return assetsByScenario[scenarioId] ?? [];
}
