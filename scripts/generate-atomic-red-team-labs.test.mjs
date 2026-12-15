import test from "node:test";
import assert from "node:assert/strict";
import { buildAtomicLabPack, parseAtomicIndex } from "./generate-atomic-red-team-labs.mjs";

const csv = [
  "Tactic,Technique #,Technique Name,Test #,Test Name,Test GUID,Executor Name",
  'execution,T1059,Command and Scripting Interpreter,1,"Simulated command, benign label",93ca40d2-336c-446d-bcef-87f14d438018,powershell',
  "execution,T1053,Scheduled Task/Job,1,Review a scheduled task event,c33f6e7b-87f9-45be-be0e-8eaa0616034d,powershell",
  "execution,T1055,Process Injection,1,Review a synthetic process event,90fd1078-149b-4da4-b0f7-1113030dd8ae,command_prompt",
  "execution,T1057,Process Discovery,1,Review a synthetic process inventory,4ddd4d04-e0f9-4273-9d6f-59f18f0af5f6,powershell",
  "persistence,T1547,Boot or Logon Autostart Execution,1,Review a fictional startup event,0284704c-59a0-44f2-b613-c10cc61b6b65,sh"
].join("\n");

test("parses Atomic Red Team CSV metadata with quoted commas", () => {
  const rows = parseAtomicIndex(csv);
  assert.equal(rows.length, 5);
  assert.equal(rows[0].testName, "Simulated command, benign label");
  assert.equal(rows[0].techniqueId, "T1059");
});

test("generates one separate safe detection lab per Atomic test index row", () => {
  const { publicPack, privatePack } = buildAtomicLabPack(csv, {
    licenseVerified: true,
    retrievedAt: "2026-12-15T00:00:00.000Z",
    sourceRevision: "ci-fixture",
  });

  assert.equal(publicPack.stats.sourceRecords, 5);
  assert.equal(publicPack.stats.candidateLabs, 5);
  assert.equal(publicPack.labs.length, 5);
  assert.equal(privatePack.labs.length, 5);
  assert.equal(new Set(publicPack.labs.map((lab) => lab.slug)).size, 5);
  assert.equal(new Set(publicPack.labs.map((lab) => lab.canonical_content_hash)).size, 5);
  assert.equal(new Set(privatePack.labs.map((lab) => lab.answer)).size, 5);

  const publicText = JSON.stringify(publicPack);
  assert.equal(publicText.includes("walkthroughMd"), false);
  for (const answer of privatePack.labs) assert.equal(publicText.includes(answer.answer), false);
  assert.equal(publicText.includes("Attack Commands"), false);
  assert.equal(publicText.includes("powershell -"), false);

  for (const lab of publicPack.labs) {
    assert.equal(lab.rights_status, "cleared");
    assert.equal(lab.validation_status, "pending");
    assert.equal(lab.content_payload.steps.length, 3);
    assert.equal(lab.content_payload.environment.executionAllowed, false);
    assert.equal(lab.content_payload.safety.includes("No Atomic Red Team commands"), true);
    assert.equal(lab.content_payload.evidence[0].testGuid.length, 36);
  }

  for (const answer of privatePack.labs) {
    assert.match(answer.answer, /^CB\{T\d{4}(?:\.\d{3})?-[a-f0-9]{12}\}$/);
    assert.equal(Buffer.byteLength(answer.answer, "utf8") >= 24, true);
    assert.equal(answer.walkthroughMd.length > 50, true);
  }
});

test("keeps Atomic-derived lab candidates pending until the MIT license is verified", () => {
  const { publicPack } = buildAtomicLabPack(csv, { licenseVerified: false });
  assert.equal(publicPack.labs.every((lab) => lab.rights_status === "pending"), true);
  assert.equal(publicPack.source.licenseVerified, false);
});

test("deduplicates Atomic test GUIDs and rejects malformed indexes", () => {
  const duplicateCsv = csv + "\n" + csv.split("\n")[1];
  assert.equal(parseAtomicIndex(duplicateCsv).length, 5);
  assert.throws(() => parseAtomicIndex("Tactic,Technique #\nexecution,T1059"), /required column/i);
});
