import test from "node:test";
import assert from "node:assert/strict";
import { findPublicBuildLeaks } from "./check-public-build.mjs";

test("public build scanner rejects private infrastructure key references", () => {
  for (const value of ["SUPABASE_SERVICE_ROLE_KEY=secret", "CYRO_OLLAMA_API_KEY=secret", "DATABASE_URL=postgres://private", "AWS_SECRET_ACCESS_KEY=secret"]) {
    assert.ok(findPublicBuildLeaks(value).length > 0, "Expected leak detection for " + value.split("=")[0]);
  }
});

test("public build scanner rejects credential material", () => {
  assert.ok(findPublicBuildLeaks("-----BEGIN RSA PRIVATE KEY-----").length > 0);
  assert.ok(findPublicBuildLeaks("ghp_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789").length > 0);
  assert.ok(findPublicBuildLeaks("sb_secret_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789").length > 0);
});

test("public build scanner permits public client configuration names and ordinary metadata", () => {
  assert.deepEqual(findPublicBuildLeaks("VITE_SUPABASE_URL=https://example.supabase.co; CyberBreach public learning portal"), []);
});
