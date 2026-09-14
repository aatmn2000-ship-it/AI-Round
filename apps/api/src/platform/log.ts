import { redactForLog } from "../../../../packages/security/src/phi-log.ts";

export function logInfo(correlationId: string, message: string, fields: Record<string, unknown> = {}): void {
  console.info(JSON.stringify({ level: "info", correlationId, message, ...redactForLog(fields) }));
}

export function newCorrelationId(incoming?: string): string {
  return incoming && incoming.length > 0 ? incoming : crypto.randomUUID();
}
