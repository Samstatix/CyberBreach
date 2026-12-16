import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw, ShieldCheck, ClipboardList, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { originalEvidenceLabs } from "./originalEvidenceLabData";

export default function OriginalEvidenceLabsPage() {
  const [selectedId, setSelectedId] = useState(originalEvidenceLabs[0]?.id ?? "");
  const [responses, setResponses] = useState<Record<string,string>>({});
  const [checked, setChecked] = useState<Record<string,boolean>>({});
  const selected = useMemo(() => originalEvidenceLabs.find(lab => lab.id === selectedId) ?? originalEvidenceLabs[0], [selectedId]);
  if (!selected) return <section className="section-page"><h1>No labs available</h1><Link to="/labs">Back to labs</Link></section>;
  const completed = selected.tasks.filter(task => checked[selected.id + ":" + task.id]).length;
  const setResponse = (key:string,value:string) => setResponses(previous => ({...previous,[key]:value}));
  const resetLab = () => {
    setResponses(previous => Object.fromEntries(Object.entries(previous).filter(([key]) => !key.startsWith(selected.id + ":"))));
    setChecked(previous => Object.fromEntries(Object.entries(previous).filter(([key]) => !key.startsWith(selected.id + ":"))));
  };
  return (
    <section className="section-page workbench-page">
      <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
      <div className="eyebrow">CYBERBREACH ORIGINAL CONTENT / EVIDENCE LABS</div>
      <h1>Investigation Lab Library</h1>
      <p className="section-description">Work through original synthetic evidence packs. Record observations, correlate artefacts and write a defensible analyst conclusion. No external targets, credentials or real personal data are used.</p>
      <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Browser-first simulation. All evidence is fictional and static. This candidate library is not yet connected to competitive scoring or account progress.</span></div>
      <div className="workbench-grid">
        <aside className="workbench-control-card">
          <span className="eyebrow">20 ORIGINAL LAB CANDIDATES</span>
          <label>Choose an investigation<select value={selected.id} onChange={event => setSelectedId(event.target.value)}>{originalEvidenceLabs.map(lab => <option key={lab.id} value={lab.id}>{lab.title}</option>)}</select></label>
          <div className="workbench-output"><small>TRACK / DIFFICULTY</small><strong>{selected.discipline.replaceAll("_"," ").toUpperCase()} · {selected.difficulty.toUpperCase()}</strong></div>
          <div className="workbench-output"><small>ESTIMATED TIME</small><strong>{selected.minutes} minutes</strong></div>
          <div className="workbench-output"><small>YOUR PROGRESS</small><strong>{completed} / {selected.tasks.length} steps reviewed</strong></div>
          <div className="workbench-learning compact"><strong>Learning objectives</strong><ul>{selected.objectives.map(item => <li key={item}>{item}</li>)}</ul></div>
          <button type="button" className="secondary-button" onClick={resetLab}><RotateCcw size={14}/> RESET THIS LAB</button>
        </aside>
        <div className="workbench-result-card">
          <div className="workbench-module-heading"><span className="eyebrow">{selected.discipline.replaceAll("_"," ").toUpperCase()} / INVESTIGATION</span><h2>{selected.title}</h2><p>{selected.summary}</p></div>
          <div className="workbench-evidence-list"><small><FileText size={13}/> EVIDENCE PACK</small>
            {selected.evidence.map(file => <details key={file.name} open><summary>{file.name}</summary><pre className="web-security-code">{file.content}</pre></details>)}
          </div>
        </div>
      </div>
      <div className="workbench-control-card">
        <span className="eyebrow"><ClipboardList size={14}/> INVESTIGATION WORKFLOW</span>
        {selected.tasks.map((task,index) => {
          const key = selected.id + ":" + task.id;
          return <article className="guided-exercise" key={task.id}>
            <div className="guided-exercise-heading"><span>STEP {index+1} / {selected.tasks.length}</span><label><input type="checkbox" checked={!!checked[key]} onChange={event => setChecked(previous => ({...previous,[key]:event.target.checked}))}/> Reviewed</label></div>
            <h3>{task.instruction}</h3>
            <textarea rows={4} value={responses[key] ?? ""} onChange={event => setResponse(key,event.target.value)} placeholder="Record your evidence, reasoning and conclusion..."/>
          </article>;
        })}
      </div>
      <div className="workbench-learning">
        <strong>Assessment rubric</strong>
        <p>{selected.rubric.scoring}</p>
        <ul>{selected.rubric.criteria.map(item => <li key={item}>{item}</li>)}</ul>
        <p><strong>Reset behaviour:</strong> {selected.reset}</p>
      </div>
      <div className="workbench-next-step">
        <div><span className="eyebrow">NEXT INVESTIGATION</span><strong>Continue building your analyst skills.</strong></div>
        <button type="button" className="secondary-button" onClick={() => { const index=originalEvidenceLabs.findIndex(lab=>lab.id===selected.id); setSelectedId(originalEvidenceLabs[(index+1)%originalEvidenceLabs.length].id); }}><ArrowRight size={14}/> NEXT LAB</button>
      </div>
    </section>
  );
}
