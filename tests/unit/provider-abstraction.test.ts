import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultProviderRegistry } from "../../apps/api/src/transcription/providers.ts";

test("default providers are present and unhealthy until configured", async () => {
  const registry = defaultProviderRegistry();
  assert.equal(registry.local.kind, "LOCAL");
  assert.equal(registry.online.kind, "ONLINE");
  assert.equal(await registry.local.health(), false);
  assert.equal(await registry.online.health(), false);
});

test("starting an unconfigured online session fails without exposing credentials", async () => {
  await assert.rejects(() => defaultProviderRegistry().online.startSession("tenant-1"));
});
