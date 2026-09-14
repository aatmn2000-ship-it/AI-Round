# AI Round

Enterprise hospital ward-rounds and live voice documentation platform.

**This software is not HIPAA certified.**

## Current implementation (Phase 1)

Modular TypeScript monolith on `main`:

- Tenant isolation and RBAC (`packages/security`)
- Grounded clinical extraction that refuses invented lab values (`packages/validation`)
- Transcription mode policy with no silent local/online switch (`apps/api/src/transcription`)
- Audit event builder (`apps/api/src/audit`)
- HTTP skeleton: `/health`, `/api/v1/ready`, `/api/v1/me`, `/api/v1/transcription/resolve`
- Tenant-scoped Prisma schema (`prisma/schema.prisma`)
- GitHub Actions CI: typecheck, unit tests, heuristic secret scan

Unit tests: 11 passing locally before push.

## Run tests

```bash
npx --yes tsx --test tests/unit/*.test.ts packages/security/src/*.test.ts packages/validation/src/*.test.ts
```

## Product plan

See [`docs/PRODUCT_PLAN.md`](docs/PRODUCT_PLAN.md) and [`docs/COMPLIANCE.md`](docs/COMPLIANCE.md).

Next: Phase 2 hospital/ward/bed/patient workflow APIs.
