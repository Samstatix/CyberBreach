import type { PlayerProgress } from "../progression/progressionService";
import { guardianProfiles, type CyberBreachFactionId } from "./cyberBreachLore";

export type StoryMetricKey = "lessonsCompleted" | "challengesSolved" | "handsOnActivities";

export type StoryEvidence = {
  key: StoryMetricKey;
  label: string;
  current: number;
  required: number;
  complete: boolean;
};

export type LivingStoryChapter = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  teaser: string;
  sharedRecord: string;
  neutralReading: string;
  guardianReadings: Record<CyberBreachFactionId, string>;
  requirements: StoryEvidence[];
  unlocked: boolean;
  isPrologue: boolean;
};

export type LivingStoryState = {
  chapters: LivingStoryChapter[];
  unlockedCount: number;
  totalChapters: number;
  storyFragmentsUnlocked: number;
  storyFragmentsTotal: number;
  completionPercent: number;
  nextChapter: LivingStoryChapter | null;
  guardian: (typeof guardianProfiles)[CyberBreachFactionId] | null;
  metrics: {
    lessonsCompleted: number;
    challengesSolved: number;
    operationsCompleted: number;
    practiceRoomsCompleted: number;
    labTasksCompleted: number;
    handsOnActivities: number;
  };
};

type RequirementDefinition = {
  key: StoryMetricKey;
  label: string;
  required: number;
};

type ChapterDefinition = Omit<LivingStoryChapter, "requirements" | "unlocked"> & {
  requirements: RequirementDefinition[];
};

const chapterDefinitions: ChapterDefinition[] = [
  {
    id: "protocol-primer",
    number: "00",
    title: "The Protocol",
    subtitle: "A world built on shared rules",
    teaser: "Before the fracture, a connected world relied on a shared framework.",
    sharedRecord: "The Protocol gave people and systems a common way to coordinate identity, access and trust. It was built to protect a shared digital world, but no framework can remove every risk or answer every question.",
    neutralReading: "The Protocol is the starting point, not the final answer. Understanding what it protected—and what it could not—requires evidence.",
    guardianReadings: {
      sentinel: "AEGIS sees a shared framework as something worth protecting because stability and resilience protect people.",
      phantom: "VEX asks whether every rule was tested, who shaped it and whether the framework could withstand scrutiny.",
      rogue: "NULL looks beyond the map: every system has edges, and the unknown begins where its assumptions end.",
    },
    requirements: [],
    isPrologue: true,
  },
  {
    id: "first-signal",
    number: "01",
    title: "A Signal in the Noise",
    subtitle: "Your first learning trace",
    teaser: "A faint signal appears. The first task is to understand what it could mean.",
    sharedRecord: "Your first completed Academy lesson adds a learning trace to the archive. A signal is an observation, not a verdict; the right response begins by understanding the fundamentals.",
    neutralReading: "One concept is a beginning. Keep the observation separate from the explanation you build around it.",
    guardianReadings: {
      sentinel: "AEGIS recommends establishing the baseline first: understand normal behaviour before deciding what needs protection.",
      phantom: "VEX questions the label. What makes this signal unusual, and what evidence would support that conclusion?",
      rogue: "NULL follows the question that the signal raises. A small clue can open a much wider field of discovery.",
    },
    requirements: [{ key: "lessonsCompleted", label: "Academy lessons", required: 1 }],
    isPrologue: false,
  },
  {
    id: "evidence-trail",
    number: "02",
    title: "The Evidence Trail",
    subtitle: "A trace becomes something you can examine",
    teaser: "The archive needs more than theory. It needs a record of careful practice.",
    sharedRecord: "Your first recorded hands-on activity adds practical context. A lab task, guided practice room or Operations mission can reveal how a system behaves—but evidence still needs interpretation.",
    neutralReading: "A useful investigation records what happened, what was observed and what remains uncertain.",
    guardianReadings: {
      sentinel: "AEGIS prioritises preserving the record and reducing risk before making changes.",
      phantom: "VEX looks for assumptions hidden inside the evidence and tests them only in an authorised environment.",
      rogue: "NULL treats each practical trace as a new route into unfamiliar technology.",
    },
    requirements: [{ key: "handsOnActivities", label: "Hands-on activities", required: 1 }],
    isPrologue: false,
  },
  {
    id: "fracture-record",
    number: "03",
    title: "The Fracture Record",
    subtitle: "A challenge adds another fragment",
    teaser: "A fragment of the archive can now be examined from another angle.",
    sharedRecord: "Your first solved CTF challenge adds a reasoning trace. It records a problem you worked through; it does not identify who caused The Breach or prove any faction's account.",
    neutralReading: "A successful solve demonstrates progress on a particular problem. It is one piece of evidence, not a complete explanation of the world.",
    guardianReadings: {
      sentinel: "AEGIS asks how the weakness could be contained and how similar systems might be protected.",
      phantom: "VEX asks what the challenge actually proves—and which conclusions would go beyond the evidence.",
      rogue: "NULL follows the unexpected detail and asks what it might reveal about the wider system.",
    },
    requirements: [{ key: "challengesSolved", label: "CTF challenges solved", required: 1 }],
    isPrologue: false,
  },
  {
    id: "three-angles",
    number: "04",
    title: "Three Angles, One Pattern",
    subtitle: "Learning, reasoning and practice connect",
    teaser: "Different kinds of work begin to point toward a shared pattern.",
    sharedRecord: "Your record now includes Academy learning, a solved challenge and hands-on activity. The pattern is stronger because it comes from different kinds of work, but the cause of The Breach remains unresolved.",
    neutralReading: "Cross-checking matters. Independent sources can strengthen a hypothesis, expose a gap or show that the first explanation was incomplete.",
    guardianReadings: {
      sentinel: "AEGIS sees a reason to strengthen safeguards while the investigation continues.",
      phantom: "VEX sees a reason to challenge the first official explanation and test competing hypotheses.",
      rogue: "NULL sees a wider map forming, with connections that no single route could reveal.",
    },
    requirements: [
      { key: "lessonsCompleted", label: "Academy lessons", required: 3 },
      { key: "challengesSolved", label: "CTF challenges solved", required: 1 },
      { key: "handsOnActivities", label: "Hands-on activities", required: 1 },
    ],
    isPrologue: false,
  },
  {
    id: "cloudfall-coordinates",
    number: "05",
    title: "Coordinates Beyond the Protocol",
    subtitle: "The signal points toward Cloudfall",
    teaser: "A deeper pattern appears beyond the boundaries everyone thought they understood.",
    sharedRecord: "With several lessons, challenges and practical activities behind you, the archive reveals a recurring signal beyond the familiar boundaries of the Protocol. The signal points toward Cloudfall, the unknown domain that appeared after The Breach. Its nature—and its connection to the fracture—remain open questions.",
    neutralReading: "Cloudfall is not a prize to claim or a threat to assume. It is an unknown to investigate carefully, without turning uncertainty into certainty.",
    guardianReadings: {
      sentinel: "AEGIS wants to understand the risks before the unknown can affect the wider network.",
      phantom: "VEX wants to know whether the Protocol's limits concealed the signal—or simply failed to explain it.",
      rogue: "NULL follows the coordinates into Cloudfall, guided by curiosity rather than ownership.",
    },
    requirements: [
      { key: "lessonsCompleted", label: "Academy lessons", required: 5 },
      { key: "challengesSolved", label: "CTF challenges solved", required: 2 },
      { key: "handsOnActivities", label: "Hands-on activities", required: 2 },
    ],
    isPrologue: false,
  },
];

