#!/usr/bin/env python3
"""Offline PCAP/PCAPNG triage. Parses Ethernet, VLAN, IPv4/IPv6, TCP/UDP metadata only.
No packet payloads are exported. Python 3.10+, standard library only.
"""
import argparse, collections, socket, struct, sys

MAGIC = {
    b"\xd4\xc3\xb2\xa1": ("<", 1_000_000),
    b"\xa1\xb2\xc3\xd4": (">", 1_000_000),
    b"\x4d\x3c\xb2\xa1": ("<", 1_000_000_000),
    b"\xa1\xb2\x3c\x4d": (">", 1_000_000_000),
}
PCAPNG_SHB = b"\x0a\x0d\x0d\x0a"
PCAPNG_BOM = {b"\x4d\x3c\x2b\x1a":"<", b"\x1a\x2b\x3c\x4d":">"}
MAX_BLOCK = 64 * 1024 * 1024

def parse_packet(frame):
    if len(frame) < 14:
        return None
    offset = 14
    ethertype = struct.unpack("!H", frame[12:14])[0]
    while ethertype in (0x8100, 0x88A8, 0x9100):
        if len(frame) < offset + 4:
            return None
        ethertype = struct.unpack("!H", frame[offset + 2:offset + 4])[0]
        offset += 4
    if ethertype not in (0x0800, 0x86DD) or len(frame) <= offset:
        return None
    version = frame[offset] >> 4
    if version == 4:
        if len(frame) < offset + 20:
            return None
        ihl = (frame[offset] & 15) * 4
        if ihl < 20 or len(frame) < offset + ihl:
            return None
        proto = frame[offset + 9]
        src = socket.inet_ntop(socket.AF_INET, frame[offset + 12:offset + 16])
        dst = socket.inet_ntop(socket.AF_INET, frame[offset + 16:offset + 20])
        transport = offset + ihl
    elif version == 6:
        if len(frame) < offset + 40:
            return None
        proto = frame[offset + 6]
        src = socket.inet_ntop(socket.AF_INET6, frame[offset + 8:offset + 24])
        dst = socket.inet_ntop(socket.AF_INET6, frame[offset + 24:offset + 40])
        transport = offset + 40
    else:
        return None
    sport = dport = None
    if proto in (6, 17) and len(frame) >= transport + 4:
        sport, dport = struct.unpack("!HH", frame[transport:transport + 4])
    proto_name = {1:"ICMP", 6:"TCP", 17:"UDP", 58:"ICMPv6"}.get(proto, f"IP-{proto}")
    return src, dst, proto_name, sport, dport

def classic_frames(fh):
    header=fh.read(24)
    if len(header)!=24 or header[:4] not in MAGIC:
        raise ValueError("Invalid classic PCAP header.")
    endian,_=MAGIC[header[:4]]
    _,_,_,_,_,linktype=struct.unpack(endian+"HHIIII",header[4:24])
    while True:
        ph=fh.read(16)
        if not ph:
            break
        if len(ph)!=16:
            raise ValueError("Truncated PCAP packet header.")
        _,_,incl_len,_=struct.unpack(endian+"IIII",ph)
        if incl_len>MAX_BLOCK:
            raise ValueError("Unreasonable captured packet length.")
        frame=fh.read(incl_len)
        if len(frame)!=incl_len:
            raise ValueError("Truncated PCAP packet data.")
        yield linktype,frame

