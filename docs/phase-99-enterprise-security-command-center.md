# Phase 99 — Enterprise Security Command Center

## Purpose
Provide a consolidated read-only view of security posture across the company workspace control plane.

## Metrics
- Active assets and high/critical asset criticality.
- Open, critical and high vulnerabilities plus overdue remediation tasks.
- Open and P1 SOC alerts.
- Normalized event intake over the previous 24 hours.
- Enabled detection/correlation rules and active threat indicators.
- Compliance control implementation coverage.
- Pending and currently approved security exceptions.

## Posture index
The server returns a transparent internal directional index from 0 to 100. It applies capped penalties for critical vulnerabilities, P1 alerts, overdue remediation, high vulnerabilities, outstanding exceptions and mapped controls not implemented. It is not an independent security assessment, penetration test, compliance certification or proof that an organisation is secure. Missing data is not treated as evidence of safety.

## Access and boundaries
The dashboard uses an authenticated SECURITY DEFINER RPC with explicit workspace membership and role checks. It returns aggregate counts only and introduces no direct table grants or write actions. Owner, admin, security lead, analyst and auditor roles can read it.

## Deployment
Apply `202612040015_company_security_posture_command_center.sql`, deploy the frontend, then run `035_company_security_posture_command_center.sql` in staging.
