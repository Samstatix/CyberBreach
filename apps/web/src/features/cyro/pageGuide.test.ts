import { describe, expect, it } from "vitest";
import { academyCourses } from "../academy/academyContent";
import { challengeCatalog, getPublishedChallenges } from "../ctf/challengeCatalog";
import { getMissionStages, getPracticalLabContext, practicalMissions } from "../labs/interactiveMissions";
import { professionalMissions } from "../labs/professionalMissionEngine";
import { getCyroPageGuide } from "./pageGuide";

describe("CYRO contextual page guides", () => {
  it("recognises an Academy lesson and offers lesson-specific teaching actions", () => {
    const course = academyCourses.find((item) => item.lessons.length > 0)!;
    const lesson = course.lessons[0];
    const guide = getCyroPageGuide("/academy/lessons/" + lesson.id);

    expect(guide.label).toBe("ACADEMY LESSON");
    expect(guide.detail).toContain(lesson.title);
    expect(guide.actions.map((item) => item.mode)).toContain("quiz");
    expect(guide.actions).toHaveLength(3);
  });

  it("recognises a published CTF challenge but sends only safe public metadata", () => {
    const challenge = getPublishedChallenges()[0];
    const guide = getCyroPageGuide("/ctf/challenge/" + challenge.slug);

    expect(guide.label).toBe("CTF CHALLENGE");
    expect(guide.challengeContext?.title).toBe(challenge.title);
    expect(guide.challengeContext).toMatchObject({
      category: challenge.category,
      difficulty: challenge.difficulty,
      summary: challenge.summary,
    });
    expect(guide.challengeContext).not.toHaveProperty("artifact");
    expect(guide.challengeContext).not.toHaveProperty("task");
    expect(guide.challengeContext).not.toHaveProperty("hints");
    expect(guide.actions.some((item) => item.mode === "hint")).toBe(true);
    expect(guide.actions.every((item) => /do not solve|without revealing|do not reveal/i.test(item.prompt) || item.mode !== "hint")).toBe(true);
  });

  it("does not expose draft CTF challenges through the contextual guide", () => {
    const draft = challengeCatalog.find((item) => item.status === "draft");
    expect(draft).toBeTruthy();
    const guide = getCyroPageGuide("/ctf/challenge/" + draft!.slug);
    expect(guide.challengeContext).toBeUndefined();
  });

  it("uses the active guided-practice stage from the route query", () => {
    const mission = practicalMissions[0];
    const stages = getMissionStages(mission);
    const guide = getCyroPageGuide("/labs/missions", "?mission=" + mission.id + "&stage=1");

    expect(guide.label).toBe("GUIDED PRACTICE ROOM");
    expect(guide.detail).toContain("Stage " + (stages.length > 1 ? "2" : "1"));
    expect(guide.actions).toHaveLength(3);
    const activeStage = stages[Math.min(1, stages.length - 1)];
    expect(getPracticalLabContext(mission.id, 1)?.task).toBe(activeStage.task);
  });

  it("recognises a professional mission and the selected stage", () => {
    const mission = professionalMissions[0];
    const guide = getCyroPageGuide("/labs/professional-missions", "?case=" + mission.id + "&stage=0");
    expect(guide.label).toBe("PROFESSIONAL MISSION");
    expect(guide.detail).toContain(mission.title);
    expect(guide.actions).toHaveLength(3);
  });

  it("offers useful starting actions on the CTF and Labs landing pages", () => {
    expect(getCyroPageGuide("/ctf").label).toBe("CTF ARENA");
    expect(getCyroPageGuide("/labs").label).toBe("CYBER LABS");
  });

  it("uses the saved personal path for an optional Guardian lens without changing access", () => {
    const guardians = [
      { path: "sentinel" as const, name: "AEGIS" },
      { path: "phantom" as const, name: "VEX" },
      { path: "rogue" as const, name: "NULL" },
    ];

    for (const guardian of guardians) {
      const guide = getCyroPageGuide("/factions", "", guardian.path);
      expect(guide.label).toBe("PATH & GUARDIANS");
      expect(guide.guardianContext).toMatchObject({ path: guardian.path, name: guardian.name });
      expect(guide.actions.some((item) => item.label === "Use " + guardian.name + "'s lens")).toBe(true);
    }

    const rogueOnCtf = getCyroPageGuide("/ctf", "", "rogue");
    expect(rogueOnCtf.label).toBe("CTF ARENA");
    expect(rogueOnCtf.guardianContext?.name).toBe("NULL");
  });

  it("allows a temporary Guardian lens to override the saved path without changing it", () => {
    const guide = getCyroPageGuide("/ctf", "?mentor=rogue", "sentinel");
    expect(guide.guardianContext).toMatchObject({
      path: "rogue",
      name: "NULL",
      isTemporary: true,
    });
    expect(guide.actions.some((item) => item.prompt.includes("temporary teaching lens"))).toBe(true);
  });

  it("treats the saved Guardian as the saved path when the same lens is selected", () => {
    const guide = getCyroPageGuide("/ctf", "?mentor=sentinel", "sentinel");
    expect(guide.guardianContext).toMatchObject({ path: "sentinel", name: "AEGIS", isTemporary: false });
  });

  it("ignores invalid temporary Guardian identifiers and keeps the saved path", () => {
    const guide = getCyroPageGuide("/ctf", "?mentor=admin", "phantom");
    expect(guide.guardianContext).toMatchObject({ path: "phantom", name: "VEX", isTemporary: false });
  });

  it("does not infer a Guardian from seasonal membership when no personal path is supplied", () => {
    const guide = getCyroPageGuide("/factions");
    expect(guide.guardianContext).toBeUndefined();
    expect(guide.actions).toHaveLength(3);
  });

  it("provides specific guidance for headquarters and the Battle Arena", () => {
    expect(getCyroPageGuide("/hq").label).toBe("FACTION HEADQUARTERS");
    expect(getCyroPageGuide("/battles").label).toBe("BATTLE ARENA");
  });

  it("recognises the Evidence Board and keeps hypothesis analysis uncertainty-aware", () => {
    const guide = getCyroPageGuide("/investigation");

    expect(guide.label).toBe("EVIDENCE BOARD");
    expect(guide.actions).toHaveLength(3);
    expect(guide.actions.some((item) => /Do not declare a hypothesis correct/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => /without inventing facts/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => item.mode === "next-step")).toBe(true);
  });

  it("recognises the Field Campaign and keeps milestone coaching evidence-led", () => {
    const guide = getCyroPageGuide("/campaign");

    expect(guide.label).toBe("FIELD CAMPAIGN");
    expect(guide.actions).toHaveLength(3);
    expect(guide.actions.some((item) => /Do not invent completions/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => /opening a destination page does not complete a milestone/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => item.mode === "next-step")).toBe(true);
  });

  it("recognises the integrated Command Center and navigation guidance", () => {
    const guide = getCyroPageGuide("/command-center");
    expect(guide.label).toBe("CYBERBREACH COMMAND CENTER");
    expect(guide.actions).toHaveLength(3);
    expect(guide.detail).toContain("central map");
  });

  it("recognises the final campaign and its evidence-led debrief guidance", () => {
    const guide = getCyroPageGuide("/final-campaign");
    expect(guide.label).toBe("THE BREACH / FINAL CAMPAIGN");
    expect(guide.actions).toHaveLength(3);
    expect(guide.detail).toContain("four-stage defensive capstone");
  });

  it("recognises the single-player Team Operations tabletop", () => {
    const guide = getCyroPageGuide("/team-operations");
    expect(guide.label).toBe("TEAM OPERATIONS TABLETOP");
    expect(guide.detail).toContain("single-player simulation");
    expect(guide.actions).toHaveLength(3);
  });

  it("recognises the adaptive learning plan and frames diagnostics as revision guidance", () => {
    const guide = getCyroPageGuide("/learning-plan");
    expect(guide.label).toBe("CYRO ADAPTIVE LEARNING");
    expect(guide.actions).toHaveLength(12);
    expect(guide.detail).toContain("not proof of a knowledge gap");
    expect(guide.actions.some((item) => /spaced-repetition revision queue/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => /full-curriculum coverage map/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => /same hypothetical cybersecurity scenario/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => /proportionate to the evidence available/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => /plausible fictional next-evidence branch/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => /technical-team or leadership update/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => /what each source directly supports/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => /Distinguish a plan from evidence/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => /Do not assign probabilities or confidence scores/.test(item.prompt))).toBe(true);
  });

  it("recognises the Living Story Chronicle and keeps its guidance evidence-led", () => {
    const guide = getCyroPageGuide("/chronicle");

    expect(guide.label).toBe("THE LIVING STORY ARCHIVE");
    expect(guide.actions).toHaveLength(4);
    expect(guide.actions.some((item) => /Do not invent activities/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => /story-fragment requirements/.test(item.prompt))).toBe(true);
    expect(guide.actions.some((item) => /without choosing on their behalf/.test(item.prompt))).toBe(true);
  });

  it("provides a useful fallback for an unknown route", () => {
    const guide = getCyroPageGuide("/not-a-real-page");
    expect(guide.label).toBe("CYBERBREACH");
    expect(guide.actions.length).toBeGreaterThan(0);
  });
});
