import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {supabase} from "../../lib/supabase";

type Score={week_no:number;ends_at:string;division:string;contributors:number;cup_points:number};
export default function WeeklyCup(){
 const [rows,setRows]=useState<Score[]|null>(null);
 const [revision,refresh]=useState(0);
 const [error,setError]=useState(false);
 useEffect(()=>{
  let active=true;
  async function load(){
   try{
    if(!supabase)throw Error();
    const {data,error}=await supabase.rpc("weekly_faction_cup");
    if(error||!Array.isArray(data))throw Error();
    if(active)setRows(data as Score[]);
   }catch{if(active)setError(true)}
  }
  void load();
  return ()=>{active=false};
 },[revision]);
 const a=rows?.find(r=>r.division==="sentinel"), b=rows?.find(r=>r.division==="phantom");
 const gap=Number(a?.cup_points)-Number(b?.cup_points);
 return <section className="hq-war-panel">
 <h2>Weekly faction cup</h2>
 <p>Each distinct CTF solve earns one cup point, up to three per player each week. The cup resets every seven days from season start. Seasonal XP stays separate.</p>
 <div role="status">{error?"Standings unavailable.":!rows?"Loading standings…":a&&b?<><p>Week {a.week_no} · Ends {new Date(a.ends_at).toLocaleString()}</p>
 {[a,b].map(r=><p key={r.division}><strong>{r.division==="phantom"?"Phantom":"Sentinel"}</strong> · {r.cup_points} points · {r.contributors} contributors</p>)}
 <strong>{gap===0?"Tied":(gap>0?"Sentinel":"Phantom")+" leads by "+Math.abs(gap)}</strong></>:"No active season."}</div>
 <button className="secondary-button" onClick={()=>{setRows(null);setError(false);refresh(n=>n+1)}}>Refresh standings</button>
 <Link className="lab-launch-link" to="/ctf">Find a challenge</Link></section>
}
