# Phase gate

**Current phase: 1 — Architecture foundation**  
**Status: IN PROGRESS — not closed**  
**Next phase: 2 is blocked until this file is marked COMPLETE.**

Do not implement hospital/ward/patient workflow APIs, live STT, or UI until Phase 1 is closed here.

## Phase 1 checklist

| Item | Status |
| --- | --- |
| Repository structure | Partial — API + packages; web/mobile/admin deferred |
| Tenant model | Implemented |
| Authorization (RBAC) | Implemented and tested |
| Authentication foundation | Implemented (dev bearer verifier). SSO/OIDC is Phase 6 |
| Core database schema | Prisma schema present |
| Migrations | SQL bootstrap added; not applied to a live database |
| Audit architecture | Event shape + append-only store |
| Secrets architecture | Server-side loader; client secret shipment blocked |
| Structured logging | Correlation + PHI redaction |
| Tracing | Correlation-id context |
| CI pipeline | GitHub Actions present |
| Transcription provider abstraction | Interfaces + unavailable defaults |
| Local/online policy model | Implemented and tested |

Phase 1 is not production-complete. Connected PostgreSQL, KMS, and an IdP are environment binding, not a license to start Phase 2 early.

This project is not HIPAA certified.
