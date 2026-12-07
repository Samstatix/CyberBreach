export type HypothesisStatus = "unresolved" | "supported" | "challenged";

export type StoryHypothesis = {
  id: string;
  title: string;
  question: string;
  evidenceBoundary: string;
};

export const storyHypotheses: StoryHypothesis[] = [
  {
    id: "sentinel-knew-before",
    title: "Sentinel leadership knew about a Protocol risk before The Breach.",
    question: "What does the sealed archive actually establish, and what would require independent verification?",
    evidenceBoundary: "The archive's existence is established in the story. Its contents, timing and reason for being sealed remain unknown.",
  },
  {
    id: "phantom-caused-breach",
    title: "The Phantoms caused The Breach.",
    question: "Which direct evidence identifies an actor, action and causal link?",
    evidenceBoundary: "Sentinel suspicion is a faction belief, not proof. The current shared record does not establish Phantom responsibility.",
  },
  {
    id: "protocol-rule-failure",
    title: "A weakness in the Protocol contributed to the fracture.",
    question: "Can the mock rule weakness be connected to the historical event, or is that still an analogy?",
    evidenceBoundary: "The Glass Protocol campaign demonstrates a weakness in a fictional assessment. It does not prove the cause of The Breach.",
  },
  {
    id: "cloudfall-deliberate-origin",
    title: "A faction deliberately created Cloudfall.",
    question: "What evidence establishes Cloudfall's origin rather than simply its appearance after The Breach?",
    evidenceBoundary: "Cloudfall appeared in the aftermath of The Breach. Its origin and relationship to the fracture remain unresolved.",
  },
];

const STORAGE_PREFIX = "cyberbreach.story-hypotheses.v1.";

function storageKey(userId?: string): string {
  return STORAGE_PREFIX + (userId || "guest");
}

export function loadHypothesisAssessments(userId?: string): Record<string, HypothesisStatus> {
  if (typeof window === "undefined") return {};
  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey(userId)) ?? "{}") as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const valid = new Set(storyHypotheses.map((hypothesis) => hypothesis.id));
    const result: Record<string, HypothesisStatus> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (valid.has(key) && (value === "unresolved" || value === "supported" || value === "challenged")) result[key] = value;
    }
    return result;
  } catch {
    return {};
  }
}

export function saveHypothesisAssessment(userId: string | undefined, hypothesisId: string, status: HypothesisStatus): void {
  if (typeof window === "undefined") return;
  if (!storyHypotheses.some((hypothesis) => hypothesis.id === hypothesisId)) return;
  try {
    const current = loadHypothesisAssessments(userId);
    window.localStorage.setItem(storageKey(userId), JSON.stringify({ ...current, [hypothesisId]: status }));
  } catch {
    // A browser with disabled storage can still use the current page state.
  }
}
