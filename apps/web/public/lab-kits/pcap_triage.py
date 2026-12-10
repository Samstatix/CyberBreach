#!/usr/bin/env python3
"""Offline classic-PCAP triage. Parses Ethernet, VLAN, IPv4/IPv6, TCP/UDP metadata only.
No packet payloads are exported. Python 3.10+, standard library only.
"""
import argparse, collections, datetime, socket, struct, sys

MAGIC = {
    b"\xd4\xc3\xb2\xa1": ("<", 1_000_000),
    b"\xa1\xb2\xc3\xd4": (">", 1_000_000),
    b"\x4d\x3c\xb2\xa1": ("<", 1_000_000_000),
    b"\xa1\xb2\x3c\x4d": (">", 1_000_000_000),
}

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
    if ethertype not in (0x0800, 0x86DD):
        return None
    if len(frame) <= offset:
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

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("pcap", help="classic PCAP file (Ethernet link type)")
    ap.add_argument("--top", type=int, default=20, help="top endpoints/flows to print")
    args = ap.parse_args()
    packets = collections.Counter()
    flows = collections.Counter()
    endpoints = collections.Counter()
    skipped = 0
    with open(args.pcap, "rb") as fh:
        header = fh.read(24)
        if len(header) != 24 or header[:4] not in MAGIC:
            ap.error("Unsupported or invalid classic PCAP header (PCAPNG is not supported).")
        endian, resolution = MAGIC[header[:4]]
        _, _, _, _, _, linktype = struct.unpack(endian + "HHIIII", header[4:24])
        if linktype != 1:
            ap.error(f"Only Ethernet PCAP is supported (link type {linktype}).")
        index = 0
        while True:
            ph = fh.read(16)
            if not ph:
                break
            if len(ph) != 16:
                skipped += 1
                break
            sec, frac, incl_len, _ = struct.unpack(endian + "IIII", ph)
            if incl_len > 16 * 1024 * 1024:
                ap.error("Unreasonable captured packet length; refusing malformed input.")
            frame = fh.read(incl_len)
            if len(frame) != incl_len:
                skipped += 1
                break
            index += 1
            parsed = parse_packet(frame)
            if not parsed:
                skipped += 1
                continue
            src, dst, proto, sport, dport = parsed
            packets[proto] += 1
            endpoints[src] += 1
            endpoints[dst] += 1
            flows[(src, sport, dst, dport, proto)] += 1
    print("PCAP TRIAGE SUMMARY (metadata only)")
    print(f"Packets parsed: {sum(packets.values())} | skipped/non-IP/truncated: {skipped}")
    print("\nProtocols")
    for name, count in packets.most_common():
        print(f"{name:12} {count}")
    print("\nTop endpoints")
    for address, count in endpoints.most_common(max(1, args.top)):
        print(f"{address:40} {count}")
    print("\nTop directional flows")
    for (src, sport, dst, dport, proto), count in flows.most_common(max(1, args.top)):
        print(f"{src}:{sport or '-'} -> {dst}:{dport or '-'} [{proto}] packets={count}")

if __name__ == "__main__":
    try:
        main()
    except (OSError, struct.error, ValueError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        raise SystemExit(2)
