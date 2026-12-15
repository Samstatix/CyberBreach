#!/usr/bin/env node
/**
 * Turn the MIT-licensed Atomic Red Team CSV index into original, static,
 * defensive detection labs. This consumes index metadata only; it never imports
 * or executes Atomic test commands, binaries, scripts or payloads.
 *
 * Usage:
 *   node scripts/generate-atomic-red-team-labs.mjs /path/to/index.csv
 *
 * Optional:
 *   CYBERBREACH_ATOMIC_LICENSE_FILE=/path/to/LICENSE.txt
 *   CYBERBREACH_ATOMIC_SOURCE_REVISION=<commit-or-release>
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const ATOMIC_INDEX_URL = "https://raw.githubusercontent.com/redcanaryco/atomic-red-team/master/atomics/Indexes/Indexes-CSV/index.csv";
export const ATOMIC_LICENSE_URL = "https://raw.githubusercontent.com/redcanaryco/atomic-red-team/master/LICENSE.txt";
const SOURCE_ID = "atomic-red-team";
const BLUEPRINT_ID = "atomic-red-team-detection-lab-v1";

function parseCsvLine(line) {
  const fields = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quoted) {
      if (char === '"' && line[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      fields.push(field);
      field = "";
    } else {
      field += char;
    }
  }
  fields.push(field);
  return fields;
}

export function parseAtomicIndex(csvText) {
  const lines = String(csvText).replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) throw new Error("Atomic Red Team index CSV is empty.");

  const headers = parseCsvLine(lines[0]).map((value) => value.trim());
  const requiredHeaders = ["Tactic", "Technique #", "Technique Name", "Test #", "Test Name", "Test GUID", "Executor Name"];
  for (const header of requiredHeaders) {
    if (!headers.includes(header)) throw new Error("Atomic CSV is missing required column: " + header);
  }

  const rows = [];
  const seenGuids = new Set();
  for (const line of lines.slice(1)) {
    const values = parseCsvLine(line);
    const raw = Object.fromEntries(headers.map((header, index) => [header, values[index] || ""]));
    const tactic = (raw.Tactic || "").trim().toLowerCase();
    const techniqueId = (raw["Technique #"] || "").trim().toUpperCase();
    const techniqueName = (raw["Technique Name"] || "").trim();
    const testNumber = (raw["Test #"] || "").trim();
    const testName = (raw["Test Name"] || "").trim();
    const testGuid = (raw["Test GUID"] || "").trim().toLowerCase();
    const executor = (raw["Executor Name"] || "").trim().toLowerCase();

    if (!/^T\d{4}(?:\.\d{3})?$/.test(techniqueId)) continue;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(testGuid)) continue;
    if (!tactic || !techniqueName || !testName || seenGuids.has(testGuid)) continue;
    seenGuids.add(testGuid);

    rows.push({
      tactic,
      techniqueId,
      techniqueName,
      testNumber,
      testName: testName.replace(/^T\d{4}(?:\.\d{3})?\s*[-:]\s*/i, ""),
      testGuid,
      executor: executor || "unknown",
    });
  }
  if (rows.length < 4) throw new Error("Atomic index must contain at least four unique valid test records.");
  return rows;
}

