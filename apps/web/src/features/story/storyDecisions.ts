import type { CyberBreachFactionId } from "./cyberBreachLore";

export type StoryDecisionChoice = {
  id: string;
  title: string;
  description: string;
  thread: string;
};

export type StoryDecision = {
  id: string;
  campaignId: string;
  path: CyberBreachFactionId;
  title: string;
  question: string;
  context: string;
  choices: StoryDecisionChoice[];
};

export const storyDecisionCatalog: StoryDecision[] = [
  {
    id: "sentinel-reflection-01",
    campaignId: "signal-in-the-noise",
    path: "sentinel",
    title: "The Sealed Record",
    question: "A sealed Sentinel archive contains a record created before The Breach. Releasing it could clarify the timeline, but its contents have not yet been independently verified. What should AEGIS recommend?",
    context: "The archive exists. Its contents, the reason it was sealed and its connection to The Breach are not yet established. This choice is about how to handle uncertainty, not about proving a faction guilty.",
    choices: [
      { id: "sentinel-open-review", title: "Open an independent review", description: "Preserve the original and invite an independent team to verify the record before its contents are used.", thread: "independent-review" },
      { id: "sentinel-preserve-seal", title: "Preserve the archive boundary", description: "Keep the original sealed while its integrity, custody and release conditions are reviewed.", thread: "evidence-preservation" },
      { id: "sentinel-shared-council", title: "Invite a cross-faction council", description: "Share a controlled copy with representatives from all three paths and record their separate findings.", thread: "shared-investigation" },
    ],
  },
  {
    id: "phantom-reflection-01",
    campaignId: "glass-protocol",
    path: "phantom",
    title: "The Rule Under Glass",
    question: "Your authorised review has exposed a weakness in a rule that many people rely on. What should VEX recommend next?",
    context: "The mock assessment establishes a flaw in the training system. It does not establish that the same weakness caused The Breach or that every rule in the Protocol is unsafe.",
    choices: [
      { id: "phantom-publish-evidence", title: "Publish a careful evidence brief", description: "Explain the verified weakness, its limits and the questions that remain open.", thread: "public-scrutiny" },
      { id: "phantom-sandbox-retest", title: "Re-test in an isolated model", description: "Build a controlled reproduction and document whether the weakness persists under defined conditions.", thread: "controlled-validation" },
      { id: "phantom-invite-sentinels", title: "Invite Sentinel to a joint review", description: "Ask the rule owners to examine the finding with you and record disagreements transparently.", thread: "shared-investigation" },
    ],
  },
  {
    id: "rogue-reflection-01",
    campaignId: "cloudfall",
    path: "rogue",
    title: "The Cloudfall Signal",
    question: "Cloudfall has revealed a technology pattern that neither the Protocol nor its factions fully understand. What should NULL recommend?",
    context: "Cloudfall appeared after The Breach and its technology is unfamiliar. Curiosity is not proof of danger, and access is not ownership.",
    choices: [
      { id: "rogue-map-signal", title: "Map the signal carefully", description: "Observe the available traces, record what is known and leave unexplained behaviour open for further study.", thread: "careful-exploration" },
      { id: "rogue-share-discovery", title: "Share the discovery", description: "Prepare a limited, evidence-led briefing so every faction can contribute to understanding the signal.", thread: "shared-discovery" },
      { id: "rogue-protect-boundary", title: "Protect the unknown boundary", description: "Avoid expanding contact until the signal's behaviour and safe observation limits are better understood.", thread: "cautious-observation" },
    ],
  },
];

export function findStoryDecision(campaignId?: string | null): StoryDecision | undefined {
  return storyDecisionCatalog.find((decision) => decision.campaignId === campaignId);
}

export function findStoryChoice(decisionId: string, choiceId: string): StoryDecisionChoice | undefined {
  return storyDecisionCatalog.find((decision) => decision.id === decisionId)?.choices.find((choice) => choice.id === choiceId);
}
