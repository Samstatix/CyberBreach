import test from "node:test";
import assert from "node:assert/strict";
import {emptyDraft,restore,unlocked,handover} from "./batchB7.ts";
test("Sequential checkpoints survive draft export and revalidate earlier edits",()=>{
 const rows=emptyDraft();
 for(const [i,n] of [18,5,5,15].entries()){
  assert.equal(unlocked(rows),i);
  rows[i]={answer:String(n),note:"x".repeat(1797)};
  assert.equal(unlocked(rows),i);
  rows[i].note="ABCD"[i]+"1 "+rows[i].note;
 }
 assert.equal(unlocked(rows),4);
 const draft=restore(JSON.stringify({version:"B7-1",rows}));
 assert.deepEqual(draft,rows);
 assert.ok(handover(rows).length<16000);
 draft[1].answer="3";
 assert.equal(unlocked(draft),1);
 assert.equal(draft[3].answer,"15");
});
test("Reject incompatible and oversized drafts",()=>{
 const rows=emptyDraft();
 for(const data of [null,{version:"old",rows},{version:"B7-1",rows:[]},{version:"B7-1",rows:[null,...rows.slice(1)]}]){
  assert.throws(()=>restore(JSON.stringify(data)));
 }
 rows[2].note="a".repeat(1801);
 assert.throws(()=>restore(JSON.stringify({version:"B7-1",rows})));
});