function sha256(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function disciplineFor(tactic, executor) {
  if (["command-and-control", "exfiltration", "discovery", "lateral-movement"].includes(tactic)) {
    return "network-soc-and-detection";
  }
  if (["reconnaissance", "resource-development"].includes(tactic)) return "threat-intelligence";
  if (["collection", "impact"].includes(tactic)) return "incident-response";
  if (["powershell", "command_prompt", "sh", "bash", "python"].includes(executor)) {
    return "endpoint-detection-and-response";
  }
  return "security-detection-engineering";
}

function processForExecutor(executor) {
  if (executor.includes("powershell")) return "powershell.exe";
  if (executor.includes("command_prompt") || executor.includes("cmd")) return "cmd.exe";
  if (executor.includes("bash") || executor === "sh") return "bash";
  if (executor.includes("python")) return "python";
  if (executor.includes("wscript")) return "wscript.exe";
  return "unknown-process";
}

function selectTechniqueOptions(row, techniques) {
  const sameTactic = techniques.filter((item) => item.tactic === row.tactic && item.techniqueId !== row.techniqueId);
  const pool = sameTactic.length >= 3
    ? sameTactic
    : techniques.filter((item) => item.techniqueId !== row.techniqueId);

  const start = parseInt(sha256(row.testGuid).slice(0, 8), 16) % Math.max(pool.length, 1);
  const selected = [];
  for (let offset = 0; offset < pool.length && selected.length < 3; offset += 1) {
    const candidate = pool[(start + offset) % pool.length];
    if (!selected.some((item) => item.techniqueId === candidate.techniqueId)) selected.push(candidate);
  }

  const options = [{ techniqueId: row.techniqueId, techniqueName: row.techniqueName, tactic: row.tactic }, ...selected];
  return options.sort((a, b) => sha256(row.testGuid + a.techniqueId).localeCompare(sha256(row.testGuid + b.techniqueId)));
}

export function buildAtomicLabPack(csvText, options = {}) {
  const rows = parseAtomicIndex(csvText);
  const retrievedAt = options.retrievedAt || new Date().toISOString();
  const licenseVerified = options.licenseVerified === true;
  const sourceRevision = options.sourceRevision || "master-index";
  const techniqueMap = new Map();
  for (const row of rows) {
    if (!techniqueMap.has(row.techniqueId)) {
      techniqueMap.set(row.techniqueId, {
        techniqueId: row.techniqueId,
        techniqueName: row.techniqueName,
        tactic: row.tactic,
      });
    }
  }
  const techniques = [...techniqueMap.values()];
  const labs = [];
  const privateAnswers = [];

  for (const row of rows) {
    const caseNumber = labs.length + 1;
    const optionsList = selectTechniqueOptions(row, techniques);
    const suffix = sha256(row.testGuid).slice(0, 12);
    const flag = "CB{" + row.techniqueId + "-" + suffix + "}";
    const safeTestName = row.testName.slice(0, 180);
    const processName = processForExecutor(row.executor);
    const discipline = disciplineFor(row.tactic, row.executor);
    const candidateText = optionsList.map((item) =>
      item.techniqueId + " | " + item.techniqueName + " | tactic: " + item.tactic
    ).join("\n");

    const artifact = [
      "ATOMIC RED TEAM / DEFENSIVE DETECTION CASE " + String(caseNumber).padStart(5, "0"),
      "",
      "Source metadata (MIT-licensed index only):",
      "Tactic: " + row.tactic,
      "Technique name: " + row.techniqueName,
      "Test number: " + (row.testNumber || "not supplied"),
      "Test label: " + safeTestName,
      "Test GUID: " + row.testGuid,
      "Executor family: " + row.executor,
      "",
      "Candidate ATT&CK mappings:",
      candidateText,
      "",
      "Synthetic endpoint telemetry (not generated by running the source test):",
      "host: CYBERBREACH-LAB-01",
      "user: analyst-training",
      "event_source: synthetic-process-telemetry",
      "event_type: process_activity",
      "process_name: " + processName,
      "parent_process: training-agent.exe",
      "command_line: [intentionally omitted; no source command or payload is included]",
      "event_summary: Simulated observation associated with the supplied test label.",
      "",
      "Analyst boundary: use the metadata and synthetic event only. Do not execute the Atomic test."
    ].join("\n");

    const objective = "Map a test definition to its ATT&CK technique, identify a useful synthetic telemetry signal, and propose a defensive detection hypothesis.";
    const scenario = "You are a SOC analyst reviewing a synthetic endpoint event associated with a published Atomic Red Team test definition. The test commands and payloads are intentionally not included. Your task is to map the activity and explain how it could be detected safely.";
    const task = "Select the ATT&CK technique ID that matches the supplied technique name and tactic. Then compute the first 12 lowercase hexadecimal characters of SHA-256 of the exact Test GUID. Submit CB{TECHNIQUE-ID-hashprefix}.";
    const task = "Select the ATT&CK technique ID that matches the supplied technique name and tactic. Then compute the first 12 lowercase hexadecimal characters of SHA-256 of the exact Test GUID. Submit CB{TECHNIQUE-ID-hashprefix}.";
    const safety = "Static defensive exercise only. No Atomic Red Team commands, scripts, binaries, payloads or execution instructions are included. Do not run the source test on a real system. The synthetic telemetry is fictional and contains no network target or outbound activity.";
    const objectives = [
      "Identify the correct ATT&CK technique ID from the supplied source metadata.",
      "Inspect the synthetic endpoint event and name one observable field useful for detection.",
      "Write a detection hypothesis and identify one benign explanation that should be tested.",
    ];
    const steps = [
      {
        id: "map-technique",
        title: "Map the technique",
        instructions: "Compare the tactic and technique name in the case metadata with the four candidate mappings. Select the matching ATT&CK external ID. Then hash the exact Test GUID with SHA-256, take the first 12 lowercase hexadecimal characters and submit CB{TECHNIQUE-ID-hashprefix}.",
        expectedOutcome: "One correct ATT&CK technique ID is selected.",
      },
      {
        id: "inspect-telemetry",
        title: "Inspect synthetic telemetry",
        instructions: "Review the process, parent process, event source and event summary. Identify one field that would be useful in a defensive analytic. Do not run any command.",
        expectedOutcome: "At least one observable field and its relevance are identified.",
      },
      {
        id: "detection-hypothesis",
        title: "Write a detection hypothesis",
        instructions: "Describe a detection condition, one likely benign explanation, and one safe validation step using synthetic or authorized telemetry.",
        expectedOutcome: "A detection hypothesis includes a signal, a false-positive consideration and a validation step.",
      },
    ];
    const evidence = [
      {
        id: "atomic-index-metadata",
        source: "Atomic Red Team CSV index",
        tactic: row.tactic,
        techniqueName: row.techniqueName,
        testName: safeTestName,
        testNumber: row.testNumber,
        testGuid: row.testGuid,
        executor: row.executor,
      },
      {
        id: "synthetic-endpoint-event",
        source: "CyberBreach synthetic fixture",
        eventSource: "synthetic-process-telemetry",
        processName,
        parentProcess: "training-agent.exe",
        commandLine: null,
        note: "Fictional event; no source command or payload was executed.",
      },
    ];
    const rubric = {
      techniqueMapping: { points: 40, criterion: "Correct ATT&CK technique ID selected." },
      observableSignal: { points: 25, criterion: "A relevant telemetry field is identified and explained." },
      falsePositiveReasoning: { points: 20, criterion: "One plausible benign explanation is identified." },
      defensiveValidation: { points: 15, criterion: "A safe validation or mitigation step is proposed." },
    };
    const contentPayload = {
      objectives,
      environment: {
        type: "static-synthetic",
        executionAllowed: false,
        networkEgress: "blocked",
        sourceMaterial: "Atomic Red Team MIT-licensed index metadata only",
      },
      steps,
      evidence,
      task,
      rubric,
      resetPlan: "This lab is an immutable static evidence pack. Reset by restoring the original JSON fixture; no machine state or external resource is created.",
      safety,
    };
    const canonicalHash = sha256(JSON.stringify(contentPayload));
    const slug = "atomic-detection-" + sha256(row.testGuid).slice(0, 16);
    const walkthrough = [
      "The source index maps this test to " + row.techniqueId + " (" + row.techniqueName + ").",
      "The tactic is " + row.tactic + ". Compare the four candidate mappings and select the entry with the matching technique name and tactic.",
      "The flag suffix is the first 12 lowercase hexadecimal characters of SHA-256 of the exact Test GUID. The full flag is " + flag + ".",
      "For the detection exercise, use the synthetic process event only. A real detection should be validated against authorized telemetry and tuned for expected benign behavior.",
    ].join("\n\n");

    labs.push({
      slug,
      title: "Atomic Detection Lab " + String(caseNumber).padStart(5, "0") + ": " + safeTestName,
      discipline,
      difficulty: /multiple|chain|advanced|credential|persistence|injection/i.test(safeTestName) ? "hard" : "medium",
      summary: "Build a defensive detection hypothesis from synthetic telemetry mapped to an Atomic Red Team test.",
      estimated_minutes: 25,
      xp_reward: 100,
      content_blueprint_id: BLUEPRINT_ID,
      content_variant_id: "variant-" + sha256(row.testGuid).slice(0, 16),
      canonical_content_hash: canonicalHash,
      content_payload: contentPayload,
      source_id: SOURCE_ID,
      source_path: "atomics/Indexes/Indexes-CSV/index.csv#" + row.testGuid,
      source_revision: sourceRevision,
      source_retrieved_at: retrievedAt,
      source_license: "MIT",
      attribution_text: "Atomic Red Team by Red Canary; MIT license. This CyberBreach lab is independently authored from index metadata only. No Atomic test commands, binaries or payloads are included.",
      rights_status: licenseVerified ? "cleared" : "pending",
      rights_evidence: licenseVerified ? {
        license_url: ATOMIC_LICENSE_URL,
        reviewed_at: retrievedAt,
        reviewer: "automated-mit-license-file-check",
        scope: "atomics/Indexes/Indexes-CSV/index.csv metadata only; no commands or payloads rehosted",
      } : {},
      validation_status: "pending",
    });

    privateAnswers.push({
      slug,
      answer: flag,
      walkthroughMd: walkthrough,
      defensiveNotesMd: "Atomic Red Team test definitions are intended for authorized environments. This CyberBreach exercise deliberately excludes the test command and payload and uses synthetic telemetry only. A technique mapping is a hypothesis, not proof that the technique occurred. Validate detections against authorized data and document false positives.",
      reflectionQuestion: "Which additional endpoint events, process ancestry fields or benign-use cases would you need before deploying this detection in a production SOC?",
    });
  }

  const packId = "atomic-red-team-labs-" + sha256(sourceRevision).slice(0, 12);
  return {
    publicPack: {
      formatVersion: 1,
      packId,
      generatedAt: retrievedAt,
      source: {
        sourceId: SOURCE_ID,
        sourceUrl: ATOMIC_INDEX_URL,
        sourceRevision,
        license: "MIT",
        licenseVerified,
        licenseUrl: ATOMIC_LICENSE_URL,
        attribution: "Atomic Red Team by Red Canary; MIT license. No Red Canary endorsement is implied.",
      },
      stats: {
        sourceRecords: rows.length,
        candidateLabs: labs.length,
        status: "candidate",
      },
      challenges: [],
      labs,
    },
    privatePack: {
      formatVersion: 1,
      packId,
      challenges: [],
      labs: privateAnswers,
    },
  };
}

async function fetchText(url, label) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(label + " download failed with HTTP " + response.status);
  return response.text();
}

