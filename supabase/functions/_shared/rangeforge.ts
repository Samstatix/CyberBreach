export type RangeForgeJobType = "provision" | "terminate";

export type RangeForgeWorkerJob = {
  jobId: string;
  sessionId: string;
  jobType: RangeForgeJobType;
  leaseToken: string;
  attemptCount: number;
  templateId: string;
  requestedMinutes: number;
  providerSessionRef: string | null;
};

export type RangeForgeTemplatePolicy = {
  enabled: boolean;
  maxSessionMinutes: number;
};

export type RangeForgeProviderResource = {
  providerName: string;
  providerSessionRef: string;
};

export type RangeForgeCleanupResult = {
  verifiedAbsent: boolean;
  providerSessionRef?: string | null;
};

export type RangeForgeCompletion = {
  jobId: string;
  leaseToken: string;
  succeeded: boolean;
  providerName?: string;
  providerSessionRef?: string | null;
  cleanupVerified: boolean;
  errorCode?: "provisioning_failed" | "cleanup_failed" | "worker_unavailable" | "resource_limit" | "lease_expired";
};

export interface RangeForgeProviderAdapter {
  readonly providerName: string;
  healthCheck(): Promise<boolean>;
  provisionOrFind(input: {
    sessionId: string;
    idempotencyKey: string;
    templateId: string;
    durationMinutes: number;
  }): Promise<RangeForgeProviderResource>;
  terminateAndVerify(input: {
    sessionId: string;
    idempotencyKey: string;
    providerSessionRef: string | null;
  }): Promise<RangeForgeCleanupResult>;
}

export interface RangeForgeRpcClient {
  rpc(
    functionName: string,
    args?: Record<string, unknown>,
  ): Promise<{ data: unknown; error: unknown | null }>;
}

export interface RangeForgeWorkerPort {
  heartbeat(input: {
    workerId: string;
    workerName: string;
    providerName: string;
    ready: boolean;
  }): Promise<void>;
  claimJobs(input: { limit: number; leaseSeconds: number }): Promise<RangeForgeWorkerJob[]>;
  renewJobLease(input: {
    jobId: string;
    leaseToken: string;
    leaseSeconds: number;
  }): Promise<void>;
  completeJob(input: RangeForgeCompletion): Promise<void>;
}

export type RangeForgeJobOutcome = "ready" | "cleanup_verified" | "cleanup_pending" | "terminated";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LEASE_PATTERN = /^[0-9a-f]{64}$/;
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/;

function assertWorkerJob(job: RangeForgeWorkerJob): void {
  if (!UUID_PATTERN.test(job.jobId) || !UUID_PATTERN.test(job.sessionId)) {
    throw new Error("Invalid RangeForge job identity");
  }
  if (!LEASE_PATTERN.test(job.leaseToken)) {
    throw new Error("Invalid RangeForge worker lease token");
  }
  if (job.jobType !== "provision" && job.jobType !== "terminate") {
    throw new Error("Unsupported RangeForge job type");
  }
  if (!Number.isInteger(job.attemptCount) || job.attemptCount < 1 || job.attemptCount > 10) {
    throw new Error("Invalid RangeForge attempt count");
  }
  if (!Number.isInteger(job.requestedMinutes) || job.requestedMinutes < 1 || job.requestedMinutes > 60) {
    throw new Error("Invalid RangeForge requested duration");
  }
}

function assertProviderName(value: string): void {
  if (typeof value !== "string" || value.trim().length < 2 || value.trim().length > 60 || CONTROL_CHARACTERS.test(value)) {
    throw new Error("Provider adapter has an invalid provider name");
  }
}

function assertWorkerIdentity(workerId: string, workerName: string): void {
  if (!UUID_PATTERN.test(workerId)
      || workerName.trim().length < 3
      || workerName.trim().length > 80
      || CONTROL_CHARACTERS.test(workerName)) {
    throw new Error("Invalid RangeForge worker identity");
  }
}

