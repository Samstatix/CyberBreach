import { campaignCatalog } from "../campaigns/campaignCatalog";
import type { CyberBreachFactionId } from "./cyberBreachLore";
import { storyDecisionCatalog } from "./storyDecisions";
import type { StoryReflectionRecord } from "./storyDecisionService";

export const convergenceDecisionIds = ["convergence-01", "convergence-02", "convergence-03"] as const;

export function getConvergenceState(
  preferredPath: CyberBreachFactionId | null,
  completedStepIds: string[],
  reflections: StoryReflectionRecord[],
) {
  const campaign = preferredPath
    ? campaignCatalog.find((item) => item.path.toLowerCase() === preferredPath)
    : undefined;
  const completed = new Set(completedStepIds);
  const routeCompleted = Boolean(campaign && campaign.chapters.every((chapter) => completed.has(chapter.id)));
  const savedIds = new Set(reflections.map((record) => record.decisionId));
  const decisions = convergenceDecisionIds.map((id) => storyDecisionCatalog.find((decision) => decision.id === id)!).filter(Boolean);
  const completedDecisionCount = convergenceDecisionIds.filter((id) => savedIds.has(id)).length;
  return {
    campaign,
    routeCompleted,
    completedDecisionCount,
    totalDecisions: convergenceDecisionIds.length,
    decisions,
    unlockedDecisionIds: convergenceDecisionIds.filter((id, index) => index === 0 || savedIds.has(convergenceDecisionIds[index - 1])),
    complete: routeCompleted && completedDecisionCount === convergenceDecisionIds.length,
  };
}
