import {useEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {missions,schema} from './investigation'
import './sqlLab.css'

type Output={message:string,correct?:boolean,columns?:string[],rows?:string[][]}
const key='cyberbreach.sql.practice.1'
const starter='SELECT * FROM events ORDER BY seq;'
function restore(){
  try {
    const list=JSON.parse(localStorage.getItem(key)??'[]')
    if(Array.isArray(list)) return missions.map((_,i)=>i).filter(i=>list.includes(i))
  } catch { /* Storage can be unavailable in private mode. */ }
  return []
}

export default function SqlLab(){
  const [done,setDone]=useState<number[]>(restore)
  const [index,setIndex]=useState(0)
  const [input,setInput]=useState(starter)
  const [output,setOutput]=useState<Output>()
  const [busy,setBusy]=useState(false)
  const [local,setLocal]=useState(true)
  const cancel=useRef(()=>{})
  useEffect(()=>()=>cancel.current(),[])
  const [title,prompt,hint]=missions[index]
  function run(){
    cancel.current()
    setOutput(undefined)
    setBusy(true)
    try {
      const worker=new Worker(new URL('./investigation.worker.ts',import.meta.url),{type:'module'})
      const timeout=setTimeout(()=>finish({message:'Query timed out. Simplify it and retry.'}),8000)
      cancel.current=()=>{clearTimeout(timeout);worker.terminate()}
      function finish(result:Output){
        cancel.current()
        setBusy(false)
        setOutput(result)
        if(result.correct && !done.includes(index)){
          const next=[...done,index]
          setDone(next)
          try { localStorage.setItem(key,JSON.stringify(next)) } catch {setLocal(false)}
        }
      }
      worker.onmessage=e=>finish(e.data)
      worker.onerror=()=>finish({message:'Database worker failed. Reload and retry.'})
      worker.postMessage({input,index})
    } catch {setBusy(false);setOutput({message:'This browser could not start SQLite.'})}
  }
  function choose(i:number){
    setIndex(i)
    setOutput(undefined)
  }
  return <section className="section-page sql-lab">
    <Link to="/labs">← Cyber Labs</Link>
    <h1>Audit the export trail</h1>
    <p>A client wants to know which transfers fell outside approved windows. Use fictional records from one hour. All times are minutes after 09:00 UTC.</p>
    <p role="status">{done.length}/{missions.length} verified · {local?'Local practice only. No leaderboard points.':'Storage unavailable. Progress lasts until you leave.'}</p>
    <div className="sql-grid">
      <nav aria-label="SQL missions">{missions.map(([name],i)=>
        <button key={name} disabled={busy} aria-current={i===index?'step':undefined} onClick={()=>choose(i)}>
          {done.includes(i)?'✓':i+1} · {name}
        </button>)}</nav>
      <div className="sql-work">
        <h2>{title}</h2><p>{prompt} Return columns in the requested order. Row order is flexible.</p>
        {schema.map(line=><code key={line}>{line}</code>)}
        <p>enabled = 0 means disabled. Use login or export for kind and ok or denied for outcome.</p>
        <details key={index}><summary>Show a hint</summary><p>{hint}</p></details>
        <label htmlFor="query">SQLite editor</label>
        <textarea id="query" value={input} disabled={busy} spellCheck={false} maxLength={3000}
          onChange={e=>{setInput(e.target.value);setOutput(undefined)}}
          onKeyDown={e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}}}/>
        <button className="sql-run" disabled={busy||!input.trim()} onClick={run}>{busy?'Running…':'Run query'}</button>
        <button disabled={busy} onClick={()=>{setInput(starter);setOutput(undefined)}}>Restore sample</button>
        <p aria-live="polite">{output?.message}</p>
        {output?.correct && index<missions.length-1 && <button onClick={()=>choose(index+1)}>Next mission →</button>}
        {!!output?.columns?.length && <div className="sql-result" tabIndex={0}>
          <table><caption>Query result · {output.rows?.length} rows shown</caption>
            <thead><tr>{output.columns.map((v,i)=><th key={i}>{v}</th>)}</tr></thead>
            <tbody>{output.rows?.map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody>
          </table>
        </div>}
        <p>Queries run in your browser. <a href="https://www.sqlite.org/lang_select.html" target="_blank" rel="noreferrer">SQLite reference</a> · <a href="/sql-js-LICENSE.txt">sql.js license</a></p>
      </div>
    </div>
  </section>
}
