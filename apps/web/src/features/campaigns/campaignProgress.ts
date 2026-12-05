import { notifyProgressUpdated } from "../../lib/progressionEvents";
import { supabase } from "../../lib/supabase";

export type CampaignProgressSnapshot = {
  completedStepIds: string[];
  synced: boolean;
  warning: string;
};

export type CampaignDecisionResult = {
  correct: boolean;
  completed: boolean;
  alreadyCompleted: boolean;
  xpAwarded: number;
  message: string;
};

function toStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? [...new Set(value.filter((item): item is string => typeof item === "string"))]
    : [];
}

export async function loadCampaignProgress(userId?: string): Promise<CampaignProgressSnapshot> {
  if (!userId) return { completedStepIds: [], synced: false, warning: "" };
  if (!supabase) {
    return {
      completedStepIds: [],
      synced: false,
      warning: "Account services are not configured. Campaign progress cannot be synchronized.",
    };
  }

  const client = supabase;
  try {
    const { data, error } = await client.rpc("get_my_campaign_progress");
    if (error) {
      return { completedStepIds: [], synced: false, warning: error.message };
    }
    const payload = data as { completed_step_ids?: unknown } | null;
    return {
      completedStepIds: toStringArray(payload?.completed_step_ids),
      synced: true,
      warning: "",
    };
  } catch {
    return {
      completedStepIds: [],
      synced: false,
      warning: "Campaign progress could not be loaded. Refresh the page to try again.",
    };
  }
}

export async function submitCampaignDecision(
  userId: string | undefined,
  stepId: string,
  choiceId: string,
): Promise<CampaignDecisionResult> {
  if (!userId) throw new Error("Create a free CyberBreach account to submit campaign decisions and save your progress.");
  if (!supabase) throw new Error("Account services are not configured. Your decision was not submitted.");

  const { data, error } = await supabase.rpc("complete_campaign_step", {
    p_step_id: stepId,
    p_choice_id: choiceId,
  });
  if (error) throw new Error(error.message);

  const result = data as {
    correct?: boolean;
    completed?: boolean;
    already_completed?: boolean;
    xp_awarded?: number;
    message?: string;
  } | null;

  if (!result || typeof result.correct !== "boolean" || typeof result.completed !== "boolean") {
    throw new Error("The campaign service returned an unexpected response. Your progress was not changed.");
  }

  const normalized: CampaignDecisionResult = {
    correct: result.correct,
    completed: result.completed,
    alreadyCompleted: Boolean(result.already_completed),
    xpAwarded: Number(result.xp_awarded ?? 0),
    message: String(result.message ?? ""),
  };

  if (normalized.correct && normalized.completed) notifyProgressUpdated();
  return normalized;
}
