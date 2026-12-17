import { readFile, writeFile } from "node:fs/promises";
const source=new URL("../content/labs/original-lab-batch-001.jsonl",import.meta.url);
const output=new URL("../apps/web/src/features/labs/originalEvidenceLabData.ts",import.meta.url);
const rows=(await readFile(source,"utf8")).split(/\r?\n/).filter(Boolean).map(JSON.parse);
const labs=rows.map(r=>({id:r.id,title:r.title,discipline:r.discipline,difficulty:r.difficulty,minutes:r.estimated_minutes,summary:r.summary,objectives:r.learning_objectives,evidence:r.artifact.files,tasks:r.artifact.tasks,rubric:r.artifact.rubric,hints:r.artifact.hints,reset:r.artifact.reset}));
const header="// Generated from content/labs/original-lab-batch-001.jsonl. Do not edit manually.\nexport type OriginalEvidenceLab = {\n  id: string; title: string; discipline: string; difficulty: string; minutes: number;\n  summary: string; objectives: string[]; evidence: Array<{name:string;content:string}>;\n  tasks: Array<{id:string;instruction:string;response_type:string}>;\n  rubric: {criteria:string[];scoring:string}; hints: string[]; reset: string;\n};\n\nexport const originalEvidenceLabs: OriginalEvidenceLab[] = ";
const data=header+JSON.stringify(labs,null,2)+";\n";
if(process.argv.includes("--check")){
  if(await readFile(output,"utf8")!==data)throw new Error("Lab data drift; run node scripts/build-original-evidence-labs.mjs");
  console.log("Lab source matches generated frontend: "+labs.length+" records.");
}else await writeFile(output,data);
