/**
 * Deterministic helpers for the browser-only Linux training simulator.
 * These functions operate exclusively on bundled synthetic evidence.
 */
export function findSimulatedMatches(lines: string[], literal: string): string[] {
  if (!literal || literal.startsWith("-")) return [];
  return lines.filter((line) => line.includes(literal));
}

const DNS_RECORDS: Record<string, string[]> = {
  "portal.training.test": [";; ANSWER SECTION:", "portal.training.test. 300 IN A 192.0.2.80"],
  "api.training.test": [
    ";; ANSWER SECTION:",
    "api.training.test. 300 IN CNAME edge.training.test.",
    "edge.training.test. 300 IN A 192.0.2.81",
  ],
  "edge.training.test": [";; ANSWER SECTION:", "edge.training.test. 300 IN A 192.0.2.81"],
};

export function getSimulatedDnsAnswer(hostname: string): string[] {
  const normalized = hostname.trim().toLowerCase();
  return DNS_RECORDS[normalized] ?? [";; status: NXDOMAIN", ";; no answer for " + normalized];
}
