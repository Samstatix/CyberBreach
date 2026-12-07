import { describe, expect, it } from "vitest";
import {
  getStoryDecision,
  getStoryDecisionSummary,
  parseStoryDecisionRecords,
  saveStoryDecision,
  storyDecisionCatalog,
  type StoryDecisionRecord,
} from "./storyDecisions";

describe("interactive story decisions", () => {
  it("provides three meaningful decision moments across the existing chronicle", () => {
    expect(storyDecisionCatalog.map((decision) => decision.chapterId)).toEqual([
      "first-signal",
      "evidence-trail",
      "cloudfall-coordinates",
    ]);
    expect(storyDecisionCatalog.every((decision) => decision.choices.length === 3)).toBe(true);
  });

  it("records a valid choice without mutating an earlier decision", () => {
    const first = saveStoryDecision([], "signal-response", "question", "2026-12-07T10:00:00.000Z");
    const second = saveStoryDecision(first, "evidence-priority", "preserve", "2026-12-07T10:01:00.000Z");

    expect(first).toHaveLength(1);
    expect(second).toHaveLength(2);
    expect(second[0].choiceId).toBe("question");
    expect(second[1].choiceId).toBe("preserve");
  });

  it("allows a learner to reconsider a decision while keeping one current answer", () => {
    const first = saveStoryDecision([], "signal-response", "protect", "2026-12-07T10:00:00.000Z");
    const revised = saveStoryDecision(first, "signal-response", "explore", "2026-12-07T10:02:00.000Z");

    expect(revised).toHaveLength(1);
    expect(revised[0].choiceId).toBe("explore");
    expect(revised[0].decidedAt).toBe("2026-12-07T10:02:00.000Z");
  });

  it("rejects fabricated decision and choice identifiers", () => {
    const original: StoryDecisionRecord[] = [];
    expect(saveStoryDecision(original, "signal-response", "collaborative")).toBe(original);
    expect(parseStoryDecisionRecords([{ decisionId: "made-up", choiceId: "protect", decidedAt: "2026-12-07T10:00:00.000Z" }])).toEqual([]);
  });

  it("ignores malformed, invalid-date and unknown choices in restored local data", () => {
    const parsed = parseStoryDecisionRecords([
      null,
      {},
      { decisionId: "signal-response", choiceId: "not-a-choice", decidedAt: "2026-12-07T10:00:00.000Z" },
      { decisionId: "signal-response", choiceId: "protect", decidedAt: "not-a-date" },
      { decisionId: "signal-response", choiceId: "question", decidedAt: "2026-12-07T10:00:00.000Z" },
      { decisionId: "signal-response", choiceId: "explore", decidedAt: "2026-12-07T10:01:00.000Z" },
    ]);

    expect(parsed).toHaveLength(1);
    expect(parsed[0].choiceId).toBe("explore");
  });

  it("returns a stable summary of the current decisions", () => {
    const records = saveStoryDecision(
      saveStoryDecision([], "signal-response", "protect", "2026-12-07T10:00:00.000Z"),
      "cloudfall-approach",
      "collaborative",
      "2026-12-07T10:02:00.000Z",
    );
    const summary = getStoryDecisionSummary(records);

    expect(summary.completed).toBe(2);
    expect(summary.total).toBe(3);
    expect(summary.choices[0].decision.id).toBe("signal-response");
    expect(summary.choices[1].choice.label).toBe("Build a shared investigation");
  });

  it("returns undefined for unknown decision lookups", () => {
    expect(getStoryDecision("unknown" as never)).toBeUndefined();
  });
});
