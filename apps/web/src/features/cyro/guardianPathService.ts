import { supabase } from "../../lib/supabase";
import { isGuardianMentorPath } from "./guardianMentorLenses";
import type { CyberBreachFactionId } from "../story/cyberBreachLore";

export async function loadMyGuardianLearningPath(): Promise<CyberBreachFactionId | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("get_my_onboarding_state");
  if (error) throw error;
  const path = (data as { preferred_path?: unknown } | null)?.preferred_path;
  return isGuardianMentorPath(path) ? path : null;
}
