export class TenantIsolationError extends Error {
  readonly code = "TENANT_ISOLATION_VIOLATION";
  constructor(message = "Cross-tenant access is not permitted") {
    super(message);
    this.name = "TenantIsolationError";
  }
}

export function assertSameTenant(actorTenantId: string, resourceTenantId: string): void {
  if (!actorTenantId || !resourceTenantId || actorTenantId !== resourceTenantId) {
    throw new TenantIsolationError();
  }
}
