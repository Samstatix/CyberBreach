import {describe,expect,it} from "vitest";
import {assessServerHardening,canAccessFile,initialFirewallRules,initialTrainingServices,initialTrainingUsers,validateFirewallRule} from "./linuxAdministrationLogic";
describe("Linux administration security simulation",()=>{
 it("applies owner, group and other permission precedence",()=>{
  const base={owner:"root",group:"analyst",ownerBits:"rw-",groupBits:"r--",otherBits:"---",user:"analyst",groups:["analyst"]};
  expect(canAccessFile(base,"read")).toBe(true);
  expect(canAccessFile(base,"write")).toBe(false);
  expect(canAccessFile({...base,user:"root"},"write")).toBe(true);
  expect(canAccessFile({...base,user:"websvc",groups:["www-data"]},"read")).toBe(false);
 });
 it("identifies unsafe default services and firewall rules",()=>{
  const findings=assessServerHardening(initialTrainingServices,initialFirewallRules,initialTrainingUsers);
  expect(findings.map(f=>f.id)).toEqual(expect.arrayContaining(["telnet","telnet-port"]));
  expect(findings.some(f=>f.id==="ssh-scope")).toBe(false);
 });
 it("clears legacy-service findings after remediation",()=>{
  const services=initialTrainingServices.map(service=>service.name==="telnet"||service.name==="ftp"?{...service,running:false,enabled:false}:service);
  const rules=initialFirewallRules.filter(rule=>rule.port!==23);
  const findings=assessServerHardening(services,rules,initialTrainingUsers);
  expect(findings.some(f=>f.id==="telnet"||f.id==="ftp"||f.id==="telnet-port")).toBe(false);
 });
 it("detects broad SSH exposure and unexpected sudo grants",()=>{
  const rules=[{port:22,protocol:"tcp" as const,action:"allow" as const,source:"any"}];
  const users=[...initialTrainingUsers,{name:"tempadmin",role:"analyst" as const,groups:["sudo-lab"],sudo:true}];
  const ids=assessServerHardening(initialTrainingServices.filter(s=>s.name!=="telnet"),rules,users).map(f=>f.id);
  expect(ids).toContain("ssh-any");
  expect(ids).toContain("sudo-review");
 });
 it("validates firewall port, protocol and source inputs",()=>{
  expect(validateFirewallRule("22","tcp","192.0.2.0/24")).toBeNull();
  expect(validateFirewallRule("0","tcp","any")).toContain("port");
  expect(validateFirewallRule("65536","tcp","any")).toContain("port");
  expect(validateFirewallRule("23","icmp","any")).toContain("protocol");
  expect(validateFirewallRule("23","tcp","")).toContain("source");
 });
});
