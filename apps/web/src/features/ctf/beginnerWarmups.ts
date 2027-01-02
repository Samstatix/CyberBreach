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
};
