#!/usr/bin/env node
/**
 * Inspect the actual Vite output, not only source files.
 * This is a conservative leak guard, not a full secret scanner.
 */
import { readdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const publicBuildLeakRules = [
  ["Supabase service-role secret reference", /\bSUPABASE_SERVICE_ROLE_KEY\b/i],
  ["CYRO private model API secret reference", /\bCYRO_OLLAMA_API_KEY\b/i],
  ["database connection secret reference", /\bDATABASE_URL\b/i],
  ["cloud access secret reference", /\bAWS_SECRET_ACCESS_KEY\b/i],
  ["private key material", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ["GitHub access token", /\bgh[pousr]_[A-Za-z0-9]{30,}\b/],
  ["Supabase secret API key", /\bsb_secret_[A-Za-z0-9_-]{20,}\b/],
];

export function findPublicBuildLeaks(content) {
  return publicBuildLeakRules.filter(([, pattern]) => pattern.test(content)).map(([label]) => label);
}

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectFiles(path));
    else if ([".html", ".js", ".css", ".json", ".map", ".svg", ".txt", ".webmanifest"].includes(extname(entry.name))) files.push(path);
  }
  return files;
}

export async function scanPublicBuild(directory = "apps/web/dist") {
  const files = await collectFiles(directory);
  const findings = [];
  for (const path of files) {
    const content = await readFile(path, "utf8");
    for (const label of findPublicBuildLeaks(content)) findings.push({ path, label });
  }
  return findings;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    const findings = await scanPublicBuild(process.argv[2] ?? "apps/web/dist");
    if (findings.length) {
      console.error("Public build leak scan failed:");
      for (const finding of findings) console.error(" - " + finding.path + ": " + finding.label);
      process.exitCode = 1;
    } else {
      console.log("Public build leak scan passed. No configured private-key patterns found in emitted assets.");
    }
  } catch (error) {
    console.error("Public build scan could not complete:", error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
