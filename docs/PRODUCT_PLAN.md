# Enterprise Hospital Rounds and Live Voice Documentation Platform (AI Round)

**Not HIPAA certified. Not SOC 2 certified. Not ISO 27001 certified.**

Technical controls in this plan are design goals that can support a healthcare compliance program. They are not a legal certification. Do not market this product as HIPAA compliant because features exist. Independent assessment, BAAs where required, policies, training, and operations remain the organization's responsibility.

## 0. Product objective

Production-grade inpatient ward-rounds platform.

Workflow: doctor starts round → selects ward/beds → speaks naturally → live transcription (local or online per policy) → structured clinical draft → clinician review/approval → next bed → end-of-round bed-by-bed plan → immutable audit.

AI output is always a draft. The clinician is the authority for the official record. Never silently convert speech into autonomous clinical decisions.

Transcription modes: local (hospital/private STT; audio does not leave the approved boundary) and online (backend-controlled provider adapter only). Mode is configurable by tenant, hospital, ward, device, or policy and must be visible to the clinician with connection status.

## 1. Scope

Multi-tenant hospital/org management: organization, hospital, department, ward, bed, care team, users, roles, permissions, policies, transcription policies, local nodes, approved online providers.

Patient management: registration, MRN, bed/ward assignment, ADT, encounters, notes, problems, investigations, meds, allergies, diagnoses, procedures, documents, round history. Do not expose unnecessary PHI in lists or notifications.

Real-time ward dashboard: bed, patient, admission, encounter, round status, documentation status, last update, responsible team, transcription mode, connection status. Fast bed-to-bed navigation.

## 2. Start round

Create round ID, doctor, ward, timestamp, device/session, bed sequence, status, transcription mode, provider/engine id, audio-retention policy, connection/fallback policy. Verify mode availability and microphone permissions before start.

## 3. Live transcription

Path: mic → capture → secure session → mode router → local gateway/self-hosted STT **or** backend streaming → approved online STT → streaming transcript → clinical structuring → live draft.

Show mode (Local/Online) and status: Connected, Reconnecting, Provider Unavailable, Local Engine Unavailable, Buffered Securely, Transcription Paused.

Clients never hold online provider credentials. No silent local↔online switch. Fallback is policy-gated, explicit, visible, and audited. Default: no fallback when policy requires local-only PHI.

Policies: LOCAL_ONLY, ONLINE_ONLY, LOCAL_PREFERRED_ONLINE_FALLBACK, ONLINE_PREFERRED_LOCAL_FALLBACK, CLINICIAN_SELECTABLE.

Preserve layers: Transcript → Extracted information → Draft plan → Clinician-approved plan.

Local requirements: no audio leaving boundary; GPU/CPU; model pinning; medical vocab; health/capacity checks; encrypted temp buffer; local failover; audited events without raw audio/PHI; controlled updates; offline operation + secure sync.

Online requirements: server-side secrets; policy provider selection; BAA/terms/residency review; retention minimized; TLS; auditable processing; safe retry; no unapproved provider.

## 4–5. Documentation engine and clinical safety

Structured note sections: patient/bed, time, doctor, reason, S/O, vitals, exam, investigations, assessment, problems, treatment, plan, pending, follow-up, discharge considerations, clinician approval.

Extract from natural speech. Unknown stays unknown. Never fabricate labs, meds, doses, diagnoses, or stability. Never infer a numeric value because it is clinically likely.

Distinguish: physician statement, AI transcript, AI structuring, AI suggestion, clinician-approved record. Only the last is official.

AI must never silently diagnose, invent values/meds, alter dosage, declare stability, create emergencies, stop/start treatment, or replace judgment.

## 6–8. Bed lifecycle, end-of-round, validation

PENDING → IN_PROGRESS → TRANSCRIBING → DRAFT_READY → PHYSICIAN_REVIEW → APPROVED → LOCKED.

Reopen only via audited correction. Versioned records. Never overwrite history.

End round: collect approved records → validate completeness → generate summary and per-bed plans from approved docs only → clinician review → finalize.

Completion checks: every expected bed visited or marked not seen; every bed has a state; drafts reviewed; no unresolved transcript conflicts; required fields complete; explicit doctor approval; mode/provider provenance per bed; mode transitions reviewed. Never auto-complete a bed.

## 9–10. IAM and zero trust

OIDC, SAML 2.0, SSO, MFA, RBAC, ABAC, session management, device revocation, short-lived tokens, refresh rotation, privileged access.

