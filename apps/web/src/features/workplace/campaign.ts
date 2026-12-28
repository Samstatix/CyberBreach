export const weeks=[
  {
    role:'Network analyst',title:'A slow portal',from:'Service desk',
    brief:'North Quay staff report that documents load slowly. Management suspects a data leak. Examine Slow document portal and Two views of Docs. Establish what DNS can actually tell us.',
    lab:'/labs/dns',label:'Open DNS evidence desk',skill:'Packet timing',
    prompts:['Longest DNS exchange in milliseconds','Resolver returning 198.51.100.41'],
    answers:['850','192.0.2.54'],
    coaching:['Match frames 3 and 4 of delay.pcap by ID, then subtract their times.','In stale.pcap, find the reply containing the requested address. Read its source, not its destination.'],
    decisions:['Announce a confirmed breach','Report the slow exchange and request application logs','Identify the staff member responsible'],
    correct:1,reason:'DNS gives us timing and answer records. It does not identify an operator or establish a file transfer.',
    memo:'Cite a packet number and name the additional log you need.'
  },
  {
    role:'Data auditor',title:'The export register',from:'Compliance lead',
    brief:'While checking the complaint, compliance found a separate export register. Use the original SQLite records. Permits include the start minute and exclude the end. Count every successful export without a valid permit, including small transfers.',
    lab:'/labs/sql',label:'Open SQLite workspace',skill:'Access review',
    prompts:['Number of successful exports outside permits','Total MB outside permits'],
    answers:['3','40'],
    coaching:['Start with Permit gaps. A missing permit also counts. Check the export exactly at the end of a window.','Sum all affected rows, including the small transfer excluded by the Handover exercise.'],
    decisions:['Attribute all transfers to the DNS issue','Count denied requests as confirmed transfers','Preserve the export records and request account history'],
    correct:2,reason:'Sequences 6, 10 and 12 account for 12 + 4 + 24 MB. Nothing yet connects those records to the DNS observation.',
    memo:'List the affected sequence numbers and an assumption to check with the account owner.'
  },
  {
    role:'Incident coordinator',title:'The guest receipt',from:'Vendor liaison',
    brief:'A vendor challenges the initial findings. Investigate file F17 in Last Share. Complete both simulated shifts for the receipt and approval register. Report times in UTC.',
    lab:'/last-share.html',label:'Open Last Share',skill:'Event correlation',
    prompts:['Guest session ID','Minutes before approval began'],
    answers:['S9','4'],
    coaching:['Match E05 and E07 using the file and guest session.','Compare receipt R42 to the approval start for that account, not another vendor account.'],
    decisions:['Escalate the timing gap and request operator records','Name the vendor employee as responsible','Close because approval eventually arrived'],
    correct:0,reason:'R42 links the session to V18. Shared account access leaves the individual operator unknown.',
    memo:'Cite the receipt and one missing record needed to establish identity.'
  },
  {
    role:'Duty manager',title:'The board briefing',from:'Director of operations',
    brief:'The board wants one total and one cause. The vendor download was 2 MB. The export register has no shared file or session identifier with the receipt. The DNS trace has no application payload. Use the earlier handovers to decide what can be combined.',
    lab:'',label:'',skill:'Evidence boundaries',
    prompts:['Confirmed unpermitted MB in the export register alone','Number of proven links between the register and the receipt'],
    answers:['40','0'],
    coaching:['Review the week 2 finding. Keep the receipt separate.','Similar timing or account labels do not establish a common file. Look for a shared identifier.'],
    decisions:['Report 42 MB of unique loss','Report the sources separately and request a common file identifier','Dismiss the approval gap because identity is uncertain'],
    correct:1,reason:'The records establish separate observations. Overlap, cause and unique loss remain unresolved.',
    memo:'Write a board brief with a verified amount, uncertainty, action owner and next step.'
  }
]
export const retries=[
  ['A second DNS request starts at 220 ms and ends at 615 ms. Enter its duration in milliseconds.','395','Subtract the start timestamp from the end timestamp.'],
  ['A permit covers minutes 10 to 20, excluding 20. Exports at minutes 9, 10 and 20 total 3, 4 and 5 MB respectively. How many MB were outside the permit?','8','Include the export before the start and the one exactly on the end boundary.'],
  ['A new download occurred at 14:23 Dhaka time (UTC+6). Approval started at 08:31 UTC. How many minutes early was the download?','8','Convert the download to UTC before comparing the minutes.'],
  ['Two lists have 7 and 6 file IDs. Exactly 3 IDs appear on both lists, with no other duplicates. How many distinct files are there?','10','Add the list sizes and subtract the known overlap once.']
]
export type Entry={alias:string,values:string[],decision:number,memo:string,attempts:number,retry?:string}
export type RecordBook={version:1,cohort:string,team:string,entries:Entry[]}
export const makeBook=(cohort='Practice',team='Solo'):RecordBook=>({version:1,cohort,team,entries:[]})
export const validId=(v:unknown):v is string=>typeof v==='string' && /^[a-zA-Z0-9_-]{1,32}$/.test(v)
export function feedback(i:number,values:string[],decision:number){
  const w=weeks[i]
  const missed=w.answers.findIndex((answer,j)=>answer!==values[j]?.trim().toUpperCase())
  if(missed!==-1)return w.coaching[missed]
  return decision===w.correct?'':'The values match. Reconsider which conclusion goes beyond the available records.'
}
export function parseBook(raw:string):RecordBook{
  if(raw.length>32000)throw Error('File too large')
  const b=JSON.parse(raw)
  if(b?.version!==1||!validId(b.cohort)||!validId(b.team)||!Array.isArray(b.entries)||b.entries.length>weeks.length)
    throw Error('Invalid campaign record')
  const book=makeBook(b.cohort,b.team)
  b.entries.forEach((e:Entry,i:number)=>{
    if(!validId(e?.alias)||!Array.isArray(e.values)||e.values.length!==2||
      !e.values.every(v=>typeof v==='string'&&v.length<=60)||typeof e.memo!=='string'||
      e.memo.trim().length<30||e.memo.length>1200||!Number.isInteger(e.attempts)||e.attempts<1||e.attempts>999||
      (e.attempts>1&&e.retry!==retries[i][1])||feedback(i,e.values,e.decision))throw Error('Invalid week '+(i+1))
    book.entries.push({alias:e.alias,values:e.values,decision:e.decision,memo:e.memo,attempts:e.attempts,retry:e.attempts>1?e.retry:undefined})
  })
  return book
}
export const rubric=['Cites a verifiable record','Separates facts from assumptions','Names an owner and next action']
export const practicePoints=(b:RecordBook)=>b.entries.reduce((sum,e)=>sum+(e.attempts===1?10:7),0)
export const idOf=(b:RecordBook)=>b.cohort+'/'+b.team
