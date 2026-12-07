import { campaignCatalog } from "../campaigns/campaignCatalog";
import { guardianProfiles, type CyberBreachFactionId } from "./cyberBreachLore";
import { findStoryChoice, findStoryDecision } from "./storyDecisions";
import type { StoryReflectionRecord } from "./storyDecisionService";

export function getPersonalStoryBriefing(
  preferredPath: CyberBreachFactionId | null,
  completedStepIds: string[],
  reflections: StoryReflectionRecord[],
) {
  if (!preferredPath) {
    return { guardian: null, campaign: null, completedCount: 0, totalCount: 0, nextChapter: null, reflection: null, progressPercent: 0 };
  }

  const guardian = guardianProfiles[preferredPath];
  const campaign = campaignCatalog.find((item) => item.path.toLowerCase() === preferredPath);
  if (!campaign) {
    return { guardian, campaign: null, completedCount: 0, totalCount: 0, nextChapter: null, reflection: null, progressPercent: 0 };
  }

  const completed = new Set(completedStepIds);
  const completedCount = campaign.chapters.filter((chapter) => completed.has(chapter.id)).length;
  const nextChapter = campaign.chapters.find((chapter) => !completed.has(chapter.id)) ?? null;
  const decision = findStoryDecision(campaign.id);
  const record = decision ? reflections.find((item) => item.decisionId === decision.id) ?? null : null;
  const selectedChoice = record && decision ? findStoryChoice(decision.id, record.selectedChoiceId) : undefined;
  const reflection = record && selectedChoice && decision ? {
    title: decision.title,
    choiceTitle: selectedChoice.title,
    description: selectedChoice.description,
    thread: selectedChoice.thread,
    updatedAt: record.updatedAt,
  } : null;

  return {
    guardian,
    campaign,
    completedCount,
    totalCount: campaign.chapters.length,
    nextChapter,
    reflection,
    progressPercent: campaign.chapters.length ? Math.round(completedCount / campaign.chapters.length * 100) : 0,
  };
}
