import {useState} from 'react'
import {Link} from 'react-router-dom'
import {cases,assess} from './dnsCases'
import evidence from './dnsEvidence.json'
import './sqlLab.css'
import './dnsLab.css'

const key='cb.dns.v1'
function restore(){
  try {
    const saved=JSON.parse(localStorage.getItem(key)??'[]')
    return cases.filter(c=>Array.isArray(saved)&&saved.includes(c.id)).map(c=>c.id)
  } catch { return [] }
}
export default function DnsLab(){
  const [index,setIndex]=useState(0)
  const [done,setDone]=useState(restore)
  const [saved,setSaved]=useState(true)
  const c=cases[index]
  const report=cases.filter(item=>done.includes(item.id)).map(item=>
    item.title+' · '+item.id+'.pcap · frames '+item.frames.join(', ')+'\n'+item.reason).join('\n\n')
  return <section className="section-page sql-lab dns-lab">
    <Link to="/labs">← Cyber Labs</Link>
    <h1>DNS evidence desk</h1>
    <p>Investigate six fictional service reports. Select two frames, extract a fact and decide what you can tell the service owner.</p>
    <p role="status">{done.length}/{cases.length} cases verified · {saved?'Practice on this browser only':'Storage unavailable. Keep this page open.'}</p>
    {report && <a href={'data:text/plain;charset=utf-8,'+encodeURIComponent('CyberBreach · DNS practice findings\n\n'+report)} download="dns-findings.txt">Download verified findings</a>}
    <div className="sql-grid">
      <nav aria-label="DNS cases">{cases.map((item,i)=>
        <button key={item.id} aria-current={index===i?'step':undefined} onClick={()=>setIndex(i)}>
          {done.includes(item.id)?'✓':i+1} · {item.title}
        </button>)}</nav>
      <Desk key={c.id} index={index} next={()=>setIndex(index+1)} verify={()=>{
        const updated=Array.from(new Set([...done,c.id]))
        setDone(updated)
        try {localStorage.setItem(key,JSON.stringify(updated));setSaved(true)} catch {setSaved(false)}
      }}/>
    </div>
  </section>
}

function Desk({index,next,verify}:{index:number,next:()=>void,verify:()=>void}){
  const c=cases[index]
  const {rows,pcap}=evidence[c.id]
  const [filter,setFilter]=useState('')
  const [frames,setFrames]=useState<number[]>([])
  const [answer,setAnswer]=useState('')
  const [choice,setChoice]=useState(-1)
  const [result,setResult]=useState<string>()
  const selected=frames.slice().sort((a,b)=>a-b)
  const matches=rows.map((row,i)=>({row,n:i+1})).filter(({row})=>row.join(' ').toLowerCase().includes(filter.trim().toLowerCase()))
  return <div className="sql-work">
    <h2>{c.title}</h2><p>{c.prompt}</p>
    <a href={'data:application/vnd.tcpdump.pcap;base64,'+pcap} download={c.id+'.pcap'}>Download PCAP</a>
    <details><summary>Inspect in Wireshark</summary>
      <p>Open the capture in <a href="https://www.wireshark.org/" target="_blank" rel="noreferrer">Wireshark</a>. Apply <code>dns.flags.response == 1</code> for replies. Expand Domain Name System to inspect the ID and answers. Packet numbers match the frame column. IDs here are decimal.</p>
    </details>
    <label>Filter visible records<input type="search" placeholder="Name, IP, ID or result" value={filter} onChange={e=>setFilter(e.target.value)}/></label>
    <div className="sql-result" tabIndex={0}>
      <table><caption>{matches.length} of {rows.length} frames · Times from capture start</caption>
        <thead><tr>{['Frame','ms','Source','Destination','ID','Name','Result','Answer','TTL (s)'].map(h=><th key={h}>{h}</th>)}</tr></thead>
        <tbody>{matches.map(({row,n})=><tr key={n}>
          <td><label><input type="checkbox" aria-label={'Frame '+n} checked={frames.includes(n)} onChange={e=>{
            setFrames(e.target.checked?[...frames,n]:frames.filter(f=>f!==n));setResult(undefined)
          }}/>{n}</label></td>
          {row.map((v,j)=><td key={j}>{j===7 && row[6]==='-'?'—':v}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <p>Selected frames · {selected.join(', ')||'None'} <button onClick={()=>{setFrames([]);setResult(undefined)}}>Clear selection</button></p>
    <details><summary>Show hint</summary><p>{c.hint}</p></details>
    <form onSubmit={e=>{
      e.preventDefault()
      const feedback=assess(c,frames,answer,choice)
      setResult(feedback)
      if(!feedback) verify()
    }}>
      <label>Evidence value<input required maxLength={100} value={answer} onChange={e=>{setAnswer(e.target.value);setResult(undefined)}}/></label>
      <fieldset><legend>What does the evidence support?</legend>
        {c.choices.map((text,i)=><label key={text}><input type="radio" name="decision" required checked={choice===i} onChange={()=>{setChoice(i);setResult(undefined)}}/>{text}</label>)}
      </fieldset>
      <button className="sql-run" disabled={frames.length!==2}>Check evidence</button>
      {result==='' && index<cases.length-1 && <button type="button" onClick={next}>Next case →</button>}
      <p aria-live="polite">{result===''?'Verified. '+c.reason:result}</p>
    </form>
  </div>
}
