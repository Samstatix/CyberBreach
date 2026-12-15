import type { ChallengeCategory } from "./challengeCatalog";
import type { PracticalMissionId } from "../labs/interactiveMissions";

export type BeginnerWarmup = {
  missionId: PracticalMissionId;
  title: string;
  description: string;
};

export const beginnerWarmups: Record<ChallengeCategory, BeginnerWarmup> = {
  "web-exploitation": {
    missionId: "web",
    title: "Web request foundations",
    description: "Read a fictional web request and identify how a server handles input and access.",
  },
  cryptography: {
    missionId: "crypto",
    title: "Encoding and cryptography basics",
    description: "Distinguish encoding from encryption and interpret a simple Base64 sample.",
  },
  "reverse-engineering": {
    missionId: "reverse",
    title: "Static program inspection",
    description: "Use a symbol list and call-flow report to identify a validation routine.",
  },
  "binary-exploitation": {
    missionId: "pwn",
    title: "Memory safety foundations",
    description: "Understand buffer capacity and recognise an out-of-bounds write from pseudocode.",
  },
  forensics: {
    missionId: "forensics",
    title: "Digital evidence foundations",
    description: "Practise reading a small evidence set and preserving the original records.",
  },
  "osint-misc": {
    missionId: "osint",
    title: "Source verification basics",
    description: "Compare fictional public-source records and identify the strongest evidence of authenticity.",
  },
  "network-protocol-analysis": {
    missionId: "network",
    title: "Network protocol foundations",
    description: "Read a synthetic network service inventory and distinguish service ports from exposure boundaries.",
  },
  "cloud-container-devsecops": {
    missionId: "cloud",
    title: "Cloud access foundations",
    description: "Review a fictional cloud policy and identify an over-broad permission.",
  },
  "ics-iot-security": {
    missionId: "wireless-iot",
    title: "IoT and device security foundations",
    description: "Inspect a simulated device inventory and identify a weak network boundary.",
  },
  "ai-llm-security": {
    missionId: "ai-security",
    title: "AI application security foundations",
    description: "Distinguish untrusted retrieved text from system instructions in a synthetic AI workflow.",
  },
};
