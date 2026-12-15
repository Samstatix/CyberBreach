#!/usr/bin/env node
/**
 * Synchronize the reviewed public-source and licensing register into Supabase.
 *
 * Required environment:
 *   SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * This stores provenance metadata only. It does not download or redistribute
 * source challenges, datasets, binaries, captures or writeups.
 */
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const registryPath = resolve(
  process.env.CYBERBREACH_SOURCE_REGISTRY_FILE || "content/sources/registry.json",
);

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in a trusted administrator shell.");
}

const registry = JSON.parse(await readFile(registryPath, "utf8"));
if (!Array.isArray(registry.sources) || registry.sources.length === 0) {
  throw new Error("The public-source registry is empty or malformed.");
}

const rows = registry.sources.map((source) => {
  if (!source.id || !source.name || !source.url?.startsWith("https://") ||
      !source.ingestionMode || !source.licenseStatus || !source.attribution) {
    throw new Error("Source registry entry is missing required provenance fields.");
  }
  return {
    source_id: source.id,
    source_name: source.name,
    source_url: source.url,
    ingestion_mode: source.ingestionMode,
    license_status: source.licenseStatus,
    license_expression: source.license || source.licenseStatus,
    license_url: source.licenseUrl || null,
    attribution_text: source.attribution,
    source_metadata: {
      material: source.material,
      sourceScale: source.sourceScale || null,
      commercialUse: source.commercialUse ?? null,
      redistribution: source.redistribution ?? null,
      safety: source.safety,
      subcollections: source.subcollections || [],
    },
    reviewed_at: registry.reviewedOn,
  };
});

async function upsertBatch(batch) {
  const response = await fetch(
    supabaseUrl + "/rest/v1/content_source_catalog?on_conflict=source_id",
    {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: "Bearer " + serviceRoleKey,
        "Content-Type": "application/json",
        Accept: "application/json",
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: JSON.stringify(batch),
    },
  );
  const body = await response.text();
  if (!response.ok) {
    throw new Error("Source registry upsert failed (" + response.status + "): " + body.slice(0, 500));
  }
  return body ? JSON.parse(body) : [];
}

let upserted = 0;
for (let offset = 0; offset < rows.length; offset += 100) {
  const result = await upsertBatch(rows.slice(offset, offset + 100));
  upserted += Array.isArray(result) ? result.length : 0;
}

if (upserted !== rows.length) {
  throw new Error("Expected " + rows.length + " source records to be synchronized; verified " + upserted + ".");
}

process.stdout.write(
  "Synchronized " + upserted + " public-source provenance records. No challenge content or private answers were imported.\n",
);
