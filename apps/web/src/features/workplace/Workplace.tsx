import {useState} from 'react'
import {Link} from 'react-router-dom'
import {retries,feedback,idOf,makeBook,parseBook,practicePoints,rubric,validId,weeks} from './campaign'
import type {RecordBook} from './campaign'
import './workplace.css'

const key='cb.north-quay.v1'
function initial(){
  try {return parseBook(localStorage.getItem(key)??'')} catch {return makeBook()}
}
function download(value:unknown){
  return 'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(value,null,2))
}
async function read(file:File){
  if(file.size>32000) throw Error('Oversized record')
  return parseBook(await file.text())
}
function History({book}:{book:RecordBook}){
  return <>{book.entries.map((entry,i)=><details key={i}>
    <summary>Week {i+1} · {entry.alias} · {weeks[i].skill} · {entry.attempts===1?'First pass':'After coaching'}</summary>
    <p>{weeks[i].prompts.map((label,j)=>label+' — '+entry.values[j]).join(' · ')}</p>
    <p>{weeks[i].reason}</p>{entry.retry&&<p>Follow-up verified · {retries[i][0]} → {entry.retry}</p>}<blockquote>{entry.memo}</blockquote>
  </details>)}</>
}
type Review={book:RecordBook,marks:boolean[],comment:string,reviewed:boolean}
function ReviewDesk(){
  const [list,setList]=useState<Review[]>([])
  const [notice,setNotice]=useState('')
  const [cohort,setCohort]=useState('')
  function edit(row:Review,change:Partial<Review>){
    setList(list.map(r=>r===row?{...r,reviewed:false,...change}:r))
  }
  function score(r:Review){return practicePoints(r.book)+r.marks.filter(Boolean).length*5}
  const ranked=list.filter(r=>r.reviewed&&r.book.cohort===cohort).sort((a,b)=>score(b)-score(a))
  return <section>
    <h2>Instructor review</h2>
    <p>Import completed team records from one or more classes. Keep this tab open and download your reviews before leaving. Records are editable files. Verify authorship separately.</p>
    <label>Import team records<input type="file" accept=".json" multiple onChange={async e=>{
      const files=Array.from(e.target.files??[])
      e.target.value=''
      if(files.length+list.length>50){setNotice('Review up to 50 files per session.');return}
      const added:Review[]=[]
      let skipped=0
      for(const file of files){
        try {
          const book=await read(file)
          if(book.entries.length!==weeks.length||[...list,...added].some(r=>idOf(r.book)===idOf(book))) throw Error()
          added.push({book,marks:rubric.map(()=>false),comment:'',reviewed:false})
        } catch {skipped++}
      }
      setList([...list,...added])
      if(!cohort&&added.length)setCohort(added[0].book.cohort)
      setNotice(added.length+' added · '+skipped+' incomplete, invalid or duplicate')
    }}/></label>
    <p role="status">{notice}</p>
    {list.length>0&&<>
      <label>Class<select value={cohort} onChange={e=>setCohort(e.target.value)}>{Array.from(new Set(list.map(r=>r.book.cohort))).map(v=><option key={v}>{v}</option>)}</select></label>
      <h3>Practice league · {cohort}</h3>
      <p>Each week earns 10 points on the first check or 7 after coaching. Each rubric criterion adds 5 points. Only reviewed teams appear. Equal scores share rank.</p>
      {ranked.map(r=><p key={idOf(r.book)}>#{ranked.findIndex(x=>score(x)===score(r))+1} · {r.book.team} · {score(r)}/55</p>)}
      {ranked.length>0&&<a download={cohort+'-reviews.json'} href={download(ranked.map(r=>({team:idOf(r.book),points:score(r),criteria:rubric.filter((_,i)=>r.marks[i]),feedback:r.comment})))}>Download class reviews</a>}
      {list.filter(r=>r.book.cohort===cohort).map(r=><article key={idOf(r.book)}>
        <h3>{r.book.team} · {practicePoints(r.book)}/40 practice points</h3>
        <History book={r.book}/>
        <p>Assess the final board brief against the handovers.</p>
        {rubric.map((item,i)=><label key={item}><input type="checkbox" checked={r.marks[i]} onChange={()=>edit(r,{marks:r.marks.map((v,j)=>i===j?!v:v)})}/>{item}</label>)}
        <label>Reviewer feedback<textarea value={r.comment} maxLength={800} onChange={e=>edit(r,{comment:e.target.value})}/></label>
        <button disabled={!r.comment.trim()||r.reviewed} onClick={()=>edit(r,{reviewed:true})}>{r.reviewed?'Reviewed':'Confirm review'}</button>
      </article>)}
    </>}
  </section>
}
function Shift({book,save}:{book:RecordBook,save:(b:RecordBook)=>void}){
  const i=book.entries.length
  const w=weeks[i]
  const [alias,setAlias]=useState('')
  const [values,setValues]=useState(['',''])
  const [decision,setDecision]=useState(-1)
  const [memo,setMemo]=useState('')
  const [hint,setHint]=useState('')
  const attemptKey=key+'.attempts.'+idOf(book)+'.'+i
  const [attempts,setAttempts]=useState(()=>{
    try {const n=Number(sessionStorage.getItem(attemptKey));return Number.isInteger(n)&&n>0&&n<=999?n:0}
    catch {return 0}
  })
  const [retry,setRetry]=useState('')
  if(!w)return <article><h2>Board briefing delivered</h2><p>Download the team record for review. Revisit the weeks marked “After coaching” before the next exercise.</p></article>
  return <article>
    <small>WEEK {i+1} / {w.role.toUpperCase()}</small>
    <h2>{w.title}</h2><p><strong>From {w.from}</strong> · {w.brief}</p>
    {w.lab&&<a href={w.lab} target="_blank" rel="noreferrer">{w.label} ↗</a>}
    <form onSubmit={e=>{
      e.preventDefault()
      if(!validId(alias)||memo.trim().length<30){setHint('Use an alias of 1–32 letters, digits, underscores or hyphens and write at least 30 characters.');return}
      const result=feedback(i,values,decision)
      const count=Math.min(999,attempts+1)
      if(result||(attempts>0&&retry.trim()!==retries[i][1])){
        setAttempts(count)
        try {sessionStorage.setItem(attemptKey,String(count))} catch { /* In-memory attempt count still applies. */ }
        setHint(result||retries[i][2])
        return
      }
      try {sessionStorage.removeItem(attemptKey)} catch { /* Storage is optional. */ }
      save({...book,entries:[...book.entries,{alias,values,decision,memo:memo.trim(),attempts:count,retry:attempts?retry.trim():undefined}]})
    }}>
      <label>Analyst alias<input required maxLength={32} value={alias} onChange={e=>setAlias(e.target.value)}/></label>
      {w.prompts.map((p,j)=><label key={p}>{p}<input required maxLength={60} value={values[j]} onChange={e=>setValues(values.map((v,n)=>j===n?e.target.value:v))}/></label>)}
      <fieldset><legend>Choose the next action</legend>{w.decisions.map((d,j)=><label key={d}><input type="radio" required checked={decision===j} name="response" onChange={()=>setDecision(j)}/>{d}</label>)}</fieldset>
      <label>{w.memo}<textarea required minLength={30} maxLength={1200} value={memo} onChange={e=>setMemo(e.target.value)}/></label>
      <p>30–1,200 characters. Instructors review written work separately.</p>
      {attempts>0&&<fieldset><legend>Skill check · apply the same reasoning</legend>
        <label>{retries[i][0]}<input required maxLength={20} value={retry} onChange={e=>setRetry(e.target.value)}/></label>
      </fieldset>}
      <button>Submit handover</button>
      <p role="status">{hint}</p>
    </form>
  </article>
}
export default function Workplace(){
  const [book,setBook]=useState(initial)
  const [pending,setPending]=useState<RecordBook>()
  const [message,setMessage]=useState('')
  const [review,setReview]=useState(false)
  const [revision,setRevision]=useState(0)
  function save(next:RecordBook){
    setBook(next);setPending(undefined);setRevision(v=>v+1)
    try{localStorage.setItem(key,JSON.stringify(next));setMessage('Checkpoint saved on this browser.')}
    catch{setMessage('Storage unavailable. Download the team record before leaving.')}
  }
  return <section className="section-page quay">
    <Link to="/operations">← Operations</Link>
    <h1>North Quay · Incident office</h1>
    <p>Four self-paced weeks · Rotate analysts or work solo. Use aliases and fictional evidence only. Completed handovers are saved on this browser and included in downloads.</p>
    <button aria-pressed={!review} onClick={()=>setReview(false)}>Analyst desk</button>
    <button aria-pressed={review} onClick={()=>setReview(true)}>Review desk</button>
    <div hidden={review}>
      <div className="quay-grid">
        <aside>
          <h2>{idOf(book)}</h2>
          <p>{book.entries.length}/4 weeks · {practicePoints(book)}/40 practice points</p>
          {weeks.map((w,i)=><p key={w.skill}>{i<book.entries.length?'✓':i+1} · {w.skill}</p>)}
          <a href={download(book)} download={book.team+'-handover.json'}>Download team record</a>
          <details><summary>Start or resume a team</summary>
            <p>Use letters, numbers, underscores or hyphens. Send the downloaded record to the next analyst to continue on another device.</p>
            <form onSubmit={e=>{
              e.preventDefault()
              const fields=new FormData(e.currentTarget)
              const cohort=fields.get('cohort'),team=fields.get('team')
              if(validId(cohort)&&validId(team))setPending(makeBook(cohort,team))
              else setMessage('Check both names. Use 1–32 characters.')
            }}>
              <label>Class code<input required name="cohort" maxLength={32}/></label>
              <label>Team code<input required name="team" maxLength={32}/></label>
              <button>Prepare new team</button>
            </form>
            <label>Resume from team record<input type="file" accept=".json" onChange={async e=>{
              const f=e.target.files?.[0];e.target.value=''
              setPending(undefined)
              if(f)try{setPending(await read(f))}catch{setMessage('Invalid record. Current progress was preserved.')}
            }}/></label>
          </details>
          {pending&&<div><p>Replace this workspace with {idOf(pending)} · {pending.entries.length} weeks complete? Download the current record first to keep it.</p>
            <button onClick={()=>save(pending)}>Replace workspace</button><button onClick={()=>setPending(undefined)}>Cancel</button></div>}
          <p role="status">{message}</p>
        </aside>
        <div>
          {book.entries.length>0&&<><h3>Handover archive</h3><History book={book}/></>}
          <Shift key={revision} book={book} save={save}/>
        </div>
      </div>
    </div>
    <div hidden={!review}><ReviewDesk/></div>
  </section>
}
