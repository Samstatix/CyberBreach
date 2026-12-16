import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw, ShieldCheck, ClipboardList, FileText, Save, Cloud, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { originalEvidenceLabs } from "./originalEvidenceLabData";
import { useAuth } from "../auth/AuthProvider";
import { supabase } from "../../lib/supabase";

type StoredProgress = {
  lab_id: string;
  responses: Record<string,string>;
  reviewed_step_ids: string[];
};

export default function OriginalEvidenceLabsPage() {
  const { user, loading: authLoading } = useAuth();
  const [selectedId, setSelectedId] = useState(originalEvidenceLabs[0]?.id ?? "");
  const [responses, setResponses] = useState<Record<string,string>>({});
  const [checked, setChecked] = useState<Record<string,boolean>>({});
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const selected = useMemo(() => originalEvidenceLabs.find(lab => lab.id === selectedId) ?? originalEvidenceLabs[0], [selectedId]);

  useEffect(() => {
    if (authLoading || !user || !supabase) return;
    let active = true;
    setLoadingProgress(true);
    setError("");
    void supabase.from("original_evidence_lab_progress")
      .select("lab_id,responses,reviewed_step_ids")
      .eq("user_id", user.id)
      .then(({data,error:loadError}) => {
        if (!active) return;
        if (loadError) setError("Could not load saved lab notes: " + loadError.message);
        else {
          const nextResponses: Record<string,string> = {};
          const nextChecked: Record<string,boolean> = {};
          for (const row of (data ?? []) as StoredProgress[]) {
            for (const [stepId,value] of Object.entries(row.responses ?? {})) {
              if (typeof value === "string") nextResponses[row.lab_id + ":" + stepId] = value;
            }
            for (const stepId of row.reviewed_step_ids ?? []) nextChecked[row.lab_id + ":" + stepId] = true;
          }
          setResponses(nextResponses);
          setChecked(nextChecked);
        }
        setLoadingProgress(false);
      });
    return () => { active = false; };
  }, [authLoading,user?.id]);

  if (!selected) return <section className="section-page"><h1>No labs available</h1><Link to="/labs">Back to labs</Link></section>;
  const completed = selected.tasks.filter(task => checked[selected.id + ":" + task.id]).length;
  const setResponse = (key:string,value:string) => setResponses(previous => ({...previous,[key]:value}));
  const resetLab = async () => {
    setResponses(previous => Object.fromEntries(Object.entries(previous).filter(([key]) => !key.startsWith(selected.id + ":"))));
    setChecked(previous => Object.fromEntries(Object.entries(previous).filter(([key]) => !key.startsWith(selected.id + ":"))));
    setNotice("");
    setError("");
    if (user && supabase) {
      const {error:deleteError} = await supabase.from("original_evidence_lab_progress").delete().eq("user_id",user.id).eq("lab_id",selected.id);
      if (deleteError) setError("Local state reset, but saved progress could not be deleted: " + deleteError.message);
      else setNotice("This lab's saved notes and progress were reset.");
    }
  };
  const saveProgress = async () => {
    if (!user || !supabase) return;
    setSaving(true);
    setError("");
    setNotice("");
    const labResponses: Record<string,string> = {};
    const reviewed: string[] = [];
    for (const task of selected.tasks) {
      const key = selected.id + ":" + task.id;
      const value = responses[key];
      if (value?.trim()) labResponses[task.id] = value.slice(0,8000);
      if (checked[key]) reviewed.push(task.id);
    }
    const status = reviewed.length === selected.tasks.length ? "completed" : "in_progress";
    const {error:saveError} = await supabase.from("original_evidence_lab_progress").upsert({
      user_id:user.id,lab_id:selected.id,responses:labResponses,reviewed_step_ids:reviewed,status
    },{onConflict:"user_id,lab_id"});
    setSaving(false);
    if (saveError) setError("Could not save progress: " + saveError.message);
    else setNotice("Saved securely to your CyberBreach account. This is learning progress, not a competitive score.");
  };
  return (
    <section className="section-page workbench-page">
      <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
      <div className="eyebrow">CYBERBREACH ORIGINAL CONTENT / EVIDENCE LABS</div>
      <h1>Investigation Lab Library</h1>
      <p className="section-description">Work through original synthetic evidence packs. Record observations, correlate artefacts and write a defensible analyst conclusion. No external targets, credentials or real personal data are used.</p>
      <div className="workbench-safety-note"><ShieldCheck size={14}/><span>Browser-first simulation. All evidence is fictional and static. Notes are private to your account when signed in. Reviewed steps do not award competitive points.</span></div>
      <div className="workbench-grid">
        <aside className="workbench-control-card">
          <span className="eyebrow">20 ORIGINAL LAB CANDIDATES</span>
          <label>Choose an investigation<select value={selected.id} onChange={event => {setSelectedId(event.target.value);setNotice("");setError("");}}>{originalEvidenceLabs.map(lab => <option key={lab.id} value={lab.id}>{lab.title}</option>)}</select></label>
          <div className="workbench-output"><small>TRACK / DIFFICULTY</small><strong>{selected.discipline.replaceAll("_"," ").toUpperCase()} · {selected.difficulty.toUpperCase()}</strong></div>
          <div className="workbench-output"><small>ESTIMATED TIME</small><strong>{selected.minutes} minutes</strong></div>
          <div className="workbench-output"><small>YOUR PROGRESS</small><strong>{completed} / {selected.tasks.length} steps reviewed</strong></div>
          <div className="workbench-learning compact"><strong>Learning objectives</strong><ul>{selected.objectives.map(item => <li key={item}>{item}</li>)}</ul></div>
          <button type="button" className="secondary-button" onClick={() => void resetLab()}><RotateCcw size={14}/> RESET THIS LAB</button>
          {user && supabase ? <button type="button" className="primary-button" onClick={() => void saveProgress()} disabled={saving || loadingProgress}><Save size={14}/> {saving ? "SAVING..." : "SAVE MY PROGRESS"}</button> : <div className="workbench-hint"><UserRound size={14}/> Sign in and connect account services to sync notes between devices.</div>}
          {loadingProgress && <p className="workbench-hint">Loading saved progress…</p>}
          {notice && <p className="workbench-status-ok" role="status">{notice}</p>}
          {error && <p className="workbench-error" role="alert">{error}</p>}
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
            <textarea rows={4} maxLength={8000} value={responses[key] ?? ""} onChange={event => setResponse(key,event.target.value)} placeholder="Record your evidence, reasoning and conclusion..."/>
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
