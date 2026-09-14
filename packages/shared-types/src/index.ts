export type Uuid = string;

export type DataClassification =
  | "PUBLIC"
  | "INTERNAL"
  | "CONFIDENTIAL"
  | "PHI"
  | "RESTRICTED_PHI";

export type Role =
  | "SYSTEM_ADMIN"
  | "TENANT_ADMIN"
  | "HOSPITAL_ADMIN"
  | "DEPARTMENT_ADMIN"
  | "PHYSICIAN"
  | "NURSE"
  | "PHARMACY"
  | "MEDICAL_RECORDS"
  | "AUDITOR"
  | "SECURITY_ADMIN"
  | "READ_ONLY";

export type Permission =
  | "patient.read"
  | "patient.write"
  | "patient.export"
  | "round.create"
  | "round.review"
  | "round.approve"
  | "round.correct"
  | "transcript.read"
  | "transcript.export"
  | "audio.read"
  | "audio.export"
  | "transcription.mode.select"
  | "transcription.provider.manage"
  | "audit.read"
  | "admin.manage_users";

export type TranscriptionModePolicy =
  | "LOCAL_ONLY"
  | "ONLINE_ONLY"
  | "LOCAL_PREFERRED_ONLINE_FALLBACK"
  | "ONLINE_PREFERRED_LOCAL_FALLBACK"
  | "CLINICIAN_SELECTABLE";

export type TranscriptionPath = "LOCAL" | "ONLINE" | "DISABLED";

export type AudioRetentionPolicy =
  | "NO_AUDIO_RETENTION"
  | "SHORT_TERM_AUDIO_RETENTION"
  | "AUDIT_REQUIRED_AUDIO_RETENTION";

export type BedDocumentationState =
  | "PENDING"
  | "IN_PROGRESS"
  | "TRANSCRIBING"
  | "DRAFT_READY"
  | "PHYSICIAN_REVIEW"
  | "APPROVED"
  | "LOCKED"
  | "NOT_SEEN";

export type NoteLayer =
  | "PHYSICIAN_STATEMENT"
  | "AI_TRANSCRIPT"
  | "AI_STRUCTURING"
  | "AI_SUGGESTION"
  | "CLINICIAN_APPROVED";

export type Provenance = {
  transcriptSegmentIds?: string[];
  sourceDocumentIds?: string[];
  clinicianEdit?: boolean;
  systemGenerated?: boolean;
  transcriptionPath?: TranscriptionPath;
  providerOrEngine?: string;
  modelVersion?: string;
};

export type ActorContext = {
  tenantId: Uuid;
  actorId: Uuid;
  roles: Role[];
  permissions: Permission[];
  sessionId?: string;
  deviceId?: string;
  sourceIp?: string;
  correlationId: string;
};

export type ClinicalDraftStatus = "DRAFT" | "APPROVED" | "LOCKED";
