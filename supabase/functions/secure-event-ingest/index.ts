import { createClient } from "https://esm.sh/@supabase/supabase-js@2.119.2";

const MAX_BODY_BYTES = 32 * 1024;
const MAX_CLOCK_SKEW_SECONDS = 300;
const encoder = new TextEncoder();
const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}
function hex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function verifySignature(secret: string, timestamp: string, body: string, supplied: string): Promise<boolean> {
  if (!/^sha256=[a-f0-9]{64}$/i.test(supplied)) return false;
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(timestamp + "." + body)));
  return safeEqual("sha256=" + hex(digest), supplied.toLowerCase());
}
function parseEvent(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const string = (v: unknown, max: number) => typeof v === "string" && v.length <= max ? v : null;
  const externalId = string(raw.external_id, 160);
  const eventType = string(raw.event_type, 100);
  const title = string(raw.title, 200);
  const severity = string(raw.severity, 20);
  const description = raw.description === undefined ? "" : string(raw.description, 3000);
  const assetTag = raw.asset_tag === undefined ? "" : string(raw.asset_tag, 100);
  const occurredAt = string(raw.occurred_at, 40);
  const payload = raw.payload === undefined ? {} : raw.payload;
  if (!externalId || !eventType || !title || !severity || description === null || assetTag === null || !occurredAt || !["p1","p2","p3","p4","informational"].includes(severity)) return null;
  if (!payload || typeof payload !== "object" || Array.isArray(payload) || encoder.encode(JSON.stringify(payload)).length > 12 * 1024) return null;
  const timestamp = Date.parse(occurredAt);
  if (!Number.isFinite(timestamp)) return null;
  return { externalId, eventType, title, severity, description, assetTag, occurredAt: new Date(timestamp).toISOString(), payload };
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const contentType = request.headers.get("Content-Type") || "";
  if (!contentType.toLowerCase().startsWith("application/json")) return json({ error: "Content-Type must be application/json" }, 415);
  const secret = request.headers.get("X-CyberBreach-Key") || "";
  const timestamp = request.headers.get("X-CyberBreach-Timestamp") || "";
  const signature = request.headers.get("X-CyberBreach-Signature") || "";
  if (!secret || secret.length > 100 || !/^\d{10}$/.test(timestamp)) return json({ error: "Missing or invalid webhook authentication headers" }, 401);
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - Number(timestamp)) > MAX_CLOCK_SKEW_SECONDS) return json({ error: "Webhook timestamp expired; retry with a fresh timestamp" }, 401);
  const rawBody = await request.text();
  if (encoder.encode(rawBody).length > MAX_BODY_BYTES) return json({ error: "Request body exceeds 32 KB" }, 413);
  if (!await verifySignature(secret, timestamp, rawBody, signature)) return json({ error: "Webhook signature verification failed" }, 401);
  let rawEvent: unknown;
  try { rawEvent = JSON.parse(rawBody); } catch { return json({ error: "Invalid JSON body" }, 400); }
  const event = parseEvent(rawEvent);
  if (!event) return json({ error: "Event schema is invalid" }, 400);
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) return json({ error: "Event ingestion is not configured" }, 503);
  const client = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.rpc("ingest_company_workspace_security_event", {
    p_api_key: secret, p_external_id: event.externalId, p_event_type: event.eventType,
    p_severity: event.severity, p_title: event.title, p_description: event.description,
    p_asset_tag: event.assetTag, p_occurred_at: event.occurredAt, p_payload: event.payload,
  });
  if (error) {
    if (error.code === "28000") return json({ error: "Invalid or revoked event source credential" }, 401);
    if (error.code === "54000") return json({ error: "Event source rate limit exceeded" }, 429);
    if (error.code === "22023") return json({ error: error.message }, 400);
    return json({ error: "Event could not be accepted" }, 500);
  }
  return json(data as Record<string, unknown>, 202);
});
