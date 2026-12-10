import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const source=readFileSync(fileURLToPath(new URL("./DockerLabFactoryPage.tsx",import.meta.url)),"utf8");
describe("Docker Lab Factory",()=>{
 it("offers three vulnerable training applications and one defensive data-analysis tool",()=>{for(const x of ["OWASP Juice Shop","OWASP WebGoat","Damn Vulnerable Web Application","GCHQ CyberChef","ghcr.io/gchq/cyberchef:11.5.0","8082"])expect(source).toContain(x);});
 it("binds host ports to localhost, uses an internal network and provides teardown",()=>{expect(source).toContain("127.0.0.1:");expect(source).toContain('lab.port+":"+lab.containerPort');expect(source).toContain("internal: true");expect(source).toContain("mem_limit: 1g");expect(source).toContain("pids_limit: 256");expect(source).toContain('docker compose -f "+filename+" down');});
 it("does not claim to control the learner Docker host",()=>{expect(source).toContain("does not control Docker");expect(source).toContain("install software, start containers");});
 it("supports review and download of generated compose files",()=>{expect(source).toContain("DOWNLOAD COMPOSE FILE");expect(source).toContain("compose.");});
});
