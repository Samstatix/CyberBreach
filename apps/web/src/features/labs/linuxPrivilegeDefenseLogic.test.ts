import {describe,expect,it} from "vitest";
import {getOpenPrivilegeFindings,getPrivilegeRiskSummary,privilegeEvidence,privilegeFindings,validateRemediationIds} from "./linuxPrivilegeDefenseLogic";
describe("Linux privilege escalation defensive investigation",()=>{
 it("starts with six documented synthetic findings",()=>{
  expect(privilegeFindings).toHaveLength(6);
  expect(privilegeEvidence).toHaveLength(6);
  expect(getOpenPrivilegeFindings([])).toHaveLength(6);
 });
 it("covers SUID, sudo, cron, capabilities, PATH and SSH persistence",()=>{
  expect(privilegeFindings.map(f=>f.category)).toEqual(expect.arrayContaining(["SUID / SGID","Sudo policy","Scheduled tasks","Linux capabilities","PATH integrity","SSH persistence"]));
 });
 it("removes only findings whose controls are marked complete",()=>{
  const open=getOpenPrivilegeFindings(["suid-unexpected","cron-writable"]);
  expect(open).toHaveLength(4);
  expect(open.some(f=>f.id==="suid-unexpected"||f.id==="cron-writable")).toBe(false);
 });
 it("summarises severity counts accurately",()=>{
  expect(getPrivilegeRiskSummary(privilegeFindings)).toEqual({critical:2,high:3,medium:1,total:6});
 });
 it("rejects unknown and duplicate remediation identifiers",()=>{
  expect(validateRemediationIds(["suid-unexpected","ssh-persistence"])).toBe(true);
  expect(validateRemediationIds(["not-a-finding"])).toBe(false);
  expect(validateRemediationIds(["suid-unexpected","suid-unexpected"])).toBe(false);
 });
});
