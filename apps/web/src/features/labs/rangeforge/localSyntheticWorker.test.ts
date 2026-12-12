import { describe, expect, it } from "vitest";
import { LocalSyntheticWorkerAdapter } from "./localSyntheticWorker";

const makeAdapter = () => new LocalSyntheticWorkerAdapter([
  { id: "linux-foundations-synthetic", displayName: "Synthetic Linux Foundations", maxSessionMinutes: 30 },
]);
const base = {
  sessionId: "session-a",
  ownerId: "learner-a",
  templateId: "linux-foundations-synthetic",
  durationMinutes: 20,
  now: "2026-12-13T00:00:00.000Z",
};

describe("Local synthetic RangeForge worker adapter", () => {
  it("provisions only allow-listed synthetic templates with bounded duration", () => {
    const adapter = makeAdapter();
    expect(adapter.provision(base)).toMatchObject({ ok: true, value: { state: "running", ownerId: "learner-a" } });
    expect(adapter.provision({ ...base, sessionId: "session-b", templateId: "arbitrary-shell" }))
      .toEqual({ ok: false, error: "unknown-template" });
    expect(adapter.provision({ ...base, sessionId: "session-c", durationMinutes: 31 }))
      .toEqual({ ok: false, error: "invalid-duration" });
  });

  it("prevents another learner from inspecting or terminating a session", () => {
    const adapter = makeAdapter();
    adapter.provision(base);
    expect(adapter.inspect("session-a", "learner-b", "2026-12-13T00:01:00.000Z"))
      .toEqual({ ok: false, error: "not-owner" });
    expect(adapter.terminate("session-a", "learner-b"))
      .toEqual({ ok: false, error: "not-owner" });
    expect(adapter.getActiveSessionCount()).toBe(1);
  });

  it("allows the owner to inspect and terminate their own session", () => {
    const adapter = makeAdapter();
    adapter.provision(base);
    expect(adapter.inspect("session-a", "learner-a", "2026-12-13T00:01:00.000Z")).toMatchObject({ ok: true });
    expect(adapter.terminate("session-a", "learner-a")).toEqual({ ok: true, value: { stopped: true } });
    expect(adapter.getActiveSessionCount()).toBe(0);
  });

  it("makes termination idempotent", () => {
    const adapter = makeAdapter();
    adapter.provision(base);
    adapter.terminate("session-a", "learner-a");
    expect(adapter.terminate("session-a", "learner-a")).toEqual({ ok: true, value: { stopped: true } });
  });

  it("stops a session when its lease expires", () => {
    const adapter = makeAdapter();
    adapter.provision(base);
    expect(adapter.inspect("session-a", "learner-a", "2026-12-13T00:20:00.000Z"))
      .toEqual({ ok: false, error: "session-expired" });
    expect(adapter.getActiveSessionCount()).toBe(0);
  });

  it("rejects duplicate session IDs and malformed timestamps", () => {
    const adapter = makeAdapter();
    adapter.provision(base);
    expect(adapter.provision(base)).toEqual({ ok: false, error: "session-exists" });
    expect(adapter.provision({ ...base, sessionId: "session-b", now: "invalid" }))
      .toEqual({ ok: false, error: "invalid-duration" });
  });
});