function safeProviderReference(value: string | null | undefined): string | null {
  if (value == null) return null;
  if (typeof value !== "string" || !value.trim() || value.length > 200 || CONTROL_CHARACTERS.test(value)) {
    return null;
  }
  return value;
}

function normalizeCleanupResult(value: unknown, fallbackReference: string | null): RangeForgeCleanupResult {
  if (!value || typeof value !== "object") {
    return { verifiedAbsent: false, providerSessionRef: fallbackReference };
  }
  const result = value as Partial<RangeForgeCleanupResult>;
  if (typeof result.verifiedAbsent !== "boolean") {
    return { verifiedAbsent: false, providerSessionRef: fallbackReference };
  }
  return {
    verifiedAbsent: result.verifiedAbsent,
    providerSessionRef: safeProviderReference(result.providerSessionRef) ?? fallbackReference,
  };
}

function parseClaimedJob(value: unknown): RangeForgeWorkerJob {
  if (!value || typeof value !== "object") {
    throw new Error("RangeForge worker returned a malformed job");
  }
  const row = value as Record<string, unknown>;
  if (row.job_type !== "provision" && row.job_type !== "terminate") {
    throw new Error("RangeForge worker returned an unsupported job type");
  }
  const job: RangeForgeWorkerJob = {
    jobId: typeof row.job_id === "string" ? row.job_id : "",
    sessionId: typeof row.session_id === "string" ? row.session_id : "",
    jobType: row.job_type,
    leaseToken: typeof row.lease_token === "string" ? row.lease_token : "",
    attemptCount: typeof row.attempt_count === "number" ? row.attempt_count : Number.NaN,
    templateId: typeof row.template_id === "string" ? row.template_id : "",
    requestedMinutes: typeof row.requested_minutes === "number" ? row.requested_minutes : Number.NaN,
    providerSessionRef: typeof row.provider_session_ref === "string"
      ? safeProviderReference(row.provider_session_ref)
      : null,
  };
  assertWorkerJob(job);
  return job;
}

async function invokeRpc(client: RangeForgeRpcClient, functionName: string, args: Record<string, unknown>): Promise<unknown> {
  const result = await client.rpc(functionName, args);
  if (result.error) {
    throw new Error("RangeForge worker RPC failed: " + functionName);
  }
  return result.data;
}

export class SupabaseRangeForgeWorkerPort implements RangeForgeWorkerPort {
  constructor(private readonly client: RangeForgeRpcClient) {}

  async heartbeat(input: {
    workerId: string;
    workerName: string;
    providerName: string;
    ready: boolean;
  }): Promise<void> {
    assertWorkerIdentity(input.workerId, input.workerName);
    assertProviderName(input.providerName);
    await invokeRpc(this.client, "rangeforge_worker_heartbeat", {
      p_worker_id: input.workerId,
      p_worker_name: input.workerName,
      p_provider_name: input.providerName,
      p_ready: input.ready,
    });
  }

  async claimJobs(input: { limit: number; leaseSeconds: number }): Promise<RangeForgeWorkerJob[]> {
    if (!Number.isInteger(input.limit) || input.limit < 1 || input.limit > 10
        || !Number.isInteger(input.leaseSeconds) || input.leaseSeconds < 30 || input.leaseSeconds > 300) {
      throw new Error("Invalid RangeForge claim limits");
    }
    const data = await invokeRpc(this.client, "rangeforge_claim_jobs", {
      p_limit: input.limit,
      p_lease_seconds: input.leaseSeconds,
    });
    if (!Array.isArray(data)) {
      throw new Error("RangeForge worker returned an invalid job batch");
    }
    return data.map(parseClaimedJob);
  }

