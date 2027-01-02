import {useState} from "react";

type Drill = [string,string,string,string];
export const drills: Record<string,Drill[]> = {
 "web-exploitation":[
 ["Which request was denied?","A · 200 OK | B · 403 Forbidden | C · 202 Accepted","B","403 records a refusal. A successful status alone cannot prove a user had permission."],
 ["Which request needs an ownership review?","Policy · owner only. A · Ada reads Ada, 200. B · Bo reads Ada, 403. C · Bo reads Ada, 200.","C","C returned success across owners. Confirm the returned content before claiming disclosure."]],
 "cryptography":[
 ["Which item is listed as verified?","Release log · A unsigned | B signature verified | C awaiting review","B","A verification result depends on the trusted publisher identity."],
 ["Which source should anchor a release check?","A · publisher manifest signed with a previously verified key. B · checksum next to a mirror download. C · repost of B.","A","A has an independent trust anchor. Two copies of one claim do not corroborate it."]],
 "reverse-engineering":[
 ["Which file has inconsistent metadata?","A · photo.png / PNG | B · note.txt / text | C · report.pdf / ELF","C","The header and extension disagree. Preserve the file for review without opening it."],
 ["Which statement is supported by an import list containing a file reader?","A · A file was stolen. B · The program references a reading function. C · Every run reads a file.","B","Imports show references. Execution and impact require independent observations."]],
 "binary-exploitation":[
 ["How many bytes remain unused?","Capacity 24 bytes. Stored 17 bytes. Enter a number.","7","Subtract the occupied space from capacity. Count bytes, not displayed characters."],
 ["What is the largest payload in bytes?","A 24-byte record reserves four bytes for its header and one byte for a terminator.","19","Both reserved fields consume space. The payload has 24 − 4 − 1 bytes available."]],
 "forensics":[
 ["Which event occurred first?","A · 11:10 UTC+2 | B · 09:05 UTC | C · 10:00 UTC","B","A converts to 09:10 UTC. Keep the original offset alongside normalized times."],
 ["Which event occurred first after correcting drift?","A · 10:06 UTC on a clock 8 minutes fast. B · 10:01 UTC on a correct clock. C · 10:03 UTC on a correct clock.","A","Subtract eight minutes from A to obtain 09:58 UTC. Document the correction."]],
 "osint-misc":[
 ["How many original sources support the claim?","One bulletin and three sites quoting only that bulletin. Enter a number.","1","The four publications trace back to one source."],
 ["Which record independently corroborates a fictional event date?","A · translated bulletin. B · screenshot of the bulletin. C · independently maintained venue register.","C","C has a distinct origin. Confirm it describes the same event before combining records."]]
};

export default function EvidencePractice({category}:{category:string}){
 const [step,setStep]=useState(0);
 const [answer,setAnswer]=useState("");
 const [checked,check]=useState(false);
 const items=drills[category];
 if(!Array.isArray(items))return null;
 const [task,evidence,key,reason]=items[step];
 const passed=checked&&answer.trim().toUpperCase()===key;
 return <article className="category-learning-card">
 <span className="eyebrow">EASY PRACTICE · {step+1} / {items.length} · UNSCORED</span>
 <h2>{task}</h2><p>{evidence}</p>
 <form onSubmit={e=>{e.preventDefault();check(true)}}>
 <label>{/^[A-C]$/.test(key)?"Enter A, B or C":"Enter a number"} <input required maxLength={8} value={answer} onChange={e=>{setAnswer(e.target.value);check(false)}}/></label>
 <button className="primary-button" disabled={!answer.trim()}>Check answer</button></form>
 <p role="status">{checked&&(passed?"Correct. "+reason:"Try again. "+reason)}</p>
 {passed&&<button className="secondary-button" onClick={()=>{setStep((step+1)%items.length);setAnswer("");check(false)}}>{step+1===items.length?"Practice again":"Try the next case"}</button>}
 </article>;
}
