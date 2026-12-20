import type { DatasetInvestigation } from "./datasetInvestigationData";
import type { EvidenceEvent } from "./investigationEngine";

export type IntegrityStatus = "verified" | "mismatch" | "unavailable" | "invalid_manifest";
export type ArtifactIntegrity = {
  name: string;
  expectedSha256: string;
  actualSha256: string | null;
  status: IntegrityStatus;
  eventCount: number;
};
export type ProvenanceReport = {
  artifacts: ArtifactIntegrity[];
  summary: {
    totalArtifacts: number;
    verified: number;
    mismatched: number;
    unavailable: number;
    invalidManifest: number;
    events: number;
    representedSources: number;
  };
  interpretation: string[];
};

const SHA256 = /^[a-f0-9]{64}$/i;

/** Verify bundled artifact bytes against their declared SHA-256 values.
 * This proves byte consistency with the manifest, not who collected the data,
 * whether the source system was trustworthy, or whether records are complete.
 */
export async function verifyEvidenceProvenance(
  lab: DatasetInvestigation,
  events: EvidenceEvent[],
  digest: (bytes: Uint8Array) => Promise<string> = defaultDigest
): Promise<ProvenanceReport> {
  const artifacts: ArtifactIntegrity[] = [];
  for (const file of lab.evidence) {
    const eventCount = events.filter(event => event.source === file.name).length;
    if (!SHA256.test(file.sha256)) {
      artifacts.push({ name: file.name, expectedSha256: file.sha256, actualSha256: null, status: "invalid_manifest", eventCount });
      continue;
    }
    try {
      const actualSha256 = (await digest(new TextEncoder().encode(file.content))).toLowerCase();
      artifacts.push({
        name: file.name, expectedSha256: file.sha256, actualSha256,
        status: actualSha256 === file.sha256.toLowerCase() ? "verified" : "mismatch",
        eventCount
      });
    } catch {
      artifacts.push({ name: file.name, expectedSha256: file.sha256, actualSha256: null, status: "unavailable", eventCount });
    }
  }
  const count = (status: IntegrityStatus) => artifacts.filter(item => item.status === status).length;
  const summary = {
    totalArtifacts: artifacts.length,
    verified: count("verified"),
    mismatched: count("mismatch"),
    unavailable: count("unavailable"),
    invalidManifest: count("invalid_manifest"),
    events: events.length,
    representedSources: new Set(events.map(event => event.source)).size
  };
  const interpretation = [
    "A verified SHA-256 digest confirms that the bundled file bytes match the digest declared in this package.",
    "A matching digest does not authenticate the original collector, source system, timestamp accuracy or chain of custody.",
    "Different filenames do not prove independent collection; sources may share an upstream system or process.",
    "Missing records, logging gaps, clock drift and selective collection cannot be ruled out by hash verification.",
    "Analyst confidence is a separate judgement and must not be calculated from file integrity alone."
  ];
  return { artifacts, summary, interpretation };
}

async function defaultDigest(bytes: Uint8Array): Promise<string> {
  if (!globalThis.crypto?.subtle) throw new Error("Web Crypto SHA-256 is unavailable in this context");
  const ownedBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(ownedBuffer).set(bytes);
  const hash = await globalThis.crypto.subtle.digest("SHA-256", ownedBuffer);
  return [...new Uint8Array(hash)].map(value => value.toString(16).padStart(2, "0")).join("");
}
