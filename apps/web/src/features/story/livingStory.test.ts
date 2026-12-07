import { describe, expect, it } from "vitest";
import type { PlayerProgress } from "../progression/progressionService";
import { getLivingStory } from "./livingStory";

const emptyProgress: Pick<PlayerProgress, "lessonsCompleted" | "challengesSolved" | "missionsCompleted" | "practiceRoomsCompleted" | "labTasksCompleted"> = {
  lessonsCompleted: 0,
  challengesSolved: 0,
  missionsCompleted: 0,
  practiceRoomsCompleted: 0,
  labTasksCompleted: 0,
};

describe("evidence-driven living story", () => {
  it("makes the shared Protocol prologue available without inventing completed activity", () => {
    const story = getLivingStory(emptyProgress);

    expect(story.chapters[0].id).toBe("protocol-primer");
    expect(story.chapters[0].unlocked).toBe(true);
    expect(story.storyFragmentsUnlocked).toBe(0);
    expect(story.completionPercent).toBe(0);
    expect(story.nextChapter?.id).toBe("first-signal");
  });

  it("unlocks the first signal only after an Academy lesson is recorded", () => {
    const before = getLivingStory(emptyProgress);
    const after = getLivingStory({ ...emptyProgress, lessonsCompleted: 1 });

    expect(before.chapters.find((chapter) => chapter.id === "first-signal")?.unlocked).toBe(false);
    expect(after.chapters.find((chapter) => chapter.id === "first-signal")?.unlocked).toBe(true);
    expect(after.chapters.find((chapter) => chapter.id === "evidence-trail")?.unlocked).toBe(false);
  });

  it.each([
    ["an Operations mission", { missionsCompleted: 1 }],
    ["a browser lab task", { labTasksCompleted: 1 }],
    ["a guided practice room", { practiceRoomsCompleted: 1 }],
  ])("accepts %s as a real hands-on evidence source", (_label, activity) => {
    const story = getLivingStory({ ...emptyProgress, ...activity });
    expect(story.chapters.find((chapter) => chapter.id === "evidence-trail")?.unlocked).toBe(true);
  });

  it("unlocks the fracture record only after a CTF challenge is solved", () => {
    const story = getLivingStory({ ...emptyProgress, challengesSolved: 1 });
    expect(story.chapters.find((chapter) => chapter.id === "fracture-record")?.unlocked).toBe(true);
  });

  it("requires evidence from all three learning domains before revealing the shared pattern", () => {
    const lessonOnly = getLivingStory({ ...emptyProgress, lessonsCompleted: 5 });
    const lessonAndChallenge = getLivingStory({ ...emptyProgress, lessonsCompleted: 5, challengesSolved: 2 });
    const allDomains = getLivingStory({
      ...emptyProgress,
      lessonsCompleted: 3,
      challengesSolved: 1,
      labTasksCompleted: 1,
    });

    expect(lessonOnly.chapters.find((chapter) => chapter.id === "three-angles")?.unlocked).toBe(false);
    expect(lessonAndChallenge.chapters.find((chapter) => chapter.id === "three-angles")?.unlocked).toBe(false);
    expect(allDomains.chapters.find((chapter) => chapter.id === "three-angles")?.unlocked).toBe(true);
  });

  it("unlocks Cloudfall coordinates only after the deeper cross-domain threshold", () => {
    const almost = getLivingStory({
      ...emptyProgress,
      lessonsCompleted: 5,
      challengesSolved: 2,
      practiceRoomsCompleted: 1,
    });
    const ready = getLivingStory({
      ...emptyProgress,
      lessonsCompleted: 5,
      challengesSolved: 2,
      practiceRoomsCompleted: 1,
      missionsCompleted: 1,
    });

    expect(almost.chapters.find((chapter) => chapter.id === "cloudfall-coordinates")?.unlocked).toBe(false);
    expect(ready.chapters.find((chapter) => chapter.id === "cloudfall-coordinates")?.unlocked).toBe(true);
    expect(ready.storyFragmentsUnlocked).toBe(5);
    expect(ready.completionPercent).toBe(100);
    expect(ready.nextChapter).toBeNull();
  });

  it("aggregates hands-on activity without counting the same activity twice", () => {
    const story = getLivingStory({
      ...emptyProgress,
      missionsCompleted: 1,
      practiceRoomsCompleted: 2,
      labTasksCompleted: 3,
    });

    expect(story.metrics.handsOnActivities).toBe(6);
    expect(story.metrics.operationsCompleted).toBe(1);
    expect(story.metrics.practiceRoomsCompleted).toBe(2);
    expect(story.metrics.labTasksCompleted).toBe(3);
  });

  it("shows an optional path reading while keeping the shared record identical", () => {
    const sentinel = getLivingStory({ ...emptyProgress, lessonsCompleted: 1 }, "sentinel");
    const phantom = getLivingStory({ ...emptyProgress, lessonsCompleted: 1 }, "phantom");
    const rogue = getLivingStory({ ...emptyProgress, lessonsCompleted: 1 }, "rogue");
    const chapterId = "first-signal";
    const sentinelChapter = sentinel.chapters.find((chapter) => chapter.id === chapterId)!;
    const phantomChapter = phantom.chapters.find((chapter) => chapter.id === chapterId)!;
    const rogueChapter = rogue.chapters.find((chapter) => chapter.id === chapterId)!;

    expect(sentinel.guardian?.name).toBe("AEGIS");
    expect(phantom.guardian?.name).toBe("VEX");
    expect(rogue.guardian?.name).toBe("NULL");
    expect(sentinelChapter.sharedRecord).toBe(phantomChapter.sharedRecord);
    expect(phantomChapter.sharedRecord).toBe(rogueChapter.sharedRecord);
    expect(new Set([
      sentinelChapter.guardianReadings.sentinel,
      phantomChapter.guardianReadings.phantom,
      rogueChapter.guardianReadings.rogue,
    ]).size).toBe(3);
  });

  it("uses a neutral reading when no personal path is selected", () => {
    const story = getLivingStory({ ...emptyProgress, lessonsCompleted: 1 });
    const chapter = story.chapters.find((item) => item.id === "first-signal")!;

    expect(story.guardian).toBeNull();
    expect(chapter.neutralReading).toContain("observation");
  });

  it("safely clamps invalid activity counts to non-negative integers", () => {
    const story = getLivingStory({
      ...emptyProgress,
      lessonsCompleted: -4,
      challengesSolved: Number.NaN,
      missionsCompleted: 1.8,
    });

    expect(story.metrics.lessonsCompleted).toBe(0);
    expect(story.metrics.challengesSolved).toBe(0);
    expect(story.metrics.operationsCompleted).toBe(1);
    expect(story.metrics.handsOnActivities).toBe(1);
  });
});
