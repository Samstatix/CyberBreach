#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const API_HOST = "api.github.com";
const MAX_BYTES = 262144;
const TIMEOUT_MS = 10000;
const nonempty = (x) => typeof x === "string" && x.trim().length > 0;

export function validateConnector(c) {
  if (c?.provider !== "github_repository") throw new Error("unsupported_provider");
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(c.repository ?? "")) throw new Error("invalid_repository_slug");
  const expected = `https://${API_HOST}/repos/${c.repository}`;
  if (c.metadata_endpoint !== expected) throw new Error("endpoint_not_allowlisted");
  if (!/^[a-z0-9][a-z0-9._-]{2,119}$/.test(c.source_id ?? "")) throw new Error("invalid_source_id");
  if (c.enabled !== true) throw new Error("connector_disabled");
  return true;
}

async function readBounded(response, maxBytes = MAX_BYTES) {
  if (!response.ok) throw new Error(`upstream_http_${response.status}`);
  const type = response.headers?.get?.("content-type") ?? "";
  if (!type.toLowerCase().includes("application/json")) throw new Error("unexpected_content_type");
  const declared = Number(response.headers?.get?.("content-length") ?? 0);
  if (declared > maxBytes) throw new Error("response_too_large");
  const body = await response.text();
  if (Buffer.byteLength(body, "utf8") > maxBytes) throw new Error("response_too_large");
  return JSON.parse(body);
}

async function safeGet(url, fetchImpl) {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || parsed.hostname !== API_HOST || parsed.port || parsed.username || parsed.password) {
    throw new Error("request_target_not_allowlisted");
  }
  const response = await fetchImpl(url, {
    method: "GET",
    redirect: "manual",
    headers: { accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28" },
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (response.status >= 300 && response.status < 400) throw new Error("redirect_denied");
  return readBounded(response);
}

export async function discoverConnector(c, { fetchImpl = fetch, now = () => new Date() } = {}) {
  validateConnector(c);
  const repo = await safeGet(c.metadata_endpoint, fetchImpl);
  if (repo.full_name?.toLowerCase() !== c.repository.toLowerCase()) throw new Error("repository_identity_mismatch");
  if (!nonempty(repo.default_branch) || !nonempty(repo.html_url) || !nonempty(repo.pushed_at)) throw new Error("incomplete_repository_metadata");
  const commitUrl = `https://${API_HOST}/repos/${c.repository}/commits/${encodeURIComponent(repo.default_branch)}`;
  const commit = await safeGet(commitUrl, fetchImpl);
  if (!/^[a-f0-9]{40}$/.test(commit.sha ?? "")) throw new Error("invalid_commit_sha");
  const retrievedAt = now().toISOString();
  return {
    candidate_id: `gh-${c.source_id}-${commit.sha.slice(0, 12)}`,
    source_id: c.source_id,
    title: repo.full_name,
    upstream_path: repo.full_name,
    source_url: repo.html_url,
    source_commit: commit.sha,
    retrieved_at: retrievedAt,
    record_status: "discovery_candidate",
    rights_status: "pending_source_license_review",
    upstream_default_branch: repo.default_branch,
    upstream_pushed_at: repo.pushed_at,
    counted_as_cyberbreach_ctf: false,
    counted_as_lab: false
  };
}

export async function runConnectors(registry, options = {}) {
  if (registry?.policy?.allowed_host !== API_HOST) throw new Error("registry_host_policy_mismatch");
  const active = registry.connectors.filter((c) => c.enabled === true);
  const results = [];
  for (const connector of active) {
    try {
      results.push({ ok: true, record: await discoverConnector(connector, options) });
    } catch (error) {
      results.push({ ok: false, source_id: connector.source_id, error: String(error?.message ?? error) });
    }
  }
  return results;
}

async function main() {
  const registryPath = process.argv[2] ?? "data/connectors/github-repositories.json";
  const registry = JSON.parse(await readFile(registryPath, "utf8"));
  const results = await runConnectors(registry);
  for (const result of results) {
    if (result.ok) process.stdout.write(JSON.stringify(result.record) + "\\n");
    else process.stderr.write(JSON.stringify({ source_id: result.source_id, error: result.error }) + "\\n");
  }
  if (results.some((r) => !r.ok)) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => { process.stderr.write(String(error?.message ?? error) + "\\n"); process.exitCode = 1; });
}
