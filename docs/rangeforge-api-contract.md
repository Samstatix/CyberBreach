# RangeForge control-plane API contract (proposal)

This document defines the minimum browser-facing API shape. It is not a deployed API.

## Identity and authorization

Every request requires an authenticated session. The server derives `owner_id` from the verified identity token. The client must never submit an authoritative owner ID. Every session operation checks ownership server-side.

## Endpoints

### POST /api/rangeforge/sessions

Request:
```json
{
  "template_id": "linux-foundations-synthetic",
  "requested_minutes": 30
}
```

The server validates the template allow-list, requested duration, per-user quota and global capacity. It creates a `queued` session and returns an opaque session ID plus status. It does not return worker credentials or infrastructure addresses.

### GET /api/rangeforge/sessions/{session_id}

Returns only the authenticated owner's session metadata: ID, template display name, lifecycle state, creation time, expiry time and safe user-facing failure code.

### POST /api/rangeforge/sessions/{session_id}/connect

Available only in `ready`. Returns a short-lived, audience-bound connection capability for the specific session. It must not disclose the worker manager endpoint or reusable provider credentials.

### DELETE /api/rangeforge/sessions/{session_id}

Requests idempotent termination. A successful HTTP response means the termination request was accepted, not that the worker is already gone. The session remains `terminating` until cleanup is verified.

## State transitions

See `sessionLifecycle.ts`. The database must enforce the same transition rules transactionally. Browser state is display-only and never authoritative.

## Error envelope

```json
{
  "error": {
    "code": "session_quota_exceeded",
    "message": "You have reached the active lab limit. End another session or try again later."
  }
}
```

Do not return stack traces, hostnames, provider identifiers, secrets or internal worker errors.

## Rate and capacity limits

Initial proposed policy (must be tuned with load tests and cost review):
- One active session per learner in the MVP.
- Maximum 60 minutes per session.
- One create request per 30 seconds per learner.
- Global concurrency hard cap configured by operator.
- Per-template CPU, memory, disk, process and output ceilings.
- No internet egress in the first hosted release.

## Audit events

Record session creation, state transitions, connect-capability issuance, termination request, expiry, cleanup confirmation, cleanup failure and operator kill. Store actor ID, session ID, event type, timestamp and safe reason code. Never store connection tokens, flags, credentials or raw terminal secrets.
