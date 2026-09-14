import type { ActorContext, TranscriptionPath } from "../../../../packages/shared-types/src/index.ts";

export type AuditAction =
  | "LOGIN" | "LOGIN_FAILURE" | "LOGOUT" | "PATIENT_VIEW" | "PATIENT_EDIT" | "TRANSCRIPT_ACCESS" | "AUDIO_ACCESS"
  | "ROUND_CREATED" | "BED_OPENED" | "NOTE_EDITED" | "NOTE_APPROVED" | "NOTE_CORRECTED"
  | "TRANSCRIPTION_MODE_SELECTED" | "TRANSCRIPTION_MODE_CHANGED" | "TRANSCRIPTION_FAILURE" | "ADMIN_ACTION";

export type AuditEvent = {
  eventId: string;
  tenantId: string;
  actorId: string;
  actorRole: string;
  timestamp: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  sourceDevice?: string;
  sourceIp?: string;
  transcriptionMode?: TranscriptionPath;
  providerOrEngine?: string;
  result: "SUCCESS" | "DENIED" | "FAILURE";
  correlationId: string;
};

export function buildAuditEvent(
  actor: ActorContext,
  input: Omit<AuditEvent, "eventId" | "tenantId" | "actorId" | "actorRole" | "timestamp" | "correlationId" | "sourceDevice" | "sourceIp"> &
    Partial<Pick<AuditEvent, "sourceDevice" | "sourceIp">>,
): AuditEvent {
  return {
    eventId: crypto.randomUUID(),
    tenantId: actor.tenantId,
    actorId: actor.actorId,
    actorRole: actor.roles.join(","),
    timestamp: new Date().toISOString(),
    correlationId: actor.correlationId,
    sourceDevice: actor.deviceId,
    sourceIp: actor.sourceIp,
    ...input,
  };
}
