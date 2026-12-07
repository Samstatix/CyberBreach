export type CapstoneStage = {
  id: string;
  title: string;
  objective: string;
  evidence: string[];
  question: string;
  options: Array<{ id: string; label: string }>;
  correctOption: string;
  explanation: string;
};

export const finalCampaignStages: CapstoneStage[] = [
  {
    id: "scope-and-triage",
    title: "Stage 1 — Scope and triage",
    objective: "Determine what is known and define the initial scope without assuming a cause.",
    evidence: ["Synthetic identity alert: repeated failed sign-ins followed by a successful session.", "Synthetic endpoint alert: unusual process activity shortly after the sign-in.", "No verified attribution or confirmed data loss."],
    question: "What is the strongest initial assessment?",
    options: [
      { id: "confirmed-breach", label: "Declare a confirmed breach and attribute it to a named actor." },
      { id: "scoped-investigation", label: "Open a scoped investigation, preserve the initial alerts and validate the affected account and endpoint." },
      { id: "close-alert", label: "Close the alert because no data loss has been confirmed." },
    ],
    correctOption: "scoped-investigation",
    explanation: "The alerts justify investigation, but they do not establish attribution or impact. Preserve the initial record and define scope.",
  },
  {
    id: "preserve-and-correlate",
    title: "Stage 2 — Preserve and correlate",
    objective: "Build a reliable timeline from independent sources.",
    evidence: ["Identity events have timestamps and session metadata.", "Endpoint telemetry records a process launch.", "A witness statement is available but not independently verified."],
    question: "Which evidence-handling approach is strongest?",
    options: [
      { id: "preserve-correlate", label: "Preserve source records and provenance, normalise timestamps and corroborate the witness account." },
      { id: "edit-records", label: "Edit the original logs to remove unrelated events before review." },
      { id: "single-source", label: "Use the witness statement as the sole source because it is easiest to understand." },
    ],
    correctOption: "preserve-correlate",
    explanation: "Preserve originals, document provenance and correlate independent sources. A witness account is useful but should be corroborated.",
  },
  {
    id: "contain-and-recover",
    title: "Stage 3 — Contain and recover",
    objective: "Choose a response that limits risk without causing unnecessary disruption.",
    evidence: ["The affected account and workstation have been scoped in the simulation.", "The organisation has an approved identity containment process.", "Business impact of wider isolation has not been assessed."],
    question: "What is the proportionate response?",
    options: [
      { id: "scope-containment", label: "Use the approved process to contain the affected identity/session, preserve evidence and assess whether host isolation is needed." },
      { id: "disable-everything", label: "Disable every account and shut down all systems." },
      { id: "no-action", label: "Take no action until the investigation identifies an attacker." },
    ],
    correctOption: "scope-containment",
    explanation: "Contain the verified scope through approved controls, preserve evidence and expand only when the evidence and risk justify it.",
  },
  {
    id: "report-and-lessons",
    title: "Stage 4 — Report and learn",
    objective: "Communicate findings, confidence limits and next actions to decision-makers.",
    evidence: ["The simulated response is scoped and documented.", "Some observations remain uncorroborated.", "The root cause and attribution are unresolved."],
    question: "What belongs in the executive report?",
    options: [
      { id: "balanced-report", label: "Summarise confirmed facts, actions, impact known so far, uncertainty, remaining risks and accountable next steps." },
      { id: "claim-certainty", label: "Present the most likely explanation as a proven fact to avoid confusing executives." },
      { id: "omit-gaps", label: "Leave out evidence gaps and unresolved questions." },
    ],
    correctOption: "balanced-report",
    explanation: "A useful report distinguishes facts, assessment and uncertainty, then assigns clear next steps and owners.",
  },
];

export const CAPSTONE_STORAGE_KEY = "cyberbreach.final-campaign.v1";

export function getCapstoneStorageKey(userId?: string | null): string {
  const accountId = typeof userId === "string" ? userId.trim() : "";
  return accountId
    ? `${CAPSTONE_STORAGE_KEY}:account:${accountId}`
    : `${CAPSTONE_STORAGE_KEY}:guest`;
}

