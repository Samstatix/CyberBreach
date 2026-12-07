import { supabase } from "../../lib/supabase";
import {
  normalizeRevisionCard,
  type RevisionCard,
  type RevisionRating,
} from "./revisionScheduler";

export async function loadCyroRevisionCards(userId: string): Promise<RevisionCard[]> {
  if (!supabase) throw new Error("CYRO revision storage is not configured.");
  const { data, error } = await supabase
    .from("cyro_revision_cards")
    .select("lesson_id, due_at, interval_days, ease_factor, repetitions, lapses, last_reviewed_at, last_rating, status, created_at, updated_at")
    .eq("user_id", userId)
    .order("due_at", { ascending: true })
    .limit(200);
  if (error) throw error;
  return (data ?? []).flatMap((row) => {
    const card = normalizeRevisionCard(row);
    return card ? [card] : [];
  });
}

export async function addCyroRevisionCard(lessonId: string): Promise<void> {
  if (!supabase) throw new Error("CYRO revision storage is not configured.");
  const { error } = await supabase.rpc("add_cyro_revision", { p_lesson_id: lessonId });
  if (error) throw error;
}

export async function recordCyroRevisionReview(lessonId: string, rating: RevisionRating): Promise<void> {
  if (!supabase) throw new Error("CYRO revision storage is not configured.");
  const { error } = await supabase.rpc("record_cyro_revision_review", {
    p_lesson_id: lessonId,
    p_rating: rating,
  });
  if (error) throw error;
}

export async function setCyroRevisionPaused(lessonId: string, paused: boolean): Promise<void> {
  if (!supabase) throw new Error("CYRO revision storage is not configured.");
  const { error } = await supabase.rpc("set_cyro_revision_paused", {
    p_lesson_id: lessonId,
    p_paused: paused,
  });
  if (error) throw error;
}

export async function removeCyroRevisionCard(lessonId: string): Promise<void> {
  if (!supabase) throw new Error("CYRO revision storage is not configured.");
  const { error } = await supabase.rpc("remove_cyro_revision", { p_lesson_id: lessonId });
  if (error) throw error;
}
