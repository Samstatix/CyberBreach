import {
  processRangeForgeJob,
  type RangeForgeCleanupResult,
  type RangeForgeCompletion,
  type RangeForgeProviderAdapter,
  type RangeForgeProviderResource,
  type RangeForgeWorkerJob,
  type RangeForgeWorkerPort,
} from "./rangeforge.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function assertEquals<T>(actual: T, expected: T, message: string): void {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(message + ": expected " + JSON.stringify(expected) + ", received " + JSON.stringify(actual));
  }
}

const templatePolicy = {
  "linux-foundations-microvm": { enabled: true, maxSessionMinutes: 30 },
};

function makeJob(overrides: Partial<RangeForgeWorkerJob> = {}): RangeForgeWorkerJob {
  return {
    jobId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    sessionId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    jobType: "provision",
    leaseToken: "a".repeat(64),
    attemptCount: 1,
    templateId: "linux-foundations-microvm",
    requestedMinutes: 20,
    providerSessionRef: null,
    ...overrides,
  };
}

class FakeProvider implements RangeForgeProviderAdapter {
  readonly providerName = "test-provider";
  readonly resources = new Map<string, RangeForgeProviderResource>();
  provisionCalls = 0;
  cleanupCalls = 0;
  failAfterCreate = false;
  failCleanup = false;
  delayMs = 0;
  lastProvision: { sessionId: string; idempotencyKey: string; templateId: string; durationMinutes: number } | null = null;
  lastCleanup: { sessionId: string; idempotencyKey: string; providerSessionRef: string | null } | null = null;

  async provisionOrFind(input: {
    sessionId: string;
    idempotencyKey: string;
    templateId: string;
    durationMinutes: number;
  }): Promise<RangeForgeProviderResource> {
    this.provisionCalls += 1;
    this.lastProvision = input;
    let resource = this.resources.get(input.idempotencyKey);
    if (!resource) {
      resource = {
        providerName: this.providerName,
        providerSessionRef: "fake-resource-" + input.idempotencyKey.slice(0, 8),
      };
      this.resources.set(input.idempotencyKey, resource);
    }
    if (this.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    }
    if (this.failAfterCreate) throw new Error("simulated provider timeout after resource creation");
    return resource;
  }

  async terminateAndVerify(input: {
    sessionId: string;
    idempotencyKey: string;
    providerSessionRef: string | null;
  }): Promise<RangeForgeCleanupResult> {
    this.cleanupCalls += 1;
    this.lastCleanup = input;
    const existing = this.resources.get(input.idempotencyKey);
    if (this.failCleanup) {
      return {
        verifiedAbsent: false,
        providerSessionRef: existing?.providerSessionRef ?? input.providerSessionRef,
      };
    }
    this.resources.delete(input.idempotencyKey);
    return {
      verifiedAbsent: !this.resources.has(input.idempotencyKey),
      providerSessionRef: existing?.providerSessionRef ?? input.providerSessionRef,
    };
  }
}

class FakePort implements RangeForgeWorkerPort {
  renewals = 0;
  completions: RangeForgeCompletion[] = [];

  async renewJobLease(): Promise<void> {
    this.renewals += 1;
  }

  async completeJob(input: RangeForgeCompletion): Promise<void> {
    this.completions.push(input);
  }
}

Deno.test("provision uses the session UUID as a stable provider idempotency key", async () => {
  const job = makeJob();
  const provider = new FakeProvider();
  const port = new FakePort();

  const outcome = await processRangeForgeJob(job, provider, port, templatePolicy, 250);

  assertEquals(outcome, "ready", "provision outcome");
  assertEquals(provider.lastProvision?.idempotencyKey, job.sessionId, "stable idempotency key");
  assertEquals(provider.resources.size, 1, "one provider resource");
  assertEquals(port.completions[0].succeeded, true, "successful completion");
});

