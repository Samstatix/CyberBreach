import{describe,it,expect}from"vitest";
import{detectionRules,evaluateDetectionRule}from"./detectionEngineering";
describe("detection engineering workbench",()=>{
it("provides three distinct synthetic detection rules",()=>{expect(detectionRules).toHaveLength(3);expect(new Set(detectionRules.map(r=>r.id)).size).toBe(3);});
it("calculates false positives, missed signals, precision and recall",()=>{const r=evaluateDetectionRule(detectionRules[0],8);expect(r.triggered.map(w=>w.id)).toEqual(["A3","A5"]);expect(r.falsePositives).toHaveLength(0);expect(r.missed).toHaveLength(0);expect(r.precision).toBe(1);expect(r.recall).toBe(1);});
it("shows the sensitivity trade-off when the threshold is lowered",()=>{const rule=detectionRules[0],strict=evaluateDetectionRule(rule,12),loose=evaluateDetectionRule(rule,3);expect(loose.triggered.length).toBeGreaterThan(strict.triggered.length);expect(loose.falsePositives.length).toBeGreaterThan(strict.falsePositives.length);});
it("does not alert on all windows when the threshold exceeds every count",()=>{const r=evaluateDetectionRule(detectionRules[1],5);expect(r.triggered).toHaveLength(0);expect(r.precision).toBe(0);expect(r.missed).toHaveLength(2);});
});