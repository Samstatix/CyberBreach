# Phase 74 — Cloud Identity & IAM Security Foundations

## Learning goal
Teach cloud identity governance, role-based access control, conditional access context, guest access review, application consent and workload identity lifecycle.

## Learning workflow
1. Overview: understand the fictional Northwind Cloud training tenant.
2. Identities: review human, guest and workload identities, role assignments, MFA and device posture.
3. Access simulator: evaluate a request using identity, role, action, MFA, device compliance, authentication method and sign-in risk.
4. Audit log: review synthetic sign-in, role assignment, guest invitation, consent and credential lifecycle events.
5. Findings: prioritise privileged access, guest governance, application consent and workload credential issues.
6. Report: generate a cloud identity security review.

## Policy model
The browser simulator demonstrates a simplified RBAC and conditional-access model. It is not a complete Microsoft Entra ID, AWS IAM or cloud provider policy engine. Real access decisions can involve resource policies, role inheritance, token claims, device state, location, risk engines, session controls and provider-specific evaluation order.

## Safety
The lab is a browser-only simulation. No real Microsoft Entra ID tenant, AWS account, cloud identity provider, application or audit source is accessed or modified. All identities, roles and events are fictional.

## Assessment
Unit tests validate identity risk summaries, privileged-role selection, allow and deny decisions, MFA, device posture, legacy authentication, sign-in risk, guest restrictions and identity validation.
