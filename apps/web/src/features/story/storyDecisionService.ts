import { supabase } from "../../lib/supabase";
import { findStoryDecision, findStoryDecisionById } from "./storyDecisions";

export type StoryReflectionRecord = {
  campaignId: string;
  decisionId: string;
  selectedChoiceId: string;
  revisionCount: number;
  createdAt: string;
  updatedAt: string;
};

export type StoryReflectionSnapshot = {
  records: StoryReflectionRecord[];
  synced: boolean;
  warning: string;
};

const LOCAL_KEY = "cyberbreach.story-reflections.v1.guest";
export const STORY_REFLECTIONS_UPDATED_EVENT = "cyberbreach:story-reflections-updated";

function normalizeRecords(value: unknown): StoryReflectionRecord[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const raw = item as Record<string, unknown>;
    const campaignId = typeof raw.campaign_id === "string" ? raw.campaign_id : typeof raw.campaignId === "string" ? raw.campaignId : "";
    const decisionId = typeof raw.decision_id === "string" ? raw.decision_id : typeof raw.decisionId === "string" ? raw.decisionId : "";
    const selectedChoiceId = typeof raw.selected_choice_id === "string" ? raw.selected_choice_id : typeof raw.selectedChoiceId === "string" ? raw.selectedChoiceId : "";
    const definition = findStoryDecisionById(decisionId);
    if (!definition || definition.campaignId !== campaignId || !definition.choices.some((choice) => choice.id === selectedChoiceId)) return [];
    return [{
      campaignId,
      decisionId,
      selectedChoiceId,
      revisionCount: Math.max(1, Number(raw.revision_count ?? raw.revisionCount ?? 1) || 1),
      createdAt: String(raw.created_at ?? raw.createdAt ?? ""),
      updatedAt: String(raw.updated_at ?? raw.updatedAt ?? ""),
    }];
  });
}

function readLocalRecords(): StoryReflectionRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return normalizeRecords(parsed);
  } catch {
    return [];
  }
}

function writeLocalRecords(records: StoryReflectionRecord[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(records));
}

function notifyUpdated() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(STORY_REFLECTIONS_UPDATED_EVENT));
}

export async function loadStoryReflections(userId?: string): Promise<StoryReflectionSnapshot> {
  if (!userId) return { records: readLocalRecords(), synced: false, warning: "" };
  if (!supabase) {
    return { records: [], synced: false, warning: "Account services are unavailable. Your story choices could not be synchronized." };
  }
  try {
    const { data, error } = await supabase.rpc("get_my_story_reflections");
    if (error) throw error;
    const payload = data as { decisions?: unknown } | null;
    return { records: normalizeRecords(payload?.decisions), synced: true, warning: "" };
  } catch (error) {
    return {
      records: [],
      synced: false,
      warning: error instanceof Error ? error.message : "Your story choices could not be loaded.",
    };
  }
}

export async function saveStoryReflection(
  userId: string | undefined,
  campaignId: string,
  decisionId: string,
  choiceId: string,
): Promise<StoryReflectionRecord> {
  const definition = findStoryDecisionById(decisionId);
  if (!definition || definition.campaignId !== campaignId || !definition.choices.some((choice) => choice.id === choiceId)) {
    throw new Error("That story choice is not available.");
  }

  if (userId) {
    if (!supabase) throw new Error("Account services are unavailable. Your choice was not saved.");
    const { data, error } = await supabase.rpc("save_my_story_reflection", {
      p_campaign_id: campaignId,
      p_decision_id: decisionId,
      p_choice_id: choiceId,
    });
    if (error) throw new Error(error.message);
    const payload = data as Record<string, unknown> | null;
    const record = normalizeRecords(payload ? [payload] : [])[0];
    if (!record) throw new Error("The story service returned an unexpected response.");
    notifyUpdated();
    return record;
  }

  const records = readLocalRecords();
  const previous = records.find((record) => record.decisionId === decisionId);
  const now = new Date().toISOString();
  const next: StoryReflectionRecord = {
    campaignId,
    decisionId,
    selectedChoiceId: choiceId,
    revisionCount: previous ? previous.revisionCount + (previous.selectedChoiceId === choiceId ? 0 : 1) : 1,
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
  };
  writeLocalRecords([...records.filter((record) => record.decisionId !== decisionId), next]);
  notifyUpdated();
  return next;
}
