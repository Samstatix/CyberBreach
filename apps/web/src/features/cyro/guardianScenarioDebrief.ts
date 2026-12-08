import type { GuardianPerspectiveScenario } from "./guardianPerspectiveLab";
import { getScenarioHypotheses } from "./investigationHypotheses";

const postureLabels = {
  proportionate: "Proportionate with current evidence",
  premature: "Potentially premature or too broad",
  insufficient: "Insufficiently protective",
} as const;

const classificationLabels = {
  observed: "Observed fact",
  inference: "Inference",
  "not-established": "Not established",
} as const;

export function buildGuardianScenarioDebrief(scenario: GuardianPerspectiveScenario): string {
  const perspectiveSections = [
    { name: "AEGIS / SENTINEL", perspective: scenario.perspectives.sentinel },
    { name: "VEX / PHANTOM", perspective: scenario.perspectives.phantom },
    { name: "NULL / ROGUE", perspective: scenario.perspectives.rogue },
  ].map(({ name, perspective }) => [
    "### " + name,
    "- Focus: " + perspective.focus,
    "- First question: " + perspective.firstQuestion,
    "- Safe next step: " + perspective.safeNextStep,
    "- Possible blind spot: " + perspective.blindSpot,
  ].join("\n"));

  return [
    "# CyberBreach Scenario Debrief",
    "",
    "> Hypothetical learning exercise. This is not a report of a real incident or an instruction to act on a live system.",
    "",
    "## Scenario",
    "**" + scenario.title + "**",
    scenario.summary,
    "",
    "## Known facts",
    ...scenario.knownFacts.map((fact) => "- " + fact),
    "",
    "## Not established",
    ...scenario.notEstablished.map((fact) => "- " + fact),
    "",
    "## Evidence timeline",
    ...scenario.timelineEvents.map((event) =>
      "- " + event.timeLabel + " — " + event.event + " (" + event.confidence + "; source: " + event.source + ")"
    ),
    "",
    "## Investigation gaps",
    ...scenario.timelineGaps.map((gap) => "- " + gap),
    "",
    "## Evidence source review",
    ...scenario.evidenceSources.map((source) =>
      "- **" + source.sourceName + " (" + source.provenance + ")**" +
      "\n  - Supports: " + source.whatItSupports +
      "\n  - Does not prove: " + source.whatItDoesNotProve +
      "\n  - Corroboration: " + source.corroborationCheck
    ),
    "",
    "## Evidence preservation plan",
    ...scenario.preservationPlan.map((step, index) =>
      (index + 1) + ". " + step.label +
      "\n  - Why it matters: " + step.rationale +
      "\n  - Caution: " + step.caution
    ),
    "",
    "## Investigation hypotheses",
    ...getScenarioHypotheses(scenario.id).map((item, index) =>
      (index + 1) + ". **" + item.title + "**" +
      "\\n  - Supporting context: " + item.supportingEvidence +
      "\\n  - Alternative explanation: " + item.alternativeExplanation +
      "\\n  - Evidence that could challenge it: " + item.disconfirmingEvidence +
      "\\n  - Next authorised validation: " + item.nextValidation
    ),
    "",
    "## Guardian perspectives",
    ...perspectiveSections.flatMap((section) => [section, ""]),
    "## Evidence classification",
    ...scenario.evidenceStatements.map((item) =>
      "- **" + classificationLabels[item.classification] + ":** " + item.statement + "\n  - " + item.explanation
    ),
    "",
    "## Response trade-offs",
    ...scenario.responseOptions.map((option) =>
      "- **" + option.label + " — " + postureLabels[option.posture] + "**\n  - Action: " + option.action +
      "\n  - Rationale: " + option.rationale +
      "\n  - Reassess when: " + option.reassessWhen +
      "\n  - Simulated next beat: " + option.simulatedOutcome +
      "\n  - New evidence in this branch: " + option.newEvidence +
      "\n  - Next question: " + option.nextQuestion
    ),
    "",
    "## Balanced next steps",
    ...scenario.synthesis.map((step, index) => (index + 1) + ". " + step),
    "",
    "## Reflection",
    scenario.reflectionPrompt,
    "",
    "---",
    "Generated locally by the CyberBreach learning workspace. No learner answers or personal notes are included.",
  ].join("\n");
}
