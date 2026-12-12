export type EventSeverity = "critical" | "high" | "medium" | "low" | "info" | "unknown";
export type IndicatorType = "IPv4" | "Domain" | "MD5" | "SHA-1" | "SHA-256";
export type SecurityEvent = {
  id: string;
  timestamp: string;
  timestampMs: number | null;
  severity: EventSeverity;
  eventType: string;
  source: string;
  destination: string;
  user: string;
  host: string;
  message: string;
  raw: Record<string, unknown>;
};
export type Indicator = { value: string; type: IndicatorType; count: number; eventIds: string[] };
export type ParsedInvestigation = { events: SecurityEvent[]; indicators: Indicator[] };
export const MAX_INPUT_CHARS = 1_000_000;
export const MAX_EVENTS = 5_000;
const MAX_FIELD_CHARS = 4_000;

function safeString(value: unknown): string {
  if (typeof value === "string") return value.slice(0, MAX_FIELD_CHARS);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}
function fieldValue(record: Record<string, unknown>, key: string): unknown {
  if (Object.prototype.hasOwnProperty.call(record, key)) return record[key];
  const normaliseKey = (value: string) => value.toLowerCase().replaceAll(" ", "").replaceAll("_", "").replaceAll("-", "").replaceAll("\t", "");
  const match = Object.keys(record).find((candidate) => normaliseKey(candidate) === normaliseKey(key));
  return match === undefined ? undefined : record[match];
}
function firstValue(row: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    let value: unknown = fieldValue(row, key);
    if (value === undefined) {
      value = row;
      for (const part of key.split(".")) {
        if (!value || typeof value !== "object" || Array.isArray(value)) { value = undefined; break; }
        value = fieldValue(value as Record<string, unknown>, part);
      }
    }
    if (value !== undefined && value !== null && value !== "") return safeString(value);
  }
  return "";
}
function collectStrings(value: unknown, depth = 0, output: string[] = []): string[] {
  if (output.length >= 1_000 || depth > 5) return output;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") output.push(safeString(value));
  else if (Array.isArray(value)) for (const item of value) collectStrings(item, depth + 1, output);
  else if (value && typeof value === "object") for (const item of Object.values(value as Record<string, unknown>)) collectStrings(item, depth + 1, output);
  return output;
}
function severityOf(value: string): EventSeverity {
  const level = value.trim().toLowerCase();
  if (/^(critical|fatal|emergency|alert)$/.test(level)) return "critical";
  if (/^(high|error|err)$/.test(level)) return "high";
  if (/^(medium|moderate|warning|warn)$/.test(level)) return "medium";
  if (/^(low|notice|debug)$/.test(level)) return "low";
  if (/^(info|informational|informational message)$/.test(level)) return "info";
  return "unknown";
}
function normalise(row: Record<string, unknown>, index: number): SecurityEvent {
  const timestamp = firstValue(row, ["@timestamp","timestamp","time","datetime","date","event.created","event.ingested","event_time","created_at"]);
  const parsed = timestamp ? Date.parse(timestamp) : Number.NaN;
  return {
    id: "event-" + (index + 1),
    timestamp,
    timestampMs: Number.isFinite(parsed) ? parsed : null,
    severity: severityOf(firstValue(row, ["event.severity","log.level","severity","level","risk","priority","log_level"])),
    eventType: firstValue(row, ["event.action","event.category","event.type","event_type","type","category","action","event"]),
    source: firstValue(row, ["source.ip","client.ip","source_ip","src_ip","source","client_ip","src"]),
    destination: firstValue(row, ["destination.ip","server.ip","destination_ip","dest_ip","destination","server_ip","dst"]),
    user: firstValue(row, ["user.name","user","username","user_name","account","principal"]),
    host: firstValue(row, ["host.name","agent.name","host","hostname","computer","device","agent_name"]),
    message: firstValue(row, ["message","description","event.original","log.original","process.command_line","details","reason","command"]),
    raw: row,
  };
}
function parseCsv(text: string): Record<string, unknown>[] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell.length === 0) quoted = true;
    else if (char === ",") { row.push(cell); cell = ""; }
    else if (char === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (char !== "\r") cell += char;
    if (cell.length > MAX_FIELD_CHARS) throw new Error("A CSV field exceeds the 4,000-character safety limit.");
  }
  if (quoted) throw new Error("The CSV contains an unfinished quoted field.");
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  const headers = rows.shift()?.map((h) => h.trim().replace(/^\uFEFF/,"")) ?? [];
  if (!headers.length || headers.every((h) => !h)) throw new Error("The CSV needs a header row.");
  if (headers.length > 100) throw new Error("The CSV contains too many columns (maximum 100).");
  return rows.filter((r) => r.some((v) => v.trim())).map((values) => {
    const result: Record<string, unknown> = {};
    headers.forEach((header, index) => { if (header) result[header] = values[index] ?? ""; });
    return result;
  });
}
function recordsFrom(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object" && !Array.isArray(item));
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const object = value as Record<string, unknown>;
    if (Array.isArray(object.events)) return recordsFrom(object.events);
    return [object];
  }
  throw new Error("JSON must contain an array of event objects, an events array, or one event object.");
}
function indicatorsFrom(events: SecurityEvent[]): Indicator[] {
  const found = new Map<string, Indicator>();
  const patterns: Array<[IndicatorType, RegExp]> = [
    ["IPv4", /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g],
    ["SHA-256", /\b[a-f0-9]{64}\b/gi],
    ["SHA-1", /\b[a-f0-9]{40}\b/gi],
    ["MD5", /\b[a-f0-9]{32}\b/gi],
    ["Domain", /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}\b/gi],
  ];
  for (const event of events) {
    const haystack = collectStrings(event.raw).join(" ");
    for (const [type, pattern] of patterns) {
      pattern.lastIndex = 0;
      for (const match of haystack.matchAll(pattern)) {
        const value = match[0].toLowerCase();
        const key = type + ":" + value;
        const current = found.get(key);
        if (current) { current.count++; if (!current.eventIds.includes(event.id)) current.eventIds.push(event.id); }
        else found.set(key, { value, type, count: 1, eventIds: [event.id] });
      }
    }
  }
  return [...found.values()].sort((a,b) => b.count-a.count || a.value.localeCompare(b.value)).slice(0,500);
}
export function parseSecurityEvents(input: string): ParsedInvestigation {
  if (!input.trim()) throw new Error("Paste or load sample events before parsing.");
  if (input.length > MAX_INPUT_CHARS) throw new Error("Input exceeds the 1 MB safety limit.");
  const trimmed = input.trim();
  let records: Record<string, unknown>[];
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try { records = recordsFrom(JSON.parse(trimmed) as unknown); }
    catch (cause) {
      if (cause instanceof SyntaxError && trimmed.startsWith("{") && trimmed.includes("\n")) {
        records = trimmed.split(/\r?\n/).filter(Boolean).map((line, index) => {
          try { const value: unknown = JSON.parse(line); if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(); return value as Record<string, unknown>; }
          catch { throw new Error("Invalid JSON or NDJSON on line " + (index + 1) + "."); }
        });
      } else if (cause instanceof Error && cause.message.startsWith("JSON must")) throw cause;
      else throw new Error("Could not parse JSON. Use a JSON array, an events array, or one JSON object per line.");
    }
  } else records = parseCsv(trimmed);
  if (!records.length) throw new Error("No event records were found.");
  if (records.length > MAX_EVENTS) throw new Error("Input contains more than 5,000 events. Split it into smaller investigations.");
  const events = records.map(normalise);
  return { events, indicators: indicatorsFrom(events) };
}
