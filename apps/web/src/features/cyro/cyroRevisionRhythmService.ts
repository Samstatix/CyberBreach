import { supabase } from "../../lib/supabase";
import {
  DEFAULT_REVISION_RHYTHM_PREFERENCES,
  normalizeRevisionRhythmPreferences,
  type RevisionRhythmPreferences,
} from "./revisionRhythm";

export async function loadCyroRevisionRhythmPreferences(userId: string): Promise<RevisionRhythmPreferences> {
  if (!supabase) throw new Error("CYRO revision rhythm storage is not configured.");
  const { data, error } = await supabase
    .from("cyro_revision_rhythm_preferences")
    .select("daily_target, active_days_mask")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? normalizeRevisionRhythmPreferences(data) : DEFAULT_REVISION_RHYTHM_PREFERENCES;
}

export async function saveCyroRevisionRhythmPreferences(
  preferences: RevisionRhythmPreferences,
): Promise<void> {
  if (!supabase) throw new Error("CYRO revision rhythm storage is not configured.");
  const { error } = await supabase.rpc("save_cyro_revision_rhythm_preferences", {
    p_daily_target: preferences.dailyTarget,
    p_active_days_mask: preferences.activeDaysMask,
  });
  if (error) throw error;
}
