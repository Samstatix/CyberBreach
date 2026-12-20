import type { EvidenceEvent } from "./investigationEngine";

export type MitreCandidate = {
  techniqueId: string;
  techniqueName: string;
  tactic: string;
  reference: string;
  status: "candidate_for_review";
  evidenceIds: string[];
  rationale: string;
  requiredCorroboration: string[];
  caveat: string;
};

const TECHNIQUES = {
  validAccounts: {
    techniqueId: "T1078",
    techniqueName: "Valid Accounts",
    tactic: "Initial Access, Persistence, Privilege Escalation, Defense Evasion",
    reference: "https://attack.mitre.org/techniques/T1078/"
  },
  accountManipulation: {
    techniqueId: "T1098",
    techniqueName: "Account Manipulation",
    tactic: "Persistence, Privilege Escalation",
    reference: "https://attack.mitre.org/techniques/T1098/"
  }
} as const;

/** Conservative evidence-linked ATT&CK leads, never detections or verdicts. */
export function mapMitreCandidates(events: EvidenceEvent[]): MitreCandidate[] {
  const validAccountEvents = events.filter(event =>
    event.action.toLowerCase() === "signin" && event.outcome.toLowerCase() === "allowed"
  );
  const accountChangeEvents = events.filter(event =>
    event.action.toLowerCase() === "grant" && event.outcome.toLowerCase() === "allowed"
  );
  const candidates: MitreCandidate[] = [];

  if (validAccountEvents.length) candidates.push({
    ...TECHNIQUES.validAccounts,
    status: "candidate_for_review",
    evidenceIds: validAccountEvents.map(event => event.id),
    rationale: "The records show successful sign-in events. This behavior may be relevant when investigating possible use of valid accounts, but successful authentication is common in legitimate activity.",
    requiredCorroboration: [
      "Confirm whether the account owner recognises the session.",
      "Review device, source network, MFA and session context.",
      "Check identity-provider risk signals and approved access patterns."
    ],
    caveat: "A successful sign-in does not establish misuse, attacker access or malicious intent."
  });

  if (accountChangeEvents.length) candidates.push({
    ...TECHNIQUES.accountManipulation,
    status: "candidate_for_review",
    evidenceIds: accountChangeEvents.map(event => event.id),
    rationale: "The records show successful permission-grant operations. Account or permission changes may be relevant to Account Manipulation analysis, subject to the actual identity platform and change semantics.",
    requiredCorroboration: [
      "Identify the exact permission, role or account attribute changed.",
      "Compare the operation with an approved change request and actor authorization.",
      "Verify effective permissions and review subsequent use."
    ],
    caveat: "A generic grant event does not identify a specific ATT&CK sub-technique or prove an unauthorized change."
  });

  return candidates.sort((a, b) => a.techniqueId.localeCompare(b.techniqueId));
}
