import { expect,it } from "vitest";
import { sanitizeLabProgress } from "./labProgress";
it("preserves only valid steps belonging to the selected lab",()=>{
  expect(sanitizeLabProgress({responses:{"lab:step-1":"note","lab:invalid":"discard","other:step-1":"private","lab:step-2":3},checked:{"lab:step-1":true,"lab:step-2":"true","other:step-1":true}},"lab",["step-1","step-2"])).toEqual({responses:{"lab:step-1":"note"},checked:{"lab:step-1":true}});
});
it("handles missing or malformed progress and bounds notes",()=>{
  expect(sanitizeLabProgress(null,"lab",["step-1"])).toEqual({responses:{},checked:{}});
  expect(sanitizeLabProgress({responses:{"lab:step-1":"x".repeat(9000)}},"lab",["step-1"]).responses["lab:step-1"].length).toBe(8000);
});