function safeCount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export function getLivingStory(
  progress: Pick<PlayerProgress, "lessonsCompleted" | "challengesSolved" | "missionsCompleted" | "practiceRoomsCompleted" | "labTasksCompleted">,
  preferredPath: CyberBreachFactionId | null = null,
): LivingStoryState {
  const metrics = {
    lessonsCompleted: safeCount(progress.lessonsCompleted),
    challengesSolved: safeCount(progress.challengesSolved),
    operationsCompleted: safeCount(progress.missionsCompleted),
    practiceRoomsCompleted: safeCount(progress.practiceRoomsCompleted),
    labTasksCompleted: safeCount(progress.labTasksCompleted),
    handsOnActivities:
      safeCount(progress.missionsCompleted) +
      safeCount(progress.practiceRoomsCompleted) +
      safeCount(progress.labTasksCompleted),
  };

  const chapters = chapterDefinitions.map((definition): LivingStoryChapter => {
    const requirements = definition.requirements.map((requirement): StoryEvidence => {
      const current = metrics[requirement.key];
      return {
        ...requirement,
        current,
        complete: current >= requirement.required,
      };
    });
    return {
      ...definition,
      requirements,
      unlocked: requirements.every((requirement) => requirement.complete),
    };
  });

  const unlockedCount = chapters.filter((chapter) => chapter.unlocked).length;
  const storyFragments = chapters.filter((chapter) => !chapter.isPrologue);
  const storyFragmentsUnlocked = storyFragments.filter((chapter) => chapter.unlocked).length;
  const guardian = preferredPath ? guardianProfiles[preferredPath] : null;

  return {
    chapters,
    unlockedCount,
    totalChapters: chapters.length,
    storyFragmentsUnlocked,
    storyFragmentsTotal: storyFragments.length,
    completionPercent: storyFragments.length
      ? Math.round((storyFragmentsUnlocked / storyFragments.length) * 100)
      : 100,
    nextChapter: chapters.find((chapter) => !chapter.unlocked) ?? null,
    guardian,
    metrics,
  };
}