async function main() {
  const inputPath = process.argv[2];
  const csvText = inputPath ? await readFile(resolve(inputPath), "utf8") : await fetchText(ATOMIC_INDEX_URL, "Atomic Red Team index");
  const licensePath = process.env.CYBERBREACH_ATOMIC_LICENSE_FILE;
  const licenseText = licensePath ? await readFile(resolve(licensePath), "utf8") : await fetchText(ATOMIC_LICENSE_URL, "Atomic Red Team license");
  if (!/MIT License/i.test(licenseText)) {
    throw new Error("Atomic Red Team LICENSE.txt did not confirm MIT. Rights review required; no cleared pack generated.");
  }

  const result = buildAtomicLabPack(csvText, {
    licenseVerified: true,
    retrievedAt: new Date().toISOString(),
    sourceRevision: process.env.CYBERBREACH_ATOMIC_SOURCE_REVISION || "index-sha256-" + sha256(csvText).slice(0, 16),
  });
  const publicPath = resolve(process.env.CYBERBREACH_ATOMIC_PUBLIC_OUT || "content/generated/atomic-red-team-labs.json");
  const privatePath = resolve(process.env.CYBERBREACH_ATOMIC_PRIVATE_OUT || "supabase/private-content.atomic-red-team.json");
  await mkdir(dirname(publicPath), { recursive: true });
  await mkdir(dirname(privatePath), { recursive: true });
  await writeFile(publicPath, JSON.stringify(result.publicPack, null, 2) + "\n");
  await writeFile(privatePath, JSON.stringify(result.privatePack, null, 2) + "\n", { mode: 0o600 });

  process.stdout.write(
    "Generated " + result.publicPack.stats.candidateLabs + " draft standalone labs from " +
    result.publicPack.stats.sourceRecords + " Atomic Red Team index rows. Public pack: " + publicPath +
    ". Private answers saved separately; answer values were not printed.\n",
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    process.stderr.write("Atomic Red Team lab generation failed: " + error.message + "\n");
    process.exitCode = 1;
  });
}
