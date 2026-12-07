import type { GuardianPerspectiveScenario } from "./guardianPerspectiveLab";

export type BriefingAudience = "technical" | "leadership";

export function buildScenarioBriefing(
  scenario: GuardianPerspectiveScenario,
  audience: BriefingAudience,
): string {
  const proportionate = scenario.responseOptions.find((option) => option.posture === "proportionate")!;
  const status = "Review in progress. The current scenario does not confirm a successful compromise or external disclosure.";
  const nextUpdate = "Provide the next update after the affected scope, destination or session evidence has been checked, or sooner if new evidence changes the risk assessment.";

  if (audience === "leadership") {
    return [
      "# Leadership Situation Update",
      "",
      "> Fictional training scenario. This is not a report of a real incident.",
      "",
      "**Scenario:** " + scenario.title,
      "**Status:** " + status,
      "",
      "## What we know",
      ...scenario.knownFacts.slice(0, 3).map((fact) => "- " + fact),
      "",
      "## What remains unconfirmed",
      ...scenario.notEstablished.slice(0, 3).map((fact) => "- " + fact),
      "",
      "## Current response",
      proportionate.action,
      "",
      "## Escalation trigger",
      proportionate.reassessWhen,
      "",
      "## Next update",
      nextUpdate,
    ].join("\n");
  }

  return [
    "# Technical Investigation Update",
    "",
    "> Fictional training scenario. This is not a report of a real incident.",
    "",
    "**Scenario:** " + scenario.title,
    "**Status:** " + status,
    "",
    "## Situation summary",
    scenario.summary,
    "",
    "## Known facts",
    ...scenario.knownFacts.map((fact) => "- " + fact),
    "",
    "## Evidence timeline",
    ...scenario.timelineEvents.map((event) =>
      "- " + event.timeLabel + " — " + event.event + " (" + event.confidence + "; source: " + event.source + ")"
    ),
    "",
    "## Unresolved questions",
    ...scenario.timelineGaps.map((gap) => "- " + gap),
    "",
    "## Not established",
    ...scenario.notEstablished.map((fact) => "- " + fact),
    "",
    "## Current evidence-led actions",
    ...scenario.synthesis.map((step, index) => (index + 1) + ". " + step),
    "",
    "## Reassessment threshold",
    proportionate.reassessWhen,
    "",
    "## Next update",
    nextUpdate,
  ].join("\n");
}
