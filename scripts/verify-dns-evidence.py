"""Verify the browser records with an independent DNS decoder (dnspython==2.9.2)."""
import base64
import json
from pathlib import Path
from socket import inet_ntoa
import struct
import dns.message
import dns.rcode

def verify(case):
    raw=base64.b64decode(case['pcap'],validate=True)
    assert raw[:4]==bytes.fromhex('d4c3b2a1')
    position=24
    for row in case['rows']:
        seconds,micros,size,original=struct.unpack_from('<IIII',raw,position)
        position+=16
        frame=raw[position:position+size]
        position+=size
        assert original==size==len(frame)
        assert frame[12:14]==b'\x08\x00' and frame[14]==69 and frame[23]==17
        assert int.from_bytes(frame[38:40],'big')==size-34
        msg=dns.message.from_wire(frame[42:])
        response=bool(msg.flags & dns.flags.QR)
        status=dns.rcode.to_text(msg.rcode()) if response else 'Query'
        answer=msg.answer[0] if msg.answer else None
        ms=(seconds-1767225600)*1000+micros//1000
        assert [ms,inet_ntoa(frame[26:30]),inet_ntoa(frame[30:34]),msg.id,
                msg.question[0].name.to_text().rstrip('.'),'OK' if status=='NOERROR' else status,
                answer[0].address if answer else '-',answer.ttl if answer else 0]==row, row
    assert position==len(raw)

data=json.loads((Path(__file__).resolve().parents[1]/'apps/web/src/features/labs/dnsEvidence.json').read_text())
for name,case in data.items():
    verify(case)
    print(name,len(case['rows']),'frames verified')
