import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { permissionsForRoles } from "../../../../packages/security/src/rbac.ts";
import { redactForLog } from "../../../../packages/security/src/phi-log.ts";
import type { ActorContext, Role } from "../../../../packages/shared-types/src/index.ts";
import { resolveTranscriptionPath } from "../transcription/policy-engine.ts";
import { buildAuditEvent } from "../audit/events.ts";

function json(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(JSON.stringify(body));
}

function header(req: IncomingMessage, name: string): string | undefined {
  const value = req.headers[name];
  return Array.isArray(value) ? value[0] : value;
}

function actorFrom(req: IncomingMessage): ActorContext {
  const tenantId = header(req, "x-tenant-id") ?? "missing-tenant";
  const actorId = header(req, "x-actor-id") ?? "anonymous";
  const role = (header(req, "x-actor-role") ?? "READ_ONLY") as Role;
  const roles: Role[] = [role];
  return {
    tenantId,
    actorId,
    roles,
    permissions: permissionsForRoles(roles),
    correlationId: header(req, "x-correlation-id") ?? crypto.randomUUID(),
    sourceIp: req.socket.remoteAddress,
  };
}

export function createApp() {
  return createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (req.method === "GET" && url.pathname === "/health") {
      json(res, 200, { status: "ok", service: "ai-round-api", hipaaCertified: false });
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/v1/ready") {
      json(res, 200, { api: true, database: "not_connected", transcription: { local: false, online: false } });
      return;
    }
    const actor = actorFrom(req);
    if (actor.tenantId === "missing-tenant" && url.pathname.startsWith("/api/v1/")) {
      json(res, 400, { error: "tenant_required" });
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/v1/transcription/resolve") {
      const policy = (url.searchParams.get("policy") ?? "LOCAL_ONLY") as "LOCAL_ONLY" | "ONLINE_ONLY" | "LOCAL_PREFERRED_ONLINE_FALLBACK" | "ONLINE_PREFERRED_LOCAL_FALLBACK" | "CLINICIAN_SELECTABLE";
      const decision = resolveTranscriptionPath(policy, {
        localAvailable: url.searchParams.get("local") === "1",
        onlineAvailable: url.searchParams.get("online") === "1",
      });
      const event = buildAuditEvent(actor, {
        action: "TRANSCRIPTION_MODE_SELECTED",
        resourceType: "transcription_session",
        resourceId: "pending",
        transcriptionMode: decision.path,
        result: "SUCCESS",
      });
      json(res, 200, { decision, auditEventId: event.eventId });
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/v1/me") {
      json(res, 200, { actorId: actor.actorId, tenantId: actor.tenantId, roles: actor.roles, permissions: actor.permissions });
      return;
    }
    console.info("http.request", redactForLog({ path: url.pathname, method: req.method ?? "" }));
    json(res, 404, { error: "not_found" });
  });
}
