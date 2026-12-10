import { describe, expect, it } from "vitest";
import { parseCsv, parseLinuxAuth, parseWindowsEventXml, searchEvidence, scoreEvidenceSubmission } from "./dataBackedLabEngine";
describe("data-backed lab evidence engine",()=>{
 it("parses quoted CSV values",()=>{expect(parseCsv('name,detail\n"alice","first, second"')[0].detail).toBe("first, second");});
 it("parses Windows event IDs and named fields",()=>{const rows=parseWindowsEventXml('<Event><System><Provider Name="Security"/><EventID>4625</EventID><TimeCreated SystemTime="2026-12-09T10:00:00Z"/><Computer>LAB01</Computer></System><EventData><Data Name="TargetUserName">admin</Data></EventData></Event>');expect(rows[0].event_id).toBe("4625");expect(rows[0].TargetUserName).toBe("admin");});
 it("normalises Linux SSH records",()=>{const rows=parseLinuxAuth('Dec  9 10:01:11 host sshd[1]: Failed password for invalid user admin from 203.0.113.5 port 22 ssh2');expect(rows[0].event).toBe("Failed");expect(rows[0].account).toBe("admin");});
 it("supports field-scoped evidence search",()=>{expect(searchEvidence([{event_id:"4625",account:"admin"},{event_id:"4624",account:"alice"}],"event_id:4625 account:admin")).toHaveLength(1);});
 it("grades authored demo answers and rewards evidence references",()=>{expect(scoreEvidenceSubmission("FLAG-X","flag-x",["packet-1"]).score).toBe(70);});
});