  async renewJobLease(input: { jobId: string; leaseToken: string; leaseSeconds: number }): Promise<void> {
    if (!UUID_PATTERN.test(input.jobId) || !LEASE_PATTERN.test(input.leaseToken)
        || !Number.isInteger(input.leaseSeconds) || input.leaseSeconds < 30 || input.leaseSeconds > 300) {
      throw new Error("Invalid RangeForge lease renewal");
    }
    await invokeRpc(this.client, "rangeforge_renew_job_lease", {
      p_job_id: input.jobId,
      p_lease_token: input.leaseToken,
      p_lease_seconds: input.leaseSeconds,
    });
  }

  async completeJob(input: RangeForgeCompletion): Promise<void> {
    if (!UUID_PATTERN.test(input.jobId) || !LEASE_PATTERN.test(input.leaseToken)) {
      throw new Error("Invalid RangeForge job completion identity");
    }
    await invokeRpc(this.client, "rangeforge_complete_job", {
      p_job_id: input.jobId,
      p_lease_token: input.leaseToken,
      p_succeeded: input.succeeded,
      p_provider_name: input.providerName ?? null,
      p_provider_session_ref: safeProviderReference(input.providerSessionRef),
      p_cleanup_verified: input.cleanupVerified,
      p_error_code: input.errorCode ?? null,
    });
  }
}

async function withLeaseHeartbeat<T>(
  job: RangeForgeWorkerJob,
  port: RangeForgeWorkerPort,
  operation: () => Promise<T>,
  intervalMs: number,
): Promise<T> {
  if (!Number.isInteger(intervalMs) || intervalMs < 250 || intervalMs > 60_000) {
    throw new Error("Invalid RangeForge lease heartbeat interval");
  }

  let pending: Promise<void> | null = null;
  let heartbeatFailure: unknown = null;
  const timer = setInterval(() => {
    if (pending) return;
    pending = port.renewJobLease({
      jobId: job.jobId,
      leaseToken: job.leaseToken,
      leaseSeconds: 120,
    }).catch((error: unknown) => {
      heartbeatFailure = error;
    }).finally(() => {
      pending = null;
    });
  }, intervalMs);

  try {
    const result = await operation();
    if (pending) await pending;
    if (heartbeatFailure) throw new Error("RangeForge worker lease heartbeat failed");
    return result;
  } finally {
    clearInterval(timer);
    if (pending) await pending;
  }
}

async function reconcileFailedProvision(
  job: RangeForgeWorkerJob,
  provider: RangeForgeProviderAdapter,
  port: RangeForgeWorkerPort,
  knownReference: string | null,
  intervalMs: number,
): Promise<RangeForgeJobOutcome> {
  let cleanup: RangeForgeCleanupResult = { verifiedAbsent: false };
  try {
    const result = await withLeaseHeartbeat(job, port, () => provider.terminateAndVerify({
      sessionId: job.sessionId,
      idempotencyKey: job.sessionId,
      providerSessionRef: knownReference ?? job.providerSessionRef,
    }), intervalMs);
    cleanup = normalizeCleanupResult(result, knownReference ?? job.providerSessionRef);
  } catch {
    cleanup = { verifiedAbsent: false, providerSessionRef: knownReference ?? job.providerSessionRef };
  }

  const cleanupReference = safeProviderReference(cleanup.providerSessionRef) ?? knownReference ?? job.providerSessionRef;
  await port.completeJob({
    jobId: job.jobId,
    leaseToken: job.leaseToken,
    succeeded: false,
    providerName: provider.providerName,
    providerSessionRef: cleanupReference,
    cleanupVerified: cleanup.verifiedAbsent === true,
    errorCode: cleanup.verifiedAbsent ? "provisioning_failed" : "cleanup_failed",
  });

  return cleanup.verifiedAbsent ? "cleanup_verified" : "cleanup_pending";
}

