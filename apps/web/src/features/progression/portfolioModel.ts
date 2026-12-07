import type { PlayerProgress } from "./progressionService";
import { skillTrees } from "./skillTrees";

export function getSkillPortfolio(progress: Pick<PlayerProgress, "completedLessonIds" | "solvedChallengeSlugs" | "completedMissionIds" | "completedInteractiveMissionIds" | "completedLabTaskIds" | "achievements">) {
  const completedLessons = new Set(progress.completedLessonIds);
  const solvedChallenges = new Set(progress.solvedChallengeSlugs);
  const completedMissions = new Set(progress.completedMissionIds);
  const completedPractice = new Set(progress.completedInteractiveMissionIds);
  const completedLabs = new Set(progress.completedLabTaskIds);

  const paths = skillTrees.map((tree) => {
    const nodes = tree.nodes.map((node) => {
      const completed = node.kind === "lesson" ? completedLessons.has(node.reference)
        : node.kind === "challenge" ? solvedChallenges.has(node.reference)
        : node.kind === "mission" ? completedMissions.has(node.reference)
        : node.kind === "practice" ? completedPractice.has(node.reference)
        : completedLabs.has(node.reference);
      return { ...node, completed };
    });
    const completed = nodes.filter((node) => node.completed).length;
    return { ...tree, nodes, completed, total: nodes.length, percent: nodes.length ? Math.round(completed / nodes.length * 100) : 0 };
  });

  const activity = {
    lessons: completedLessons.size,
    challenges: solvedChallenges.size,
    operations: completedMissions.size,
    practiceRooms: completedPractice.size,
    labTasks: completedLabs.size,
  };

  return {
    paths,
    activity,
    achievements: progress.achievements,
    completedNodes: paths.reduce((total, path) => total + path.completed, 0),
    totalNodes: paths.reduce((total, path) => total + path.total, 0),
    pathsWithEvidence: paths.filter((path) => path.completed > 0).length,
  };
}
