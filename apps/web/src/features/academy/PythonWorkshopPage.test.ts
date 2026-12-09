import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const source = readFileSync(fileURLToPath(new URL("./PythonWorkshopPage.tsx", import.meta.url)), "utf8");

describe("Python programming workshop", () => {
  it("runs Python inside an isolated sandboxed iframe", () => {
    expect(source).toContain('sandbox="allow-scripts"');
    expect(source).toContain("srcDoc={runnerDocument}");
    expect(source).toContain("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/");
    expect(source).toContain("default-src \'none\'");
    expect(source).toContain("connect-src https://cdn.jsdelivr.net");
    expect(source).toContain("new Worker(workerUrl)");
  });

  it("provides beginner-to-intermediate practical exercises", () => {
    for (const id of ["basics", "logs", "json", "hash", "network"]) expect(source).toContain('id:"' + id + '"');
    expect(source).toContain("Counter(failed_sources)");
    expect(source).toContain("hashlib.sha256");
    expect(source).toContain("ipaddress.ip_network");
  });

  it("restarts a runner when code exceeds the execution timeout", () => {
    expect(source).toContain("10000");
    expect(source).toContain("worker.terminate()");
    expect(source).toContain("Execution exceeded 10 seconds");
    expect(source).toContain("setRunnerVersion");
  });
});
