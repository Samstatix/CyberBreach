# Phase 718 — Identity Federation and Access Control

## Objective

Expand CyberBreach into identity and access security, with current digital identity standards, federation specifications, open-source identity providers and fine-grained authorization engines.

## Public knowledge sources added

- **NIST SP 800-63-4** — current 2025 digital identity guideline suite for identity proofing, authentication, authenticator management and federation. It supersedes SP 800-63-3.
- **RFC 9700** — 2025 OAuth 2.0 Security Best Current Practice.
- **W3C WebAuthn** — public-key-based web authentication standard.
- **OpenID Connect Core 1.0** — identity layer built on OAuth 2.0.
- **RFC 7644 / SCIM** — cross-domain identity provisioning and lifecycle management.

## Open-source tools added

- Keycloak — identity provider, SSO and federation.
- authentik — open-source identity provider and application access.
- OpenFGA — relationship-based fine-grained authorization.
- SpiceDB — permissions database.
- Open Policy Agent — policy evaluation engine.

## Learning pathway

**Build secure identity federation and access control** covers:
- Identity populations, trust boundaries and risk.
- NIST assurance guidance, authenticators and account recovery.
- OIDC issuer/audience/signature/nonce validation.
- OAuth scopes, access tokens and authorization boundaries.
- Fine-grained tenant and resource authorization.
- Account deprovisioning, session termination and token revocation.
- Negative tests for cross-tenant and cross-object access.
- Break-glass access, audit logging and fail-closed behaviour.

## Security principles

- Authentication and authorization are separate controls.
- OAuth access tokens are not automatically identity assertions.
- Validate ID tokens and access tokens server-side; never trust decoded claims without signature and semantic checks.
- Exact redirect URI matching, state/nonce binding and safe token storage matter.
- Account recovery and deprovisioning are part of identity security, not afterthoughts.
- Authorization must be enforced server-side for every protected object and tenant.
- Test both allow and deny cases, including service failure and stale relationship data.

## Official references

- NIST SP 800-63-4: https://csrc.nist.gov/pubs/sp/800/63/4/final
- RFC 9700: https://www.rfc-editor.org/rfc/rfc9700
- W3C WebAuthn: https://www.w3.org/TR/webauthn-3/
- OpenID Connect Core: https://openid.net/specs/openid-connect-core-1_0.html
- SCIM RFC 7644: https://www.rfc-editor.org/rfc/rfc7644
- Keycloak: https://www.keycloak.org/documentation
- authentik: https://docs.goauthentik.io/
- OpenFGA: https://openfga.dev/docs
- SpiceDB: https://authzed.com/docs
- OPA: https://www.openpolicyagent.org/docs/latest/

## Verification

Regression tests cover the identity resources, tool IDs, category filters and secure identity learning pathway. CI and security assurance workflows include this branch.
