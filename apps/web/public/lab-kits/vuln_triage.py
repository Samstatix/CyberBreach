#!/usr/bin/env python3
"""Offline vulnerability triage from a normalised CSV export (Python stdlib only).

Required columns: cve_id,cvss,epss,kev,asset_criticality,internet_exposed
EPSS is a probability from 0 to 1; asset_criticality is 1 (low) to 5 (critical).
The resulting score is a transparent prioritisation heuristic, not an exploitability verdict.
"""
import argparse, csv, sys

def truth(value):
    return str(value).strip().lower() in {"1","true","yes","y","known exploited"}

def number(value, name, low, high):
    try:
        result=float(value)
    except (TypeError,ValueError):
        raise ValueError(f"{name} must be numeric")
    if not low <= result <= high:
        raise ValueError(f"{name} must be between {low} and {high}")
    return result

def assess(row):
    cvss=number(row.get("cvss",""),"cvss",0,10)
    epss=number(row.get("epss",""),"epss",0,1)
    criticality=number(row.get("asset_criticality",""),"asset_criticality",1,5)
    kev=truth(row.get("kev",""))
    exposed=truth(row.get("internet_exposed",""))
    score=(
        0.30*(cvss/10*100)
        +0.25*(epss*100)
        +0.25*(100 if kev else 0)
        +0.10*((criticality-1)/4*100)
        +0.10*(100 if exposed else 0)
    )
    band="Critical" if score>=80 else "High" if score>=60 else "Medium" if score>=35 else "Low"
    return round(score,1),band

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("input",help="normalised CSV findings export")
    ap.add_argument("-o","--output",default="vulnerability_triage.csv")
    args=ap.parse_args()
    required={"cve_id","cvss","epss","kev","asset_criticality","internet_exposed"}
    rows=[]
    try:
        with open(args.input,newline="",encoding="utf-8") as fh:
            reader=csv.DictReader(fh)
            missing=required-set(reader.fieldnames or [])
            if missing:
                ap.error("Missing required columns: "+", ".join(sorted(missing)))
            for line_no,row in enumerate(reader,2):
                try:
                    score,band=assess(row)
                    rows.append({**row,"triage_score":score,"priority":band})
                except ValueError as exc:
                    print(f"Skipping line {line_no}: {exc}",file=sys.stderr)
        rows.sort(key=lambda row:float(row["triage_score"]),reverse=True)
        fields=list(reader.fieldnames or [])+["triage_score","priority"]
        with open(args.output,"w",newline="",encoding="utf-8") as fh:
            writer=csv.DictWriter(fh,fieldnames=fields)
            writer.writeheader()
            writer.writerows(rows)
        print(f"Findings prioritised: {len(rows)} | output: {args.output}")
        print("Heuristic only: validate CVE identity, asset context, exploitability, compensating controls and source freshness.")
    except OSError as exc:
        print(f"error: {exc}",file=sys.stderr)
        raise SystemExit(2)

if __name__=="__main__":
    main()