def pcapng_frames(fh):
    interfaces=[]
    endian=None
    while True:
        first=fh.read(8)
        if not first:
            break
        if len(first)!=8:
            raise ValueError("Truncated PCAPNG block header.")
        block_type=first[:4]
        if block_type==PCAPNG_SHB:
            bom=fh.read(4)
            if len(bom)!=4 or bom not in PCAPNG_BOM:
                raise ValueError("Invalid PCAPNG byte-order magic.")
            endian=PCAPNG_BOM[bom]
            block_len=struct.unpack(endian+"I",first[4:8])[0]
            remaining=block_len-12
            if block_len<28 or block_len>MAX_BLOCK or block_len%4:
                raise ValueError("Invalid PCAPNG section block length.")
            rest=fh.read(remaining)
            if len(rest)!=remaining or struct.unpack(endian+"I",rest[-4:])[0]!=block_len:
                raise ValueError("Truncated or inconsistent PCAPNG section block.")
            interfaces=[]
            continue
        if endian is None:
            raise ValueError("PCAPNG section header must be the first block.")
        block_len=struct.unpack(endian+"I",first[4:8])[0]
        if block_len<12 or block_len>MAX_BLOCK or block_len%4:
            raise ValueError("Invalid PCAPNG block length.")
        rest=fh.read(block_len-8)
        if len(rest)!=block_len-8 or struct.unpack(endian+"I",rest[-4:])[0]!=block_len:
            raise ValueError("Truncated or inconsistent PCAPNG block.")
        body=rest[:-4]
        kind=struct.unpack(endian+"I",block_type)[0]
        if kind==1:  # Interface Description Block
            if len(body)<8:
                raise ValueError("Malformed PCAPNG interface block.")
            linktype=struct.unpack(endian+"H",body[:2])[0]
            snaplen=struct.unpack(endian+"I",body[4:8])[0]
            interfaces.append((linktype,snaplen))
        elif kind==6:  # Enhanced Packet Block
            if len(body)<20:
                raise ValueError("Malformed PCAPNG enhanced packet block.")
            interface_id,_,_,caplen,_=struct.unpack(endian+"IIIII",body[:20])
            if interface_id>=len(interfaces) or caplen>len(body)-20:
                raise ValueError("Invalid PCAPNG interface reference or captured length.")
            yield interfaces[interface_id][0],body[20:20+caplen]
        elif kind==3:  # Simple Packet Block (interface 0)
            if not interfaces or len(body)<4:
                raise ValueError("Malformed PCAPNG simple packet block.")
            original_len=struct.unpack(endian+"I",body[:4])[0]
            snaplen=interfaces[0][1]
            available=len(body)-4
            caplen=min(original_len,available,snaplen if snaplen else available)
            yield interfaces[0][0],body[4:4+caplen]

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("capture",help="classic PCAP or PCAPNG capture")
    ap.add_argument("--top",type=int,default=20,help="top endpoints/flows to print")
    args=ap.parse_args()
    packets=collections.Counter()
    flows=collections.Counter()
    endpoints=collections.Counter()
    skipped=0
    with open(args.capture,"rb") as fh:
        magic=fh.read(4)
        fh.seek(0)
        if magic in MAGIC:
            frames=classic_frames(fh)
            format_name="classic PCAP"
        elif magic==PCAPNG_SHB:
            frames=pcapng_frames(fh)
            format_name="PCAPNG"
        else:
            ap.error("Unsupported or invalid capture file (expected PCAP or PCAPNG).")
        for linktype,frame in frames:
            if linktype!=1:
                skipped+=1
                continue
            parsed=parse_packet(frame)
            if not parsed:
                skipped+=1
                continue
            src,dst,proto,sport,dport=parsed
            packets[proto]+=1
            endpoints[src]+=1
            endpoints[dst]+=1
            flows[(src,sport,dst,dport,proto)]+=1
    print("PCAP TRIAGE SUMMARY (metadata only)")
    print(f"Format: {format_name}")
    print(f"Packets parsed: {sum(packets.values())} | skipped/non-Ethernet/non-IP: {skipped}")
    print("\nProtocols")
    for name,count in packets.most_common():
        print(f"{name:12} {count}")
    print("\nTop endpoints")
    for address,count in endpoints.most_common(max(1,args.top)):
        print(f"{address:40} {count}")
    print("\nTop directional flows")
    for (src,sport,dst,dport,proto),count in flows.most_common(max(1,args.top)):
        print(f"{src}:{sport or '-'} -> {dst}:{dport or '-'} [{proto}] packets={count}")

if __name__=="__main__":
    try:
        main()
    except (OSError,struct.error,ValueError) as exc:
        print(f"error: {exc}",file=sys.stderr)
        raise SystemExit(2)
