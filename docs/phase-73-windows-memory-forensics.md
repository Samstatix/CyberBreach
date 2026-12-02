# Phase 73 — Windows Memory Forensics & Volatile Evidence Triage

## Learning goal
Teach learners to interpret a fictional Windows memory snapshot through process lineage, network connection metadata, loaded-module inventory and evidence limitations.

## Learning workflow
1. Overview: inspect the synthetic snapshot metadata and acquisition limitations.
2. Processes: filter process records and reconstruct parent-child lineage.
3. Network: correlate connection records with process identifiers.
4. Modules: review publisher and signature metadata.
5. Findings: assess five triage leads and recommended corroboration steps.
6. Report: generate a concise memory triage handover.

## Safety
The browser simulation does not acquire, parse, write or analyse a real memory image. All process, connection, module, host and user records are fictional. Documentation-reserved IP addresses are used in the synthetic case.

## Integrity note
The SIM-MEM checksum is an illustrative training label, not a cryptographic digest. Real memory forensics requires a validated acquisition method, integrity verification, tool-version records and a documented chain of custody.

## Assessment
Unit tests validate process filtering, risk-only views, process lineage, connection-to-process correlation, finding severity and process identifier validation.
