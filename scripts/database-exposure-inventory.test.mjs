import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sql = await readFile(new URL("../supabase/verification/032_database_exposure_inventory.sql", import.meta.url), "utf8");

test("database inventory covers public schema and relation grants", () => {
  assert.match(sql, /has_schema_privilege/);
  assert.match(sql, /has_table_privilege\('anon'/);
  assert.match(sql, /has_table_privilege\('authenticated'/);
  assert.match(sql, /information_schema\.column_privileges/);
});

test("database inventory covers RLS policies and security definer search paths", () => {
  assert.match(sql, /from pg_policies/);
  assert.match(sql, /p\.prosecdef/);
  assert.match(sql, /has_fixed_search_path/);
  assert.match(sql, /has_function_privilege\('anon'/);
  assert.match(sql, /has_function_privilege\('authenticated'/);
});

test("database inventory includes views and sequences and warns against public disclosure", () => {
  assert.match(sql, /security_invoker/);
  assert.match(sql, /has_sequence_privilege/);
  assert.match(sql, /do not publish it/i);
  assert.match(sql, /Diagnostic only, not an automatic pass\/fail certification/i);
});
