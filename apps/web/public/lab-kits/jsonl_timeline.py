#!/usr/bin/env python3
"""Normalise JSONL security events into a sorted CSV timeline (Python stdlib only)."""
import argparse, csv, datetime, json, re, sys
TIME_KEYS = ("timestamp", "@timestamp", "time", "datetime", "created_at")
SECRET_KEY = re.compile(r"(password|passwd|secret|token|authorization|api.?key|cookie)", re.I)

def parse_time(value):
    if isinstance(value, (int, float)):
        return datetime.datetime.fromtimestamp(value, datetime.timezone.utc).isoformat()
    if not isinstance(value, str):
        return ""
    try:
        parsed = datetime.datetime.fromisoformat(value.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=datetime.timezone.utc)
        return parsed.astimezone(datetime.timezone.utc).isoformat()
    except ValueError:
        return value

def redact_nested(value):
    if isinstance(value, dict):
        return {key: ("[REDACTED]" if SECRET_KEY.search(key) else redact_nested(item)) for key, item in value.items()}
    if isinstance(value, list):
        return [redact_nested(item) for item in value]
    return value

def safe_value(value):
    if isinstance(value, (dict, list)):
        return json.dumps(redact_nested(value), ensure_ascii=False, sort_keys=True)
    return str(value) if value is not None else ""

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("input", help="input JSON Lines file")
    ap.add_argument("-o", "--output", default="timeline.csv")
    args = ap.parse_args()
    rows, errors = [], 0
    with open(args.input, encoding="utf-8") as fh:
        for line_no, line in enumerate(fh, 1):
            if not line.strip():
                continue
            try:
                event = json.loads(line)
                if not isinstance(event, dict):
                    raise ValueError("each line must be a JSON object")
                time_key = next((k for k in TIME_KEYS if k in event), "")
                row = {"timestamp_utc": parse_time(event.get(time_key)) if time_key else "",
                       "source_line": line_no}
                for key, value in event.items():
                    if SECRET_KEY.search(key):
                        row[key] = "[REDACTED]"
                    else:
                        row[key] = safe_value(value)
                rows.append(row)
            except (json.JSONDecodeError, ValueError):
                errors += 1
    columns = sorted({key for row in rows for key in row})
    if "timestamp_utc" in columns:
        columns.remove("timestamp_utc")
        columns = ["timestamp_utc"] + columns
    with open(args.output, "w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=columns, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(sorted(rows, key=lambda r: r.get("timestamp_utc", "")))
    print(f"Events written: {len(rows)} | malformed lines: {errors} | output: {args.output}")
    if errors:
        print("Review malformed source lines; they were not included.")

if __name__ == "__main__":
    main()
