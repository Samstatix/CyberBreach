import { useMemo, useState } from "react";
import AdvancedInvestigationWorkspace from "./AdvancedInvestigationWorkspace";
import { datasetInvestigations, type DatasetInvestigation, type DatasetQuestion } from "./datasetInvestigationData";

type EvidenceEvent = {
  id: string;
  time: string;
  actor: string;
  asset: string;
  action: string;
  outcome: string;
  source: string;
};

function normalize(value: string, type: string) {
  return type === "event_ids"
    ? value.split(",").map(part => part.trim().toUpperCase()).sort().join(",")
    : value.trim().toUpperCase();
}

function download(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseEvidence(lab: DatasetInvestigation): EvidenceEvent[] {
  return lab.evidence.flatMap(file => file.content.trim().split("\n").filter(Boolean).map(line => {
    const event = JSON.parse(line) as Omit<EvidenceEvent, "source">;
    return { ...event, source: file.name };
  }));
}

function EvidenceExplorer({ lab }: { lab: DatasetInvestigation }) {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("all");
  const [sort, setSort] = useState<"oldest" | "newest">("oldest");
  const events = useMemo(() => parseEvidence(lab), [lab]);
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return events
      .filter(event => source === "all" || event.source === source)
      .filter(event => !term || [event.id, event.time, event.actor, event.asset, event.action, event.outcome, event.source]
        .some(value => value.toLowerCase().includes(term)))
      .sort((a, b) => (sort === "oldest" ? a.time.localeCompare(b.time) : b.time.localeCompare(a.time)) || a.id.localeCompare(b.id));
  }, [events, query, source, sort]);

  return <section className="workbench-evidence-list" aria-label="Searchable evidence explorer">
    <h3>Evidence explorer</h3>
    <p>Search and correlate records across the supplied sources. All timestamps are UTC.</p>
    <div className="guided-exercise">
      <label>Search evidence
        <input value={query} maxLength={120} placeholder="Search event ID, actor, asset, action or outcome" onChange={event => setQuery(event.target.value)} />
      </label>
      <label>Evidence source
        <select value={source} onChange={event => setSource(event.target.value)}>
          <option value="all">All sources</option>
          {lab.evidence.map(file => <option key={file.name} value={file.name}>{file.name}</option>)}
        </select>
      </label>
      <label>Timeline order
        <select value={sort} onChange={event => setSort(event.target.value as "oldest" | "newest")}>
          <option value="oldest">Oldest first</option>
          <option value="newest">Newest first</option>
        </select>
      </label>
      <p role="status">Showing {visible.length} of {events.length} evidence events.</p>
    </div>
    <div style={{ overflowX: "auto" }}>
      <table>
        <thead><tr>
          <th scope="col">Time (UTC)</th><th scope="col">Event</th><th scope="col">Source</th>
          <th scope="col">Actor</th><th scope="col">Asset</th><th scope="col">Action</th><th scope="col">Outcome</th>
        </tr></thead>
        <tbody>
          {visible.map(event => <tr key={event.id}>
            <td>{event.time}</td><td><code>{event.id}</code></td><td>{event.source}</td>
            <td>{event.actor}</td><td>{event.asset}</td><td>{event.action}</td><td>{event.outcome}</td>
          </tr>)}
          {!visible.length && <tr><td colSpan={7}>No evidence events match these filters.</td></tr>}
        </tbody>
      </table>
    </div>
    <button type="button" className="secondary-button" onClick={() => { setQuery(""); setSource("all"); setSort("oldest"); }}>Clear filters</button>
  </section>;
}

