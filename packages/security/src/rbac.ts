import type { Permission, Role } from "../../shared-types/src/index.ts";

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  SYSTEM_ADMIN: [
    "patient.read", "patient.write", "patient.export", "round.create", "round.review", "round.approve", "round.correct",
    "transcript.read", "transcript.export", "audio.read", "audio.export", "transcription.mode.select",
    "transcription.provider.manage", "audit.read", "admin.manage_users"
  ],
  TENANT_ADMIN: ["patient.read", "patient.write", "round.create", "round.review", "transcript.read", "transcription.mode.select", "transcription.provider.manage", "audit.read", "admin.manage_users"],
  HOSPITAL_ADMIN: ["patient.read", "patient.write", "round.create", "round.review", "transcript.read", "transcription.mode.select", "audit.read", "admin.manage_users"],
  DEPARTMENT_ADMIN: ["patient.read", "round.create", "round.review", "transcript.read", "audit.read"],
  PHYSICIAN: ["patient.read", "patient.write", "round.create", "round.review", "round.approve", "round.correct", "transcript.read", "transcription.mode.select"],
  NURSE: ["patient.read", "round.review", "transcript.read"],
  PHARMACY: ["patient.read"],
  MEDICAL_RECORDS: ["patient.read", "patient.export", "transcript.read", "audit.read"],
  AUDITOR: ["patient.read", "transcript.read", "audit.read"],
  SECURITY_ADMIN: ["audit.read", "admin.manage_users", "transcription.provider.manage"],
  READ_ONLY: ["patient.read"]
};

export function permissionsForRoles(roles: readonly Role[]): Permission[] {
  const set = new Set<Permission>();
  for (const role of roles) {
    for (const p of ROLE_PERMISSIONS[role]) set.add(p);
  }
  return [...set];
}

export function hasPermission(granted: readonly Permission[], required: Permission): boolean {
  return granted.includes(required);
}

export function assertPermission(granted: readonly Permission[], required: Permission): void {
  if (!hasPermission(granted, required)) {
    throw new AuthorizationError(`Missing permission: ${required}`);
  }
}

export class AuthorizationError extends Error {
  readonly code = "AUTHORIZATION_DENIED";
  constructor(message: string) {
    super(message);
    this.name = "AuthorizationError";
  }
}
