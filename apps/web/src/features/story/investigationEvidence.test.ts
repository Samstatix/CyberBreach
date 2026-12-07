import { describe, expect, it } from "vitest";
import {
  getHypothesisEvidence,
  getInvestigationReviewStorageKey,
  INVESTIGATION_REVIEW_STORAGE_KEY,
  investigationEvidence,
  investigationHypotheses,
  validateReviewedEvidence,
} from "./investigationEvidence";

describe("synthetic investigation evidence board", () => {
  it("contains uniquely identified evidence with explicit limitations", () => {
    const ids = investigationEvidence.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(investigationEvidence.every((item) => item.limitation.length > 20)).toBe(true);
  });

  it("keeps every hypothesis reference attached to a known evidence item", () => {
    const ids = new Set(investigationEvidence.map((item) => item.id));
    expect(investigationHypotheses.every((hypothesis) => hypothesis.evidence.every((link) => ids.has(link.evidenceId)))).toBe(true);
  });

  it("validates reviewed evidence IDs and removes duplicates", () => {
    expect(validateReviewedEvidence(["ev-auth-01", "ev-auth-01", "unknown", 3])).toEqual([
      { evidenceId: "ev-auth-01", reviewed: true, updatedAt: "1970-01-01T00:00:00.000Z" },
    ]);
    expect(validateReviewedEvidence("ev-auth-01")).toEqual([]);
  });

  it("keeps guest and signed-in review marks in separate browser storage scopes", () => {
    const guestKey = getInvestigationReviewStorageKey();
    const firstAccountKey = getInvestigationReviewStorageKey("user-one");
    const secondAccountKey = getInvestigationReviewStorageKey("user-two");

    expect(guestKey).toBe(`${INVESTIGATION_REVIEW_STORAGE_KEY}:guest`);
    expect(firstAccountKey).toBe(`${INVESTIGATION_REVIEW_STORAGE_KEY}:account:user-one`);
    expect(secondAccountKey).toBe(`${INVESTIGATION_REVIEW_STORAGE_KEY}:account:user-two`);
    expect(new Set([guestKey, firstAccountKey, secondAccountKey]).size).toBe(3);
  });

  it("returns evidence links with their source record", () => {
    const links = getHypothesisEvidence("identity-misuse");
    expect(links).toHaveLength(3);
    expect(links[0].evidence.title).toBe("Unusual sign-in sequence");
  });

  it("returns no evidence for an unknown hypothesis", () => {
    expect(getHypothesisEvidence("unknown")).toEqual([]);
  });
});
