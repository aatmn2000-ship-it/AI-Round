import assert from "node:assert/strict";
import { test } from "node:test";
import { assertNoClientSecrets } from "./secrets.ts";

test("blocks shipping provider keys to clients", () => {
  assert.throws(() =>
    assertNoClientSecrets({ TRANSCRIPTION_ONLINE_API_KEY: "provider-credential-must-not-ship" }),
  );
});

test("allows empty client config", () => {
  assert.doesNotThrow(() => assertNoClientSecrets({ apiBaseUrl: "/api/v1" }));
});
