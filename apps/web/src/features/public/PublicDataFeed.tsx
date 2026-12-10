import { useMemo, useState } from "react";
import { Activity, AlertCircle, LoaderCircle, RefreshCw, Search } from "lucide-react";

type KevRecord = {
  cveID: string;
  vendorProject: string;
  product: string;
  vulnerabilityName: string;
  dateAdded: string;
  shortDescription: string;
  requiredAction: string;
  dueDate: string;
  knownRansomwareCampaignUse?: string;
};

type KevFeed = {
  title: string;
  catalogVersion: string;
  dateReleased: string;
  count: number;
  vulnerabilities: KevRecord[];
};

const FEED_URL = "https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json";
const MAX_FEED_BYTES = 12 * 1024 * 1024;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseKevFeed(value: unknown): KevFeed {
  if (!isRecord(value) || !Array.isArray(value.vulnerabilities)) throw new Error("The public feed did not return the expected catalogue format.");
  if (value.vulnerabilities.length > 10000) throw new Error("The public feed exceeded the configured record safety limit.");
  const rows = value.vulnerabilities.filter((row): row is KevRecord => {
    if (!isRecord(row)) return false;
    return typeof row.cveID === "string" && /^CVE-\d{4}-\d{4,}$/.test(row.cveID)
      && typeof row.vendorProject === "string" && typeof row.product === "string"
      && typeof row.vulnerabilityName === "string" && typeof row.dateAdded === "string"
      && typeof row.shortDescription === "string" && typeof row.requiredAction === "string"
      && typeof row.dueDate === "string";
  });
  if (rows.length === 0) throw new Error("The public feed contained no valid vulnerability records.");
  return {
    title: typeof value.title === "string" ? value.title : "CISA Known Exploited Vulnerabilities",
    catalogVersion: typeof value.catalogVersion === "string" ? value.catalogVersion : "Unknown",
    dateReleased: typeof value.dateReleased === "string" ? value.dateReleased : "",
    count: typeof value.count === "number" ? value.count : rows.length,
    vulnerabilities: rows,
  };
}

function dateLabel(value: string) {
  const date = new Date(value + "T00:00:00Z");
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

export default function PublicDataFeed() {
  const [feed, setFeed] = useState<KevFeed | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [loadedAt, setLoadedAt] = useState("");

  async function loadFeed() {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch(FEED_URL, { method: "GET", mode: "cors", credentials: "omit", cache: "no-cache", signal: controller.signal, headers: { Accept: "application/json" } });
        if (!response.ok) throw new Error("The upstream source returned HTTP " + response.status + ".");
        const length = Number(response.headers.get("content-length") ?? 0);
        if (length > MAX_FEED_BYTES) throw new Error("The upstream feed exceeded the 12 MB safety limit.");
        const body = await response.text();
        if (body.length > MAX_FEED_BYTES) throw new Error("The upstream feed exceeded the 12 MB safety limit.");
        const parsed = parseKevFeed(JSON.parse(body) as unknown);
        setFeed(parsed);
        setLoadedAt(new Date().toISOString());
      } finally {
        window.clearTimeout(timeout);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.name === "AbortError" ? "The public source timed out. Try again later." : cause.message : "The public source could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  const rows = useMemo(() => {
    if (!feed) return [];
    const term = query.trim().toLowerCase();
    return feed.vulnerabilities
      .filter((item) => !term || [item.cveID, item.vendorProject, item.product, item.vulnerabilityName, item.shortDescription].join(" ").toLowerCase().includes(term))
      .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded))
      .slice(0, 12);
  }, [feed, query]);

  return (
    <section className="cb-kev-panel" aria-labelledby="cb-kev-title">
      <div className="cb-kev-heading">
        <div><span className="cb-error-code">LIVE PUBLIC FEED · CISA KEV</span><h2 id="cb-kev-title">Known Exploited Vulnerabilities</h2><p>Load a public mirror maintained by CISA's official KEV data repository. Search CVE IDs, vendors and products; no account or API key is required.</p></div>
        <Activity size={25}/>
      </div>
      <div className="cb-kev-actions">
        <button type="button" onClick={loadFeed} disabled={loading}>{loading ? <LoaderCircle size={15} className="cb-kev-spin"/> : feed ? <RefreshCw size={15}/> : <Activity size={15}/>} {loading ? "LOADING PUBLIC FEED" : feed ? "REFRESH LIVE FEED" : "LOAD LIVE PUBLIC FEED"}</button>
        {feed && <label className="cb-kev-search"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search CVE, vendor or product"/></label>}
      </div>
      {error && <p className="cb-kev-error" role="alert"><AlertCircle size={16}/>{error}</p>}
      {feed && <div className="cb-kev-results" aria-live="polite">
        <div className="cb-kev-meta"><span>{feed.count.toLocaleString()} catalogue records</span><span>Version {feed.catalogVersion}</span><span>Released {feed.dateReleased ? new Date(feed.dateReleased).toLocaleString() : "not provided"}</span><span>Loaded {dateLabel(loadedAt.slice(0,10))}</span></div>
        {rows.length === 0 ? <p className="cb-data-empty">No matching CVEs found in the loaded catalogue.</p> : <div className="cb-kev-list">{rows.map((item) => <article className="cb-kev-item" key={item.cveID}>
          <div className="cb-kev-item-top"><strong>{item.cveID}</strong><span>Added {dateLabel(item.dateAdded)}</span></div>
          <h3>{item.vulnerabilityName}</h3>
          <p className="cb-kev-vendor">{item.vendorProject} · {item.product}</p>
          <p>{item.shortDescription}</p>
          <p><strong>Recommended action:</strong> {item.requiredAction}</p>
          <div className="cb-kev-due"><span>Remediation due: {dateLabel(item.dueDate)}</span><span>Ransomware use: {item.knownRansomwareCampaignUse ?? "Not specified"}</span></div>
        </article>)}</div>}
        <p className="cb-kev-note">Showing up to 12 matching records, newest additions first. A KEV entry is a risk-prioritisation signal, not proof that your systems are affected. Confirm details with the publisher and vendor.</p>
      </div>}
      <p className="cb-kev-source">Source: <a href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog" target="_blank" rel="noopener noreferrer">CISA KEV catalogue</a> · <a href={FEED_URL} target="_blank" rel="noopener noreferrer">CISA-maintained GitHub JSON mirror</a>. Feed content is untrusted external data and is rendered as text only.</p>
    </section>
  );
}
