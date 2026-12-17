import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw, ShieldCheck, ClipboardList, FileText, Save } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { originalEvidenceLabs } from "./originalEvidenceLabData";

type SavedProgress = { responses: Record<string,string>; checked: Record<string,boolean> };

export default function OriginalEvidenceLabsPage() {
  const [selectedId, setSelectedId] = useState(originalEvidenceLabs[0]?.id ?? "");
  const [responses, setResponses] = useState<Record<string,string>>({});
  const [checked, setChecked] = useState<Record<string,boolean>>({});
  const [saveMessage, setSaveMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const selected = useMemo(() => originalEvidenceLabs.find(lab => lab.id === selectedId) ?? originalEvidenceLabs[0], [selectedId]);
  const prefix = selected ? selected.id + ":" : "";
  const completed = selected?.tasks.filter(task => checked[prefix + task.id]).length ?? 0;

  useEffect(() => {
    let cancelled = false;
    async function loadProgress() {
      if (!supabase || !selectedId) return;
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user || cancelled) return;
      const { data, error } = await supabase
        .from("original_evidence_lab_progress")
        .select("progress_data")
        .eq("user_id", authData.user.id)
        .eq("lab_id", selectedId)
        .maybeSingle();
      if (cancelled) return;
      if (error) { setSaveMessage("Could not load saved progress. Your current notes remain available in this session."); return; }
      if (data?.progress_data) {
        const saved = data.progress_data as SavedProgress;
        setResponses(previous => ({...previous,...(saved.responses ?? {})}));
        setChecked(previous => ({...previous,...(saved.checked ?? {})}));
      }
    }
    void loadProgress();
    return () => { cancelled = true; };
  }, [selectedId]);

  if (!selected) return <section className="section-page"><h1>No labs available</h1><Link to="/labs">Back to labs</Link></section>;

  const setResponse = (key:string,value:string) => {
    setResponses(previous => ({...previous,[key]:value}));
    setSaveMessage("Unsaved changes");
  };
  const resetLab = () => {
    setResponses(previous => Object.fromEntries(Object.entries(previous).filter(([key]) => !key.startsWith(prefix))));
    setChecked(previous => Object.fromEntries(Object.entries(previous).filter(([key]) => !key.startsWith(prefix))));
    setSaveMessage("Reset locally. Save to sync this reset to your account.");
  };
  const saveProgress = async () => {
    if (!supabase) { setSaveMessage("Account sync is not configured. Your notes remain in this session."); return; }
    setSaving(true);
    setSaveMessage("");
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) { setSaveMessage("Sign in to save progress across devices."); return; }
      const labResponses = Object.fromEntries(Object.entries(responses).filter(([key]) => key.startsWith(prefix)));
      const labChecked = Object.fromEntries(Object.entries(checked).filter(([key]) => key.startsWith(prefix)));
      const { error } = await supabase.from("original_evidence_lab_progress").upsert({
        user_id: authData.user.id,
        lab_id: selected.id,
        progress_data: { responses: labResponses, checked: labChecked },
        updated_at: new Date().toISOString()
      }, { onConflict: "user_id,lab_id" });
      if (error) throw error;
      setSaveMessage("Progress saved to your account.");
    } catch {
      setSaveMessage("Could not save progress. Check that the database migration is applied and try again.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <section className="section-page workbench-page">
      <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
      <div className="eyebrow">CYBERBREACH ORIGINAL CONTENT / EVIDENCE LABS</div>
      <h1>Investigation Lab Library</h1>
      <p className="section-description">Work through original synthetic evidence packs. Record observations, correlate artefacts and write a defensible analyst conclusion. No external targets, credentials or real personal data are used.</p>
      <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Browser-first simulation. All evidence is fictional and static. Account sync stores your private notes and reviewed steps; it does not award competitive CTF points.</span></div>
      <div className="workbench-grid">
        <aside className="workbench-control-card">
          <span className="eyebrow">20 ORIGINAL LAB CANDIDATES</span>
          <label>Choose an investigation<select value={selected.id} onChange={event => { setSelectedId(event.target.value); setSaveMessage(""); }}>{originalEvidenceLabs.map(lab => <option key={lab.id} value={lab.id}>{lab.title}</option>)}</select></label>
          <div className="workbench-output"><small>TRACK / DIFFICULTY</small><strong>{selected.discipline.replaceAll("_"," ").toUpperCase()} · {selected.difficulty.toUpperCase()}</strong></div>
          <div className="workbench-output"><small>ESTIMATED TIME</small><strong>{selected.minutes} minutes</strong></div>
          <div className="workbench-output"><small>YOUR PROGRESS</small><strong>{completed} / {selected.tasks.length} steps reviewed</strong></div>
          <div className="workbench-learning compact"><strong>Learning objectives</strong><ul>{selected.objectives.map(item => <li key={item}>{item}</li>)}</ul></div>
          <button type="button" className="secondary-button" onClick={saveProgress} disabled={saving}><Save size={14}/> {saving ? "SAVING..." : "SAVE PROGRESS"}</button>
          {saveMessage && <p className="workbench-hint" role="status">{saveMessage}</p>}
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
          const key = prefix + task.id;
          return <article className="guided-exercise" key={task.id}>
            <div className="guided-exercise-heading"><span>STEP {index+1} / {selected.tasks.length}</span><label><input type="checkbox" checked={!!checked[key]} onChange={event => { setChecked(previous => ({...previous,[key]:event.target.checked})); setSaveMessage("Unsaved changes"); }}/> Reviewed</label></div>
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
