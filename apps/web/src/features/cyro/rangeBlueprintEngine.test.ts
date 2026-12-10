import {describe,expect,it} from "vitest";
import {createRangeExport,estimateRangeResources,labBlueprints,validateLabBlueprint} from "./rangeBlueprintEngine";
describe("CyberBreach range blueprint engine",()=>{
 it("provides four progressive isolated range blueprints",()=>{expect(labBlueprints).toHaveLength(4);expect(labBlueprints.every(x=>x.networks.includes("student")&&x.networks.includes("target"))).toBe(true);});
 it("calculates resource requirements",()=>{const x=estimateRangeResources(labBlueprints[0]);expect(x.nodeCount).toBe(4);expect(x.cpu).toBe(8);expect(x.memoryGb).toBe(11);});
 it("rejects duplicate node IDs and invalid resource values",()=>{const b=labBlueprints[0];const result=validateLabBlueprint({...b,nodes:[...b.nodes,{...b.nodes[0],cpu:0}]});expect(result.issues.some(x=>x.code==="DUPLICATE_NODE")).toBe(true);expect(result.issues.some(x=>x.code==="CPU_LIMIT")).toBe(true);expect(result.canExport).toBe(false);});
 it("warns on unpinned latest images and oversized resource profiles",()=>{const b=labBlueprints[0];const result=validateLabBlueprint({...b,nodes:b.nodes.map((n,i)=>({...n,image:i===0?"example/tool:latest":n.image,cpu:4,memoryGb:8}))});expect(result.issues.some(x=>x.code==="IMAGE_PIN")).toBe(true);expect(result.issues.some(x=>x.code==="CPU_BUDGET")).toBe(true);});
 it("exports a blueprint with explicit non-execution safety defaults",()=>{const result=createRangeExport(labBlueprints[0]);expect(result.mode).toBe("blueprint-only-not-provisioned");expect(result.safety.publicIngress).toBe(false);expect(result.safety.automaticExecution).toBe(false);});
});