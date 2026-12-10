import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { isAllowedBrowserOrigin, readBoundedJson, securityHeaders } from "./security.ts";

Deno.test("browser origin must exactly match configured origin", () => {
  assertEquals(isAllowedBrowserOrigin("https://cyberbreach.example", "https://cyberbreach.example"), true);
  assertEquals(isAllowedBrowserOrigin("https://evil.example", "https://cyberbreach.example"), false);
  assertEquals(isAllowedBrowserOrigin("https://cyberbreach.example.evil", "https://cyberbreach.example"), false);
  assertEquals(isAllowedBrowserOrigin(null, "https://cyberbreach.example"), true);
  assertEquals(isAllowedBrowserOrigin("https://cyberbreach.example", ""), false);
});

Deno.test("response headers prevent caching and MIME sniffing", () => {
  const headers = securityHeaders("https://cyberbreach.example", "https://cyberbreach.example");
  assertEquals(headers.get("Cache-Control"), "no-store, max-age=0");
  assertEquals(headers.get("X-Content-Type-Options"), "nosniff");
  assertEquals(headers.get("Access-Control-Allow-Origin"), "https://cyberbreach.example");
  assertEquals(headers.get("Vary"), "Origin");
});

Deno.test("response never grants CORS to a mismatched origin", () => {
  const headers = securityHeaders("https://attacker.example", "https://cyberbreach.example");
  assertEquals(headers.get("Access-Control-Allow-Origin"), null);
});

Deno.test("bounded JSON reader accepts a small valid payload", async () => {
  const request = new Request("https://edge.example", { method: "POST", body: JSON.stringify({ message: "hello" }) });
  const result = await readBoundedJson(request, 100);
  assertEquals(result.ok, true);
});

Deno.test("bounded JSON reader rejects oversized declared content", async () => {
  const request = new Request("https://edge.example", { method: "POST", headers: { "Content-Length": "500" }, body: "{}" });
  const result = await readBoundedJson(request, 100);
  assertEquals(result.ok, false);
  if (!result.ok) assertEquals(result.status, 413);
});

Deno.test("bounded JSON reader rejects oversized chunked content without content-length", async () => {
  const request = new Request("https://edge.example", { method: "POST", body: "x".repeat(200) });
  const result = await readBoundedJson(request, 100);
  assertEquals(result.ok, false);
  if (!result.ok) assertEquals(result.status, 413);
});

Deno.test("bounded JSON reader rejects invalid JSON", async () => {
  const request = new Request("https://edge.example", { method: "POST", body: "{broken" });
  const result = await readBoundedJson(request, 100);
  assertEquals(result.ok, false);
  if (!result.ok) assertEquals(result.status, 400);
});
