# First 100 Browser-First Lab Blueprints

These are proposed blueprints, not implemented or counted as published labs. Each must receive unique evidence, a rubric, answer validation, safety review and integration before it counts.

## Web and API security — 20
1. Identify broken object-level authorization from synthetic API responses.
2. Compare role-based access policies and find unintended privilege.
3. Trace reflected XSS in a toy HTML snippet.
4. Identify unsafe output encoding in a template.
5. Choose a parameterized fix for a toy SQL query.
6. Distinguish authentication from authorization in an API sequence.
7. Find a session invalidation flaw in a mock login/logout trace.
8. Review password-reset token lifecycle in a synthetic event log.
9. Identify insecure direct object reference in mock requests.
10. Find missing rate limiting in synthetic request telemetry.
11. Identify unsafe file-upload validation policy.
12. Review a CORS policy for excessive trust.
13. Trace a CSRF scenario and select mitigation.
14. Identify SSRF risk from code review; no live network requests.
15. Identify unsafe deserialization in a toy code sample.
16. Review JWT validation requirements in a mock configuration.
17. Identify mass-assignment risk in a synthetic API.
18. Review GraphQL field-level authorization from a mock schema.
19. Find information disclosure in synthetic error messages.
20. Select secure headers for a mock deployment.

## Network and packet analysis — 15
21. Reconstruct DNS resolution from synthetic logs.
22. Identify beacon-like periodicity in a synthetic flow table.
23. Classify suspicious outbound connections from a PCAP summary.
24. Distinguish scanning from normal service discovery using flow metadata.
25. Reconstruct an HTTP request/response sequence.
26. Identify a TLS certificate anomaly from a mock handshake report.
27. Correlate DNS, proxy and firewall events for one host.
28. Find possible exfiltration indicators in synthetic byte-count trends.
29. Explain why one high-volume flow is not proof of exfiltration.
30. Identify lateral-movement clues in east-west traffic summaries.
31. Compare benign and suspicious DNS patterns.
32. Build a basic network detection from synthetic flow features.
33. Find the first affected host in an incident timeline.
34. Distinguish false positives from confirmed indicators.
35. Write a concise network incident summary with evidence citations.

## Digital forensics — 15
36. Build a timeline from synthetic filesystem metadata.
37. Identify browser download evidence in a mock history extract.
38. Correlate email headers and delivery timestamps.
39. Identify a persistence clue in a synthetic startup inventory.
40. Reconstruct USB activity from mock event logs.
41. Find inconsistencies in a synthetic document metadata set.
42. Identify relevant artifacts in a mock browser profile.
43. Correlate login events with file access timestamps.
44. Separate system-generated events from user actions.
45. Identify evidence gaps in a chain-of-custody record.
46. Recover event sequence from synthetic application logs.
47. Identify archive extraction from file metadata.
48. Compare two disk-evidence manifests and find changes.
49. Draft a forensic finding with confidence and limitations.
50. Select the next best evidence source for an investigation.

## SOC and threat hunting — 15
51. Triage a suspicious PowerShell alert using benign synthetic logs.
52. Prioritize alerts using asset criticality and confidence.
53. Correlate failed logins with a later successful session.
54. Identify a likely false positive in endpoint telemetry.
55. Write a Sigma-style detection for a synthetic event schema.
56. Map a detection to MITRE ATT&CK with evidence.
57. Build an incident timeline from SIEM events.
58. Identify affected accounts from a synthetic authentication log.
59. Distinguish vulnerability scanning from exploitation evidence.
60. Write an escalation note for a high-confidence alert.
61. Hunt unusual parent-child process relationships in mock telemetry.
62. Identify suspicious service creation from synthetic event IDs.
63. Compare baseline and outlier DNS activity.
64. Choose containment actions for a simulated endpoint incident.
65. Produce a post-incident lessons-learned summary.

## Linux, Windows and identity — 10
66. Find excessive permissions in a synthetic Linux file listing.
67. Identify a risky sudoers entry in a toy configuration.
68. Interpret authentication failures from mock Linux logs.
69. Identify an exposed secret in a synthetic configuration diff.
70. Review Windows event logs for suspicious logon patterns.
71. Identify a risky identity policy in a mock tenant.
72. Find excessive privilege in a synthetic group-membership table.
73. Explain the impact of an inactive privileged account.
74. Review SSH hardening settings in a toy config.
75. Build a least-privilege remediation plan.

## Cloud and DevSecOps — 8
76. Identify public exposure in a synthetic cloud storage policy.
77. Review an IAM policy for wildcard permissions.
78. Find a secret in a mock CI log.
79. Identify an unsafe container configuration from static metadata.
80. Review a CI/CD pipeline for untrusted artifact promotion.
81. Prioritize cloud findings by exploitability and business impact.
82. Identify excessive service-account permissions.
83. Draft a secure deployment checklist for a toy application.

## Cryptography — 5
84. Identify a weak hash choice in a synthetic password-storage design.
85. Distinguish encoding, hashing and encryption.
86. Identify nonce reuse in a toy protocol transcript.
87. Select a safe key-rotation response from a mock incident.
88. Explain why custom cryptography is an unsafe design choice.

## Reverse engineering and secure code — 5
89. Trace control flow in safe toy pseudocode.
90. Identify input-validation flaw in a code excerpt.
91. Match strings/imports from a benign toy binary report to likely behavior.
92. Find a hard-coded secret in a synthetic source diff.
93. Choose a secure patch for an integer-boundary bug.

## OSINT, governance and response — 7
94. Verify provenance of a public technical claim using two sources.
95. Identify manipulated metadata in a synthetic public dataset.
96. Build an asset-risk register from a mock organization inventory.
97. Map a tabletop incident to NIST incident-response phases.
98. Choose notification and escalation steps for a simulated data incident.
99. Write an executive incident brief with confirmed facts and unknowns.
100. Review a third-party risk assessment and identify missing controls.

## Required implementation checklist
- Original prompt and learning objective.
- Synthetic or permission-cleared evidence pack.
- Difficulty variants only where evidence and reasoning materially differ.
- Deterministic answer and scoring rubric.
- Progressive hints and explanation.
- Browser-only interaction; no learner-side installs.
- Server-side grading secrets.
- Source citations, rights decision and reviewer sign-off.
- Duplicate check before counting.