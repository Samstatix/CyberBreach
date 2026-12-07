import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CheckCircle2, ClipboardCheck, FileText, RotateCcw, ShieldCheck } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import {
  buildCapstoneReport,
  finalCampaignStages,
  getCapstoneStorageKey,
  getCapstoneSummary,
  saveCapstoneAnswer,
  validateCapstoneRecords,
  type CapstoneRecord,
} from "./finalCampaign";

function readRecords(storageKey: string): CapstoneRecord[] {
  try {
    return typeof window === "undefined"
      ? []
      : validateCapstoneRecords(JSON.parse(window.localStorage.getItem(storageKey) ?? "[]"));
  } catch {
    return [];
  }
}

export default function FinalCampaignPage() {
  const { user } = useAuth();
  const storageKey = getCapstoneStorageKey(user?.id);
  const [recordJournal, setRecordJournal] = useState(() => ({
    storageKey,
    records: readRecords(storageKey),
  }));
  const records = recordJournal.storageKey === storageKey ? recordJournal.records : [];
  const [answers, setAnswers] = useState<Record<string,string>>({});
  const [notes, setNotes] = useState("");
  const currentAnswers = recordJournal.storageKey === storageKey ? answers : {};
  const currentNotes = recordJournal.storageKey === storageKey ? notes : "";
  const summary = useMemo(() => getCapstoneSummary(records), [records]);
  const report = useMemo(() => summary.finished ? buildCapstoneReport(records, currentNotes) : "", [records, currentNotes, summary.finished]);

  useEffect(() => {
    setRecordJournal({ storageKey, records: readRecords(storageKey) });
    setAnswers({});
    setNotes("");
  }, [storageKey]);

  useEffect(() => {
    if (recordJournal.storageKey !== storageKey) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(recordJournal.records));
    } catch {
      // The capstone remains usable if browser storage is unavailable.
    }
  }, [recordJournal, storageKey]);

  useEffect(() => {
    function restoreRecords(event: StorageEvent) {
      if (event.key !== storageKey) return;
      setRecordJournal({ storageKey, records: readRecords(storageKey) });
    }
    window.addEventListener("storage", restoreRecords);
    return () => window.removeEventListener("storage", restoreRecords);
  }, [storageKey]);

  function submit(stageId: string) {
    const selected = currentAnswers[stageId];
    if (!selected) return;
    setRecordJournal((current) => ({
      storageKey,
      records: saveCapstoneAnswer(
        current.storageKey === storageKey ? current.records : [],
        stageId,
        selected,
      ),
    }));
  }

  function reset() {
    setRecordJournal({ storageKey, records: [] });
    setAnswers({});
    setNotes("");
  }

  return (
    <section className="section-page final-campaign-page">
      <div className="eyebrow"><ShieldCheck size={13}/> CYBERBREACH / FINAL CAMPAIGN</div>
      <h1>The Breach: a final investigation.</h1>
      <p className="section-description">Bring together triage, evidence preservation, containment and executive communication in one fictional capstone. Every stage tests defensive judgment—not offensive access to real systems.</p>
      <div className="final-campaign-safety"><ShieldCheck size={16}/> Synthetic training scenario only. No real organisation, user, network or production system is involved. This capstone is not a certification or a professional incident-response qualification.</div>
      <section className="final-campaign-hero"><div><span>CAPSTONE / THE SIGNAL AT THE EDGE</span><h2>From first alert to executive brief</h2><p>A connected district has reported an unusual identity event, a DNS anomaly and endpoint activity. You are responsible for turning incomplete signals into a defensible response record. Root cause and attribution remain unknown.</p></div><div><strong>{summary.completed}/{summary.total}</strong><span>STAGES VERIFIED</span><div className="final-campaign-track"><span style={{width:(summary.completed/summary.total*100)+"%"}}/></div></div></section>
      <div className="final-stage-list">{finalCampaignStages.map((stage,index) => {
        const record = records.find((item) => item.stageId === stage.id);
        const previousComplete = index === 0 || records.some((item) => item.stageId === finalCampaignStages[index-1].id && item.correct);
        const unlocked = previousComplete;
        const selected = currentAnswers[stage.id] ?? record?.selectedOption ?? "";
        return <article className={"final-stage" + (record?.correct ? " complete" : unlocked ? " open" : " locked")} key={stage.id}>
          <div className="final-stage-head"><span>STAGE {index+1} / {String(stage.id).toUpperCase()}</span><strong>{record?.correct ? "VERIFIED" : unlocked ? "AVAILABLE" : "LOCKED"}</strong></div>
          <h3>{stage.title}</h3><p>{stage.objective}</p>
          {unlocked ? <>
            <div className="final-stage-evidence"><b>AVAILABLE EVIDENCE</b>{stage.evidence.map((item) => <span key={item}>• {item}</span>)}</div>
            <strong className="final-stage-question">{stage.question}</strong>
            <div className="final-stage-options">{stage.options.map((option) => <label className={selected === option.id ? "selected" : ""} key={option.id}><input type="radio" name={stage.id} value={option.id} checked={selected === option.id} onChange={() => setAnswers((current) => ({...current,[stage.id]:option.id}))}/><span>{option.label}</span></label>)}</div>
            <button type="button" className="final-stage-submit" disabled={!selected} onClick={() => submit(stage.id)}>SUBMIT DECISION <ArrowUpRight size={13}/></button>
            {record && <div className={"final-stage-feedback" + (record.correct ? " correct" : " review")}><strong>{record.correct ? <><CheckCircle2 size={13}/> STAGE VERIFIED</> : "NOT YET VERIFIED"}</strong><p>{stage.explanation}</p></div>}
          </> : <small>Complete the previous stage with an evidence-aligned response to unlock this stage.</small>}
        </article>;
      })}</div>
      {summary.finished && <section className="final-report"><div><FileText size={18}/><div><span>CAPSTONE OUTPUT</span><h2>Executive incident brief</h2></div></div><p>Review the generated report. Add your own notes, but keep supplied facts separate from your interpretation.</p><label htmlFor="capstone-notes">LEARNER NOTES (OPTIONAL)</label><textarea id="capstone-notes" value={currentNotes} onChange={(event) => setNotes(event.target.value.slice(0,1200))} placeholder="Add unresolved questions, lessons learned or recommended follow-up…" rows={4}/><textarea className="final-report-output" aria-label="Generated executive report" readOnly value={report} rows={16}/><small>{report.length} CHARACTERS · GENERATED FROM YOUR VERIFIED DECISIONS AND NOTES</small><button type="button" className="final-stage-submit" onClick={reset}><RotateCcw size={13}/> RESET CAPSTONE</button></section>}
      <div className="final-campaign-foot"><ClipboardCheck size={16}/><span>Decision records are saved locally per account in this browser and do not sync across devices. Completion adds no XP, CTF score or certification. The final report is a training artifact, not a real incident record.</span></div>
    </section>
  );
}
