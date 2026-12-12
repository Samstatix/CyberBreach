import { useState, type FormEvent } from "react";
import { Activity, AlertCircle, LoaderCircle, Search, ShieldCheck } from "lucide-react";

type EpssRecord = { cve: string; epss: string; percentile: string; date?: string };
const EPSS_API = "https://api.first.org/data/v1/epss";
const MAX_RESPONSE_BYTES = 128 * 1024;
const CVE_PATTERN = /^CVE-\d{4}-\d{4,}$/i;

function parseEpssResponse(value: unknown): EpssRecord[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("The EPSS source returned an unexpected response.");
  const data = (value as { data?: unknown }).data;
  if (!Array.isArray(data) || data.length > 100) throw new Error("The EPSS response did not contain a valid result list.");
  return data.filter((item): item is EpssRecord => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return false;
    const row = item as Record<string, unknown>;
    const score = Number(row.epss);
    const percentile = Number(row.percentile);
    return typeof row.cve === "string" && CVE_PATTERN.test(row.cve)
      && Number.isFinite(score) && score >= 0 && score <= 1
      && Number.isFinite(percentile) && percentile >= 0 && percentile <= 1
      && (row.date === undefined || typeof row.date === "string");
  });
}

export default function PublicEpssLookup() {
  const [cve, setCve] = useState("");
  const [record, setRecord] = useState<EpssRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const value = cve.trim().toUpperCase();
    if (!CVE_PATTERN.test(value)) {
      setError("Enter a valid CVE identifier, for example CVE-2021-44228.");
      setRecord(null);
      return;
    }
    setLoading(true);
    setError("");
    setRecord(null);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(EPSS_API + "?cve=" + encodeURIComponent(value), {
        method: "GET", mode: "cors", credentials: "omit", cache: "no-store",
        signal: controller.signal, headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("The EPSS source returned HTTP " + response.status + ".");
      const length = Number(response.headers.get("content-length") ?? 0);
      if (length > MAX_RESPONSE_BYTES) throw new Error("The EPSS response exceeded the size limit.");
      const body = await response.text();
      if (body.length > MAX_RESPONSE_BYTES) throw new Error("The EPSS response exceeded the size limit.");
      const rows = parseEpssResponse(JSON.parse(body) as unknown);
      const match = rows.find((row) => row.cve.toUpperCase() === value);
      if (!match) throw new Error("No EPSS score was returned for this CVE. Check the identifier or try again later.");
      setRecord(match);
    } catch (cause) {
      setError(cause instanceof Error && cause.name === "AbortError"
        ? "The public EPSS source timed out. Try again later."
        : cause instanceof Error ? cause.message : "The EPSS source could not be loaded.");
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
    }
  }

  const score = record ? Number(record.epss) : 0;
  const percentile = record ? Number(record.percentile) : 0;

  return <section className="cb-epss-panel" aria-labelledby="cb-epss-title">
    <div className="cb-epss-heading"><div><span className="cb-error-code">LIVE PUBLIC API · FIRST EPSS</span><h2 id="cb-epss-title">Check exploitation probability.</h2><p>Look up a CVE's daily Exploit Prediction Scoring System estimate. EPSS estimates the probability of exploitation in the next 30 days; it does not confirm exploitation or prove your asset is vulnerable.</p></div><Activity size={25}/></div>
    <form className="cb-epss-form" onSubmit={lookup}>
      <label htmlFor="cb-epss-cve">CVE IDENTIFIER</label>
      <div><input id="cb-epss-cve" value={cve} onChange={(event)=>setCve(event.target.value)} placeholder="CVE-2021-44228" autoComplete="off" spellCheck={false} maxLength={32}/><button type="submit" disabled={loading}>{loading?<LoaderCircle size={15} className="cb-kev-spin"/>:<Search size={15}/>} {loading?"LOOKING UP":"LOOK UP EPSS"}</button></div>
    </form>
    {error && <p className="cb-epss-error" role="alert"><AlertCircle size={15}/>{error}</p>}
    {record && <div className="cb-epss-result" aria-live="polite">
      <div className="cb-epss-result-top"><strong>{record.cve}</strong><span>Score date: {record.date ?? "Not supplied"}</span></div>
      <div className="cb-epss-metrics"><div><span>30-day exploitation probability</span><strong>{(score*100).toFixed(2)}%</strong><i><b style={{width:(score*100)+"%"}}/></i></div><div><span>Percentile</span><strong>{(percentile*100).toFixed(2)}%</strong><i><b style={{width:(percentile*100)+"%"}}/></i></div></div>
      <p><ShieldCheck size={14}/> Use alongside CVSS severity, CISA KEV status, asset exposure, business impact and available mitigations—not as a standalone patching decision.</p>
    </div>}
    <p className="cb-epss-source">Source: <a href="https://www.first.org/epss/" target="_blank" rel="noopener noreferrer">FIRST EPSS</a> · <a href="https://api.first.org/epss/" target="_blank" rel="noopener noreferrer">API documentation</a>. Requests are sent directly to the public FIRST API; no account, API key or CyberBreach credential is used.</p>
  </section>;
}
