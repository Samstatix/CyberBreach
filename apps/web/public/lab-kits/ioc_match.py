#!/usr/bin/env python3
"""Offline exact IOC matching against local text logs. No network lookups or callbacks."""
import argparse, collections, hashlib, ipaddress, re, sys
IP = re.compile(r"(?<![\w.])(?:\d{1,3}\.){3}\d{1,3}(?![\w.])")
IPV6 = re.compile(r"(?<![\w:])(?:[0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}(?![\w:])")
DOMAIN = re.compile(r"(?i)(?<![\w.-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}(?![\w.-])")
HASH = re.compile(r"(?i)\b[a-f0-9]{64}\b")

def normalise(value):
    value = value.strip()
    try:
        return str(ipaddress.ip_address(value))
    except ValueError:
        return value.lower().rstrip(".")

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("log", help="local UTF-8 text log")
    ap.add_argument("ioc_file", help="one indicator per line; # comments allowed")
    args = ap.parse_args()
    indicators = {normalise(x) for x in open(args.ioc_file, encoding="utf-8")
                  if x.strip() and not x.lstrip().startswith("#")}
    hits = collections.Counter()
    try:
        with open(args.log, encoding="utf-8", errors="replace") as fh:
            for line_no, line in enumerate(fh, 1):
                ip_candidates = set()
                for candidate in set(IP.findall(line)) | set(IPV6.findall(line)):
                    try:
                        ip_candidates.add(str(ipaddress.ip_address(candidate)))
                    except ValueError:
                        pass
                candidates = ip_candidates | set(DOMAIN.findall(line)) | set(HASH.findall(line))
                for item in candidates:
                    item = normalise(item)
                    if item in indicators:
                        hits[(item, line_no)] += 1
    except OSError as exc:
        print(f"error: {exc}", file=sys.stderr)
        raise SystemExit(2)
    print("OFFLINE IOC MATCH REPORT")
    print(f"Indicators loaded: {len(indicators)} | matched line/indicator pairs: {len(hits)}")
    for (indicator, line_no), _ in sorted(hits.items(), key=lambda x: x[0][1]):
        print(f"line {line_no}: {indicator}")
    print("No external lookups were performed. Validate context before treating a match as malicious.")

if __name__ == "__main__":
    main()
