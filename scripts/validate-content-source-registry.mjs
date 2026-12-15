#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(process.cwd());
const registryPath = resolve(root, "content/sources/registry.json");
const allocationPath = resolve(root, "content/plan/target-allocation.json");
const registry = JSON.parse(await readFile(registryPath, "utf8"));
const allocation = JSON.parse(await readFile(allocationPath, "utf8"));

const errors = [];
const ids = new Set();
const urls = new Set();
const required = ["id", "name", "url", "material", "ingestionMode", "licenseStatus", "attribution", "safety"];

function fail(message) {
  errors.push(message);
}

if (registry.schemaVersion !== 1) fail("Unsupported source registry schemaVersion.");
if (!Array.isArray(registry.sources) || registry.sources.length === 0) {
  fail("The source registry must contain at least one source.");
} else {
  for (const [index, source] of registry.sources.entries()) {
    for (const field of required) {
      if (typeof source[field] !== "string" || source[field].trim() === "") {
        fail("sources[" + index + "] is missing required text field " + field + ".");
      }
    }

    if (typeof source.id === "string") {
      if (ids.has(source.id)) fail("Duplicate source id: " + source.id);
      ids.add(source.id);
    }

    if (typeof source.url === "string") {
      try {
        const parsed = new URL(source.url);
        if (parsed.protocol !== "https:") fail("Source URL must use HTTPS: " + source.id);
        if (urls.has(source.url)) fail("Duplicate source URL: " + source.url);
        urls.add(source.url);
      } catch {
        fail("Invalid source URL: " + source.id);
      }
    }

    const mode = String(source.ingestionMode || "");
    const status = String(source.licenseStatus || "");
    const isRehost = /rehost/i.test(mode);
    const isUnverified = /unverified|noassertion|per_dataset|per_capture|mixed_per_artifact|per_application|terms_review|not_blanket/i.test(status);

    if (isRehost && isUnverified && source.id !== "cisa-presidents-cup") {
      fail("Unverified/per-item source cannot be marked for rehosting: " + source.id);
    }

    if (source.commercialUse === false && isRehost) {
      fail("Non-commercial source cannot be marked for rehosting in a commercial product: " + source.id);
    }

    if (source.id === "cisa-presidents-cup") {
      if (!Array.isArray(source.subcollections) || source.subcollections.length < 5) {
        fail("CISA President's Cup must declare its per-subpath license matrix.");
      } else {
        for (const item of source.subcollections) {
          if (!item.path || !item.license || !item.mode || typeof item.commercialUse !== "boolean") {
            fail("CISA subcollection is missing path, license, mode or commercialUse.");
          }
          if (item.commercialUse === false && /rehost/i.test(item.mode)) {
            fail("CISA non-commercial subcollection cannot be rehosted: " + item.path);
          }
        }
      }
    }

    if (/link_only|external_link_only|metadata_and_links_only/i.test(mode) && source.redistribution === true) {
      fail("Link-only source must not claim redistribution permission: " + source.id);
    }
  }
}

function sum(items, label) {
  if (!Array.isArray(items)) {
    fail(label + " must be an array.");
    return 0;
  }
  return items.reduce((total, item) => {
    if (!Number.isInteger(item.target) || item.target < 0) {
      fail(label + " contains an invalid target for " + item.discipline);
      return total;
    }
    return total + item.target;
  }, 0);
}

const ctfTotal = sum(allocation.ctfAllocation, "ctfAllocation");
const labTotal = sum(allocation.labAllocation, "labAllocation");
if (ctfTotal !== allocation.targets?.publishedCtfChallenges) {
  fail("CTF allocation total " + ctfTotal + " does not equal the published CTF target.");
}
if (labTotal !== allocation.targets?.standaloneChallengesAndLabs) {
  fail("Lab allocation total " + labTotal + " does not equal the standalone lab target.");
}
if (allocation.targets?.publishedCtfChallenges !== 10000) fail("Published CTF target must remain 10,000.");
if (allocation.targets?.standaloneChallengesAndLabs !== 1000) fail("Standalone lab target must remain 1,000.");

if (errors.length) {
  process.stderr.write("Content source registry validation failed:\n- " + errors.join("\n- ") + "\n");
  process.exitCode = 1;
} else {
  process.stdout.write(
    "Content source registry valid: " + registry.sources.length + " sources; " +
    ctfTotal + " CTF slots; " + labTotal + " standalone lab slots.\n",
  );
}
