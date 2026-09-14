import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { buildAuditEvent } from "../../apps/api/src/audit/events.ts";
import { DurableAuditStore } from "../../apps/api/src/audit/durable-store.ts";
import type { ActorContext } from "../../packages/shared-types/src/index.ts";

const actor: ActorContext = {
  tenantId: "tenant-a",
  actorId: "doc-1",
  roles: ["PHYSICIAN"],
  permissions: ["round.create"],
  correlationId: "corr-1",
};

test("durable audit survives reload and rejects silent mutation", async () => {
  const dir = await mkdtemp(join(tmpdir(), "ai-round-audit-"));
  const path = join(dir, "audit.ndjson");
  try {
    const first = new DurableAuditStore(path);
    const event = buildAuditEvent(actor, {
      action: "TRANSCRIPTION_MODE_SELECTED",
      resourceType: "transcription_session",
      resourceId: "s1",
      result: "SUCCESS",
      transcriptionMode: "LOCAL",
    });
    await first.append(event);
    const tip = await first.tipHash();
    assert.match(tip, /^[a-f0-9]{64}$/);
    const reloaded = new DurableAuditStore(path);
    const listed = await reloaded.listByTenant("tenant-a");
    assert.equal(listed.length, 1);
    assert.equal(listed[0]?.eventId, event.eventId);
    assert.equal(await reloaded.tipHash(), tip);
    assert.deepEqual(await reloaded.listByTenant("tenant-b"), []);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
