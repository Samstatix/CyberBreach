import {describe,expect,it} from "vitest";
import {filterMemoryProcesses,getConnectionsForProcess,getProcessLineage,isKnownMemoryProcess,memoryConnections,memoryFindings,memoryModules,memoryProcesses,summarizeMemoryRisk} from "./windowsMemoryForensicsLogic";
describe("Windows memory forensics and volatile evidence triage",()=>{
 it("provides ten process records, five connections, five modules and five findings",()=>{expect(memoryProcesses).toHaveLength(11);expect(memoryConnections).toHaveLength(5);expect(memoryModules).toHaveLength(5);expect(memoryFindings).toHaveLength(5);});
 it("filters by process text and elevated risk",()=>{expect(filterMemoryProcesses(memoryProcesses,"powershell").map(p=>p.pid)).toEqual([2644,2812]);expect(filterMemoryProcesses(memoryProcesses,"",true).length).toBe(3);});
 it("reconstructs the document-to-script process lineage",()=>{expect(getProcessLineage(2812).map(p=>p.name)).toEqual(["System","smss.exe","wininit.exe","services.exe","winlogon.exe","explorer.exe","WINWORD.EXE","powershell.exe","rundll32.exe"]);});
 it("links network records to a process ID",()=>{expect(getConnectionsForProcess(2644).length).toBe(2);expect(getConnectionsForProcess(2800).length).toBe(1);});
 it("summarises finding severity",()=>{expect(summarizeMemoryRisk()).toEqual({critical:1,high:3,medium:1,total:5});});
 it("validates known process IDs and retains module evidence",()=>{expect(isKnownMemoryProcess(2644)).toBe(true);expect(isKnownMemoryProcess(9999)).toBe(false);expect(memoryModules.some(m=>m.signature==="unsigned")).toBe(true);});
});
