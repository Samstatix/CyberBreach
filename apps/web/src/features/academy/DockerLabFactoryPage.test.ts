import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const source=readFileSync(fileURLToPath(new URL("./DockerLabFactoryPage.tsx",import.meta.url)),"utf8");
describe("Docker Lab Factory",()=>{
 it("offers three deliberately vulnerable local training templates",()=>{for(const x of ["OWASP Juice Shop","OWASP WebGoat","Damn Vulnerable Web Application"])expect(source).toContain(x);});
 it("binds all published ports to localhost and provides teardown",()=>{expect(source).toContain("127.0.0.1:"+ "");expect(source).toContain("docker compose -f "+ "");expect(source).toContain("down");});
 it("does not claim to control the learner Docker host",()=>{expect(source).toContain("does not control Docker");expect(source).toContain("does not start containers");});
 it("supports review and download of generated compose files",()=>{expect(source).toContain("DOWNLOAD COMPOSE FILE");expect(source).toContain("compose.");});
});
