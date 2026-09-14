import assert from "node:assert/strict";
import { test } from "node:test";
import { assertNotSilentOfficial } from "../../apps/api/src/domain/clinical-note.ts";

test("AI structuring is not an official record", () => {
  assert.throws(() => assertNotSilentOfficial("AI_STRUCTURING"));
});

test("clinician approved layer is official", () => {
  assert.doesNotThrow(() => assertNotSilentOfficial("CLINICIAN_APPROVED"));
});
