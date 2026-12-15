/**
 * Local synthetic-only RangeForge worker adapter.
 *
 * This is a deterministic control-plane test adapter. It does not start a
 * process, container, VM, shell or network listener. Never expose this class
 * as a production worker or accept learner-supplied execution commands.
 */
export type SyntheticLabTemplate = {
  id: string;
  displayName: string;
  maxSessionMinutes: number;
};

export type SyntheticWorkerSession = {
  sessionId: string;
  ownerId: string;
  templateId: string;
  state: "running" | "stopped";
  createdAt: string;
  expiresAt: string;
};

export type SyntheticWorkerError =
  | "unknown-template"
  | "session-exists"
  | "session-not-found"
  | "not-owner"
  | "session-expired"
  | "session-stopped"
  | "invalid-duration";

export type SyntheticWorkerResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: SyntheticWorkerError };

export class LocalSyntheticWorkerAdapter {
  private readonly sessions = new Map<string, SyntheticWorkerSession>();
  private readonly templates = new Map<string, SyntheticLabTemplate>();

  constructor(templates: readonly SyntheticLabTemplate[]) {
    for (const template of templates) {
      if (template.maxSessionMinutes <= 0 || this.templates.has(template.id)) {
        throw new Error("Invalid or duplicate synthetic lab template");
      }
      this.templates.set(template.id, template);
    }
  }

  provision(input: {
    sessionId: string;
    ownerId: string;
    templateId: string;
    durationMinutes: number;
    now: string;
  }): SyntheticWorkerResult<SyntheticWorkerSession> {
    const template = this.templates.get(input.templateId);
    if (!template) return { ok: false, error: "unknown-template" };
    if (this.sessions.has(input.sessionId)) return { ok: false, error: "session-exists" };

    const now = Date.parse(input.now);
    if (
      !Number.isFinite(now)
      || !Number.isInteger(input.durationMinutes)
      || input.durationMinutes < 1
      || input.durationMinutes > template.maxSessionMinutes
    ) {
      return { ok: false, error: "invalid-duration" };
    }

    const session: SyntheticWorkerSession = {
      sessionId: input.sessionId,
      ownerId: input.ownerId,
      templateId: input.templateId,
      state: "running",
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + input.durationMinutes * 60_000).toISOString(),
    };
    this.sessions.set(session.sessionId, session);
    return { ok: true, value: { ...session } };
  }

  inspect(sessionId: string, authenticatedOwnerId: string, now: string): SyntheticWorkerResult<SyntheticWorkerSession> {
    const session = this.sessions.get(sessionId);
    if (!session) return { ok: false, error: "session-not-found" };
    if (session.ownerId !== authenticatedOwnerId) return { ok: false, error: "not-owner" };
    if (!Number.isFinite(Date.parse(now))) return { ok: false, error: "invalid-duration" };

    if (session.state === "running" && Date.parse(now) >= Date.parse(session.expiresAt)) {
      const expired = { ...session, state: "stopped" as const };
      this.sessions.set(sessionId, expired);
      return { ok: false, error: "session-expired" };
    }
    if (session.state === "stopped") return { ok: false, error: "session-stopped" };
    return { ok: true, value: { ...session } };
  }

  terminate(sessionId: string, authenticatedOwnerId: string): SyntheticWorkerResult<{ stopped: true }> {
    const session = this.sessions.get(sessionId);
    if (!session) return { ok: false, error: "session-not-found" };
    if (session.ownerId !== authenticatedOwnerId) return { ok: false, error: "not-owner" };
    if (session.state === "stopped") return { ok: true, value: { stopped: true } };

    this.sessions.set(sessionId, { ...session, state: "stopped" });
    return { ok: true, value: { stopped: true } };
  }

  /** Test/operator-only count; do not expose global worker inventory to learners. */
  getActiveSessionCount(): number {
    return [...this.sessions.values()].filter((session) => session.state === "running").length;
  }
}
