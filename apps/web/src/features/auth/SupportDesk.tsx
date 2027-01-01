import { useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";

type Ticket = {id:string; category:string; description:string; opened_at:string; closed_at?:string; reply?:string};
type Desk = {online:boolean; staff:boolean; mine:Ticket[]; queue:Ticket[]};

export default function SupportDesk(){
  const [desk,setDesk]=useState<Desk>();
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState("");

  async function request(action:"list"|"open"|"resolve",form?:HTMLFormElement,id?:string){
    if(!supabase || busy)return;
    const fields=form && new FormData(form);
    const body=String(fields?.get("message")??"").trim();
    if(form && body.length<(id?10:20)){
      setStatus(id?"Write at least 10 characters.":"Describe the issue in at least 20 characters.");
      return;
    }
    setBusy(true);
    setStatus("Updating support desk…");
    try{
      const {data,error}=await supabase.rpc("support_desk",{
        action_name:action,kind:fields?.get("category")??null,
        message_body:body||null,ticket_id:id??null
      });
      if(error){
        if(error.message==="Ticket limit"){
          setStatus("Limit reached. You may have three open requests and submit six per 24 hours.");
          return;
        }
        throw error;
      }
      setDesk(data as Desk);
      form?.reset();
      setStatus(action==="list"?"Inbox refreshed.":id?"Reply delivered and request closed.":"Request saved. Return here for the reply.");
    }catch{
      setStatus("Could not confirm the request. Refresh your inbox before trying again.");
    }finally{setBusy(false)}
  }

  function submit(event:FormEvent<HTMLFormElement>,id?:string){
    event.preventDefault();
    void request(id?"resolve":"open",event.currentTarget,id);
  }

  function ticket(t:Ticket,staff:boolean){
    return <details key={t.id} style={{overflowWrap:"anywhere",marginBlock:"1rem"}}>
      <summary>{t.category} · {new Date(t.opened_at).toLocaleString()} · {t.closed_at?"Answered":"Open"} · {t.id.slice(0,8)}</summary>
      <p style={{whiteSpace:"pre-wrap"}}>{t.description}</p>
      {t.reply && <p style={{whiteSpace:"pre-wrap"}}><strong>Support reply</strong> · {t.reply}</p>}
      {staff && <form className="account-form" onSubmit={e=>submit(e,t.id)}>
        <label>Final reply<textarea name="message" required minLength={10} maxLength={2000} rows={4} disabled={busy}/></label>
        <button className="secondary-button" disabled={busy}>Reply and close</button>
      </form>}
    </details>;
  }

  return <details style={{marginBlock:"1rem"}}>
    <summary style={{cursor:"pointer"}}>Help and private support</summary>
    <p>Support staff can read your request. Leave out passwords, tokens, payment details and real investigation data. Replies appear here.</p>
    <button className="secondary-button" type="button" disabled={busy} onClick={()=>request("list")}>{desk?"Refresh":"Load"} support inbox</button>
    <p role="status">{status}</p>
    {desk && <>
      {desk.online?<form className="account-form" onSubmit={e=>submit(e)}>
        <label>Topic<select name="category" disabled={busy}>{["Account","Learning","Accessibility","Technical","Privacy"].map(k=><option key={k}>{k}</option>)}</select></label>
        <label>What happened and what did you expect?<textarea name="message" rows={4} required minLength={20} maxLength={2000} disabled={busy}/></label>
        <button className="primary-button" disabled={busy}>Send request</button>
      </form>:<p>No support operator is configured for new requests.</p>}
      <h3>Your requests</h3>
      {desk.mine.length?desk.mine.map(t=>ticket(t,false)):<p>No requests yet.</p>}
      {desk.mine.length===25&&<p>Showing the latest 25, with open requests first.</p>}
      {desk.staff&&<><h3>Staff inbox · oldest 25 open requests</h3>
        {desk.queue.length?desk.queue.map(t=>ticket(t,true)):<p>Queue empty.</p>}</>}
    </>}
  </details>;
}
