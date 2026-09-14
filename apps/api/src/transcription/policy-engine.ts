import type { TranscriptionModePolicy, TranscriptionPath } from "../../../../packages/shared-types/src/index.ts";

export type ModeDecision = {
  path: TranscriptionPath;
  requiresClinicianConfirmation: boolean;
  reason: string;
};

export type EngineHealth = {
  localAvailable: boolean;
  onlineAvailable: boolean;
};

export function resolveTranscriptionPath(
  policy: TranscriptionModePolicy,
  health: EngineHealth,
  clinicianSelected?: TranscriptionPath,
): ModeDecision {
  if (policy === "LOCAL_ONLY") {
    if (health.localAvailable) return { path: "LOCAL", requiresClinicianConfirmation: false, reason: "LOCAL_ONLY" };
    return { path: "DISABLED", requiresClinicianConfirmation: true, reason: "LOCAL_UNAVAILABLE_FALLBACK_FORBIDDEN" };
  }
  if (policy === "ONLINE_ONLY") {
    if (health.onlineAvailable) return { path: "ONLINE", requiresClinicianConfirmation: false, reason: "ONLINE_ONLY" };
    return { path: "DISABLED", requiresClinicianConfirmation: true, reason: "ONLINE_UNAVAILABLE_FALLBACK_FORBIDDEN" };
  }
  if (policy === "CLINICIAN_SELECTABLE") {
    const selected = clinicianSelected ?? "DISABLED";
    if (selected === "LOCAL" && !health.localAvailable) return { path: "DISABLED", requiresClinicianConfirmation: true, reason: "SELECTED_LOCAL_UNAVAILABLE" };
    if (selected === "ONLINE" && !health.onlineAvailable) return { path: "DISABLED", requiresClinicianConfirmation: true, reason: "SELECTED_ONLINE_UNAVAILABLE" };
    return { path: selected, requiresClinicianConfirmation: false, reason: "CLINICIAN_SELECTED" };
  }
  if (policy === "LOCAL_PREFERRED_ONLINE_FALLBACK") {
    if (health.localAvailable) return { path: "LOCAL", requiresClinicianConfirmation: false, reason: "LOCAL_PREFERRED" };
    if (health.onlineAvailable) return { path: "ONLINE", requiresClinicianConfirmation: true, reason: "LOCAL_UNAVAILABLE_ONLINE_FALLBACK_OFFERED" };
    return { path: "DISABLED", requiresClinicianConfirmation: true, reason: "NO_ENGINE_AVAILABLE" };
  }
  if (health.onlineAvailable) return { path: "ONLINE", requiresClinicianConfirmation: false, reason: "ONLINE_PREFERRED" };
  if (health.localAvailable) return { path: "LOCAL", requiresClinicianConfirmation: true, reason: "ONLINE_UNAVAILABLE_LOCAL_FALLBACK_OFFERED" };
  return { path: "DISABLED", requiresClinicianConfirmation: true, reason: "NO_ENGINE_AVAILABLE" };
}

export function mustNotSilentSwitch(previous: TranscriptionPath, next: TranscriptionPath): boolean {
  return previous !== next;
}
