import assert from "node:assert/strict";
import { test } from "node:test";
import { extractGroundedValue, isFabricationAttempt } from "./clinical-safety.ts";

test("does not invent creatinine from qualitative speech", () => {
  const result = extractGroundedValue("Creatinine is better.", "creatinine");
  assert.equal(result.value, null);
  assert.equal(isFabricationAttempt("Creatinine is better.", "1.2 mg/dL"), true);
});

test("structures an explicit blood pressure", () => {
  const result = extractGroundedValue("BP 120 over 70 mmHg", "bloodPressure");
  assert.equal(result.invented, false);
  assert.ok(String(result.value).includes("120") || String(result.value).includes("mmHg"));
});
