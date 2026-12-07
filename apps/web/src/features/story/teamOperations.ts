export type TeamRoleId = "incident-commander" | "threat-analyst" | "evidence-custodian";
export type TeamTask = {
  id: string;
  role: TeamRoleId;
  title: string;
  brief: string;
  options: Array<{ id: string; label: string }>;
  correctOption: string;
  feedback: string;
  handoff: string;
};

export const teamRoles: Array<{ id: TeamRoleId; title: string; responsibility: string }> = [
  { id: "incident-commander", title: "Incident Commander", responsibility: "Set priorities, coordinate the response and keep actions proportionate." },
  { id: "threat-analyst", title: "Threat Analyst", responsibility: "Correlate alerts, compare hypotheses and explain confidence limits." },
  { id: "evidence-custodian", title: "Evidence Custodian", responsibility: "Preserve records, document provenance and maintain an auditable timeline." },
];

export const teamTasks: TeamTask[] = [
  {
    id: "set-response-priority", role: "incident-commander", title: "Set the response priority",
    brief: "The synthetic district reports an unfamiliar sign-in, a DNS burst and an endpoint alert. The cause is not yet confirmed.",
    options: [
      { id: "shut-everything", label: "Shut down every district service immediately." },
      { id: "scope-first", label: "Set a short triage window, identify affected assets and authorise scoped containment if corroborated." },
      { id: "ignore-alerts", label: "Wait for more alerts before assigning anyone to investigate." },
    ],
    correctOption: "scope-first",
    feedback: "A proportionate response sets priorities, scopes impact and preserves the ability to investigate. Broad disruption without evidence can cause avoidable harm.",
    handoff: "The commander asks the analyst to validate the identity and endpoint signals before expanding containment.",
  },
  {
    id: "correlate-signals", role: "threat-analyst", title: "Correlate the signals",
    brief: "The sign-in sequence and endpoint alert are close in time. A DNS pattern is unusual, but the resolver baseline is not current.",
    options: [
      { id: "declare-compromise", label: "Declare a confirmed breach from the DNS pattern alone." },
      { id: "correlate", label: "Compare timestamps, account context, endpoint telemetry and the resolver baseline; record what remains uncertain." },
      { id: "delete-noise", label: "Discard the DNS and endpoint records as false positives." },
    ],
    correctOption: "correlate",
    feedback: "Correlation across independent sources improves confidence, but an unusual signal remains an indicator until validated.",
    handoff: "The analyst provides a scoped timeline and identifies the missing resolver context for the evidence custodian.",
  },
  {
    id: "preserve-records", role: "evidence-custodian", title: "Preserve the evidence",
    brief: "The identity logs rotate frequently. A witness statement and configuration snapshot are also available.",
    options: [
      { id: "preserve-provenance", label: "Preserve relevant logs, record source and collection time, maintain integrity and document each handling step." },
      { id: "edit-originals", label: "Edit the original logs to remove irrelevant events." },
      { id: "share-everywhere", label: "Copy all records into an unrestricted public folder." },
    ],
    correctOption: "preserve-provenance",
    feedback: "Preservation, provenance, integrity and documented handling make evidence useful and auditable.",
    handoff: "The custodian hands the team a documented evidence index and notes which sources still need corroboration.",
  },
];

export const TEAM_OPERATIONS_STORAGE_KEY = "cyberbreach.team-operations.v1";

export function getTeamOperationsStorageKey(userId?: string | null): string {
  const accountId = typeof userId === "string" ? userId.trim() : "";
  return accountId
    ? `${TEAM_OPERATIONS_STORAGE_KEY}:account:${accountId}`
    : `${TEAM_OPERATIONS_STORAGE_KEY}:guest`;
}

export type TeamTaskRecord = { taskId: string; selectedOption: string; correct: boolean; updatedAt?: string };

export function validateTeamTaskRecords(value: unknown): TeamTaskRecord[] {
  if (!Array.isArray(value)) return [];
  const latest = new Map<string, TeamTaskRecord>();
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const task = teamTasks.find((candidate) => candidate.id === record.taskId);
    const option = task?.options.find((candidate) => candidate.id === record.selectedOption);
    if (!task || !option) continue;
    const updatedAt = typeof record.updatedAt === "string" && Number.isFinite(Date.parse(record.updatedAt))
      ? record.updatedAt
      : undefined;
    latest.set(task.id, {
      taskId: task.id,
      selectedOption: option.id,
      correct: option.id === task.correctOption,
      ...(updatedAt ? { updatedAt } : {}),
    });
  }
  return teamTasks.flatMap((task) => latest.has(task.id) ? [latest.get(task.id)!] : []);
}

export function recordTeamTask(records: TeamTaskRecord[], taskId: string, optionId: string, updatedAt = new Date().toISOString()): TeamTaskRecord[] {
  const task = teamTasks.find((item) => item.id === taskId);
  const option = task?.options.find((item) => item.id === optionId);
  if (!task || !option) return records;
  return validateTeamTaskRecords([...records.filter((item) => item.taskId !== taskId), {
    taskId, selectedOption: optionId, correct: option.id === task.correctOption, updatedAt,
  }]);
}

export function getTeamMissionSummary(records: TeamTaskRecord[]) {
  const valid = validateTeamTaskRecords(records);
  const completed = valid.filter((record) => record.correct).length;
  return { completed, total: teamTasks.length, allRolesCovered: teamRoles.every((role) => valid.some((record) => teamTasks.find((task) => task.id === record.taskId)?.role === role.id && record.correct)) };
}
