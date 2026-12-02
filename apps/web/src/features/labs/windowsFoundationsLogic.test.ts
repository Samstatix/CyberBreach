import {describe,expect,it} from "vitest";
import {getOpenWindowsControls,getWindowsEventIds,getWindowsRiskSummary,isValidWindowsControlSet,windowsControls,windowsEvents,windowsUsers} from "./windowsFoundationsLogic";
describe("Windows foundations and endpoint security",()=>{
 it("includes six endpoint controls and six synthetic event records",()=>{expect(windowsControls).toHaveLength(6);expect(windowsEvents).toHaveLength(6);});
 it("starts with one critical and three high-risk controls",()=>{expect(getWindowsRiskSummary(windowsControls)).toEqual({critical:1,high:3,medium:2,total:6});});
 it("returns only controls not marked complete",()=>{expect(getOpenWindowsControls(["defender-realtime","smbv1"])).toHaveLength(4);});
 it("sorts unique Windows event IDs",()=>{expect(getWindowsEventIds(windowsEvents)).toEqual([1102,4624,4625,4672,7045]);});
 it("includes identity examples for standard, support, service and admin roles",()=>{expect(windowsUsers.map(u=>u.role)).toEqual(expect.arrayContaining(["Standard user","Support account","Service account","Privileged administrator","Temporary account"]));});
 it("validates unique known control IDs",()=>{expect(isValidWindowsControlSet(["local-admin","bitlocker"])).toBe(true);expect(isValidWindowsControlSet(["local-admin","local-admin"])).toBe(false);expect(isValidWindowsControlSet(["unknown"])).toBe(false);});
});