export async function processRangeForgeJob(
  job: RangeForgeWorkerJob,
  provider: RangeForgeProviderAdapter,
  port: RangeForgeWorkerPort,
  templates: Readonly<Record<string, RangeForgeTemplatePolicy>>,
  heartbeatIntervalMs = 30_000,
): Promise<RangeForgeJobOutcome> {
  assertWorkerJob(job);
  assertProviderName(provider.providerName);

  if (job.jobType === "provision") {
    const policy = templates[job.templateId];
    if (!policy || !policy.enabled || !Number.isInteger(job.requestedMinutes)
      || job.requestedMinutes < 1 || job.requestedMinutes > policy.maxSessionMinutes) {
      return await reconcileFailedProvision(job, provider, port, null, heartbeatIntervalMs);
    }

    let resource: RangeForgeProviderResource;
    try {
      resource = await withLeaseHeartbeat(job, port, () => provider.provisionOrFind({
        sessionId: job.sessionId,
        idempotencyKey: job.sessionId,
        templateId: job.templateId,
        durationMinutes: job.requestedMinutes,
      }), heartbeatIntervalMs);
    } catch {
      return await reconcileFailedProvision(job, provider, port, null, heartbeatIntervalMs);
    }

    if (!resource || typeof resource !== "object"
      || resource.providerName !== provider.providerName
      || !safeProviderReference(resource.providerSessionRef)) {
      return await reconcileFailedProvision(
        job,
        provider,
        port,
        safeProviderReference(resource?.providerSessionRef),
        heartbeatIntervalMs,
      );
    }

    await port.completeJob({
      jobId: job.jobId,
      leaseToken: job.leaseToken,
      succeeded: true,
      providerName: provider.providerName,
      providerSessionRef: resource.providerSessionRef,
      cleanupVerified: false,
    });
    return "ready";
  }

  let cleanup: RangeForgeCleanupResult;
  try {
    const result = await withLeaseHeartbeat(job, port, () => provider.terminateAndVerify({
      sessionId: job.sessionId,
      idempotencyKey: job.sessionId,
      providerSessionRef: safeProviderReference(job.providerSessionRef),
    }), heartbeatIntervalMs);
    cleanup = normalizeCleanupResult(result, job.providerSessionRef);
  } catch {
    cleanup = { verifiedAbsent: false, providerSessionRef: job.providerSessionRef };
  }

  const verified = cleanup.verifiedAbsent === true;
  await port.completeJob({
    jobId: job.jobId,
    leaseToken: job.leaseToken,
    succeeded: verified,
    providerName: provider.providerName,
    providerSessionRef: safeProviderReference(cleanup.providerSessionRef) ?? job.providerSessionRef,
    cleanupVerified: verified,
    errorCode: verified ? undefined : "cleanup_failed",
  });
  return verified ? "terminated" : "cleanup_pending";
}

export async function runRangeForgeWorkerBatch(
  input: {
    workerId: string;
    workerName: string;
    limit?: number;
    leaseSeconds?: number;
    heartbeatIntervalMs?: number;
  },
  provider: RangeForgeProviderAdapter,
  port: RangeForgeWorkerPort,
  templates: Readonly<Record<string, RangeForgeTemplatePolicy>>,
): Promise<RangeForgeJobOutcome[]> {
  assertWorkerIdentity(input.workerId, input.workerName);
  assertProviderName(provider.providerName);

  const limit = input.limit ?? 5;
  const leaseSeconds = input.leaseSeconds ?? 120;
  if (!Number.isInteger(limit) || limit < 1 || limit > 10
      || !Number.isInteger(leaseSeconds) || leaseSeconds < 30 || leaseSeconds > 300) {
    throw new Error("Invalid RangeForge worker batch limits");
  }

  const healthy = await provider.healthCheck().catch(() => false);
  await port.heartbeat({
    workerId: input.workerId,
    workerName: input.workerName,
    providerName: provider.providerName,
    ready: healthy,
  });

  if (!healthy) return [];

  const jobs = await port.claimJobs({ limit, leaseSeconds });
  const heartbeatIntervalMs = input.heartbeatIntervalMs ?? 30_000;

  return await Promise.all(
    jobs.map((job) => processRangeForgeJob(job, provider, port, templates, heartbeatIntervalMs)),
  );
}
