import assert from "node:assert/strict";
import { test } from "node:test";
import { assertSameTenant, TenantIsolationError } from "./tenant.ts";

test("same tenant is allowed", () => {
  assert.doesNotThrow(() => assertSameTenant("t1", "t1"));
});

test("cross tenant is denied", () => {
  assert.throws(() => assertSameTenant("t1", "t2"), TenantIsolationError);
});