Roles include SYSTEM_ADMIN, TENANT_ADMIN, HOSPITAL_ADMIN, DEPARTMENT_ADMIN, PHYSICIAN, NURSE, PHARMACY, MEDICAL_RECORDS, AUDITOR, SECURITY_ADMIN, READ_ONLY.

Granular permissions (patient.*, round.*, transcript.*, audio.*, transcription.*, audit.*, admin.*). Least privilege.

Authenticate and authorize every request. Workload identity, mTLS where appropriate, segmentation, private networks/DBs, secrets manager, continuous auth, local gateway auth, online egress controls. No hardcoded secrets. No production keys in clients.

## 11–14. PHI, voice, encryption, audit

Classifications: PUBLIC, INTERNAL, CONFIDENTIAL, PHI, RESTRICTED_PHI. Configurable retention/deletion.

Voice: raw audio → STT → transcript → draft. Default NO_AUDIO_RETENTION. If retained: encrypt, isolate, ACL, audit, expire, no public buckets, record local vs online and engine version.

Transit: TLS 1.3. Rest: AES-256 / cloud KMS, envelope encryption. Separate key domains for records, audio, transcripts, exports, backups, audit, local STT. Never store secrets in git.

Immutable audit for login, PHI access, transcript/audio access, round/note lifecycle, exports, admin/policy changes, transcription mode/provider events, failures/retries/buffers. Fields: event_id, tenant, actor, role, time, action, resource, device, IP, mode, provider/engine, result, correlation_id.

## 15–21. Platform architecture

Tenant hierarchy: Platform → Organization → Hospital → Department → Ward → Beds. Isolation at app, authz, DB, object store, cache, messaging, audit, transcription config, local gateway. Optional dedicated infra.

Modular monolith first: clients → API gateway → identity → domains (patient, ward/bed, round, documentation, transcription+adapters+policy, audit, notification, admin) → PostgreSQL, Redis, object storage, broker, search.

APIs: versioned REST `/api/v1/`, gRPC internal, WebSocket/WebRTC for voice. Backward compatible.

Realtime: streaming transcript, round/bed state, edits, reconnect, heartbeat, buffering. Do not silently lose dictation. If local down and online forbidden, continue with transcription disabled or cancel safely.

PostgreSQL domain tables as specified (tenants through notifications). Tenant scope on PHI tables. FKs, transactions, optimistic concurrency, indexes, RLS where appropriate, migrations, backups, provenance refs.

Redis ephemeral only. Kafka/RabbitMQ when scale requires. Idempotent clinical events.

Private object storage for documents, exports, optional audio, buffers. KMS, object ACL, short-lived signed URLs, lifecycle, malware scan, access audit, provenance metadata.

## 22–25. AI abstraction and safety

Interfaces: SpeechToTextProvider, LocalSpeechToTextProvider, OnlineSpeechToTextProvider, ClinicalStructuringProvider, SummaryProvider. Provider-agnostic core. Server-side secrets.

Pipeline: Audio → STT → Transcript → Extraction → Draft → Validation → Review → Approval → Official record. Every generated field traces to transcript segment, source, clinician edit, or system generation, plus mode/engine/model version.

Hallucination controls: schema-constrained generation, source grounding, prohibited fields, numeric/med checks, uncertainty preservation, explicit approval. "BP normal" must not become 120/80.

Handle drug names, abbreviations, numbers, units, labs, accents, noise. Confirm high-risk numerics. Do not silently normalize odd values. If local and online differ, keep both when policy allows and require review.

## 26–27. Clinician UX and clients

Fast review: edit, accept/reject sections, compare transcript vs note, compare local vs online, see mode/engine, approve, audited reopen. Minimal dialogs. Tablet/desktop first for rounds; mobile for quick review. No persistent unnecessary PHI on device. Encrypted offline min-buffer. Local STT may continue if gateway reachable; online only when policy and connectivity allow.

Patient safety UX: show Patient, MRN, Encounter, Ward, Bed before docs and again before approval. Confirm after context changes. Show mode, provider/engine, audio retention before recording.

## 28–37. Infra, HA, DR, GitOps, security gates

WAF/DDoS → LB → private app network → private services → private DB. Local: hospital net → secure gateway → STT cluster. No public DBs. Restrict online egress to approved endpoints/regions.

Terraform modules + env/region/layer state. Encrypted locked state.

Reference: multi-AZ K8s, managed Postgres, Redis, object storage, broker, online gateway, observability; secondary region replica; hospital local stack.

K8s: multi-AZ, replicas, PDBs, topology spread, probes, HPA, limits, GPU pools for local STT.

Engineering DR targets (validate against real SLA): RTO ≤ 30 min, RPO ≤ 5 min. Backups, cross-region, restore tests, drills. Untested backup is unverified.

