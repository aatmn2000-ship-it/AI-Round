# Domain model — Phase 1

Bounded contexts: identity, care setting, patient, round, documentation, transcription, audit.

Invariant: every PHI-bearing entity carries `tenantId`. Cross-tenant access is a hard failure.
Invariant: official documentation exists only at layer `CLINICIAN_APPROVED`.
