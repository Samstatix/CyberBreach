/**
 * RangeForge session lifecycle contract.
 *
 * This module is a pure control-plane state machine. It does not provision
 * containers, execute commands, or expose worker credentials. A trusted
 * backend must authenticate ownership and enforce every transition.
 */
export type LabSessionState =
  | "queued"
  | "provisioning"
  | "ready"
  | "terminating"
  | "terminated"
  | "expired"
  | "failed";

export type LabSessionEvent =
  | "begin-provisioning"
  | "provisioning-succeeded"
  | "provisioning-failed"
  | "request-termination"
  | "lease-expired"
  | "worker-stopped"
  | "cleanup-failed";

export type LabSessionRecord = {
  id: string;
  ownerId: string;
  templateId: string;
  state: LabSessionState;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  terminatedAt: string | null;
  failureCode: string | null;
};

export type TransitionResult =
  | { ok: true; session: LabSessionRecord; changed: boolean }
  | { ok: false; reason: "invalid-transition" | "invalid-time" };

const transitions: Record<LabSessionState, Partial<Record<LabSessionEvent, LabSessionState>>> = {
  queued: {
    "begin-provisioning": "provisioning",
    "request-termination": "terminated",
    "provisioning-failed": "failed",
  },
  provisioning: {
    "provisioning-succeeded": "ready",
    "provisioning-failed": "failed",
    "request-termination": "terminating",
    "lease-expired": "terminating",
  },
  ready: {
    "request-termination": "terminating",
    "lease-expired": "expired",
  },
  terminating: {
    "worker-stopped": "terminated",
    "cleanup-failed": "failed",
  },
  expired: {
    "request-termination": "terminating",
  },
  failed: {
    "request-termination": "terminating",
  },
  terminated: {},
};

/**
 * Applies one validated lifecycle event. Repeating a terminal event is
 * idempotent. Callers must persist the returned record transactionally and
 * separately verify worker/storage deletion before emitting worker-stopped.
 */
export function transitionLabSession(
  current: LabSessionRecord,
  event: LabSessionEvent,
  now: string,
): TransitionResult {
  const timestamp = Date.parse(now);
  if (!Number.isFinite(timestamp)) return { ok: false, reason: "invalid-time" };

  if (
    (current.state === "terminated" && event === "worker-stopped") ||
    (current.state === "expired" && event === "lease-expired")
  ) {
    return { ok: true, session: current, changed: false };
  }

  const next = transitions[current.state][event];
  if (!next) return { ok: false, reason: "invalid-transition" };

  const session: LabSessionRecord = {
    ...current,
    state: next,
    updatedAt: new Date(timestamp).toISOString(),
    terminatedAt: next === "terminated" ? new Date(timestamp).toISOString() : current.terminatedAt,
    failureCode: event === "provisioning-failed"
      ? "provisioning_failed"
      : event === "cleanup-failed"
        ? "cleanup_failed"
        : current.failureCode,
  };

  return { ok: true, session, changed: true };
}

/** Returns true when a non-terminal session has reached its lease deadline. */
export function isLabSessionLeaseExpired(session: LabSessionRecord, now: string): boolean {
  const timestamp = Date.parse(now);
  const deadline = Date.parse(session.expiresAt);
  return Number.isFinite(timestamp)
    && Number.isFinite(deadline)
    && timestamp >= deadline
    && session.state !== "terminated"
    && session.state !== "failed"
    && session.state !== "expired";
}
