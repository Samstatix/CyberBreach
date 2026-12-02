import {describe,expect,it} from "vitest";
import {filterSupplyChainFindings,getPipelineControlSummary,isPipelineAnswerCorrect,pipelineControls,pipelineEvidence,pipelineQuestions,summarizeSupplyChain,supplyChainFindings} from "./devSecOpsLogic";
describe("DevSecOps and software supply-chain security",()=>{
 it("contains seven findings with the expected severity distribution",()=>{expect(supplyChainFindings).toHaveLength(7);expect(summarizeSupplyChain()).toEqual({total:7,critical:1,high:3,medium:2,low:1});});
 it("filters findings by text, severity and area",()=>{expect(filterSupplyChainFindings(supplyChainFindings,"secret").length).toBe(1);expect(filterSupplyChainFindings(supplyChainFindings,"","high").length).toBe(3);expect(filterSupplyChainFindings(supplyChainFindings,"","all","Artifact integrity").length).toBe(1);});
 it("records three positive baseline controls",()=>{expect(getPipelineControlSummary()).toEqual({total:3,passed:3,gaps:0});});
 it("includes workflow, dependency, deployment and artifact evidence",()=>{expect(pipelineEvidence).toHaveLength(4);expect(pipelineEvidence.some(e=>e.file.includes("workflow"))).toBe(true);expect(pipelineEvidence.some(e=>e.file.includes("production"))).toBe(true);});
 it("provides five knowledge checks with four options each",()=>{expect(pipelineQuestions).toHaveLength(5);expect(pipelineQuestions.every(q=>q.options.length===4)).toBe(true);});
 it("validates correct answers and rejects unknown question IDs",()=>{expect(isPipelineAnswerCorrect("q1",1)).toBe(true);expect(isPipelineAnswerCorrect("q1",0)).toBe(false);expect(isPipelineAnswerCorrect("missing",0)).toBe(false);});
});
