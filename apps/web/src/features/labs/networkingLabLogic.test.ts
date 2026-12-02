import {describe,expect,it} from "vitest";
import {explainTrainingPort,isValidTrainingIpv4,lookupTrainingDns,simulateTrainingHttp,websitePacketJourney} from "./networkingLabLogic";
describe("networking foundations training logic",()=>{
 it("resolves A records and follows CNAME aliases",()=>{
  expect(lookupTrainingDns("portal.cyberlab.test").records[0].value).toBe("192.0.2.80");
  const alias=lookupTrainingDns("API.CYBERLAB.TEST");
  expect(alias.records.map(record=>record.type)).toEqual(["CNAME","A"]);
  expect(alias.records[1].value).toBe("192.0.2.81");
 });
 it("returns NXDOMAIN for names outside the synthetic training zone",()=>{
  const result=lookupTrainingDns("unknown.cyberlab.test");
  expect(result.found).toBe(false);
  expect(result.explanation).toContain("NXDOMAIN");
 });
 it("explains common service ports without assuming unknown services",()=>{
  expect(explainTrainingPort("443").name).toBe("HTTPS");
  expect(explainTrainingPort("53").transport).toBe("UDP");
  expect(explainTrainingPort("8080").name).toContain("Unassigned");
  expect(explainTrainingPort("65536").valid).toBe(false);
 });
 it("simulates HTTP methods and status responses deterministically",()=>{
  expect(simulateTrainingHttp("GET","/").status).toBe(200);
  expect(simulateTrainingHttp("GET","/profile").status).toBe(401);
  expect(simulateTrainingHttp("GET","/admin").status).toBe(403);
  expect(simulateTrainingHttp("GET","/unknown").status).toBe(404);
  expect(simulateTrainingHttp("POST","/").status).toBe(405);
  expect(simulateTrainingHttp("HEAD","/courses").body).toBe("");
 });
 it("provides a complete ordered request journey",()=>{
  expect(websitePacketJourney).toHaveLength(6);
  expect(websitePacketJourney[0].protocol).toBe("DNS query");
  expect(websitePacketJourney.at(-1)?.protocol).toBe("HTTP 200 response");
 });
 it("validates IPv4 octets and rejects malformed addresses",()=>{
  expect(isValidTrainingIpv4("192.0.2.25")).toBe(true);
  expect(isValidTrainingIpv4("256.0.2.25")).toBe(false);
  expect(isValidTrainingIpv4("192.0.2")).toBe(false);
  expect(isValidTrainingIpv4("abc.def.ghi.jkl")).toBe(false);
 });
});