Failover on real health (app, transcription, DB, provider), not LB ping alone.

GitOps: Terraform = cloud; ArgoCD/Flux = K8s. No manual prod changes except emergency procedure.

CI (GitHub Actions): lint, unit, types, SAST, deps, secrets, build, integration, container scan, E2E, perf, sign, staging, canary/blue-green, prod. Trace every deploy to commit/artifact.

Security testing: SAST/DAST, deps, containers, secrets, IaC, K8s, API, authn/z, tenant isolation, gateway, egress, retention, pentest.

OPA/Gatekeeper or Kyverno: no privileged/host-net/public services/unapproved images/missing limits/unapproved providers/egress.

## 38–54. Observability, reliability, data, performance

OpenTelemetry metrics/logs/traces. Never log names, MRNs, transcripts, notes, raw audio, or provider payloads in ordinary logs.

Alerts for auth anomalies, PHI access spikes, DB/replication, local/online STT failure, queues, latency, certs, backups, policy drift, GPU exhaustion.

Circuit breakers, backoff, retries, idempotency, pools, timeouts, bulkheads, rate limits, buffering, explicit fallback. Do not silently lose a round.

Clinical writes: authz + encounter + provenance + record + audit in one transaction (or outbox).

OpenAPI/JSON Schema/protobuf. Version contracts. Document fallback and provenance.

Frontend: CSP, CSRF/XSS, secure cookies/headers, mic indicators, encrypted offline buffers. No PHI in URLs or telemetry.

Exports audited, permissioned, not public. Search authorization-filtered. Notifications without clinical detail.

Admin console for tenants, wards, users, policies, devices, audit, retention, local nodes, providers, residency. Step-up auth for high-risk admin.

Secrets only in KMS/Secrets Manager/Vault. SBOM, signing, trusted registries, model provenance.

Backups: daily full + WAL/incremental + cross-region; restore tested. Chaos-test DB, STT, Redis, broker, node/AZ/region, DNS, certs, buffers.

Initial SLO targets (must be load-tested): API ≥ 99.95%, p95 critical < 300 ms, perceived STT < 2 s, round state < 1 s.

Load model starting point: 10 hospitals, 100 wards, 1k concurrent users, 10k patients, 1k doc sessions, 100+ voice streams each path.

## 55–59. Testing, acceptance, versioning

Layers: unit → integration → contract → security → E2E → load → chaos → DR.

E2E must cover login through finalized round plus local/online failure, policy fallback, buffer sync, audit.

Acceptance: full bed-by-bed dictation/review/approve/final plan/audit; local stays local; online only via backend; no client provider keys; mode changes visible and audited; no silent dictation loss.

UX: few clicks, large targets, clear identity and draft vs approved, visible mode and connection.

Notes versioned (initial / correction / addendum) with author, time, reason, prior version, audit, mode, engine, model.

## 60–66. Deployment, repo, method, phases, DoD, agent rules

Models: SaaS, dedicated tenant, private, hybrid. Avoid unnecessary lock-in.

Repo: apps (web/mobile/admin), services (api, identity, patient, ward, rounds, transcription/{router,local-gateway,online-adapters,buffering}, documentation, audit, notifications), packages, infrastructure, tests, docs, .github/workflows.

Method: inspect first. Architecture, domain, threat model, transcription strategy, API contracts, schema, then incremental implementation. No premature rewrite.

Phases: 1 foundation (tenant, authz, DB, audit, secrets, CI, provider abstraction, policy) — no advanced AI yet; 2 hospital workflow; 3 live transcription; 4 documentation; 5 end-of-round; 6 enterprise security; 7 HA; 8 GitOps/prod; 9 full validation.

Definition of done includes multi-tenant IAM/MFA/SSO, PHI/encryption/audit/versioning, local and online STT, policy, no client secrets, safe failure, clinician approval, no fabricated data, backups/restore/HA/DR tested, CI security gates, observability, load and E2E passing, provenance and fallback tested, docs complete. **Never claim HIPAA certification solely because controls were implemented.**

Agent rules: inspect before edit; no secrets in clients or git; no unnecessary PHI logs; no fabricated clinical data; no silent promotion of drafts; explicit approval; version history; audit; tenant isolation; no authz bypass; do not weaken security for tests; test critical paths; CI every prod change; Terraform/GitOps; modular monolith first; design for failure; no online audio without policy; no silent mode switch; preserve provenance; report actual verification results.

## Final objective

A professional enterprise hospital platform, not an AI demo. The clinician remains the authoritative source for the official clinical record.
