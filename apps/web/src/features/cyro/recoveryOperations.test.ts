import{describe,it,expect}from"vitest";
import{getRecoveryScenario}from"./recoveryOperations";
describe("recovery operations simulator",()=>{const ids=["authentication-anomaly","public-test-endpoint","unexpected-data-export"];
it("provides four scenario-specific recovery checks and gates",()=>{for(const id of ids){const p=getRecoveryScenario(id);expect(p?.checks).toHaveLength(4);expect(p?.gates).toHaveLength(4);expect(new Set(p?.checks.map(c=>c.id)).size).toBe(4);for(const c of p!.checks){expect(c.owner.length).toBeGreaterThan(2);expect(c.validation.length).toBeGreaterThan(20);expect(c.successSignal.length).toBeGreaterThan(15);expect(c.rollback.length).toBeGreaterThan(15);}}});
it("requires owner validation and explicit rollback or hold conditions",()=>{for(const id of ids)for(const c of getRecoveryScenario(id)!.checks)expect(c.rollback).toMatch(/keep|restore|return|pause|maintain|revert|rollback|stop|re-pause/i);});
it("returns undefined for unknown scenarios",()=>{expect(getRecoveryScenario("unknown")).toBeUndefined();});
});