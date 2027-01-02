import { practicalMissions, type PracticalMissionId } from "../features/labs/interactiveMissions";
import { notifyProgressUpdated } from "./progressionEvents";

const STORAGE_KEY = "cyberbreach.practice-missions.completed.v1";
const knownMissionIds = new Set<string>(practicalMissions.map((mission) => mission.id));

/**
 * Guided room completion is a practice milestone, not a scored assessment.
 * It is deliberately stored in this browser only and never awards XP.
 */
export function getCompletedInteractiveMissionIds(): PracticalMissionId[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const saved = new Set(parsed.filter((value): value is string =>
      typeof value === "string" && knownMissionIds.has(value)
    ));
    return practicalMissions
      .filter((mission) => saved.has(mission.id))
      .map((mission) => mission.id);
  } catch {
    return [];
  }
}

export function markInteractiveMissionComplete(missionId: PracticalMissionId): PracticalMissionId[] {
  if (!knownMissionIds.has(missionId)) return getCompletedInteractiveMissionIds();
  const completed = new Set(getCompletedInteractiveMissionIds());
  completed.add(missionId);
  const next = practicalMissions
    .filter((mission) => completed.has(mission.id))
    .map((mission) => mission.id);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // The current room remains usable if browser storage is unavailable.
    }
  }
  notifyProgressUpdated();
  return next;
}

export function resetInteractiveMissionProgress(missionId: PracticalMissionId): PracticalMissionId[] {
  const completed = new Set(getCompletedInteractiveMissionIds());
  completed.delete(missionId);
  const next = practicalMissions
    .filter((mission) => completed.has(mission.id))
    .map((mission) => mission.id);
  if (typeof window !== "undefined") {
    try {
      if (next.length > 0) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Resetting the current room remains possible if browser storage is unavailable.
    }
  }
  notifyProgressUpdated();
  return next;
}
