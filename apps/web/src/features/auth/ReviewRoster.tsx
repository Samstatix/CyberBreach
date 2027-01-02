import {useState} from "react";
import {supabase} from "../../lib/supabase";

type Member={key:string;label:string};
type Learner=Member & {assigned:string|null;pending:number};
type Roster={instructors:Member[];learners:Learner[]};

export default function ReviewRoster(){
 const [data,setData]=useState<Roster>();
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [query,setQuery]=useState("");
 const [unassigned,filter]=useState(false);
 async function update(student?:Learner,teacher?:string){
  if(!supabase||busy)return;
  if(student && (teacher||null)===student.assigned)return;
  if(student && student.pending && !window.confirm(teacher?
   "The new instructor will see all pending reports for "+student.label+". Continue?":
   "Pending work will remain unassigned and new submissions will pause. Continue?"))return;
  setBusy(true);
  try{
   const {data:result,error}=await supabase.rpc("manage_reviews",{
    command_name:student?(teacher?"assign":"remove"):"list",
    student_key:student?.key??null,instructor_key:teacher||null,expected_key:student?.assigned??null
   });
   if(error)throw error;
   setData(result as Roster);
   setMessage(student?"Updated "+student.label+".":"Roster loaded.");
  }catch{
   setData(undefined);
   setMessage("Unable to load or update assignments. Check coordinator access and reload the roster.");
  }finally{setBusy(false)}
 }
 const shown=data?.learners.filter(s=>(!unassigned||!s.assigned)&&s.label.toLowerCase().includes(query.trim().toLowerCase()));
 return <details style={{marginBlock:"1rem"}}>
  <summary style={{cursor:"pointer"}}>Coordinator · Instructor assignments</summary>
  <p>Only authorized coordinators can manage their cohort. Changing an instructor transfers access to pending work.</p>
  <button type="button" disabled={busy} className="secondary-button" onClick={()=>update()}>Load roster</button>
  <p role="status">{message}</p>
  {data&&<>
   <p>{data.learners.length} learners · {data.learners.filter(s=>!s.assigned).length} unassigned · {data.instructors.length} instructors</p>
   <label>Find learner <input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
   <label><input type="checkbox" checked={unassigned} onChange={e=>filter(e.target.checked)}/> Unassigned only</label>
   {!shown?.length&&<p>No matching learners.</p>}
   {shown?.map(s=><form className="account-form" key={s.key+":"+s.assigned} onSubmit={event=>{
    event.preventDefault();
    void update(s,String(new FormData(event.currentTarget).get("instructor")??""));
   }}>
    <label>{s.label} · {s.pending} pending
     <select name="instructor" defaultValue={s.assigned??""} disabled={busy}>
      <option value="">Unassigned</option>
      {data.instructors.map(i=><option key={i.key} value={i.key}>{i.label}</option>)}
     </select>
    </label>
    <button className="secondary-button" disabled={busy}>Save assignment</button>
   </form>)}
  </>}
 </details>
}
