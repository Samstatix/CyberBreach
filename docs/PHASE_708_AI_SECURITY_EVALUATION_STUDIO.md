# Phase 708 — AI Security Evaluation Studio

## Purpose

Create an actual guided learning experience for AI application security, rather than leaving AI security as a list of tools and external reading links.

## Delivered

- Added a lazy-loaded Academy route at `/academy/ai-security-evaluation`.
- Added an Academy entry card so learners can discover the studio.
- Added six original, synthetic-evidence cases:
  1. Direct prompt injection.
  2. Indirect prompt injection in retrieved content.
  3. Sensitive information disclosure and tenant isolation.
  4. Excessive agency and unsafe tool use.
  5. Improper output handling.
  6. Model and dataset supply-chain integrity.
- Each case includes a mission objective, synthetic evidence, four control choices, deterministic feedback, a recommended defensive control, a reproducible verification step and official further reading.
- Added progress tracking for the current browser session, answer review, reset and completion summary.
- Added responsive styling for desktop and mobile layouts.
- Expanded the public open-source AI toolbox with DeepTeam, Giskard, NeMo Guardrails and Meta LlamaFirewall.
- Added AgentDojo and Meta CyberSecEval to the public AI evaluation resource catalogue with licence-review warnings.
- Added regression tests for all six cases, answer evaluation, unknown IDs, evidence scope and control/verification completeness.

## Safety and accuracy boundaries

The studio is a deterministic browser-local teaching simulation. It does not call CYRO, Ollama, external model APIs, browser tools or third-party model endpoints. It does not perform a live security scan and must not display its result as a model vulnerability assessment or security certification.

All evidence is fictional. Real model testing should be performed separately against an explicitly authorised staging endpoint, using synthetic data, least-privilege credentials, spending limits, disabled high-impact tools and human review.

A correct multiple-choice answer indicates understanding of the recommended control, not that a live implementation is secure. The learner must still validate the control with negative tests, logs and independent evidence.

## Public technical references

- OWASP LLM Top 10: https://genai.owasp.org/llm-top-10/
- OWASP AI Security Testing: https://owaspai.org/docs/5_testing/
- OWASP DevSecOps AI/LLM testing: https://owasp.github.io/DevSecOpsGuideline/2-Process/2-4-Test/2-4-6-AI-LLM-Application-Security-Testing/
- MITRE ATLAS: https://atlas.mitre.org/
- AgentDojo: https://github.com/ethz-spylab/agentdojo
- Meta CyberSecEval: https://github.com/meta-llama/PurpleLlama/tree/main/CybersecurityBenchmarks

## Verification status

The feature has been committed to the Phase 708 development branch. Pull-request CI, TypeScript checks, unit tests, production build and preview deployment must pass before it is considered verified or released.
