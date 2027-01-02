import type { SkillTree, SkillNode } from "./skillTrees";

export type LearningEvidence = {
  completedLessonIds: readonly string[];
  solvedChallengeSlugs: readonly string[];
  completedMissionIds: readonly string[];
  completedInteractiveMissionIds: readonly string[];
  completedLabTaskIds: readonly string[];
};

export type PathwayCoverage = {
  id: string;
  title: string;
  description: string;
  totalActivities: number;
  completedActivities: number;
  completionPercent: number;
  theoryCompleted: number;
  practicalCompleted: number;
  nextActivity: { title: string; kind: SkillNode["kind"]; href: string } | null;
  state: "not-started" | "learning" | "practising" | "pathway-complete";
};

function isComplete(node: SkillNode, evidence: LearningEvidence): boolean {
  switch (node.kind) {
    case "lesson": return evidence.completedLessonIds.includes(node.reference);
    case "challenge": return evidence.solvedChallengeSlugs.includes(node.reference);
    case "mission": return evidence.completedMissionIds.includes(node.reference);
    case "practice": return evidence.completedInteractiveMissionIds.includes(node.reference);
    case "lab": return evidence.completedLabTaskIds.includes(node.reference);
  }
}

function destination(node: SkillNode): string {
  switch (node.kind) {
    case "lesson": return "/academy/lessons/" + encodeURIComponent(node.reference);
    case "challenge": return "/ctf/challenge/" + encodeURIComponent(node.reference);
    case "mission": return "/operations";
    case "practice": return "/labs/missions?mission=" + encodeURIComponent(node.reference);
    case "lab": return "/labs/linux-terminal";
  }
}

/**
 * Reports activity coverage from existing completion records. This is not a
 * competency verdict: completion alone cannot prove independent skill mastery.
 */
export function buildPathwayCoverage(trees: readonly SkillTree[], evidence: LearningEvidence): PathwayCoverage[] {
  return trees.map((tree) => {
    const completed = tree.nodes.filter((node) => isComplete(node, evidence));
    const next = tree.nodes.find((node) => !isComplete(node, evidence));
    const theoryCompleted = completed.filter((node) => node.kind === "lesson").length;
    const practicalCompleted = completed.filter((node) => node.kind !== "lesson").length;
    const completionPercent = tree.nodes.length ? Math.round((completed.length / tree.nodes.length) * 100) : 0;
    const state: PathwayCoverage["state"] = completionPercent === 100
      ? "pathway-complete"
      : completed.length === 0
        ? "not-started"
        : practicalCompleted > 0
          ? "practising"
          : "learning";
    return {
      id: tree.id,
      title: tree.title,
      description: tree.description,
      totalActivities: tree.nodes.length,
      completedActivities: completed.length,
      completionPercent,
      theoryCompleted,
      practicalCompleted,
      nextActivity: next ? { title: next.title, kind: next.kind, href: destination(next) } : null,
      state,
    };
  });
}

export function getRecommendedNextPathway(paths: readonly PathwayCoverage[]): PathwayCoverage | null {
  return paths
    .filter((path) => path.nextActivity !== null)
    .slice()
    .sort((a, b) => {
      const stateOrder = { practising: 0, learning: 1, "not-started": 2, "pathway-complete": 3 };
      return stateOrder[a.state] - stateOrder[b.state]
        || a.completionPercent - b.completionPercent
        || a.title.localeCompare(b.title);
    })[0] ?? null;
}
