export type StoryDecisionId = "signal-response" | "evidence-priority" | "cloudfall-approach";
export type StoryChoiceId = "protect" | "question" | "explore" | "preserve" | "verify" | "connect" | "cautious" | "open" | "collaborative";

export type StoryDecisionChoice = {
  id: StoryChoiceId;
  label: string;
  description: string;
  consequence: string;
  perspective: string;
};

export type StoryDecision = {
  id: StoryDecisionId;
  chapterId: string;
  title: string;
  prompt: string;
  context: string;
  choices: StoryDecisionChoice[];
};

export type StoryDecisionRecord = {
  decisionId: StoryDecisionId;
  choiceId: StoryChoiceId;
  decidedAt: string;
};

export const STORY_DECISIONS_STORAGE_KEY = "cyberbreach.story-decisions.v1";

export function getStoryDecisionStorageKey(userId?: string | null): string {
  const accountId = typeof userId === "string" ? userId.trim() : "";
  return accountId
    ? `${STORY_DECISIONS_STORAGE_KEY}:account:${accountId}`
    : `${STORY_DECISIONS_STORAGE_KEY}:guest`;
}

export const storyDecisionCatalog: StoryDecision[] = [
  {
    id: "signal-response",
    chapterId: "first-signal",
    title: "The First Response",
    prompt: "An unfamiliar signal appears at the edge of the archive. What should the team do first?",
    context: "The signal is real, but its source and intent are not established. Your first response will shape the questions the investigation asks next.",
    choices: [
      { id: "protect", label: "Stabilise the perimeter", description: "Preserve the current state and reduce immediate exposure before investigating.", consequence: "The record emphasises containment and careful protection before action.", perspective: "You chose to protect what is known while the unknown is examined." },
      { id: "question", label: "Challenge the first explanation", description: "Gather context and test whether the signal is genuinely unusual.", consequence: "The record emphasises verification and competing explanations.", perspective: "You chose to question the evidence before accepting a conclusion." },
      { id: "explore", label: "Trace the signal", description: "Follow the signal through authorised archive records to learn where it leads.", consequence: "The record emphasises curiosity and mapping the unknown.", perspective: "You chose to follow the clue while keeping the investigation within its authorised boundaries." },
    ],
  },
  {
    id: "evidence-priority",
    chapterId: "evidence-trail",
    title: "What Must Be Preserved?",
    prompt: "Three evidence sources may help explain the event. Which should receive priority?",
    context: "A volatile system log may disappear, a witness account may change with time, and a configuration snapshot could explain the system's expected behaviour. There is no single perfect answer.",
    choices: [
      { id: "preserve", label: "Preserve volatile records", description: "Secure short-lived logs and maintain their provenance before they rotate.", consequence: "The investigation records a preservation-first approach and a stronger timeline.", perspective: "You prioritised evidence that may not remain available." },
      { id: "verify", label: "Corroborate the account", description: "Compare the witness account with independent records and timestamps.", consequence: "The investigation records a verification-first approach and a clearer confidence assessment.", perspective: "You prioritised corroboration over accepting a single account." },
      { id: "connect", label: "Map the system context", description: "Capture the configuration and relationships needed to interpret the other evidence.", consequence: "The investigation records a context-first approach and a wider system picture.", perspective: "You prioritised understanding how the evidence fits together." },
    ],
  },
  {
    id: "cloudfall-approach",
    chapterId: "cloudfall-coordinates",
    title: "The Cloudfall Approach",
    prompt: "The archive points toward Cloudfall. How should the investigation proceed?",
    context: "Cloudfall remains an unknown. The team has enough evidence to ask better questions, but not enough to declare what lies beyond the Protocol.",
    choices: [
      { id: "cautious", label: "Establish safe boundaries", description: "Define limits, preserve a baseline and assess risks before further exploration.", consequence: "Your route into the unknown begins with safeguards and a measured plan.", perspective: "You chose a cautious investigation with clear boundaries." },
      { id: "open", label: "Run a controlled exploration", description: "Use a limited, documented experiment to test one specific hypothesis.", consequence: "Your route into the unknown begins with a testable question and a controlled experiment.", perspective: "You chose to learn through a bounded experiment." },
      { id: "collaborative", label: "Build a shared investigation", description: "Bring independent perspectives together and compare their findings before proceeding.", consequence: "Your route into the unknown begins with shared analysis and corroboration.", perspective: "You chose to combine perspectives before drawing conclusions." },
    ],
  },
];

const validDecisions = new Map(storyDecisionCatalog.map((decision) => [
  decision.id,
  new Set(decision.choices.map((choice) => choice.id)),
]));

export function getStoryDecision(decisionId: StoryDecisionId): StoryDecision | undefined {
  return storyDecisionCatalog.find((decision) => decision.id === decisionId);
}

export function parseStoryDecisionRecords(value: unknown): StoryDecisionRecord[] {
  if (!Array.isArray(value)) return [];
  const latest = new Map<StoryDecisionId, StoryDecisionRecord>();

  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.decisionId !== "string" || typeof record.choiceId !== "string") continue;
    const allowedChoices = validDecisions.get(record.decisionId as StoryDecisionId);
    if (!allowedChoices?.has(record.choiceId as StoryChoiceId)) continue;
    const decidedAt = typeof record.decidedAt === "string" && Number.isFinite(Date.parse(record.decidedAt))
      ? record.decidedAt
      : "";
    if (!decidedAt) continue;
    const nextRecord: StoryDecisionRecord = {
      decisionId: record.decisionId as StoryDecisionId,
      choiceId: record.choiceId as StoryChoiceId,
      decidedAt,
    };
    const existing = latest.get(nextRecord.decisionId);
    if (!existing || Date.parse(nextRecord.decidedAt) >= Date.parse(existing.decidedAt)) {
      latest.set(nextRecord.decisionId, nextRecord);
    }
  }

  return storyDecisionCatalog
    .map((decision) => latest.get(decision.id))
    .filter((record): record is StoryDecisionRecord => Boolean(record));
}

export function saveStoryDecision(
  records: StoryDecisionRecord[],
  decisionId: StoryDecisionId,
  choiceId: StoryChoiceId,
  decidedAt = new Date().toISOString(),
): StoryDecisionRecord[] {
  const decision = getStoryDecision(decisionId);
  if (
    !decision?.choices.some((choice) => choice.id === choiceId) ||
    !Number.isFinite(Date.parse(decidedAt))
  ) return records;
  const next = records.filter((record) => record.decisionId !== decisionId);
  next.push({ decisionId, choiceId, decidedAt });
  return parseStoryDecisionRecords(next);
}

export function getStoryDecisionSummary(records: StoryDecisionRecord[]): {
  completed: number;
  total: number;
  choices: Array<{ decision: StoryDecision; choice: StoryDecisionChoice; decidedAt: string }>;
} {
  const choices = parseStoryDecisionRecords(records).flatMap((record) => {
    const decision = getStoryDecision(record.decisionId);
    const choice = decision?.choices.find((item) => item.id === record.choiceId);
    return decision && choice ? [{ decision, choice, decidedAt: record.decidedAt }] : [];
  });
  return { completed: choices.length, total: storyDecisionCatalog.length, choices };
}
