import { findStoryChoice, findStoryDecisionById } from "./storyDecisions";
import type { StoryReflectionRecord } from "./storyDecisionService";

export type StoryConsequence = {
  campaignId: string;
  decisionId: string;
  path: string;
  decisionTitle: string;
  choiceId: string;
  choiceTitle: string;
  description: string;
  thread: string;
  threadLabel: string;
  personalEcho: string;
  updatedAt: string;
};

export type StoryConsequenceSummary = {
  records: StoryConsequence[];
  threads: string[];
  headline: string;
  narrative: string;
};

const threadLabels: Record<string, string> = {
  "independent-review": "Independent review",
  "evidence-preservation": "Evidence preservation",
  "shared-investigation": "Shared investigation",
  "public-scrutiny": "Public scrutiny",
  "controlled-validation": "Controlled validation",
  "careful-exploration": "Careful exploration",
  "shared-discovery": "Shared discovery",
  "cautious-observation": "Cautious observation",
};

const personalEchoes: Record<string, string> = {
  "sentinel-open-review": "AEGIS has opened a route for independent scrutiny. The archive is still sealed in the historical record until its contents are verified.",
  "sentinel-preserve-seal": "AEGIS is prioritising chain of custody and context. The decision preserves the question rather than answering it.",
  "sentinel-shared-council": "AEGIS has invited other perspectives into the review. Agreement is not assumed; each finding must stand on its evidence.",
  "phantom-publish-evidence": "VEX is foregrounding public scrutiny with explicit limits. The published evidence does not establish the cause of The Breach.",
  "phantom-sandbox-retest": "VEX is prioritising reproducibility in an authorised model. A weakness in one rule is not proof that the whole Protocol failed in the same way.",
  "phantom-invite-sentinels": "VEX has opened a joint review with the rule owners. Cooperation does not require abandoning critical questions.",
  "rogue-map-signal": "NULL is following the signal through careful observation. Cloudfall remains unfamiliar, not inherently hostile or owned.",
  "rogue-share-discovery": "NULL is sharing the discovery so other perspectives can help interpret it. The signal's origin remains unresolved.",
  "rogue-protect-boundary": "NULL is preserving a cautious boundary around the unknown. Curiosity continues through observation rather than assumed access.",
};

export function getStoryConsequenceSummary(records: StoryReflectionRecord[]): StoryConsequenceSummary {
  const mapped = records.flatMap((record): StoryConsequence[] => {
    const decision = findStoryDecisionById(record.decisionId);
    const choice = findStoryChoice(record.decisionId, record.selectedChoiceId);
    if (!decision || decision.id !== record.decisionId || !choice) return [];
    return [{
      campaignId: record.campaignId,
      decisionId: record.decisionId,
      path: decision.path,
      decisionTitle: decision.title,
      choiceId: choice.id,
      choiceTitle: choice.title,
      description: choice.description,
      thread: choice.thread,
      threadLabel: threadLabels[choice.thread] ?? "Open question",
      personalEcho: personalEchoes[choice.id] ?? "Your choice will shape the questions the archive foregrounds.",
      updatedAt: record.updatedAt,
    }];
  }).sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));

  const threads = [...new Set(mapped.map((item) => item.threadLabel))];
  const latest = mapped[mapped.length - 1];
  const headline = latest ? "Your latest direction: " + latest.threadLabel : "Your story is still open";
  const narrative = latest
    ? latest.personalEcho + " This choice does not rewrite shared history or establish who caused The Breach. Earlier decisions remain part of your journey, and you can revisit a reflection at any time."
    : "Complete your chosen Guardian campaign to encounter its first reflective choice. Every path remains available.";

  return { records: mapped, threads, headline, narrative };
}
