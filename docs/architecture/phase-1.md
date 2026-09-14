# Phase 1 — Architecture foundation

Stack: TypeScript modular monolith, Node 20+, PostgreSQL schema, durable file audit journal, GitHub Actions.

Decisions: modular monolith; ports and adapters; clinician approval required for official records; no silent transcription fallback; append-only hash-chained audit; server-side credentials only.

Residual: live database, signed OIDC tokens, and KMS are environment/Phase 6 concerns.

This project is **not** HIPAA certified.
