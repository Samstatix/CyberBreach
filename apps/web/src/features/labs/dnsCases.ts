import type evidence from './dnsEvidence.json'

export interface Case {
  id:keyof typeof evidence
  title:string
  prompt:string
  frames:number[]
  answer:string
  hint:string
  choices:string[]
  correct:number
  reason:string
}

export const cases:Case[]=[
  {
    id:'missing',title:'Payroll unavailable',
    prompt:'Select both replies reporting a nonexistent name. Enter the full DNS name they share.',
    frames:[4,8],answer:'pay.example.test',hint:'Find NXDOMAIN in the result column. The destination of each reply identifies a client.',
    choices:['All DNS names failed.','Two clients received negative answers for the same name.','The payroll server is powered off.'],correct:1,
    reason:'Two destinations received NXDOMAIN for pay.example.test. Other names resolved. DNS alone cannot establish server power state.'
  },
  {
    id:'stale',title:'Two views of Docs',
    prompt:'Select the first successful docs reply from each resolver. Enter the resolver IP that returned 198.51.100.41.',
    frames:[2,6],answer:'192.0.2.54',hint:'Compare the sources of replies for docs.example.test. Ignore later repeats.',
    choices:['Different resolvers returned different addresses.','A cache was deliberately poisoned.','Both answers expired during this capture.'],correct:0,
    reason:'The two answer addresses differ. Compare resolver configuration and cache state before attributing a cause.'
  },
  {
    id:'delay',title:'Slow document portal',
    prompt:'Select the query and matching reply with the longest round trip. Enter elapsed milliseconds as a number.',
    frames:[3,4],answer:'850',hint:'Pair matching IDs with reversed addresses. Subtract the query time from the reply time.',
    choices:['The website took 850 ms to render.','Every DNS transaction exceeded half a second.','One observed DNS exchange took 850 ms.'],correct:2,
    reason:'5850 minus 5000 gives 850 ms. The trace contains DNS traffic only, so rendering time remains unknown.'
  },
  {
    id:'gap',title:'Mail retry',
    prompt:'Select the unanswered mail query and the later successful reply to the same client. Enter the unanswered transaction ID in decimal.',
    frames:[1,7],answer:'700',hint:'An absent reply differs from a negative reply. Match the client as well as the name.',
    choices:['The trace lacks a reply to the first query.','The resolver discarded the first query.','Every mail lookup failed.'],correct:0,
    reason:'The capture shows no response for 700. The retry succeeds. A capture gap or packet loss could explain the missing response.'
  },
  {
    id:'failure',title:'Calendar recovery',
    prompt:'Select both calendar replies. Enter the IP of the resolver that succeeded after the failure.',
    frames:[2,6],answer:'192.0.2.54',hint:'SERVFAIL means the resolver could not complete the lookup. Look for an OK response for the same name.',
    choices:['The calendar name does not exist.','The second resolver returned an address.','The first resolver is permanently offline.'],correct:1,
    reason:'The first resolver returned SERVFAIL. The second answered successfully. The NXDOMAIN belongs to a different name.'
  },
  {
    id:'ttl',title:'Files moved',
    prompt:'Select the first and last files replies to client 192.0.2.21. How many seconds after the first reply’s TTL expired did the last reply arrive?',
    frames:[2,8],answer:'5',hint:'Convert the difference between timestamps to seconds, then subtract the first TTL in seconds.',
    choices:['The client ignored the TTL.','The answer changed before expiry.','The new reply arrived after the earlier TTL expired.'],correct:2,
    reason:'The replies are 15 seconds apart. The first TTL was 10 seconds. The trace does not establish the client’s internal cache state.'
  }
]

export function assess(c:Case,frames:number[],answer:string,choice:number){
  if(frames.length!==c.frames.length || !c.frames.every(n=>frames.includes(n))) return 'Review your frame selection. Match the name, addresses and transaction.'
  if(answer.trim().toLowerCase().replace(/\.$/,'')!==c.answer) return 'Frames verified. Check the value and requested units.'
  if(choice!==c.correct) return 'Frames and value verified. Choose the conclusion supported by these packets alone.'
  return ''
}
