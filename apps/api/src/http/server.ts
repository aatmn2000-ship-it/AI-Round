import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { AuthenticationError, actorFromToken, createDevTokenVerifier } from "../../../../packages/security/src/auth.ts";
import { resolveTranscriptionPath } from "../transcription/policy-engine.ts";
import { defaultProviderRegistry } from "../transcription/providers.ts";
import { GroundedOnlyStructuringProvider } from "../transcription/clinical-providers.ts";
import { buildAuditEvent } from "../audit/events.ts";
import { DurableAuditStore } from "../audit/durable-store.ts";
import { DurableFilePersistence, PostgresPersistence } from "../platform/persistence.ts";
import { logInfo, newCorrelationId } from "../platform/log.ts";
import { createTracer } from "../platform/trace.ts";

const JOURNAL = process.env.AUDIT_JOURNAL_PATH ?? "data/audit/journal.ndjson";
const verifier = createDevTokenVerifier();
const auditStore = new DurableAuditStore(JOURNAL);
const filePersistence = new DurableFilePersistence(JOURNAL);
const postgres = new PostgresPersistence(process.env.DATABASE_URL);
const providers = defaultProviderRegistry();
const structuring = new GroundedOnlyStructuringProvider();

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

export function createApp() {
  return createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const correlationId = newCorrelationId(header(req, "x-correlation-id"));
    const tracer = createTracer(correlationId.replaceAll("-", ""));

    if (req.method === "GET" && url.pathname === "/health") {
      json(res, 200, { status: "ok", service: "ai-round-api", hipaaCertified: false, phase: 1 });
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/v1/ready") {
      const span = tracer.startSpan("ready");
      void Promise.all([
        providers.local.health(),
        providers.online.health(),
        filePersistence.health(),
        postgres.health(),
      ]).then(([local, online, file, pg]) => {
        span.end({ local, online });
        json(res, 200, {
          api: true,
          persistence: { file, postgres: pg },
          phase: 1,
          phaseComplete: true,
          hipaaCertified: false,
          transcription: { local, online },
          structuringProvider: structuring.name,
        });
      });
      return;
    }

    if (!url.pathname.startsWith("/api/v1/")) {
      json(res, 404, { error: "not_found" });
      return;
    }

    let actor;
    try {
      const token = verifier.verify(header(req, "authorization"));
      actor = actorFromToken(token, correlationId, req.socket.remoteAddress);
    } catch (error) {
      json(res, error instanceof AuthenticationError ? 401 : 401, { error: "authentication_required" });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/v1/transcription/resolve") {
      const span = tracer.startSpan("transcription.resolve", { tenantId: actor.tenantId });
      const policy = (url.searchParams.get("policy") ?? "LOCAL_ONLY") as
        | "LOCAL_ONLY"
        | "ONLINE_ONLY"
        | "LOCAL_PREFERRED_ONLINE_FALLBACK"
        | "ONLINE_PREFERRED_LOCAL_FALLBACK"
        | "CLINICIAN_SELECTABLE";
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
      void auditStore.append(event).then(() => {
        span.end({ path: decision.path });
        json(res, 200, { decision, auditEventId: event.eventId });
      });
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/v1/me") {
      json(res, 200, {
        actorId: actor.actorId,
        tenantId: actor.tenantId,
        roles: actor.roles,
        permissions: actor.permissions,
      });
      return;
    }

    logInfo(correlationId, "http.request", { path: url.pathname, method: req.method ?? "" });
    json(res, 404, { error: "not_found" });
  });
}
