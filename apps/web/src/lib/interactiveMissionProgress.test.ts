import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { practicalMissions } from "../features/labs/interactiveMissions";
import { getGuestProgress } from "../features/progression/progressionService";
import {
  getCompletedInteractiveMissionIds, markInteractiveMissionComplete, resetInteractiveMissionProgress,
} from "./interactiveMissionProgress";

const storage = new Map<string, string>();
const browserWindow = {
  localStorage: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => { storage.set(key, value); },
    removeItem: (key: string) => { storage.delete(key); },
  },
  dispatchEvent: () => true,
} as unknown as Window;

describe("guided practice room progress", () => {
  beforeEach(() => {
    storage.clear();
    vi.stubGlobal("window", browserWindow);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("starts with no completed rooms", () => {
    expect(getCompletedInteractiveMissionIds()).toEqual([]);
  });

  it("stores a room completion once and returns rooms in catalogue order", () => {
    markInteractiveMissionComplete("cloud");
    markInteractiveMissionComplete("linux");
    markInteractiveMissionComplete("cloud");
    expect(getCompletedInteractiveMissionIds()).toEqual(["linux", "cloud"]);
  });

  it("ignores unknown or malformed values from browser storage", () => {
    storage.set("cyberbreach.practice-missions.completed.v1", JSON.stringify(["cloud", "not-a-room", 42]));
    expect(getCompletedInteractiveMissionIds()).toEqual(["cloud"]);
    storage.set("cyberbreach.practice-missions.completed.v1", "{broken");
    expect(getCompletedInteractiveMissionIds()).toEqual([]);
  });

  it("resets only the selected room and clears an empty record", () => {
    markInteractiveMissionComplete("cloud");
    markInteractiveMissionComplete("identity");
    expect(resetInteractiveMissionProgress("cloud")).toEqual(["identity"]);
    expect(resetInteractiveMissionProgress("identity")).toEqual([]);
    expect(storage.get("cyberbreach.practice-missions.completed.v1")).toBeUndefined();
  });

  it("keeps every stored identifier within the current mission catalogue", () => {
    const completed = markInteractiveMissionComplete("incident-response");
    expect(completed.every((id) => practicalMissions.some((mission) => mission.id === id))).toBe(true);
  });

  it("tracks practice milestones without awarding XP", () => {
    const before = getGuestProgress();
    markInteractiveMissionComplete("cloud");
    const after = getGuestProgress();
    expect(after.practiceRoomsCompleted).toBe(1);
    expect(after.completedInteractiveMissionIds).toEqual(["cloud"]);
    expect(after.totalXp).toBe(before.totalXp);
  });
});
