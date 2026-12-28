"""Regenerate the offline DNS teaching fixtures with dpkt==1.9.8. No network access."""
from pathlib import Path
from tempfile import TemporaryDirectory
import base64
import json
import dpkt
from socket import inet_aton, inet_ntoa
from dpkt.dns import DNS

cases = {
    'missing': [('news', 21), ('pay', 21, 'NX'), ('news', 22), ('pay', 22, 'NX'), ('help', 23)],
    'stale': [('docs', 21, 40), ('news', 23), ('docs', 22, 41, 54), ('docs', 21, 40)],
    'delay': [('chat', 23), ('docs', 21, 42, 53, 850), ('chat', 22, 40, 53, 115), ('docs', 22)],
    'gap': [('mail', 24, None), ('mail', 22), ('docs', 23, 'NX'), ('mail', 24, 41)],
    'failure': [('calendar', 22, 'FAIL'), ('docs', 21), ('calendar', 22, 45, 54), ('chat', 24, 'NX')],
    'ttl': [('files', 21, 47, 53, 40, 10), ('news', 21), ('files', 22, 47, 53, 40, 10), ('files', 21, 48, 53, 40, 60)]
}

def pair(i, name, client, answer=40, resolver=53, delay=40, ttl=300):
    host, server = f'192.0.2.{client}', f'192.0.2.{resolver}'
    src, dst = f'02:00:00:00:00:{client:02x}', f'02:00:00:00:00:{resolver:02x}'
    def frame(a,b,ip1,ip2,sport,dport,payload):
        udp=dpkt.udp.UDP(sport=sport,dport=dport,data=bytes(payload))
        udp.ulen=len(udp)
        ip=dpkt.ip.IP(src=inet_aton(ip1),dst=inet_aton(ip2),p=17,data=udp)
        mac=lambda x:bytes.fromhex(x.replace(':',''))
        return bytes(dpkt.ethernet.Ethernet(src=mac(a),dst=mac(b),data=ip))
    domain=name+'.example.test'
    q=DNS.Q(name=domain)
    start=1767225600+i*5
    yield start,frame(src,dst,host,server,50000+i,53,DNS(id=700+i,qd=[q]))
    if answer is None:
        return
    code={'NX':3,'FAIL':2}.get(answer,0)
    records=[] if code else [DNS.RR(name=domain,ttl=ttl,ip=inet_aton(f'198.51.100.{answer}'))]
    reply=DNS(id=700+i,op=0x8180|code,qd=[q],an=records)
    yield start+delay/1000,frame(dst,src,server,host,53,50000+i,reply)

def decode(ts,packet):
    ip=dpkt.ethernet.Ethernet(packet).data
    dns=DNS(ip.data.data)
    rr=dns.an[0] if dns.an else None
    return [round((ts-1767225600)*1000),inet_ntoa(ip.src),inet_ntoa(ip.dst),dns.id,
            dns.qd[0].name, {0:'OK',2:'SERVFAIL',3:'NXDOMAIN'}[dns.rcode] if dns.qr else 'Query',
            inet_ntoa(rr.ip) if rr is not None else '-', rr.ttl if rr is not None else 0]

result = {}
with TemporaryDirectory() as tmp:
    for key, rows in cases.items():
        path = Path(tmp)/'trace.pcap'
        with path.open('wb') as f:
            writer=dpkt.pcap.Writer(f)
            for i,row in enumerate(rows):
                for ts,pkt in pair(i,*row):
                    writer.writepkt(pkt,ts)
        with path.open('rb') as f:
            result[key]=dict(pcap=base64.b64encode(path.read_bytes()).decode(),rows=[decode(t,p) for t,p in dpkt.pcap.Reader(f)])
target = Path(__file__).resolve().parents[1]/'apps/web/src/features/labs/dnsEvidence.json'
target.write_text(json.dumps(result,indent=2)+'\n')
