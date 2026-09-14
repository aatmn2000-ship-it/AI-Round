import type { AuditEvent } from "./events.ts";

export interface AuditStore {
  append(event: AuditEvent): Promise<void>;
  listByTenant(tenantId: string): Promise<readonly AuditEvent[]>;
}

export class InMemoryAuditStore implements AuditStore {
  private readonly events: AuditEvent[] = [];
  async append(event: AuditEvent): Promise<void> {
    this.events.push(Object.freeze({ ...event }));
  }
  async listByTenant(tenantId: string): Promise<readonly AuditEvent[]> {
    return this.events.filter((e) => e.tenantId === tenantId);
  }
}
