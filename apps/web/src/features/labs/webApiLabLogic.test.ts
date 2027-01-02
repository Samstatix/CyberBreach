import { describe, expect, it } from "vitest";
import { evaluateCors, evaluateRateLimit, evaluateUrlFetch, simulateApiRequest, simulateMassAssignment } from "./webApiLabLogic";

describe("fictional web and API security exercises", () => {
  it("enforces object-level authorization in secure API mode", () => {
    expect(simulateApiRequest("/api/invoices/INV-1002", "user-101", true).status).toBe(403);
    expect(simulateApiRequest("/api/invoices/INV-1002", "user-202", true).status).toBe(200);
    expect(simulateApiRequest("/api/invoices/INV-1002", "user-101", false).status).toBe(200);
    expect(simulateApiRequest("/api/profile", "guest", true).status).toBe(401);
    expect(simulateApiRequest("/etc/passwd", "admin-1", true).status).toBe(404);
  });

  it("contrasts mass assignment with an explicit field allow-list", () => {
    const payload = { displayName: "Taylor Updated", role: "admin", creditLimit: 9999 };
    expect(simulateMassAssignment(payload, false).role).toBe("admin");
    expect(simulateMassAssignment(payload, true).role).toBe("user");
    expect(simulateMassAssignment(payload, true).creditLimit).toBe(100);
    expect(simulateMassAssignment(payload, true).displayName).toBe("Taylor Updated");
  });

  it("applies a deterministic rate limit threshold", () => {
    expect(evaluateRateLimit(4, 5, 60).allowed).toBe(true);
    expect(evaluateRateLimit(6, 5, 60)).toMatchObject({ allowed: false, remaining: 0, retryAfterSeconds: 60 });
  });

  it("blocks private and unapproved hosts in strict URL fetch mode", () => {
    expect(evaluateUrlFetch("docs.training.test", true).allowed).toBe(true);
    expect(evaluateUrlFetch("127.0.0.1", true).allowed).toBe(false);
    expect(evaluateUrlFetch("169.254.169.254", true).allowed).toBe(false);
    expect(evaluateUrlFetch("attacker.example", true).allowed).toBe(false);
    expect(evaluateUrlFetch("attacker.example", false).allowed).toBe(true);
  });

  it("uses exact origin allow-list matching for CORS", () => {
    const allow = ["https://app.training.test"];
    expect(evaluateCors("https://app.training.test", allow).allowed).toBe(true);
    expect(evaluateCors("https://evil.training.test", allow).allowed).toBe(false);
    expect(evaluateCors("null", allow).allowed).toBe(false);
  });
});
