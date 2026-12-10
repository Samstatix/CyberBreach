import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, BookOpen, Database, Play, RotateCcw, ShieldCheck, Table2 } from "lucide-react";
import { Link } from "react-router-dom";

type Exercise={id:string;title:string;level:string;objective:string;task:string;starter:string;hint:string};
const exercises:Exercise[]=[
{id:"select",title:"Read your first table",level:"BEGINNER",objective:"Use SELECT to inspect records in a table.",task:"Return every column and row from the employees table.",starter:"SELECT *\nFROM employees;",hint:"SELECT chooses columns. The asterisk means all columns."},
{id:"filter",title:"Filter suspicious sign-ins",level:"BEGINNER",objective:"Use WHERE to select only matching records.",task:"Show sign-in events where the status is FAILED.",starter:"SELECT event_id, username, source_ip, status\nFROM login_events\nWHERE status = 'FAILED';",hint:"Text values use single quotes. WHERE filters rows."},
{id:"sort",title:"Find the newest events",level:"BEGINNER",objective:"Sort records and limit the result set.",task:"Show the five newest login events first.",starter:"SELECT event_id, username, event_time, status\nFROM login_events\nORDER BY event_time DESC\nLIMIT 5;",hint:"DESC sorts from highest to lowest. LIMIT caps returned rows."},
{id:"aggregate",title:"Count failures by account",level:"INTERMEDIATE",objective:"Use COUNT and GROUP BY to summarise event data.",task:"Count failed sign-ins for each username. Show the largest count first.",starter:"SELECT username, COUNT(*) AS failed_count\nFROM login_events\nWHERE status = 'FAILED'\nGROUP BY username\nORDER BY failed_count DESC;",hint:"Filter with WHERE, then group rows by username."},
{id:"join",title:"Connect users to departments",level:"INTERMEDIATE",objective:"Join related tables using a shared key.",task:"List each employee's name and department name.",starter:"SELECT e.full_name, d.department_name\nFROM employees AS e\nJOIN departments AS d ON e.department_id = d.department_id\nORDER BY e.full_name;",hint:"The tables share department_id."},
{id:"subquery",title:"Find high-risk accounts",level:"INTERMEDIATE",objective:"Filter grouped results with HAVING.",task:"Show usernames with more than two failed sign-ins.",starter:"SELECT username\nFROM login_events\nWHERE status = 'FAILED'\nGROUP BY username\nHAVING COUNT(*) > 2;",hint:"HAVING filters groups after aggregation."},
{id:"case",title:"Classify event severity",level:"INTERMEDIATE",objective:"Use CASE to derive a readable category.",task:"Label FAILED events as REVIEW and all others as NORMAL.",starter:"SELECT event_id, username, status,\n  CASE WHEN status = 'FAILED' THEN 'REVIEW' ELSE 'NORMAL' END AS triage_label\nFROM login_events;",hint:"CASE WHEN condition THEN value ELSE value END creates a calculated column."},
{id:"integrity",title:"Check evidence integrity",level:"ADVANCED",objective:"Combine filters and joins to review evidence custody.",task:"Find evidence items whose integrity check is not VERIFIED, including the case title.",starter:"SELECT e.evidence_id, c.case_title, e.file_name, e.integrity_status\nFROM evidence AS e\nJOIN cases AS c ON c.case_id = e.case_id\nWHERE e.integrity_status <> 'VERIFIED';",hint:"Use <> for not equal and join by case_id."}
];
const seedSql=[
"CREATE TABLE departments(department_id INTEGER PRIMARY KEY,department_name TEXT NOT NULL);",
"CREATE TABLE employees(employee_id INTEGER PRIMARY KEY,full_name TEXT NOT NULL,department_id INTEGER,role TEXT,FOREIGN KEY(department_id) REFERENCES departments(department_id));",
"CREATE TABLE login_events(event_id INTEGER PRIMARY KEY,username TEXT NOT NULL,source_ip TEXT NOT NULL,event_time TEXT NOT NULL,status TEXT NOT NULL);",
"CREATE TABLE cases(case_id INTEGER PRIMARY KEY,case_title TEXT NOT NULL);",
"CREATE TABLE evidence(evidence_id INTEGER PRIMARY KEY,case_id INTEGER,file_name TEXT NOT NULL,integrity_status TEXT NOT NULL,FOREIGN KEY(case_id) REFERENCES cases(case_id));",
"INSERT INTO departments VALUES(1,'Security Operations'),(2,'IT Support'),(3,'Finance');",
"INSERT INTO employees VALUES(1,'Amina Rahman',1,'SOC Analyst'),(2,'Rafi Ahmed',2,'Systems Engineer'),(3,'Nadia Karim',1,'Incident Responder'),(4,'Samiul Hasan',3,'Finance Officer');",
"INSERT INTO login_events VALUES(1,'amina','192.0.2.10','2026-12-09 08:10:00','SUCCESS'),(2,'rafi','192.0.2.22','2026-12-09 08:15:00','FAILED'),(3,'amina','198.51.100.44','2026-12-09 08:19:00','FAILED'),(4,'rafi','192.0.2.22','2026-12-09 08:20:00','FAILED'),(5,'nadia','192.0.2.31','2026-12-09 08:25:00','SUCCESS'),(6,'rafi','192.0.2.22','2026-12-09 08:29:00','FAILED'),(7,'amina','198.51.100.44','2026-12-09 08:32:00','FAILED'),(8,'samiul','192.0.2.40','2026-12-09 08:40:00','SUCCESS'),(9,'nadia','192.0.2.31','2026-12-09 08:44:00','FAILED'),(10,'amina','192.0.2.10','2026-12-09 08:51:00','SUCCESS');",
"INSERT INTO cases VALUES(100,'Unusual authentication activity'),(101,'Evidence integrity review');",
"INSERT INTO evidence VALUES(1,100,'auth-events.json','VERIFIED'),(2,100,'analyst-notes.txt','VERIFIED'),(3,101,'disk-image.E01','PENDING'),(4,101,'hash-manifest.csv','VERIFIED');"
].join("\n");
const runnerDocument = '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'wasm-unsafe-eval\' https://cdn.jsdelivr.net; connect-src https://cdn.jsdelivr.net; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'"></head><body><script src="https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-wasm.js"></script><script>' +
'const send=(type,payload={})=>parent.postMessage({channel:"cyberbreach-sql",type,...payload},"*");' +
'const seed='+JSON.stringify(seedSql)+';' +
'let SQL=null,db=null,busy=false;function resetDb(){if(db)db.close();db=new SQL.Database();db.run("PRAGMA foreign_keys=ON;");db.run(seed);}' +
'async function boot(){try{if(!window.initSqlJs)throw new Error("SQL.js did not load from the public CDN.");SQL=await window.initSqlJs({locateFile:file=>"https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/"+file});resetDb();send("READY");}catch(error){send("BOOT_ERROR",{message:String(error)});}}' +
'window.addEventListener("message",event=>{if(event.source!==parent||event.data?.channel!=="cyberbreach-sql")return;const data=event.data;if(data.type==="RESET"){try{resetDb();send("RESET_DONE");}catch(error){send("ERROR",{message:String(error)});}return;}if(data.type!=="RUN"||busy)return;busy=true;try{const results=db.exec(data.sql).map(result=>({columns:result.columns,values:result.values.map(row=>row.map(value=>value===null?"NULL":String(value)))}));send("RESULT",{results});}catch(error){send("ERROR",{message:String(error)});}finally{busy=false;}});boot();' +
'</script></body></html>';
const schema=[["departments","department_id, department_name"],["employees","employee_id, full_name, department_id, role"],["login_events","event_id, username, source_ip, event_time, status"],["cases","case_id, case_title"],["evidence","evidence_id, case_id, file_name, integrity_status"]];
export default function SqlWorkshopPage(){
 const frameRef=useRef<HTMLIFrameElement>(null);
 const [selected,setSelected]=useState(exercises[0].id);
 const exercise=useMemo(()=>exercises.find(item=>item.id===selected)??exercises[0],[selected]);
 const [sql,setSql]=useState(exercises[0].starter);
 const [ready,setReady]=useState(false);
 const [runnerKey,setRunnerKey]=useState(0);
 const [status,setStatus]=useState<"loading"|"ready"|"running"|"error"|"timeout">("loading");
 const [results,setResults]=useState<{columns:string[];values:string[][]}[]>([]);
 const [error,setError]=useState("");
 const [showHint,setShowHint]=useState(false);
 useEffect(()=>{setSql(exercise.starter);setResults([]);setError("");setShowHint(false);},[selected,exercise]);
 useEffect(()=>{
  const onMessage=(event:MessageEvent)=>{if(event.source!==frameRef.current?.contentWindow||event.data?.channel!=="cyberbreach-sql")return;const data=event.data;
   if(data.type==="READY"){setReady(true);setStatus("ready");}
   if(data.type==="BOOT_ERROR"){setReady(false);setStatus("error");setError(data.message);}
   if(data.type==="RESULT"){setResults(data.results||[]);setError("");setStatus("ready");}
   if(data.type==="ERROR"){setError(data.message||"SQL execution failed.");setResults([]);setStatus("error");}
   if(data.type==="RESET_DONE"){setResults([]);setError("");setStatus("ready");}
  };
  window.addEventListener("message",onMessage);return()=>window.removeEventListener("message",onMessage);
 },[]);
 useEffect(()=>{if(status!=="running")return;const timer=window.setTimeout(()=>{setReady(false);setStatus("timeout");setError("The SQL runner exceeded 5 seconds and was restarted. The in-memory database has been reset.");setRunnerKey(v=>v+1);},5000);return()=>window.clearTimeout(timer);},[status]);
 const runQuery=useCallback(()=>{if(!ready||!frameRef.current?.contentWindow)return;setStatus("running");setResults([]);setError("");frameRef.current.contentWindow.postMessage({channel:"cyberbreach-sql",type:"RUN",sql},"*");},[ready,sql]);
 const resetDatabase=useCallback(()=>{setReady(false);setStatus("loading");setResults([]);setError("");setRunnerKey(v=>v+1);},[]);
 return <section className="section-page sql-workshop-page">
  <Link className="back-link" to="/academy/programming"><ArrowLeft size={14}/> BACK TO PROGRAMMING PATHWAYS</Link>
  <div className="eyebrow">CYBER ACADEMY / DATABASE PROGRAMMING</div>
  <div className="python-workshop-hero"><div><span className="course-level">SQL · INTERACTIVE DATABASE LAB</span><h1>SQL Programming &amp; Investigation Lab</h1><p className="section-description">Learn SQL by querying a small fictional company database. Practise filtering, sorting, aggregation, joins and evidence review with instant results.</p></div><div className="python-hero-icon"><Database size={34}/></div></div>
  <div className="python-safety-note"><ShieldCheck size={18}/><div><strong>Temporary in-browser database</strong><p>Queries run in a sandboxed browser frame using SQL.js. Five training tables contain fictional records only. Changes exist only in memory and disappear when you reset or reload. No database account or server connection is used.</p></div></div>
  <div className="sql-workshop-layout">
   <aside className="python-exercise-panel"><span className="eyebrow">SQL MISSIONS</span><h2>Choose a query task</h2>{exercises.map((item,index)=><button type="button" key={item.id} className={item.id===selected?"python-exercise active":"python-exercise"} onClick={()=>setSelected(item.id)}><span>{String(index+1).padStart(2,"0")}</span><div><strong>{item.title}</strong><small>{item.level}</small></div></button>)}<div className="python-exercise-objective"><span className="eyebrow">YOUR OBJECTIVE</span><p>{exercise.objective}</p><p>{exercise.task}</p></div><button type="button" className="python-expected-toggle" onClick={()=>setShowHint(v=>!v)}>{showHint?"Hide SQL hint":"Show SQL hint"}</button>{showHint&&<pre className="python-expected">{exercise.hint}</pre>}</aside>
   <div className="python-editor-panel"><div className="python-editor-heading"><div><span className="eyebrow">SQL EDITOR</span><strong>{exercise.title}</strong></div><span className={ready?"python-runtime-status ready":"python-runtime-status"}>{ready?"DATABASE READY":"LOADING SQL…"}</span></div><textarea className="python-code-editor sql-code-editor" aria-label="SQL query editor" spellCheck={false} value={sql} onChange={event=>setSql(event.target.value)}/><div className="python-editor-actions"><button type="button" className="primary-button" onClick={runQuery} disabled={!ready||status==="running"}><Play size={15}/>{status==="running"?"RUNNING…":"RUN SQL"}</button><button type="button" className="python-secondary-button" onClick={()=>setSql(exercise.starter)}><RotateCcw size={14}/> RESET QUERY</button><button type="button" className="python-secondary-button" onClick={resetDatabase}><Database size={14}/> RESET DATABASE</button></div>
    <div className="sql-results-panel"><div className="python-console-heading"><Table2 size={14}/> QUERY RESULTS <span>{status==="running"?"EXECUTING":status==="error"?"ERROR":status==="timeout"?"TIMED OUT":results.length?"RESULT SET":"READY"}</span></div>{error&&<pre className="python-console-error">{error}</pre>}{results.length===0&&!error&&<p className="sql-empty-results">Run a query to see its results here. Statements that change data may return no result table.</p>}{results.map((result,index)=><div className="sql-result-table-wrap" key={index}><table className="sql-result-table"><thead><tr>{result.columns.map(column=><th key={column}>{column}</th>)}</tr></thead><tbody>{result.values.map((row,rowIndex)=><tr key={rowIndex}>{row.map((value,colIndex)=><td key={colIndex}>{value}</td>)}</tr>)}</tbody></table><small>{result.values.length} rows returned</small></div>)}</div>
   </div>
  </div>
  <div className="sql-schema-panel"><div><span className="eyebrow">TRAINING DATABASE SCHEMA</span><h2>Explore the five tables</h2></div><div className="sql-schema-grid">{schema.map(([name,columns])=><article key={name}><strong><Table2 size={13}/>{name}</strong><code>{columns}</code></article>)}</div></div>
  <div className="python-runtime-limits"><strong>What this lab does not do</strong><p>This is not a production database connection. It uses a temporary SQLite-compatible database in the browser. Later lessons cover PostgreSQL, database permissions, backups, transactions and secure server-side application design. Always use parameterized queries in application code.</p></div>
  <div className="python-next-steps"><BookOpen size={18}/><div><strong>Continue learning</strong><p>Browse the programming pathways and original SQL documentation to explore database design, query planning and secure data access.</p><Link to="/academy/open-resources">OPEN FREE SQL LEARNING RESOURCES</Link></div></div>
  <iframe key={runnerKey} ref={frameRef} title="Isolated SQL.js training database" className="python-runner-frame" sandbox="allow-scripts" srcDoc={runnerDocument}/>
 </section>;
}
