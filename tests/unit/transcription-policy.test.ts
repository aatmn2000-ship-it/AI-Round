import assert from "node:assert/strict";
import { test } from "node:test";
import { mustNotSilentSwitch, resolveTranscriptionPath } from "../../apps/api/src/transcription/policy-engine.ts";

test("LOCAL_ONLY never falls back to online", () => {
  const decision = resolveTranscriptionPath("LOCAL_ONLY", { localAvailable: false, onlineAvailable: true });
  assert.equal(decision.path, "DISABLED");
  assert.equal(decision.requiresClinicianConfirmation, true);
});

test("preferred fallback still requires explicit confirmation", () => {
  const decision = resolveTranscriptionPath("LOCAL_PREFERRED_ONLINE_FALLBACK", { localAvailable: false, onlineAvailable: true });
  assert.equal(decision.path, "ONLINE");
  assert.equal(decision.requiresClinicianConfirmation, true);
});

test("mode change is always detectable", () => {
  assert.equal(mustNotSilentSwitch("LOCAL", "ONLINE"), true);
});
