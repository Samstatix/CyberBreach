import { describe, expect, it } from "vitest";
import { isLabSessionLeaseExpired, transitionLabSession, type LabSessionRecord } from "./sessionLifecycle";

const session: LabSessionRecord = {
  id: "session-1",
  ownerId: "learner-1",
  templateId: "linux-foundations-synthetic",
  state: "queued",
  createdAt: "2026-12-13T00:00:00.000Z",
  updatedAt: "2026-12-13T00:00:00.000Z",
  expiresAt: "2026-12-13T01:00:00.000Z",
  terminatedAt: null,
  failureCode: null,
};

describe("RangeForge session lifecycle contract", () => {
  it("allows a session to move from queued to provisioning to ready", () => {
    const provisioning = transitionLabSession(session, "begin-provisioning", "2026-12-13T00:01:00.000Z");
    expect(provisioning.ok && provisioning.session.state).toBe("provisioning");
    if (!provisioning.ok) return;
    const ready = transitionLabSession(provisioning.session, "provisioning-succeeded", "2026-12-13T00:02:00.000Z");
    expect(ready.ok && ready.session.state).toBe("ready");
  });

  it("rejects impossible transitions such as queued directly to ready", () => {
    expect(transitionLabSession(session, "provisioning-succeeded", "2026-12-13T00:01:00.000Z"))
      .toEqual({ ok: false, reason: "invalid-transition" });
  });

  it("records provisioning failures without exposing internal worker details", () => {
    const result = transitionLabSession(session, "provisioning-failed", "2026-12-13T00:01:00.000Z");
    expect(result.ok && result.session).toMatchObject({ state: "failed", failureCode: "provisioning_failed" });
  });

  it("requires cleanup confirmation before a terminating session becomes terminated", () => {
    const result = transitionLabSession({ ...session, state: "ready" }, "request-termination", "2026-12-13T00:10:00.000Z");
    expect(result.ok && result.session.state).toBe("terminating");
    if (!result.ok) return;
    expect(transitionLabSession(result.session, "worker-stopped", "2026-12-13T00:11:00.000Z"))
      .toMatchObject({ ok: true, session: { state: "terminated", terminatedAt: "2026-12-13T00:11:00.000Z" } });
  });

  it("makes repeated worker-stopped notifications idempotent", () => {
    const ended = { ...session, state: "terminated" as const, terminatedAt: "2026-12-13T00:11:00.000Z" };
    expect(transitionLabSession(ended, "worker-stopped", "2026-12-13T00:12:00.000Z"))
      .toEqual({ ok: true, session: ended, changed: false });
  });

  it("detects lease expiry at the exact deadline without expiring terminal sessions", () => {
    expect(isLabSessionLeaseExpired(session, "2026-12-13T01:00:00.000Z")).toBe(true);
    expect(isLabSessionLeaseExpired({ ...session, state: "terminated" }, "2026-12-13T02:00:00.000Z")).toBe(false);
  });

  it("rejects invalid timestamps", () => {
    expect(transitionLabSession(session, "begin-provisioning", "not-a-date"))
      .toEqual({ ok: false, reason: "invalid-time" });
    expect(isLabSessionLeaseExpired(session, "not-a-date")).toBe(false);
  });
});
