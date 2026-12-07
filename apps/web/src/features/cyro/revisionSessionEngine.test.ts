import { describe, expect, it } from "vitest";
import { buildRevisionSession, evaluateRevisionAnswer } from "./revisionSessionEngine";
import { createRevisionCard } from "./revisionScheduler";

const now = Date.parse("2026-12-10T12:00:00.000Z");

describe("CYRO active-recall revision sessions", () => {
  it("includes only active cards that are due and orders the earliest first", () => {
    const dueLater = createRevisionCard("web-cookies-sessions", "2026-12-08T12:00:00.000Z");
    const dueEarlier = createRevisionCard("web-request-response", "2026-12-07T12:00:00.000Z");
    const upcoming = createRevisionCard("web-object-authorization", "2026-12-10T18:00:00.000Z");
    const paused = { ...dueEarlier, lessonId: "web-security-foundations", status: "paused" as const };
    const session = buildRevisionSession([dueLater, upcoming, paused, dueEarlier], now);

    expect(session.map((item) => item.lessonId)).toEqual(["web-request-response", "web-cookies-sessions"]);
  });

  it("caps a single review session to a manageable number of cards", () => {
    const cards = [
      "web-request-response",
      "web-cookies-sessions",
      "web-object-authorization",
      "crypto-encoding-encryption",
    ].map((lessonId) => createRevisionCard(lessonId, "2026-12-07T12:00:00.000Z"));
    expect(buildRevisionSession(cards, now, 2)).toHaveLength(2);
  });

  it("exposes question prompts and options without exposing correctness in the session item", () => {
    const session = buildRevisionSession([
      createRevisionCard("web-request-response", "2026-12-07T12:00:00.000Z"),
    ], now);
    expect(session[0].question.length).toBeGreaterThan(0);
    expect(session[0].options.length).toBeGreaterThan(1);
    expect(session[0]).not.toHaveProperty("correctOption");
  });

  it("evaluates a correct answer and returns the authored explanation", () => {
    const result = evaluateRevisionAnswer("web-request-response", "200");
    expect(result?.correct).toBe(true);
    expect(result?.explanation).toContain("200");
  });

  it("identifies an incorrect answer without exposing the answer in the prompt item", () => {
    const result = evaluateRevisionAnswer("web-request-response", "404");
    expect(result?.correct).toBe(false);
    expect(result?.correctOption).toBe("200");
  });

  it("rejects an unknown lesson or option", () => {
    expect(evaluateRevisionAnswer("not-a-lesson", "a")).toBeNull();
    expect(evaluateRevisionAnswer("web-request-response", "not-an-option")).toBeNull();
  });
});
