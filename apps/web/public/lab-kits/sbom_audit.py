#!/usr/bin/env python3
"""Inventory packages from CycloneDX JSON or SPDX JSON SBOM files."""
import argparse, csv, json, sys

def extract(data):
    packages = []
    if isinstance(data, dict) and isinstance(data.get("components"), list):
        def visit(items):
            for item in items:
                packages.append({"name":item.get("name",""),"version":item.get("version",""),
                    "type":item.get("type",""),"purl":item.get("purl",""),
                    "license":license_value(item.get("licenses")),"source":"CycloneDX"})
                visit(item.get("components",[]) if isinstance(item.get("components",[]),list) else [])
        visit(data["components"])
    elif isinstance(data, dict) and isinstance(data.get("packages"), list):
        for item in data["packages"]:
            packages.append({"name":item.get("name",""),"version":item.get("versionInfo",""),
                "type":"SPDX package","purl":next((r.get("referenceLocator","") for r in item.get("externalRefs",[])
                    if r.get("referenceType")=="purl"),""),
                "license":item.get("licenseConcluded",""),"source":"SPDX"})
    else:
        raise ValueError("Expected CycloneDX JSON (components) or SPDX JSON (packages).")
    return packages

def license_value(items):
    if not isinstance(items, list):
        return ""
    values=[]
    for item in items:
        expr=item.get("expression") or item.get("license",{}).get("id") or item.get("license",{}).get("name")
        if expr: values.append(str(expr))
    return " AND ".join(values)

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("sbom",help="CycloneDX JSON or SPDX JSON file")
    ap.add_argument("-o","--output",default="sbom_inventory.csv")
    args=ap.parse_args()
    try:
        with open(args.sbom,encoding="utf-8") as fh:
            packages=extract(json.load(fh))
        fields=["name","version","type","purl","license","source"]
        with open(args.output,"w",newline="",encoding="utf-8") as fh:
            writer=csv.DictWriter(fh,fieldnames=fields)
            writer.writeheader()
            writer.writerows(packages)
        print(f"Packages inventoried: {len(packages)} | output: {args.output}")
        print("This is an inventory, not a vulnerability or licence-compliance verdict.")
    except (OSError,json.JSONDecodeError,ValueError) as exc:
        print(f"error: {exc}",file=sys.stderr)
        raise SystemExit(2)

if __name__=="__main__":
    main()
