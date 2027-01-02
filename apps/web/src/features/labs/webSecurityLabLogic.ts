/**
 * Fixed-data web-security teaching simulations.
 * No SQL engine, HTTP server, browser DOM injection or external target is used.
 */
export type WebRequestMode = "vulnerable" | "secure";
export type WebRequestResult = { status: 200 | 403 | 404; statusText: string; body: Record<string, string> };

export function simulateWebRequest(method: string, path: string, sessionUser: string, mode: WebRequestMode): WebRequestResult {
  if (method.toUpperCase() !== "GET") return { status: 404, statusText: "NOT FOUND", body: { error: "This training route only supports GET." } };
  if (!sessionUser.trim()) return { status: 403, statusText: "FORBIDDEN", body: { error: "Sign-in required." } };
  if (path === "/api/profile") return { status: 200, statusText: "OK", body: { user: sessionUser, role: sessionUser === "maya" ? "analyst" : "member" } };
  const invoice = path.match(/^\/api\/invoices\/(INV-101|INV-204|INV-999)$/);
  if (!invoice) return { status: 404, statusText: "NOT FOUND", body: { error: "Training route not found." } };
  const records: Record<string, { owner: string; amount: string }> = {
    "INV-101": { owner: "maya", amount: "84" },
    "INV-204": { owner: "ravi", amount: "215" },
  };
  const record = records[invoice[1]];
  if (!record) return { status: 404, statusText: "NOT FOUND", body: { error: "Invoice not found." } };
  if (mode === "secure" && record.owner !== sessionUser) {
    return { status: 403, statusText: "FORBIDDEN", body: { error: "Object-level authorization denied this invoice." } };
  }
  return { status: 200, statusText: "OK", body: { invoice: invoice[1], owner: record.owner, amount: record.amount } };
}

export type SqlLoginResult = { authenticated: boolean; principal: string; explanation: string };
export function simulateSqlLogin(username: string, password: string, mode: WebRequestMode): SqlLoginResult {
  const injectionPattern = /'\s*or\s*'1'\s*=\s*'1/i;
  if (mode === "vulnerable" && injectionPattern.test(username)) {
    return { authenticated: true, principal: "admin", explanation: "The toy vulnerable query treats the supplied condition as SQL syntax. No database is contacted." };
  }
  if (username === "maya" && password === "training-only-password") {
    return { authenticated: true, principal: "maya", explanation: "The fixed training account matched." };
  }
  return { authenticated: false, principal: "anonymous", explanation: mode === "secure" ? "The parameterized-query simulation treats the entire input as data, not executable SQL." : "The fixed training account did not match." };
}

export type CookieFlags = { httpOnly: boolean; secure: boolean; sameSite: "Strict" | "Lax" | "None" };
export function assessSessionCookie(flags: CookieFlags): string[] {
  const findings: string[] = [];
  if (!flags.httpOnly) findings.push("HttpOnly is missing: client-side scripts can read the session cookie.");
  if (!flags.secure) findings.push("Secure is missing: the cookie is not restricted to HTTPS by this flag.");
  if (flags.sameSite === "None" && !flags.secure) findings.push("SameSite=None requires Secure in modern browsers.");
  if (flags.sameSite === "None") findings.push("SameSite=None permits cross-site cookie sending; use it only when the design requires it.");
  return findings.length ? findings : ["The selected baseline includes HttpOnly, Secure and SameSite protection."];
}

export function escapeHtmlForDisplay(input: string): string {
  return input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