export type CapstoneRecord = { stageId: string; selectedOption: string; correct: boolean; updatedAt?: string };

export function validateCapstoneRecords(value: unknown): CapstoneRecord[] {
  if (!Array.isArray(value)) return [];
  const latest = new Map<string, CapstoneRecord>();
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const stage = finalCampaignStages.find((candidate) => candidate.id === record.stageId);
    const option = stage?.options.find((candidate) => candidate.id === record.selectedOption);
    if (!stage || !option) continue;
    const updatedAt = typeof record.updatedAt === "string" && Number.isFinite(Date.parse(record.updatedAt))
      ? record.updatedAt
      : undefined;
    latest.set(stage.id, {
      stageId: stage.id,
      selectedOption: option.id,
      correct: option.id === stage.correctOption,
      ...(updatedAt ? { updatedAt } : {}),
    });
  }
  const ordered: CapstoneRecord[] = [];
  let previousComplete = true;
  for (const stage of finalCampaignStages) {
    const record = latest.get(stage.id);
    if (!record) {
      previousComplete = false;
      continue;
    }
    if (!previousComplete) continue;
    ordered.push(record);
    previousComplete = record.correct;
  }
  return ordered;
}

export function saveCapstoneAnswer(records: CapstoneRecord[], stageId: string, optionId: string, updatedAt = new Date().toISOString()): CapstoneRecord[] {
  const stage = finalCampaignStages.find((item) => item.id === stageId);
  const option = stage?.options.find((item) => item.id === optionId);
  if (!stage || !option) return records;
  const stageIndex = finalCampaignStages.findIndex((item) => item.id === stageId);
  if (stageIndex > 0) {
    const previous = finalCampaignStages[stageIndex - 1];
    if (!records.some((record) => record.stageId === previous.id && record.correct)) return records;
  }
  return validateCapstoneRecords([...records.filter((record) => record.stageId !== stageId), {
    stageId, selectedOption: option.id, correct: option.id === stage.correctOption, updatedAt,
  }]);
}

export function getCapstoneSummary(records: CapstoneRecord[]) {
  const valid = validateCapstoneRecords(records);
  const completed = valid.filter((record) => record.correct).length;
  const nextStage = finalCampaignStages.find((stage) => !valid.some((record) => record.stageId === stage.id && record.correct)) ?? null;
  return { completed, total: finalCampaignStages.length, finished: completed === finalCampaignStages.length, nextStage };
}

export function buildCapstoneReport(records: CapstoneRecord[], learnerNotes = ""): string {
  const valid = validateCapstoneRecords(records);
  const summary = getCapstoneSummary(valid);
  const decisions = finalCampaignStages.map((stage) => {
    const record = valid.find((item) => item.stageId === stage.id);
    const option = stage.options.find((item) => item.id === record?.selectedOption);
    return `- ${stage.title}: ${option?.label ?? "Not completed"} (${record?.correct ? "evidence-aligned response" : "not yet verified"})`;
  });
  const notes = learnerNotes.trim().slice(0, 1200);
  return [
    "CYBERBREACH — SIMULATED INCIDENT EXECUTIVE BRIEF",
    "Case: The Signal at the Edge",
    `Training stages completed: ${summary.completed}/${summary.total}`,
    "",
    "DECISION RECORD",
    ...decisions,
    "",
    "KNOWN LIMITATIONS",
    "This is a fictional training scenario. No real organisation, account or system was investigated. Root cause, impact beyond the supplied scenario and threat attribution remain unconfirmed.",
    "",
    "LEARNER NOTES",
    notes || "No additional learner notes supplied.",
    "",
    "NEXT STEP",
    summary.finished ? "Review the decision record and discuss remaining uncertainty with a mentor." : `Continue with: ${summary.nextStage?.title ?? "the next stage"}.`,
  ].join("\n");
}
