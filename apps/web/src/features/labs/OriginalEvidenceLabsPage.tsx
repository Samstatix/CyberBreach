import { useEffect, useMemo, useRef, useState } from "react";
import { Download, ArrowLeft, ArrowRight, RotateCcw, ShieldCheck, ClipboardList, FileText, Save } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../auth/AuthProvider";
import { sanitizeLabProgress } from "./labProgress";
import { originalEvidenceLabs } from "./originalEvidenceLabData";
import DatasetInvestigationPanel from "./DatasetInvestigationPanel";

export default function OriginalEvidenceLabsPage() {
  const { user, loading } = useAuth();
  if (loading) return <section className="section-page"><p role="status">Loading account...</p></section>;
  return <LabWorkspace key={user?.id ?? "guest"} userId={user?.id ?? null}/>;
}

function downloadText(name:string,content:string) {
  const url=URL.createObjectURL(new Blob([content],{type:"text/plain;charset=utf-8"}));
  const link=document.createElement("a");
  link.href=url;link.download=name;document.body.appendChild(link);link.click();link.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function LabWorkspace({userId}:{userId:string|null}) {
  const [selectedId, setSelectedId] = useState(originalEvidenceLabs[0]?.id ?? "");
  const [responses, setResponses] = useState<Record<string,string>>({});
  const [checked, setChecked] = useState<Record<string,boolean>>({});
  const [saveMessage, setSaveMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const loaded = useRef(new Set<string>());
  const [loadingId, setLoadingId] = useState<string|null>(null);
  const [retry, setRetry] = useState(0);
  const selected = useMemo(() => originalEvidenceLabs.find(lab => lab.id === selectedId) ?? originalEvidenceLabs[0], [selectedId]);
  const prefix = selected ? selected.id + ":" : "";
  const completed = selected?.tasks.filter(task => checked[prefix + task.id]).length ?? 0;

  const ready = !userId || !supabase || loaded.current.has(selectedId);
  const loading = !!userId && !ready && loadingId===selectedId;
  useEffect(() => {
    if (!supabase || !userId || !selectedId || loaded.current.has(selectedId)) return;
    const client=supabase;
    let cancelled=false;
    setLoadingId(selectedId);
    async function loadProgress() {
      try {
        const {data,error}=await client.from("original_evidence_lab_progress")
          .select("progress_data").eq("user_id",userId).eq("lab_id",selectedId).maybeSingle();
        if(cancelled)return;
        if(error)throw error;
        const lab=originalEvidenceLabs.find(item=>item.id===selectedId);
        if(!lab)return;
        const saved=sanitizeLabProgress(data?.progress_data,lab.id,lab.tasks.map(task=>task.id));
        setResponses(previous=>({...previous,...saved.responses}));
        setChecked(previous=>({...previous,...saved.checked}));
        loaded.current.add(selectedId);
      } catch {
        if(!cancelled)setSaveMessage("Could not load saved progress. Retry before editing to avoid overwriting saved notes.");
      } finally {
        if(!cancelled)setLoadingId(null);
      }
    }
    void loadProgress();
    return ()=>{cancelled=true;};
  },[selectedId,userId,retry]);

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
    if (!userId || !ready || saving) { setSaveMessage("Sign in and load progress before saving."); return; }
    setSaving(true);
    setSaveMessage("");
    try {
      const progress = sanitizeLabProgress({responses,checked},selected.id,selected.tasks.map(task=>task.id));
      const { error } = await supabase.from("original_evidence_lab_progress").upsert({
        user_id: userId,
        lab_id: selected.id,
        progress_data: progress,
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
      <details className="workbench-control-card"><summary>Dataset Investigation Practice — 3 new cases</summary><DatasetInvestigationPanel/></details>
      <div className="workbench-control-card"><h2>Related practice</h2><Link className="secondary-button" to="/labs/soc-shift">SOC analyst shift <ArrowRight size={14}/></Link><Link className="secondary-button" to="/labs/soc-incident-command">SOC incident command <ArrowRight size={14}/></Link><Link className="secondary-button" to="/labs/alert-correlation">Alert correlation & triage <ArrowRight size={14}/></Link><Link className="secondary-button" to="/labs/soc-intelligence">Unified SOC intelligence <ArrowRight size={14}/></Link><Link className="secondary-button" to="/labs/detection-engineering">Detection engineering studio <ArrowRight size={14}/></Link><Link className="secondary-button" to="/labs/threat-hunting">Threat hunting engineering <ArrowRight size={14}/></Link><Link className="secondary-button" to="/labs/threat-hunting-workbench">Threat hunting workbench <ArrowRight size={14}/></Link><Link className="secondary-button" to="/labs/network-policy-practice">Network policy range <ArrowRight size={14}/></Link></div>
      <div className="workbench-grid">
        <aside className="workbench-control-card">
          <span className="eyebrow">20 ORIGINAL LAB CANDIDATES</span>
          <label>Choose an investigation<select disabled={saving} value={selected.id} onChange={event => { setSelectedId(event.target.value); setSaveMessage(""); }}>{originalEvidenceLabs.map(lab => <option key={lab.id} value={lab.id}>{lab.title}</option>)}</select></label>
          <div className="workbench-output"><small>TRACK / DIFFICULTY</small><strong>{selected.discipline.replaceAll("_"," ").toUpperCase()} · {selected.difficulty.toUpperCase()}</strong></div>
          <div className="workbench-output"><small>ESTIMATED TIME</small><strong>{selected.minutes} minutes</strong></div>
          <div className="workbench-output"><small>YOUR PROGRESS</small><strong>{completed} / {selected.tasks.length} steps reviewed</strong></div>
          <div className="workbench-learning compact"><strong>Learning objectives</strong><ul>{selected.objectives.map(item => <li key={item}>{item}</li>)}</ul></div>
          <button type="button" className="secondary-button" onClick={saveProgress} disabled={saving || !ready || !userId || !supabase}><Save size={14}/> {saving ? "SAVING..." : "SAVE PROGRESS"}</button>
          {!ready && <p role="status">{loading ? "Loading saved progress..." : "Progress not loaded."}</p>}
          {!ready && !loading && <button type="button" className="secondary-button" onClick={()=>{setSaveMessage("");setRetry(n=>n+1);}}>RETRY LOAD</button>}
          {!userId && <p className="workbench-hint">Sign in for account sync. Guest notes only last for this session.</p>}
          {saveMessage && <p className="workbench-hint" role="status">{saveMessage}</p>}
          <button type="button" className="secondary-button" onClick={resetLab} disabled={!ready || saving}><RotateCcw size={14}/> RESET THIS LAB</button>
        </aside>
        <div className="workbench-result-card">
          <div className="workbench-module-heading"><span className="eyebrow">{selected.discipline.replaceAll("_"," ").toUpperCase()} / INVESTIGATION</span><h2>{selected.title}</h2><p>{selected.summary}</p></div>
          <div className="workbench-evidence-list"><small><FileText size={13}/> EVIDENCE PACK</small>
            {selected.evidence.map(file => <details key={file.name} open><summary>{file.name}</summary><button type="button" className="secondary-button" onClick={()=>downloadText(file.name,file.content)}><Download size={14}/> DOWNLOAD EVIDENCE</button><pre className="web-security-code">{file.content}</pre></details>)}
          </div>
        </div>
      </div>
      <div className="workbench-control-card">
        <span className="eyebrow"><ClipboardList size={14}/> INVESTIGATION WORKFLOW</span>
        <div key={selected.id}><h3>Investigation hints</h3>{selected.hints.map((hint,i)=><details key={hint}><summary>Hint {i+1}</summary><p>{hint}</p></details>)}</div>
        {selected.tasks.map((task,index) => {
          const key = prefix + task.id;
          return <article className="guided-exercise" key={task.id}>
            <div className="guided-exercise-heading"><span>STEP {index+1} / {selected.tasks.length}</span><label><input type="checkbox" disabled={!ready || saving} checked={!!checked[key]} onChange={event => { setChecked(previous => ({...previous,[key]:event.target.checked})); setSaveMessage("Unsaved changes"); }}/> Reviewed</label></div>
            <h3>{task.instruction}</h3>
            <textarea rows={4} disabled={!ready || saving} maxLength={8000} value={responses[key] ?? ""} onChange={event => setResponse(key,event.target.value)} placeholder="Record your evidence, reasoning and conclusion..."/>
          </article>;
        })}
      </div>
      <div className="workbench-learning">
        <strong>Assessment rubric</strong>
        <button type="button" disabled={!ready || saving} className="secondary-button" onClick={()=>downloadText(selected.id+"-report.json",JSON.stringify({labId:selected.id,title:selected.title,report:selected.tasks.map(task=>({question:task.instruction,reviewed:!!checked[prefix+task.id],notes:responses[prefix+task.id]??""}))},null,2))}><Download size={14}/> EXPORT MY REPORT</button>
        <p>{selected.rubric.scoring}</p>
        <ul>{selected.rubric.criteria.map(item => <li key={item}>{item}</li>)}</ul>
        <p><strong>Reset behaviour:</strong> {selected.reset}</p>
      </div>
      <div className="workbench-next-step">
        <div><span className="eyebrow">NEXT INVESTIGATION</span><strong>Continue building your analyst skills.</strong></div>
        <button type="button" className="secondary-button" disabled={saving} onClick={() => { setSaveMessage(""); const index=originalEvidenceLabs.findIndex(lab=>lab.id===selected.id); setSelectedId(originalEvidenceLabs[(index+1)%originalEvidenceLabs.length].id); }}><ArrowRight size={14}/> NEXT LAB</button>
      </div>
    </section>
  );
}