Deno.test("repeated provisioning finds the existing resource instead of creating a duplicate", async () => {
  const job = makeJob();
  const provider = new FakeProvider();
  const port = new FakePort();

  await processRangeForgeJob(job, provider, port, templatePolicy, 250);
  const firstReference = provider.resources.get(job.sessionId)?.providerSessionRef;
  await processRangeForgeJob({ ...job, jobId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc" }, provider, port, templatePolicy, 250);

  assertEquals(provider.resources.size, 1, "idempotent provider resource count");
  assertEquals(provider.resources.get(job.sessionId)?.providerSessionRef, firstReference, "stable provider reference");
});

Deno.test("partial provisioning failure reconciles an orphan by session ID before reporting", async () => {
  const job = makeJob();
  const provider = new FakeProvider();
  const port = new FakePort();
  provider.failAfterCreate = true;

  const outcome = await processRangeForgeJob(job, provider, port, templatePolicy, 250);

  assertEquals(outcome, "cleanup_verified", "partial failure outcome");
  assertEquals(provider.resources.size, 0, "orphan resource removed");
  assertEquals(provider.lastCleanup?.idempotencyKey, job.sessionId, "cleanup operation key");
  assertEquals(port.completions[0].cleanupVerified, true, "cleanup confirmation");
  assertEquals(port.completions[0].errorCode, "provisioning_failed", "sanitised failure code");
});

Deno.test("unverified cleanup remains pending and preserves the known provider reference", async () => {
  const job = makeJob();
  const provider = new FakeProvider();
  const port = new FakePort();
  provider.failAfterCreate = true;
  provider.failCleanup = true;

  const outcome = await processRangeForgeJob(job, provider, port, templatePolicy, 250);

  assertEquals(outcome, "cleanup_pending", "unverified cleanup outcome");
  assertEquals(provider.resources.size, 1, "resource remains tracked");
  assertEquals(port.completions[0].cleanupVerified, false, "cleanup is not falsely confirmed");
  assertEquals(port.completions[0].providerSessionRef, "fake-resource-bbbbbbbb", "provider reference retained");
});

Deno.test("termination reports success only after the provider verifies absence", async () => {
  const job = makeJob({ jobType: "terminate", providerSessionRef: "fake-resource-bbbbbbbb" });
  const provider = new FakeProvider();
  const port = new FakePort();
  provider.resources.set(job.sessionId, {
    providerName: provider.providerName,
    providerSessionRef: "fake-resource-bbbbbbbb",
  });

  provider.failCleanup = true;
  const pending = await processRangeForgeJob(job, provider, port, templatePolicy, 250);
  assertEquals(pending, "cleanup_pending", "failed teardown outcome");
  assertEquals(port.completions[0].cleanupVerified, false, "failed teardown is not verified");

  provider.failCleanup = false;
  const terminated = await processRangeForgeJob(
    { ...job, jobId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd", leaseToken: "b".repeat(64) },
    provider,
    port,
    templatePolicy,
    250,
  );
  assertEquals(terminated, "terminated", "verified teardown outcome");
  assertEquals(provider.resources.size, 0, "resource absent after teardown");
  assertEquals(port.completions[1].cleanupVerified, true, "verified teardown completion");
});

Deno.test("disabled or unknown templates are never provisioned and are reconciled by operation key", async () => {
  const job = makeJob({ templateId: "unapproved-template" });
  const provider = new FakeProvider();
  const port = new FakePort();

  const outcome = await processRangeForgeJob(job, provider, port, templatePolicy, 250);

  assertEquals(outcome, "cleanup_verified", "unknown template cleanup outcome");
  assertEquals(provider.provisionCalls, 0, "provider create was not called");
  assertEquals(provider.cleanupCalls, 1, "provider reconciliation was called");
});

Deno.test("worker renews its lease while a provider operation is running", async () => {
  const job = makeJob();
  const provider = new FakeProvider();
  const port = new FakePort();
  provider.delayMs = 350;

  await processRangeForgeJob(job, provider, port, templatePolicy, 250);

  assert(port.renewals >= 1, "expected at least one worker lease heartbeat during the provider operation");
});

Deno.test("malformed lease tokens are rejected before provider operations", async () => {
  const job = makeJob({ leaseToken: "not-a-lease" });
  const provider = new FakeProvider();
  const port = new FakePort();

  let rejected = false;
  try {
    await processRangeForgeJob(job, provider, port, templatePolicy, 250);
  } catch {
    rejected = true;
  }

  assert(rejected, "malformed lease should reject");
  assertEquals(provider.provisionCalls, 0, "provider was not invoked");
});
