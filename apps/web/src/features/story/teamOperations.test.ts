import { describe, expect, it } from "vitest";
import { getTeamMissionSummary, getTeamOperationsStorageKey, TEAM_OPERATIONS_STORAGE_KEY, recordTeamTask, teamRoles, teamTasks, validateTeamTaskRecords } from "./teamOperations";

describe("cooperative team operations tabletop", () => {
  it("assigns one distinct responsibility to each simulated role", () => {
    expect(teamRoles).toHaveLength(3);
    expect(new Set(teamTasks.map((task) => task.role)).size).toBe(3);
  });

  it("records a correct task and derives role coverage", () => {
    let records = recordTeamTask([], "set-response-priority", "scope-first");
    records = recordTeamTask(records, "correlate-signals", "correlate");
    records = recordTeamTask(records, "preserve-records", "preserve-provenance");
    expect(getTeamMissionSummary(records)).toEqual({ completed: 3, total: 3, allRolesCovered: true });
  });

  it("does not count an incorrect response as completed", () => {
    const records = recordTeamTask([], "set-response-priority", "shut-everything");
    expect(getTeamMissionSummary(records)).toEqual({ completed: 0, total: 3, allRolesCovered: false });
  });

  it("sanitizes unknown tasks and options from restored data", () => {
    const records = validateTeamTaskRecords([
      { taskId: "unknown", selectedOption: "scope-first" },
      { taskId: "set-response-priority", selectedOption: "unknown" },
      { taskId: "set-response-priority", selectedOption: "scope-first" },
    ]);
    expect(records).toHaveLength(1);
    expect(records[0].correct).toBe(true);
  });

  it("keeps guest and signed-in tabletop records in separate browser storage scopes", () => {
    const guestKey = getTeamOperationsStorageKey();
    const firstAccountKey = getTeamOperationsStorageKey("user-one");
    const secondAccountKey = getTeamOperationsStorageKey("user-two");

    expect(guestKey).toBe(`${TEAM_OPERATIONS_STORAGE_KEY}:guest`);
    expect(firstAccountKey).toBe(`${TEAM_OPERATIONS_STORAGE_KEY}:account:user-one`);
    expect(secondAccountKey).toBe(`${TEAM_OPERATIONS_STORAGE_KEY}:account:user-two`);
    expect(new Set([guestKey, firstAccountKey, secondAccountKey]).size).toBe(3);
  });

  it("allows a team role to reconsider its answer", () => {
    const first = recordTeamTask([], "correlate-signals", "declare-compromise");
    const revised = recordTeamTask(first, "correlate-signals", "correlate");
    expect(revised).toHaveLength(1);
    expect(revised[0].correct).toBe(true);
  });
});
