import { campaignCatalog } from "../campaigns/campaignCatalog";

export type EvidenceChapter = {
  id: string;
  campaignId: string;
  campaignTitle: string;
  path: string;
  chapterTitle: string;
  objective: string;
  evidenceTitle: string;
  evidence: string[];
  completed: boolean;
  chapterOrder: number;
};

export type EvidenceArchive = {
  chapters: EvidenceChapter[];
  collected: EvidenceChapter[];
  locked: EvidenceChapter[];
  completedCampaigns: string[];
  totalEvidenceLines: number;
  collectedEvidenceLines: number;
};

export function getEvidenceArchive(completedStepIds: string[]): EvidenceArchive {
  const completed = new Set(completedStepIds);
  const chapters = campaignCatalog.flatMap((campaign) =>
    campaign.chapters.map((chapter, index): EvidenceChapter => ({
      id: chapter.id,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      path: campaign.path,
      chapterTitle: chapter.title,
      objective: chapter.objective,
      evidenceTitle: chapter.evidenceTitle,
      evidence: chapter.evidence,
      completed: completed.has(chapter.id),
      chapterOrder: index + 1,
    })),
  );
  const collected = chapters.filter((chapter) => chapter.completed);
  const locked = chapters.filter((chapter) => !chapter.completed);
  return {
    chapters,
    collected,
    locked,
    completedCampaigns: campaignCatalog
      .filter((campaign) => campaign.chapters.every((chapter) => completed.has(chapter.id)))
      .map((campaign) => campaign.id),
    totalEvidenceLines: chapters.reduce((sum, chapter) => sum + chapter.evidence.length, 0),
    collectedEvidenceLines: collected.reduce((sum, chapter) => sum + chapter.evidence.length, 0),
  };
}

export function getEvidenceTimestamp(line: string): string | null {
  const match = line.match(/^\s*(\d{2}:\d{2}:\d{2})\b/);
  return match?.[1] ?? null;
}
