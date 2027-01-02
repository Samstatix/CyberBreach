import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { compile, renderModule } from "./build-dataset-investigations.mjs";
const fresh = async()=>JSON.parse(await readFile(new URL("../data/datasets/synthetic-investigations.json",import.meta.url),"utf8"));
test("three distinct cases with independently specified expected answers",async()=>{
  const labs=compile(await fresh());
  assert.deepEqual(labs.map(l=>l.questions.map(q=>q.answer)), [
    ["2","I-04","R-02, R-04","I-05"],
    ["2","A-03","C-03, C-04","C-05"],
    ["2","V-01","B-01, B-03, B-04, V-02, V-03, V-04","V-04"]
  ]);
  assert.ok(labs.every(l=>!l.countsTowardVerifiedLabs && l.status==="unreviewed_practice"));
});
test("reproducible output and valid evidence checksums",async()=>{
  const labs=compile(await fresh());
  assert.equal(renderModule(labs),renderModule(compile(await fresh())));
  for(const l of labs)for(const e of l.evidence){
    assert.equal(e.sha256,createHash("sha256").update(e.content).digest("hex"));
    for(const line of e.content.trim().split("\n")) assert.ok(JSON.parse(line).id);
  }
});
test("rejects unreviewed external input mode",async()=>{
  const s=await fresh();s.origin="external";assert.throws(()=>compile(s),/synthetic/);
});
test("rejects duplicate event identifiers across sources",async()=>{
  const s=await fresh();s.cases[0].sources[1].events[0].id=s.cases[0].sources[0].events[0].id;
  assert.throws(()=>compile(s),/duplicate event/);
});
test("rejects invalid timestamp and malformed filename tokens",async()=>{
  const s=await fresh();s.cases[0].sources[0].events[0].time="2026-02-31T00:00:00Z";
  assert.throws(()=>compile(s),/Invalid or duplicate event/);
  const t=await fresh();t.cases[0].sources[0].name="../bad";assert.throws(()=>compile(t),/Invalid evidence source/);
});
test("rejects empty supporting evidence",async()=>{
  const s=await fresh();s.cases[0].questions[0].where.actor="acct-unknown";assert.throws(()=>compile(s),/no supporting evidence/);
});
test("rejects ambiguous time tie",async()=>{
  const s=await fresh();const e=s.cases[0].sources[0].events[3];
  s.cases[0].sources[0].events.push({...e,id:"I-06"});assert.throws(()=>compile(s),/Ambiguous time tie/);
});
test("rejects duplicate case ids and unexpected input fields",async()=>{
  const s=await fresh();s.cases.push(s.cases[0]);assert.throws(()=>compile(s),/Invalid case/);
  const t=await fresh();t.cases[0].sources[0].events[0].payload="not expected";assert.throws(()=>compile(t),/Invalid or duplicate event/);
});
