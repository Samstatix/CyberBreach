import {describe,expect,it} from "vitest";
import {describeOctalPermissions,filterTrainingLogs,permissionMeaning,searchTrainingProcesses,trainingLogs,trainingProcesses} from "./linuxFoundationsLogic";
describe("Linux foundations learning helpers",()=>{
 it("decodes valid octal permission modes",()=>{
  expect(describeOctalPermissions("640")).toMatchObject({owner:"rw-",group:"r--",others:"---",valid:true});
  expect(describeOctalPermissions("755")).toMatchObject({owner:"rwx",group:"r-x",others:"r-x",valid:true});
  expect(describeOctalPermissions("000").valid).toBe(true);
  expect(describeOctalPermissions("777").owner).toBe("rwx");
 });
 it("rejects malformed permission modes",()=>{
  for(const value of ["","64","888","-rw","7777","abc"])expect(describeOctalPermissions(value).valid).toBe(false);
 });
 it("explains permission triplets",()=>{
  expect(permissionMeaning("rw-")).toBe("read, write");
  expect(permissionMeaning("r-x")).toBe("read, execute");
  expect(permissionMeaning("---")).toBe("no permissions");
  expect(permissionMeaning("bad")).toContain("Invalid");
 });
 it("filters synthetic processes safely by PID, user, name or state",()=>{
  expect(searchTrainingProcesses(trainingProcesses,"nginx")).toHaveLength(1);
  expect(searchTrainingProcesses(trainingProcesses,"412")[0].name).toBe("sshd");
  expect(searchTrainingProcesses(trainingProcesses,"sleeping")).toHaveLength(2);
  expect(searchTrainingProcesses(trainingProcesses,"missing")).toHaveLength(0);
  expect(searchTrainingProcesses(trainingProcesses,"")).toHaveLength(trainingProcesses.length);
 });
 it("filters logs by severity",()=>{
  expect(filterTrainingLogs(trainingLogs,"ALL")).toHaveLength(7);
  expect(filterTrainingLogs(trainingLogs,"WARN")).toHaveLength(3);
  expect(filterTrainingLogs(trainingLogs,"ERROR")[0].message).toContain("Backup job failed");
  expect(filterTrainingLogs(trainingLogs,"INFO")).toHaveLength(3);
 });
});
