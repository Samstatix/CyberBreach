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

export interface RangeForgeWorkerPort {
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
}

function assertProviderName(value: string): void {
  if (typeof value !== "string" || value.trim().length < 2 || value.trim().length > 60 || CONTROL_CHARACTERS.test(value)) {
    throw new Error("Provider adapter has an invalid provider name");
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