export default function DatasetInvestigationPanel() {
  const [selected, setSelected] = useState(datasetInvestigations[0].id);
  const lab = datasetInvestigations.find(item => item.id === selected) ?? datasetInvestigations[0];
  return <div className="workbench-control-card">
    <h2>Dataset Investigation Practice</h2>
    <p>Investigate fictional logs, correlate evidence across sources, check deterministic evidence questions and write an analyst report. This is unreviewed, session-only practice; it awards no CTF points or verified lab completions.</p>
    <label>Choose a case
      <select value={selected} onChange={event => setSelected(event.target.value)}>
        {datasetInvestigations.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
    </label>
    <CaseWorkspace key={lab.id} lab={lab} />
  </div>;
}

function CaseWorkspace({ lab }: { lab: DatasetInvestigation }) {
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [report, setReport] = useState("");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const correct = lab.questions.filter(question => results[question.id] === true).length;

  function check(question: DatasetQuestion) {
    setResults(previous => ({
      ...previous,
      [question.id]: normalize(responses[question.id] ?? "", question.type) === normalize(question.answer, question.type)
    }));
  }

  return <>
    <h3>{lab.title}</h3>
    <p>{lab.summary}</p>
    <ul>{lab.objectives.map(item => <li key={item}>{item}</li>)}</ul>
    <EvidenceExplorer lab={lab} />
    <AdvancedInvestigationWorkspace lab={lab} />
    <div className="workbench-evidence-list">
      <h3>Original evidence files</h3>
      {lab.evidence.map(file => <details key={file.name}>
        <summary>{file.name} · SHA-256 fixture digest</summary>
        <button type="button" className="secondary-button" onClick={() => download(file.name, file.content)}>Download evidence</button>
        <pre className="web-security-code">{file.content}</pre>
        <p style={{ overflowWrap: "anywhere" }}>SHA-256: {file.sha256}</p>
      </details>)}
    </div>
    <h3>Evidence checks</h3>
    <p role="status">{correct} / {lab.questions.length} current answers match. Revealed answers are allowed in practice.</p>
    {lab.questions.map((question, index) => <article className="guided-exercise" key={question.id}>
      <h4>{index + 1}. {question.prompt}</h4>
      <label>Answer
        <input value={responses[question.id] ?? ""} maxLength={1000} onChange={event => {
          const value = event.target.value;
          setResponses(previous => ({ ...previous, [question.id]: value }));
          setResults(previous => { const next = { ...previous }; delete next[question.id]; return next; });
        }} />
      </label>
      <button type="button" className="secondary-button" disabled={!responses[question.id]?.trim()} onClick={() => check(question)}>Check answer</button>
      {results[question.id] !== undefined && <p role="status">{results[question.id] ? "Matches the evidence." : "Not yet. Review the relevant records and try again."}</p>}
      <details><summary>Hint</summary><p>{question.hint}</p></details>
      <button type="button" className="secondary-button" onClick={() => setRevealed(previous => ({ ...previous, [question.id]: !previous[question.id] }))}>{revealed[question.id] ? "Hide explanation" : "Show explanation"}</button>
      {revealed[question.id] && <div><p>Expected answer: {question.answer}</p><ul>{question.supportingEvents.map(item => <li key={item}>{item}</li>)}</ul></div>}
    </article>)}
    <h3>Analyst report</h3>
    <label>{lab.reportPrompt}<textarea rows={6} maxLength={8000} value={report} onChange={event => setReport(event.target.value)} /></label>
    <h4>Self-review rubric</h4>
    <ul>{lab.rubric.map(item => <li key={item}>{item}</li>)}</ul>
    <p>Your written report requires human review; the evidence checks do not grade it.</p>
    <button type="button" className="secondary-button" onClick={() => download(lab.id + "-report.json", JSON.stringify({
      caseId: lab.id, sourceDigest: lab.sourceDigest, practiceOnly: true,
      evidenceChecks: lab.questions.map(question => ({
        question: question.prompt, response: responses[question.id] ?? "", matched: results[question.id] ?? null
      })),
      report
    }, null, 2))}>Export my report</button>
    <button type="button" className="secondary-button" onClick={() => { setResponses({}); setResults({}); setReport(""); setRevealed({}); }}>Reset evidence checks and report</button>
    <p>Switching cases or leaving this workspace clears session notes. Export your report first if needed.</p>
  </>;
}

