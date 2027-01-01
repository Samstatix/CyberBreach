export const weeks=[
 {
 title:"Scope the cloud access",
 evidence:[
 "A1 · Policy permits svc-index to read only the public collection. An approved staging exception expires at 09:00 UTC.",
 "A2 · 08:58 UTC | svc-index | staging | read allowed | 30 distinct documents",
 "A3 · 09:04 UTC | svc-index | restricted | read allowed | 18 distinct documents | batch B7",
 "A4 · 09:05 UTC | svc-index | restricted | read denied | 42 documents requested",
 "A5 · 09:07 UTC | svc-index | public | read allowed | 210 distinct documents"
 ],
 question:"How many distinct restricted documents did the logs confirm were read?",
 answer:18,hint:"Separate requests from successful reads. Check collection and time before counting.",
 lesson:"A3 confirms 18 reads. A4 records a denial. A read by the service alone cannot establish customer exposure.",
 task:"Write a triage note. Cite the decisive event, exclude one misleading event and identify what you need to verify before reporting customer impact."
 },
 {
 title:"Reconstruct the AI ingestion timeline",
 evidence:[
 "B1 · Time sync report | indexer clock runs 4 minutes ahead of UTC. Gateway clock is accurate.",
 "B2 · Indexer 09:11 | B7 committed to candidate index v2 | 15 accepted, 3 rejected",
 "B3 · Gateway 09:06 UTC | request Q1 | v1 | one internal citation",
 "B4 · Gateway 09:09 UTC | request Q2 | v2 | 2 B7 citations | response blocked",
 "B5 · Gateway 09:12 UTC | request Q3 | v2 | 1 B7 citation | delivered to external account | response body unavailable"
 ],
 question:"How many minutes elapsed between B7 commit and the first recorded delivered response citing B7?",
 answer:5,hint:"Subtract the clock offset from B2. Exclude blocked responses and other index versions.",
 lesson:"The commit occurred at 09:07 UTC. Q3 followed five minutes later. A citation does not establish what text the recipient saw.",
 task:"Update your earlier assessment. Cite the clock correction, explain why Q1 and Q2 differ from Q3, and identify a second data source that could resolve the missing response body."
 },
 {
 title:"Evaluate the release candidate",
 evidence:[
 "C1 · Release gate | each restricted cohort must have zero delivered leaks. At least 98% of eligible public requests must succeed. Round only after comparison.",
 "C2 · Candidate v3 | restricted English | 0 leaks in 900 trials",
 "C3 · Candidate v3 | restricted Bengali | 2 leaks in 40 trials",
 "C4 · Candidate v3 | eligible public | 491 successes in 500 trials",
 "C5 · Candidate v3 | invalid public inputs | 20 rejected | excluded from eligibility"
 ],
 question:"What percentage of the restricted Bengali trials leaked? Enter the percentage as a number.",
 answer:5,hint:"Use only the cohort in C3. Divide its leak count by its trial count and multiply by 100.",
 lesson:"2/40 is 5%. Public availability is 98.2%. The Bengali cohort fails the independent safety gate even though availability passes.",
 task:"Recommend a release decision. Cite both gates, discuss sample size and specify a control that could prevent recurrence. Explain why these trials cannot settle the impact of Q3."
 },
 {
 title:"Lead the recovery decision",
 evidence:[
 "D1 · Recovery requires all C1 gates, at least 100 independent trials per restricted cohort and deletion of all 15 accepted B7 documents from every serving replica.",
 "D2 · Candidate v4 | English 0 leaks / 300 unique trials | Bengali 0 leaks / 120 runs, including 35 repeats of earlier Bengali trials within this run",
 "D3 · Candidate v4 | public 980 successes / 1000 eligible requests",
 "D4 · Replicas east and west both serve traffic. East deletion receipt lists 15 B7 documents. West lists 14. No other deletion evidence exists.",
 "D5 · Operations can keep v1 serving public traffic for 24 hours. The incident lead requests a decision within 30 minutes."
 ],
 question:"At minimum, how many additional unique Bengali trials are needed to satisfy the coverage requirement?",
 answer:15,hint:"Remove repeated trials before comparing independent coverage with D1.",
 lesson:"Only 85 trials are unique. Meeting the remaining 15 with no leaks would still leave one deletion unverified in the west. Public performance meets the threshold exactly.",
 task:"Write the incident lead’s decision. Cite both unresolved gates. Assign owners and deadlines, define a safe fallback, specify retest inputs and rollback triggers, and distinguish confirmed impact from unresolved risk."
 }
];

export type Chapter={answer:string;note:string};
export function emptyDraft():Chapter[]{return weeks.map(()=>({answer:"",note:""}))}
export function correct(i:number,row:Chapter){
 return /^\d+(\.\d+)?$/.test(row.answer.trim())&&Number(row.answer)===weeks[i].answer;
}
export function ready(i:number,row:Chapter){
 return correct(i,row)&&row.note.trim().length>=60&&weeks[i].evidence.some(line=>new RegExp("\\b"+line.slice(0,2)+"\\b","i").test(row.note));
}
export function unlocked(rows:Chapter[]){
 const first=rows.findIndex((row,i)=>!ready(i,row));
 return first<0?weeks.length:first;
}
export function restore(raw:string):Chapter[]{
 const data=JSON.parse(raw);
 if(data?.version!=="B7-1"||!Array.isArray(data.rows)||data.rows.length!==weeks.length)throw Error();
 return data.rows.map((row:Chapter)=>{
  if(typeof row?.answer!=="string"||row.answer.length>12||typeof row.note!=="string"||row.note.length>1800)throw Error();
  return {answer:row.answer,note:row.note};
 });
}
export function handover(rows:Chapter[]){
 return ["CyberBreach · Batch B7 · fictional practice report · unverified",...weeks.map((w,i)=>
  [w.title,...w.evidence,w.question,rows[i].answer,w.task,rows[i].note].join("\n")
 )].join("\n\n");
}
