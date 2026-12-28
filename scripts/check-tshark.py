"""Use Wireshark's CLI to verify each shipped PCAP without capturing traffic."""
import base64
import json
from pathlib import Path
import subprocess
import tempfile

fields=['frame.number','dns.id','dns.qry.name','ip.src','ip.dst','dns.flags','dns.a','dns.resp.ttl']
data=json.loads((Path(__file__).resolve().parents[1]/'apps/web/src/features/labs/dnsEvidence.json').read_text())
with tempfile.TemporaryDirectory() as folder:
    path=Path(folder)/'evidence.pcap'
    for name,case in data.items():
        path.write_bytes(base64.b64decode(case['pcap'],validate=True))
        cmd=['tshark','-n','-r',str(path),'-T','fields']
        for field in fields:
            cmd.extend(['-e',field])
        lines=subprocess.check_output(cmd,text=True,timeout=20).splitlines()
        for n,(line,row) in enumerate(zip(lines,case['rows'],strict=True),1):
            frame,tx,domain,src,dst,flags,answer,ttl=line.split('\t')
            if not flags or not tx:
                raise ValueError(f'{name} missing DNS fields: {line!r}')
            bits=int(flags,0)
            status={0:'OK',2:'SERVFAIL',3:'NXDOMAIN'}[bits & 15] if bits & 0x8000 else 'Query'
            if int(frame)!=n or [src,dst,int(tx,0),domain.rstrip('.'),status,answer or '-',int(ttl or 0)]!=row[1:]:
                raise ValueError(f'{name} frame {n} does not match TShark: {line}')
        print(name,len(lines),'frames checked')
