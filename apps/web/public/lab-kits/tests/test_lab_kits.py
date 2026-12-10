import json
import os
import pathlib
import struct
import subprocess
import sys
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]

class LabKitTests(unittest.TestCase):
    def run_tool(self, name, *args):
        return subprocess.run([sys.executable, str(ROOT / name), *map(str,args)],
            cwd=ROOT, text=True, capture_output=True, check=False)

    def test_jsonl_timeline_sorts_and_redacts(self):
        with tempfile.TemporaryDirectory() as tmp:
            out=pathlib.Path(tmp)/"timeline.csv"
            result=self.run_tool("jsonl_timeline.py","sample_auth_events.jsonl","-o",out)
            self.assertEqual(result.returncode,0,result.stderr)
            text=out.read_text(encoding="utf-8")
            self.assertIn("[REDACTED]",text)
            self.assertNotIn("SYNTHETIC-DO-NOT-USE",text)
            self.assertNotIn("SYNTHETIC-NESTED-SECRET",text)
            self.assertLess(text.index("09:00:00"),text.index("09:02:10"))

    def test_ioc_match_is_offline_and_matches_synthetic_values(self):
        result=self.run_tool("ioc_match.py","sample_auth.log","sample_iocs.txt")
        self.assertEqual(result.returncode,0,result.stderr)
        self.assertIn("192.0.2.55",result.stdout)
        self.assertIn("login-check.example",result.stdout)
        self.assertIn("No external lookups",result.stdout)

    def test_sbom_inventory_handles_cyclonedx(self):
        with tempfile.TemporaryDirectory() as tmp:
            out=pathlib.Path(tmp)/"inventory.csv"
            result=self.run_tool("sbom_audit.py","sample.cdx.json","-o",out)
            self.assertEqual(result.returncode,0,result.stderr)
            self.assertIn("synthetic-auth-parser",out.read_text(encoding="utf-8"))
            self.assertIn("MIT",out.read_text(encoding="utf-8"))

    def test_pcap_triage_parses_metadata_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            pcap=pathlib.Path(tmp)/"sample.pcap"
            eth=b"\x00"*12+b"\x08\x00"
            src=bytes([192,0,2,10]); dst=bytes([192,0,2,55])
            ip=struct.pack("!BBHHHBBH4s4s",0x45,0,28,1,0,64,17,0,src,dst)
            udp=struct.pack("!HHHH",53000,53,8,0)
            frame=eth+ip+udp
            with pcap.open("wb") as fh:
                fh.write(b"\xd4\xc3\xb2\xa1")
                fh.write(struct.pack("<HHIIII",2,4,0,0,65535,1))
                fh.write(struct.pack("<IIII",1,500000,len(frame),len(frame)))
                fh.write(frame)
            result=self.run_tool("pcap_triage.py",pcap)
            self.assertEqual(result.returncode,0,result.stderr)
            self.assertIn("UDP",result.stdout)
            self.assertIn("192.0.2.10",result.stdout)
            self.assertIn("192.0.2.55",result.stdout)

    def test_sigma_and_yara_training_pack_has_metadata_and_benign_fixtures(self):
        sigma_root=ROOT.parent / "detection-rules" / "sigma"
        yara_root=ROOT.parent / "detection-rules" / "yara"
        rules=sorted(sigma_root.glob("*.yml"))
        self.assertEqual(len(rules),5)
        ids=[]
        for rule in rules:
            text=rule.read_text(encoding="utf-8")
            for key in ("title:","id:","status:","logsource:","detection:","condition:","falsepositives:","level:"):
                self.assertIn(key,text,rule.name)
            ids.append(next(line.split(":",1)[1].strip() for line in text.splitlines() if line.startswith("id:")))
        self.assertEqual(len(ids),len(set(ids)))
        yara_rules=list(yara_root.glob("*.yar"))
        self.assertEqual(len(yara_rules),2)
        for rule in yara_rules:
            self.assertIn("rule ",rule.read_text(encoding="utf-8"))
        self.assertIn("CYBERBREACH_TRAINING_MARKER_V1",(ROOT.parent / "detection-rules" / "fixtures" / "training_marker.txt").read_text())
        self.assertIn("SYNTHETIC_ONLY_NOT_MALWARE",(ROOT.parent / "detection-rules" / "fixtures" / "training_archive.txt").read_text())

    def test_vulnerability_triage_prioritises_synthetic_findings(self):
        with tempfile.TemporaryDirectory() as tmp:
            out=pathlib.Path(tmp)/"ranked.csv"
            result=self.run_tool("vuln_triage.py","sample_vuln_findings.csv","-o",out)
            self.assertEqual(result.returncode,0,result.stderr)
            with out.open(encoding="utf-8", newline="") as fh:
                rows=list(__import__("csv").DictReader(fh))
            self.assertEqual(len(rows),4)
            self.assertEqual(rows[0]["cve_id"],"SYNTH-CVE-001")
            self.assertIn("Heuristic only",result.stdout)

    def test_pcapng_is_rejected_with_clear_message(self):
        with tempfile.TemporaryDirectory() as tmp:
            pcapng=pathlib.Path(tmp)/"sample.pcapng"
            pcapng.write_bytes(b"\x0a\x0d\x0d\x0a"+b"\x00"*40)
            result=self.run_tool("pcap_triage.py",pcapng)
            self.assertNotEqual(result.returncode,0)
            self.assertIn("PCAPNG is not supported",result.stderr)

if __name__=="__main__":
    unittest.main()
