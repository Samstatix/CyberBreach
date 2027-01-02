/**
 * Phase 38 web/API assessment exercises use deterministic, fictional fixtures.
 * All routes and records are allow-listed local simulations; no HTTP requests are made.
 */
export type TrainingPrincipal = { id: string; role: "guest" | "user" | "support" | "admin" };
export const apiPrincipals: TrainingPrincipal[] = [
  { id: "guest", role: "guest" }, { id: "user-101", role: "user" },
  { id: "user-202", role: "user" }, { id: "support-1", role: "support" },
  { id: "admin-1", role: "admin" },
];
export const apiInvoices = [
  { id: "INV-1001", owner: "user-101", amount: 125, status: "paid" },
  { id: "INV-1002", owner: "user-202", amount: 980, status: "pending" },
];
export function simulateApiRequest(path: string, principalId: string, secure: boolean) {
  const principal = apiPrincipals.find(item => item.id === principalId);
  if (!principal) return { status: 401, message: "Unknown training identity." };
  if (path === "/api/profile") {
    if (principal.role === "guest") return { status: 401, message: "Authentication required." };
    return { status: 200, message: `Profile returned for ${principal.id}.` };
  }
  const invoiceMatch = /^\/api\/invoices\/(INV-1001|INV-1002)$/.exec(path);
  if (invoiceMatch) {
    if (principal.role === "guest") return { status: 401, message: "Authentication required." };
    const invoice = apiInvoices.find(item => item.id === invoiceMatch[1])!;
    const authorized = !secure || principal.role === "admin" || principal.role === "support" || invoice.owner === principal.id;
    return authorized
      ? { status: 200, message: `Invoice ${invoice.id}: ${invoice.status}, amount ${invoice.amount}.` }
      : { status: 403, message: "Access denied: this invoice belongs to another user." };
  }
  return { status: 404, message: "Route not found in the training API allow-list." };
}

export type ProfileRecord = { displayName: string; email: string; role: "user" | "admin"; creditLimit: number };
export function simulateMassAssignment(input: Record<string, unknown>, secure: boolean): ProfileRecord {
  const current: ProfileRecord = { displayName: "Taylor", email: "taylor@example.test", role: "user", creditLimit: 100 };
  const allowed = ["displayName", "email"];
  const fields = secure ? allowed : Object.keys(current);
  for (const key of fields) {
    if (typeof input[key] === "string" && (key === "displayName" || key === "email")) current[key] = input[key] as never;
    if (key === "role" && (input[key] === "user" || input[key] === "admin")) current.role = input[key];
    if (key === "creditLimit" && typeof input[key] === "number" && Number.isFinite(input[key])) current.creditLimit = input[key];
  }
  return current;
}

export function evaluateRateLimit(requestCount: number, limit: number, windowSeconds: number) {
  const count = Math.max(0, Math.floor(requestCount));
  const threshold = Math.max(1, Math.floor(limit));
  const window = Math.max(1, Math.floor(windowSeconds));
  return { allowed: count <= threshold, remaining: Math.max(0, threshold - count), retryAfterSeconds: count > threshold ? window : 0, message: count > threshold ? `Rate limit exceeded. Retry after ${window} seconds.` : `${threshold - count} requests remain in this window.` };
}

export function evaluateUrlFetch(host: string, secure: boolean) {
  const normalized = host.trim().toLowerCase().replace(/\.$/, "");
  const allowedHosts = ["docs.training.test", "status.training.test"];
  const blockedRanges = ["127.", "10.", "192.168.", "169.254."];
  const looksPrivate = blockedRanges.some(prefix => normalized.startsWith(prefix)) || normalized === "localhost" || normalized.endsWith(".internal");
  const allowed = secure ? allowedHosts.includes(normalized) && !looksPrivate : !normalized.includes(" ");
  return { allowed, message: allowed ? "The training fetch policy accepts this host." : "The training fetch policy blocks this host. Validate schemes, resolve DNS safely, block private and link-local ranges, and re-check redirects." };
}

export function evaluateCors(origin: string, allowedOrigins: string[]) {
  const accepted = allowedOrigins.includes(origin);
  return { allowed: accepted, header: accepted ? origin : "no Access-Control-Allow-Origin header", message: accepted ? "Exact origin match. Credentials should only be enabled for explicitly trusted origins." : "Origin is not allow-listed. Do not reflect arbitrary Origin headers." };
}
