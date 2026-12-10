#!/usr/bin/env python3
"""Offline STIX 2.1 bundle indicator inventory and relationship review."""
import argparse, csv, datetime, json, sys

def parse_date(value):
    if not value:
        return None
    try:
        parsed=datetime.datetime.fromisoformat(str(value).replace("Z","+00:00"))
        if parsed.tzinfo is None:
            parsed=parsed.replace(tzinfo=datetime.timezone.utc)
        return parsed.astimezone(datetime.timezone.utc)
    except ValueError:
        raise ValueError(f"Invalid STIX timestamp: {value}")

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("bundle",help="local STIX 2.1 JSON bundle")
    ap.add_argument("-o","--output",default="stix_indicator_inventory.csv")
    ap.add_argument("--as-of",help="UTC date for expiry checks (YYYY-MM-DD); defaults to current UTC date")
    args=ap.parse_args()
    try:
        as_of=datetime.date.fromisoformat(args.as_of) if args.as_of else datetime.datetime.now(datetime.timezone.utc).date()
        with open(args.bundle,encoding="utf-8") as fh:
            bundle=json.load(fh)
        if bundle.get("type")!="bundle" or not isinstance(bundle.get("objects"),list):
            raise ValueError("Expected a STIX bundle with an objects array.")
        objects=bundle["objects"]
        by_id={obj.get("id"):obj for obj in objects if isinstance(obj,dict) and obj.get("id")}
        names={oid:obj.get("name") or obj.get("identity_class") or obj.get("type","") for oid,obj in by_id.items()}
        related={}
        for obj in objects:
            if obj.get("type")=="relationship":
                related.setdefault(obj.get("source_ref"),set()).add(obj.get("target_ref",""))
                related.setdefault(obj.get("target_ref"),set()).add(obj.get("source_ref",""))
        rows=[]
        for obj in objects:
            if obj.get("type")!="indicator":
                continue
            valid_from=parse_date(obj.get("valid_from"))
            valid_until=parse_date(obj.get("valid_until"))
            expired=bool(valid_until and valid_until.date()<as_of)
            related_names="; ".join(sorted(names.get(x,x) for x in related.get(obj.get("id"),set()) if x))
            created_by=names.get(obj.get("created_by_ref",""),obj.get("created_by_ref",""))
            rows.append({
                "indicator_id":obj.get("id",""),
                "name":obj.get("name",""),
                "pattern_type":obj.get("pattern_type",""),
                "pattern":obj.get("pattern",""),
                "valid_from":valid_from.isoformat() if valid_from else "",
                "valid_until":valid_until.isoformat() if valid_until else "",
                "expired_as_of":expired,
                "confidence":obj.get("confidence",""),
                "labels":"; ".join(obj.get("labels",[])),
                "created_by":created_by,
                "related_objects":related_names
            })
        fields=["indicator_id","name","pattern_type","pattern","valid_from","valid_until","expired_as_of","confidence","labels","created_by","related_objects"]
        rows.sort(key=lambda x:(not x["expired_as_of"],x["pattern_type"],x["indicator_id"]))
        with open(args.output,"w",newline="",encoding="utf-8") as fh:
            writer=csv.DictWriter(fh,fieldnames=fields)
            writer.writeheader()
            writer.writerows(rows)
        print(f"STIX objects: {len(objects)} | indicators inventoried: {len(rows)} | expired as of {as_of}: {sum(bool(x['expired_as_of']) for x in rows)}")
        print("Offline inventory only. Validate indicator provenance, confidence, pattern semantics, sharing terms and source freshness before operational use.")
    except (OSError,json.JSONDecodeError,ValueError,TypeError) as exc:
        print(f"error: {exc}",file=sys.stderr)
        raise SystemExit(2)

if __name__=="__main__":
    main()
