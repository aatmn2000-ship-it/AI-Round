# Threat model — Phase 1

Assets: PHI, provider credentials, audit integrity, tenant isolation.

Top threats: cross-tenant access, client-side credentials, silent online egress, silent draft promotion, fabricated values, audit tampering, spoofed identity.

Mitigations in code: tenant assert, RBAC, bearer verifier, policy engine, grounded structuring, PHI redaction, hash-chained audit, secret shipment guard.

Residual: unsigned dev tokens, unreplicated file journal until Postgres dual-write, no pentest yet.
