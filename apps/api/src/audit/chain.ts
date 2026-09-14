import { createHash } from "node:crypto";
import type { AuditEvent } from "./events.ts";

export type ChainedAuditRecord = {
  event: AuditEvent;
  prevHash: string;
  hash: string;
};

const GENESIS = "0".repeat(64);

export function genesisHash(): string {
  return GENESIS;
}

export function hashRecord(prevHash: string, event: AuditEvent): string {
  const payload = JSON.stringify({
    prevHash,
    eventId: event.eventId,
    tenantId: event.tenantId,
    actorId: event.actorId,
    actorRole: event.actorRole,
    timestamp: event.timestamp,
    action: event.action,
    resourceType: event.resourceType,
    resourceId: event.resourceId,
    result: event.result,
    correlationId: event.correlationId,
    transcriptionMode: event.transcriptionMode ?? null,
    providerOrEngine: event.providerOrEngine ?? null,
  });
  return createHash("sha256").update(payload).digest("hex");
}

export function link(prevHash: string, event: AuditEvent): ChainedAuditRecord {
  return { event, prevHash, hash: hashRecord(prevHash, event) };
}

export function verifyChain(records: readonly ChainedAuditRecord[]): void {
  let expectedPrev = GENESIS;
  for (const record of records) {
    if (record.prevHash !== expectedPrev) {
      throw new Error("Audit chain broken: previous hash mismatch");
    }
    const expected = hashRecord(record.prevHash, record.event);
    if (record.hash !== expected) {
      throw new Error(`Audit chain broken: hash mismatch for ${record.event.eventId}`);
    }
    expectedPrev = record.hash;
  }
}
