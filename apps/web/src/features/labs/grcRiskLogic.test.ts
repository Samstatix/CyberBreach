import {describe,expect,it} from "vitest";
import {calculateRiskScore,classifyRisk,enterpriseRisks,filterEnterpriseRisks,isRiskAnswerCorrect,riskQuestions,securityControls,summariseControls,summariseEnterpriseRisks} from "./grcRiskLogic";
describe("Security governance and enterprise risk management",()=>{
 it("calculates inherent and residual scores using the documented model",()=>{expect(calculateRiskScore(4,5,1)).toEqual({inherent:20,residual:16});expect(calculateRiskScore(3,3,3)).toEqual({inherent:9,residual:4});});
 it("classifies the four residual risk bands",()=>{expect([1,5,10,16,25].map(classifyRisk)).toEqual(["low","medium","high","critical","critical"]);});
 it("contains eight risks with expected residual distribution",()=>{expect(enterpriseRisks).toHaveLength(8);expect(summariseEnterpriseRisks()).toEqual({total:8,critical:1,high:3,medium:3,low:1,open:4,inProgress:3,treated:1});});
 it("filters risk items by text, residual level and area",()=>{expect(filterEnterpriseRisks(enterpriseRisks,"supplier").length).toBe(1);expect(filterEnterpriseRisks(enterpriseRisks,"","critical").length).toBe(1);expect(filterEnterpriseRisks(enterpriseRisks,"","all","Identity").length).toBe(1);});
 it("summarises control evidence across six areas",()=>{expect(securityControls).toHaveLength(6);expect(summariseControls()).toEqual({total:6,effective:0,partial:4,gaps:2});});
 it("provides five knowledge questions with four answer options",()=>{expect(riskQuestions).toHaveLength(5);expect(riskQuestions.every(q=>q.options.length===4)).toBe(true);});
 it("validates selected answers and unknown question IDs",()=>{expect(isRiskAnswerCorrect("q1",1)).toBe(true);expect(isRiskAnswerCorrect("q1",0)).toBe(false);expect(isRiskAnswerCorrect("missing",0)).toBe(false);});
});
