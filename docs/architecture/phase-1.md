# Phase 1 — Architecture foundation

Stack: TypeScript modular monolith, Node 20, PostgreSQL (Prisma schema), GitHub Actions CI.

Boundaries encoded in code: tenant isolation, RBAC, transcription mode policy with no silent fallback, grounded clinical extraction, audit event shape, PHI log redaction.

Not in this phase: live STT, clinician UI, SSO/OIDC wiring, production KMS.

This project is **not** HIPAA certified.
