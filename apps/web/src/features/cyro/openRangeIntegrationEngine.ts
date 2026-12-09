export type LicenceDecision="verified-redistribution-allowed"|"link-only"|"unknown"|"permission-required";
export type DatasetManifest={
 schemaVersion:"1.0";
 datasetId:string;
 datasetName:string;
 provider:string;
 sourceUrl:string;
 termsUrl:string;
 datasetVersion:string;
 retrievedAt:string;
 sha256:string;
 format:string;
 attribution:string;
 licenceDecision:LicenceDecision;
 redistributionEvidence:string;
 analystNotes:string;
};
export type ManifestIssue={field:keyof DatasetManifest;message:string};
const sha256Pattern=/^[a-fA-F0-9]{64}$/;
const validUrl=(value:string)=>{try{return new URL(value).protocol==="https:";}catch{return false;}};
export function validateDatasetManifest(manifest:DatasetManifest):ManifestIssue[]{
 const issues:ManifestIssue[]=[];
 const required:(keyof DatasetManifest)[]=["datasetId","datasetName","provider","datasetVersion","retrievedAt","format","attribution"];
 for(const field of required)if(!String(manifest[field]??"").trim())issues.push({field,message:"This field is required."});
 if(!validUrl(manifest.sourceUrl))issues.push({field:"sourceUrl",message:"Use the original provider's HTTPS source URL."});
 if(!validUrl(manifest.termsUrl))issues.push({field:"termsUrl",message:"Provide an HTTPS terms or licence page. If unknown, link to the provider's terms page and mark the decision unknown."});
 if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(manifest.retrievedAt)||Number.isNaN(Date.parse(manifest.retrievedAt)))issues.push({field:"retrievedAt",message:"Use a valid YYYY-MM-DD retrieval date."});
 if(manifest.sha256&&!sha256Pattern.test(manifest.sha256))issues.push({field:"sha256",message:"SHA-256 must contain exactly 64 hexadecimal characters."});
 if(manifest.licenceDecision==="verified-redistribution-allowed"&&!manifest.redistributionEvidence.trim())issues.push({field:"redistributionEvidence",message:"Cite the exact licence clause or written permission supporting redistribution."});
 if(manifest.licenceDecision!=="verified-redistribution-allowed"&&manifest.redistributionEvidence.trim()&&manifest.licenceDecision==="unknown")issues.push({field:"licenceDecision",message:"Do not mark redistribution as permitted while the licence decision is unknown."});
 return issues;
}
export function createDatasetManifest(input:Omit<DatasetManifest,"schemaVersion">):DatasetManifest{return{schemaVersion:"1.0",...input};}
export type LabEvidenceSubmission={objectiveMet:boolean;methodExplained:boolean;outputsAttached:boolean;limitationsDiscussed:boolean;remediationProvided:boolean;evidenceReferences:string[]};
export function gradeLabEvidence(input:LabEvidenceSubmission){
 const unique=[...new Set(input.evidenceReferences.map(x=>x.trim()).filter(Boolean))];
 const criteria=[
  {key:"objectiveMet",label:"Objective addressed",points:25,met:input.objectiveMet},
  {key:"methodExplained",label:"Method explained",points:20,met:input.methodExplained},
  {key:"outputsAttached",label:"Outputs or observations supplied",points:25,met:input.outputsAttached},
  {key:"limitationsDiscussed",label:"Limitations and uncertainty discussed",points:15,met:input.limitationsDiscussed},
  {key:"remediationProvided",label:"Defensive recommendation supplied",points:15,met:input.remediationProvided}
 ];
 const raw=criteria.reduce((sum,c)=>sum+(c.met?c.points:0),0);
 const evidenceBonus=Math.min(10,unique.length*2);
 const score=Math.min(100,raw+(input.outputsAttached?evidenceBonus:0));
 return{score,criteria,evidenceCount:unique.length,passed:score>=70&&input.objectiveMet&&input.outputsAttached,feedback:score>=85?"Strong evidence-led submission.":score>=70?"Meets the baseline; improve missing rubric elements.":"More supporting work is required. Add observations, explain your method and discuss uncertainty."};
}
export type LearningTrack="SOC & DFIR"|"Detection Engineering"|"Network Security"|"Web & API"|"CTF & Fundamentals";
export const learningTracks:{id:LearningTrack;description:string;steps:{phase:string;title:string;resourceIds:string[];deliverable:string}[]}[]=[
{id:"SOC & DFIR",description:"Build investigation, evidence handling and incident-reporting skills.",steps:[{phase:"191",title:"Evidence integrity and dataset provenance",resourceIds:["cfreds","cic"],deliverable:"Validated dataset manifest and hash record."},{phase:"192",title:"Host and timeline investigation",resourceIds:["cyberdefenders","velociraptor","loghub"],deliverable:"Artefact timeline with evidence references."},{phase:"193",title:"Integrated incident report",resourceIds:["kc7","mitre"],deliverable:"Incident narrative, confidence and evidence gaps."}]},
{id:"Detection Engineering",description:"Move from understanding telemetry to building and validating detections.",steps:[{phase:"194",title:"Portable detection rules",resourceIds:["sigma","mitre"],deliverable:"Sigma rule, test events and tuning notes."},{phase:"195",title:"File-pattern detection",resourceIds:["yara"],deliverable:"YARA rule tested against benign fixtures."},{phase:"196",title:"Detection validation",resourceIds:["atomic","wazuh"],deliverable:"Authorised test record and observed detection evidence."}]},
{id:"Network Security",description:"Investigate network traffic and validate defensive monitoring.",steps:[{phase:"196",title:"Packet and protocol investigation",resourceIds:["zeek","suricata","malwaretraffic"],deliverable:"Protocol findings and offline PCAP references."},{phase:"197",title:"Network detection engineering",resourceIds:["suricata","cic","observatory"],deliverable:"Offline signature test and false-positive review."}]},
{id:"Web & API",description:"Practise application security using authorised hosted or local training labs.",steps:[{phase:"198",title:"Web vulnerability practice",resourceIds:["portswigger","juice-shop","webgoat"],deliverable:"Lab completion evidence and remediation."},{phase:"199",title:"API security practice",resourceIds:["crapi"],deliverable:"Local API security findings and secure design notes."}]},
{id:"CTF & Fundamentals",description:"Build command-line, cryptography, forensics and problem-solving foundations.",steps:[{phase:"191",title:"Linux and security fundamentals",resourceIds:["overthewire","picoctf"],deliverable:"Challenge proof and skill reflection."},{phase:"192",title:"Applied CTF practice",resourceIds:["picoctf","portswigger"],deliverable:"Solved challenge notes and defensive explanation."}]}
];
export function getLearningTrack(track:LearningTrack){return learningTracks.find(x=>x.id===track)??learningTracks[0];}
