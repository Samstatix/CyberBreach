import { guardianProfiles, type CyberBreachFactionId } from "../story/cyberBreachLore";

export type GuardianMentorLens = {
  id: CyberBreachFactionId;
  name: string;
  faction: string;
  title: string;
  motto: string;
  philosophy: string;
  role: string;
  color: string;
  learningApproach: string;
  reflectionQuestions: [string, string, string];
  practicePrompt: string;
  boundary: string;
};

const teachingApproaches: Record<CyberBreachFactionId, Omit<GuardianMentorLens,
  "id" | "name" | "faction" | "title" | "motto" | "philosophy" | "role" | "color"
>> = {
  sentinel: {
    learningApproach: "Start with the asset and the people who depend on it. Build a clear picture of risk, preserve evidence and choose proportionate controls that improve resilience.",
    reflectionQuestions: [
      "What system, information or person are we protecting?",
      "What evidence supports the risk we have identified?",
      "Which proportionate control reduces harm and helps recovery?",
    ],
    practicePrompt: "Describe the asset, the evidence and one defensive action. Explain how you would verify that the action worked.",
    boundary: "Protect privacy, preserve evidence and avoid disruptive changes before understanding their impact.",
  },
  phantom: {
    learningApproach: "Challenge assumptions with disciplined, authorised testing. State the hypothesis, define the scope, collect reproducible evidence and explain the impact responsibly.",
    reflectionQuestions: [
      "Which assumption are we relying on, and how could it fail?",
      "What is the authorised scope and safest way to test it?",
      "What evidence would make the finding reproducible and useful?",
    ],
    practicePrompt: "Write a testable hypothesis, confirm the permitted boundary and describe the evidence that would support or reject it.",
    boundary: "Test only systems and environments where permission is explicit. Never turn a learning exercise into unauthorised access or disruption.",
  },
  rogue: {
    learningApproach: "Follow curiosity without pretending uncertainty has disappeared. Separate observation from interpretation, map what remains unknown and choose the next safe question.",
    reflectionQuestions: [
      "What do we know directly, and what are we only assuming?",
      "Which important detail is still unknown?",
      "What safe observation could reduce that uncertainty?",
    ],
    practicePrompt: "Create a short known/unknown list and choose one safe observation that could move the investigation forward.",
    boundary: "Explore unfamiliar ideas carefully, respect privacy and keep experiments inside a controlled environment.",
  },
};

export const guardianMentorLenses: Record<CyberBreachFactionId, GuardianMentorLens> = {
  sentinel: { ...guardianProfiles.sentinel, ...teachingApproaches.sentinel, id: "sentinel" },
  phantom: { ...guardianProfiles.phantom, ...teachingApproaches.phantom, id: "phantom" },
  rogue: { ...guardianProfiles.rogue, ...teachingApproaches.rogue, id: "rogue" },
};

export function getGuardianMentorLens(path: CyberBreachFactionId): GuardianMentorLens {
  return guardianMentorLenses[path];
}

export function isGuardianMentorPath(value: unknown): value is CyberBreachFactionId {
  return value === "sentinel" || value === "phantom" || value === "rogue";
}
