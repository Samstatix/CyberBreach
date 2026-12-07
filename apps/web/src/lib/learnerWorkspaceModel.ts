import { parseStoryDecisionRecords, type StoryDecisionRecord } from "../features/story/storyDecisions";
import { validateReviewedEvidence, type InvestigationReviewRecord } from "../features/story/investigationEvidence";
import { validateTeamTaskRecords, type TeamTaskRecord } from "../features/story/teamOperations";
import { validateCapstoneRecords, type CapstoneRecord } from "../features/story/finalCampaign";

export type LearnerWorkspaceKey =
  | "story_decisions"
  | "investigation_reviews"
  | "team_operations"
  | "final_campaign";

function newestByTimestamp<T>(
  local: T[],
  remote: T[],
  keyOf: (item: T) => string,
  timestampOf: (item: T) => string | undefined,
): T[] {
  const latest = new Map<string, T>();
  for (const item of [...remote, ...local]) {
    const key = keyOf(item);
    const existing = latest.get(key);
    const nextTime = Date.parse(timestampOf(item) ?? "");
    const existingTime = existing ? Date.parse(timestampOf(existing) ?? "") : 0;
    if (!existing || (Number.isFinite(nextTime) ? nextTime : 0) >= (Number.isFinite(existingTime) ? existingTime : 0)) {
      latest.set(key, item);
    }
  }
  return [...latest.values()];
}

export function mergeStoryDecisionRecords(local: unknown, remote: unknown): StoryDecisionRecord[] {
  const localRecords = parseStoryDecisionRecords(local);
  const remoteRecords = parseStoryDecisionRecords(remote);
  return parseStoryDecisionRecords(newestByTimestamp(
    localRecords,
    remoteRecords,
    (item) => item.decisionId,
    (item) => item.decidedAt,
  ));
}

export function mergeInvestigationReviewRecords(local: unknown, remote: unknown): InvestigationReviewRecord[] {
  const localRecords = validateReviewedEvidence(local);
  const remoteRecords = validateReviewedEvidence(remote);
  return validateReviewedEvidence(newestByTimestamp(
    localRecords,
    remoteRecords,
    (item) => item.evidenceId,
    (item) => item.updatedAt,
  ));
}

export function mergeTeamOperationsRecords(local: unknown, remote: unknown): TeamTaskRecord[] {
  const localRecords = validateTeamTaskRecords(local);
  const remoteRecords = validateTeamTaskRecords(remote);
  return validateTeamTaskRecords(newestByTimestamp(
    localRecords,
    remoteRecords,
    (item) => item.taskId,
    (item) => item.updatedAt,
  ));
}

export function mergeFinalCampaignRecords(local: unknown, remote: unknown): CapstoneRecord[] {
  const localRecords = validateCapstoneRecords(local);
  const remoteRecords = validateCapstoneRecords(remote);
  return validateCapstoneRecords(newestByTimestamp(
    localRecords,
    remoteRecords,
    (item) => item.stageId,
    (item) => item.updatedAt,
  ));
}

export function mergeLearnerWorkspacePayload<T>(
  workspaceKey: LearnerWorkspaceKey,
  local: T,
  remote: unknown,
  validate: (value: unknown) => T,
): T {
  switch (workspaceKey) {
    case "story_decisions":
      return mergeStoryDecisionRecords(local, remote) as T;
    case "investigation_reviews":
      return mergeInvestigationReviewRecords(local, remote) as T;
    case "team_operations":
      return mergeTeamOperationsRecords(local, remote) as T;
    case "final_campaign":
      return mergeFinalCampaignRecords(local, remote) as T;
    default:
      return validate(local);
  }
}
