import { useMemo, useState } from "react";
import { ArrowUpRight, Database, ExternalLink, Search, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { publicDatasetCategories, publicDatasets } from "./publicDatasetCatalog";
import PublicDataFeed from "./PublicDataFeed";
import PublicEpssLookup from "./PublicEpssLookup";
import PublicResourceCentre from "./PublicResourceCentre";
import PublicSocWorkbench from "./PublicSocWorkbench";

export default function PublicDataPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return publicDatasets.filter((item) => {
      const matchesCategory = category === "all" || item.category === category;
      const matchesText = !term || [item.name, item.publisher, item.description, ...item.learnerUses].join(" ").toLowerCase().includes(term);
      return matchesCategory && matchesText;
    });
  }, [query, category]);

  return (
    <main className="cb-public-data">
      <header className="cb-data-nav">
        <Link to="/" className="cb-data-brand"><ShieldCheck size={19}/> CYBERBREACH</Link>
        <Link to="/account?mode=sign-in">LEARNER SIGN IN <ArrowUpRight size={14}/></Link>
      </header>
      <section className="cb-data-hero">
        <span className="cb-error-code">OPEN KNOWLEDGE · PUBLIC DATA</span>
        <h1>Investigate with <em>real-world data.</em></h1>
        <p>Explore a curated starting library of public cybersecurity datasets, vulnerability records and threat-intelligence sources. Each source includes a learning use case and a safety note.</p>
        <div className="cb-data-stats"><span><Database size={16}/>{publicDatasets.length} CURATED SOURCES</span><span>NO PRIVATE USER DATA</span><span>PUBLIC SOURCE LINKS</span></div>
      </section>
      <section className="cb-data-library"><PublicResourceCentre/></section>
      <div className="cb-data-library"><PublicSocWorkbench/></div>
      <div className="cb-data-library"><PublicEpssLookup/></div>
      <div className="cb-data-library"><PublicDataFeed/></div>
      <section className="cb-data-library">
        <div className="cb-data-controls">
          <label className="cb-data-search"><Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search datasets, publishers or topics" /></label>
          <div className="cb-data-filters" aria-label="Filter public datasets">
            {publicDatasetCategories.map((item) => <button key={item.id} type="button" className={category === item.id ? "active" : ""} onClick={() => setCategory(item.id)}>{item.label}</button>)}
          </div>
        </div>
        <div className="cb-data-grid">
          {filtered.map((item) => <article className="cb-data-card" key={item.id}>
            <div className="cb-data-card-top"><span>{item.category.replace(/-/g, " ")}</span><span>{item.access}</span></div>
            <h2>{item.name}</h2>
            <p className="cb-data-publisher">{item.publisher}</p>
            <p>{item.description}</p>
            <strong>What learners can do</strong>
            <ul>{item.learnerUses.map((use) => <li key={use}>{use}</li>)}</ul>
            <div className="cb-data-meta"><span><strong>Reuse terms:</strong> {item.licence ?? "Check publisher terms before reuse"}</span><span><strong>Format:</strong> {item.format ?? "See publisher documentation"}</span><span><strong>Update cycle:</strong> {item.refreshCadence ?? "Check publisher for latest version"}</span></div>
            <div className="cb-data-safety"><ShieldCheck size={16}/><p>{item.handling}</p></div>
            <a className="cb-data-source" href={item.url} target="_blank" rel="noopener noreferrer">OPEN OFFICIAL SOURCE <ExternalLink size={14}/></a>
          </article>)}
        </div>
        {filtered.length === 0 && <p className="cb-data-empty">No sources match that search. Try another keyword or category.</p>}
      </section>
      <footer className="cb-data-footer"><p>CyberBreach links to independent publishers. Inclusion does not imply endorsement, ownership or a guarantee of availability. Check each publisher's current licence, terms and update schedule before reuse.</p><Link to="/">BACK TO CYBERBREACH</Link></footer>
    </main>
  );
}
