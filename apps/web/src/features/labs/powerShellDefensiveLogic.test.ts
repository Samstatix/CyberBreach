import {describe,expect,it} from "vitest";
import {powerShellCommands,runPowerShellTrainingCommand} from "./powerShellDefensiveLogic";
describe("PowerShell defensive training simulator",()=>{
 it("provides a fixed set of safe inspection commands",()=>{expect(powerShellCommands).toHaveLength(9);expect(powerShellCommands).toContain("get-winevent -logname security -maxevents 10");});
 it("returns synthetic host information for the exact command",()=>{const r=runPowerShellTrainingCommand("Get-ComputerInfo");expect(r.status).toBe("success");expect(r.output.join(" ")).toContain("Windows 11 Enterprise");});
 it("accepts case, whitespace and quoted parameter variations",()=>{expect(runPowerShellTrainingCommand("  GET-LOCALUSER ").status).toBe("success");expect(runPowerShellTrainingCommand('Get-LocalGroupMember -Group "Administrators"').status).toBe("success");});
 it("rejects arbitrary commands, pipelines and scripts",()=>{for(const command of ["whoami","Get-Process | Remove-Item","Invoke-Expression 'bad'","Get-LocalUser; shutdown",""]){expect(runPowerShellTrainingCommand(command).status).toBe("error");}});
 it("explains the training-only boundary",()=>{const r=runPowerShellTrainingCommand("Get-Help");expect(r.explanation).toContain("documentation");expect(r.output.join(" ")).toContain("allow-listed");});
});
