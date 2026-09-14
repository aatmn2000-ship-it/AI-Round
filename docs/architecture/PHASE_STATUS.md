# Phase gate

**Current phase: 1 — Architecture foundation**  
**Status: COMPLETE (code gate)**  
**Next phase: 2 may start after this commit.**

Operational binding still outstanding and must not be mistaken for Phase 2 work:

- Live PostgreSQL not provisioned (`PostgresPersistence` reports adapter-present, not connected)
- OIDC/JWT signature verification is Phase 6
- Production KMS is Phase 6

## Phase 1 checklist

| Item | Status |
| --- | --- |
| Repository structure | Complete for foundation (API + packages). Web/mobile/admin remain later phases |
| Tenant model | Implemented |
| Authorization (RBAC) | Implemented and tested |
| Authentication foundation | Dev bearer verifier. SSO is Phase 6 |
| Core database schema | Prisma + SQL bootstrap |
| Migrations | File present; apply when a database exists |
| Audit architecture | Hash-chained append-only durable journal |
| Secrets architecture | Server-side loader; client shipment blocked |
| Structured logging | Correlation + PHI redaction |
| Tracing | In-process spans with trace/span ids |
| CI pipeline | GitHub Actions |
| Transcription provider abstraction | Local, online, structuring, summary interfaces |
| Local/online policy model | Implemented and tested |
| API contracts | `docs/api/openapi.yaml` |
| Domain / threat / transcription docs | Present |

This project is not HIPAA certified.
