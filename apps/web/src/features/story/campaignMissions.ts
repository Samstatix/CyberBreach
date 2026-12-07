import type { PlayerProgress } from "../progression/progressionService";

export type CampaignRequirement = {
  key: "lessonsCompleted" | "challengesSolved" | "handsOnActivities";
  label: string;
  required: number;
  current: number;
  met: boolean;
};

export type CampaignMission = {
  id: string;
  sequence: number;
  title: string;
  discipline: string;
  briefing: string;
  objective: string;
  launchPath: string;
  launchLabel: string;
  requirements: CampaignRequirement[];
  unlocked: boolean;
  evidenceComplete: boolean;
};

type MissionDefinition = Omit<CampaignMission, "requirements" | "unlocked" | "evidenceComplete"> & {
  requirements: Array<Pick<CampaignRequirement, "key" | "label" | "required">>;
};

const campaignDefinitions: MissionDefinition[] = [
  {
    id: "establish-the-baseline",
    sequence: 1,
    title: "Establish the Baseline",
    discipline: "FOUNDATIONS",
    briefing: "A connected district reports unusual activity. Before deciding what is wrong, establish what normal looks like.",
    objective: "Complete your first Academy lesson and build the vocabulary needed to distinguish an observation from a security conclusion.",
    launchPath: "/academy",
    launchLabel: "OPEN CYBER ACADEMY",
    requirements: [{ key: "lessonsCompleted", label: "Academy lessons", required: 1 }],
  },
  {
    id: "read-the-signal",
    sequence: 2,
    title: "Read the Signal",
    discipline: "DETECTION",
    briefing: "A monitoring station has raised an unfamiliar signal. The alert is a lead, not proof of an incident.",
    objective: "Complete two Academy lessons in total and practise explaining why context and baselines matter.",
    launchPath: "/academy",
    launchLabel: "CONTINUE LEARNING",
    requirements: [{ key: "lessonsCompleted", label: "Academy lessons", required: 2 }],
  },
  {
    id: "test-the-hypothesis",
    sequence: 3,
    title: "Test the Hypothesis",
    discipline: "REASONING",
    briefing: "Two explanations fit the first observation. The team needs a repeatable way to test its assumptions.",
    objective: "Solve a controlled CTF challenge and compare the result with your original hypothesis.",
    launchPath: "/ctf",
    launchLabel: "ENTER CTF ARENA",
    requirements: [
      { key: "lessonsCompleted", label: "Academy lessons", required: 3 },
      { key: "challengesSolved", label: "CTF challenges solved", required: 1 },
    ],
  },
  {
    id: "inspect-the-artifacts",
    sequence: 4,
    title: "Inspect the Artifacts",
    discipline: "INVESTIGATION",
    briefing: "The signal leaves traces in several systems. Preserve the context and examine the records in a safe training environment.",
    objective: "Complete a hands-on lab or guided practice activity and explain what the evidence can—and cannot—show.",
    launchPath: "/labs",
    launchLabel: "OPEN CYBER LABS",
    requirements: [
      { key: "challengesSolved", label: "CTF challenges solved", required: 1 },
      { key: "handsOnActivities", label: "Hands-on activities", required: 1 },
    ],
  },
  {
    id: "coordinate-the-response",
    sequence: 5,
    title: "Coordinate the Response",
    discipline: "INCIDENT RESPONSE",
    briefing: "The investigation has enough independent traces to plan a proportionate response. The cause is still not settled.",
    objective: "Combine learning, problem-solving and practical work before choosing a scoped response in a simulated incident.",
    launchPath: "/operations",
    launchLabel: "OPEN OPERATIONS",
    requirements: [
      { key: "lessonsCompleted", label: "Academy lessons", required: 5 },
      { key: "challengesSolved", label: "CTF challenges solved", required: 2 },
      { key: "handsOnActivities", label: "Hands-on activities", required: 2 },
    ],
  },
];

function safeCount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export function getCampaignMissions(
  progress: Pick<PlayerProgress, "lessonsCompleted" | "challengesSolved" | "missionsCompleted" | "practiceRoomsCompleted" | "labTasksCompleted">,
): CampaignMission[] {
  const metrics = {
    lessonsCompleted: safeCount(progress.lessonsCompleted),
    challengesSolved: safeCount(progress.challengesSolved),
    handsOnActivities:
      safeCount(progress.missionsCompleted) +
      safeCount(progress.practiceRoomsCompleted) +
      safeCount(progress.labTasksCompleted),
  };

  return campaignDefinitions.map((mission, index) => {
    const requirements = mission.requirements.map((requirement) => {
      const current = metrics[requirement.key];
      return { ...requirement, current, met: current >= requirement.required };
    });
    const requirementsMet = requirements.every((requirement) => requirement.met);
    const previousComplete = index === 0 || campaignDefinitions[index - 1].requirements.every((requirement) =>
      metrics[requirement.key] >= requirement.required
    );
    const unlocked = index === 0 || (requirementsMet && previousComplete);
    return {
      ...mission,
      requirements,
      unlocked,
      evidenceComplete: unlocked && requirementsMet,
    };
  });
}

export function getCampaignSummary(missions: CampaignMission[]) {
  const completed = missions.filter((mission) => mission.evidenceComplete).length;
  const nextMission = missions.find((mission) => !mission.evidenceComplete) ?? null;
  return {
    completed,
    total: missions.length,
    percent: missions.length ? Math.round((completed / missions.length) * 100) : 0,
    nextMission,
  };
}
