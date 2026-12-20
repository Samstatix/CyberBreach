import { detectionRules, type DetectionRule } from "./investigationDetection";
import type { MitreCandidate } from "./investigationMitre";

export type CoverageStatus = "partial" | "gap";
export type TechniqueCoverage = {
  techniqueId: string;
  techniqueName: string;
  tactic: string;
  status: CoverageStatus;
  relatedRuleIds: string[];
  observedCandidateCount: number;
  explanation: string;
  nextValidation: string[];
};
export type RuleCoverage = {
  ruleId: string;
  ruleName: string;
  mappingStatus: "mapped" | "not_mapped";
  techniqueIds: string[];
  explanation: string;
};
export type DetectionCoverageReport = {
  techniqueCoverage: TechniqueCoverage[];
  ruleCoverage: RuleCoverage[];
  summary: {
    techniquesReviewed: number;
    partialTechniques: number;
    techniqueGaps: number;
    rulesReviewed: number;
    mappedRules: number;
    unmappedRules: number;
    candidateReferences: number;
  };
  limitations: string[];
};

type TechniqueDefinition = Omit<TechniqueCoverage, "status" | "observedCandidateCount"> & {
  status: CoverageStatus;
};

const TECHNIQUE_CATALOG: TechniqueDefinition[] = [
  {
    techniqueId: "T1078",
    techniqueName: "Valid Accounts",
    tactic: "Initial Access, Persistence, Privilege Escalation, Defense Evasion",
    status: "gap",
    relatedRuleIds: [],
    explanation: "The current evidence mapper can surface successful sign-ins as an ATT&CK review candidate, but no detection rule establishes suspicious or unauthorized valid-account use.",
    nextValidation: [
      "Add identity-provider context such as MFA outcome, device identity, source network and sign-in risk.",
      "Define approved access baselines and test legitimate travel, service accounts and automation.",
      "Create a rule only after the source fields and expected behavior are validated."
    ]
  },
  {
    techniqueId: "T1098",
    techniqueName: "Account Manipulation",
    tactic: "Persistence, Privilege Escalation",
    status: "partial",
    relatedRuleIds: ["CB-DET-003"],
    explanation: "A generic successful permission-grant rule surfaces change activity for review, but does not identify the changed account attribute or prove an unauthorized modification.",
    nextValidation: [
      "Normalize the exact role, group, credential or account attribute changed.",
      "Correlate the event with change approval and the actor's authorization.",
      "Test distinct legitimate and unauthorized change scenarios before claiming technique-level detection."
    ]
  }
];

const RULE_COVERAGE: Record<string, { techniqueIds: string[]; explanation: string }> = {
  "CB-DET-001": {
    techniqueIds: [],
    explanation: "Repeated denied sign-ins are a useful identity signal, but denied authentication alone does not establish a specific ATT&CK technique."
  },
  "CB-DET-002": {
    techniqueIds: [],
    explanation: "Repeated denied reads indicate authorization friction or probing hypotheses; denial records do not establish data access or a specific ATT&CK technique."
  },
  "CB-DET-003": {
    techniqueIds: ["T1098"],
    explanation: "Permission-grant activity is related to account manipulation review, but the current generic event is only partial coverage."
  }
};

export function buildDetectionCoverageReport(
  rules: DetectionRule[] = detectionRules,
  candidates: MitreCandidate[] = []
): DetectionCoverageReport {
  const ruleIds = new Set<string>();
  for (const rule of rules) {
    if (!rule.id || ruleIds.has(rule.id)) throw new Error("Coverage input contains duplicate or empty rule IDs");
    ruleIds.add(rule.id);
  }
  const candidateCounts = new Map<string, number>();
  for (const candidate of candidates) {
    if (!candidate.techniqueId || !Array.isArray(candidate.evidenceIds)) {
      throw new Error("Coverage input contains an invalid ATT&CK candidate");
    }
    candidateCounts.set(candidate.techniqueId, (candidateCounts.get(candidate.techniqueId) ?? 0) + 1);
  }
  const techniqueCoverage = TECHNIQUE_CATALOG.map(item => {
    const relatedRuleIds = item.relatedRuleIds.filter(id => ruleIds.has(id));
    const status: CoverageStatus = relatedRuleIds.length === 0 ? "gap" : item.status;
    return {
      ...item,
      status,
      relatedRuleIds,
      observedCandidateCount: candidateCounts.get(item.techniqueId) ?? 0
    };
  });
  const ruleCoverage = rules.map(rule => {
    const mapping = RULE_COVERAGE[rule.id];
    const techniqueIds = (mapping?.techniqueIds ?? []).filter(id =>
      techniqueCoverage.some(item => item.techniqueId === id)
    );
    return {
      ruleId: rule.id,
      ruleName: rule.name,
      mappingStatus: techniqueIds.length ? "mapped" as const : "not_mapped" as const,
      techniqueIds,
      explanation: mapping?.explanation ?? "No reviewed ATT&CK mapping is defined for this rule. Do not infer coverage from name similarity."
    };
  });
  const partialTechniques = techniqueCoverage.filter(item => item.status === "partial").length;
  const techniqueGaps = techniqueCoverage.filter(item => item.status === "gap").length;
  const mappedRules = ruleCoverage.filter(item => item.mappingStatus === "mapped").length;
  return {
    techniqueCoverage,
    ruleCoverage,
    summary: {
      techniquesReviewed: techniqueCoverage.length,
      partialTechniques,
      techniqueGaps,
      rulesReviewed: ruleCoverage.length,
      mappedRules,
      unmappedRules: ruleCoverage.length - mappedRules,
      candidateReferences: candidates.length
    },
    limitations: [
      "This is a reviewed starter catalog, not a complete MITRE ATT&CK coverage assessment.",
      "A related rule is not automatically an effective technique detection; partial means the rule is only a broad review signal.",
      "ATT&CK candidates are evidence-linked leads, not confirmed techniques or proof of adversary behavior.",
      "Unmapped rules may still be operationally useful; they are simply not assigned technique coverage.",
      "Coverage is limited to the techniques and rules explicitly listed in this report."
    ]
  };
}
