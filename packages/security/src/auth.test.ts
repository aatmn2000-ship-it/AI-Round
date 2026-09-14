import assert from "node:assert/strict";
import { test } from "node:test";
import { AuthenticationError, createDevTokenVerifier } from "./auth.ts";

test("rejects missing bearer token", () => {
  const v = createDevTokenVerifier();
  assert.throws(() => v.verify(undefined), AuthenticationError);
  assert.throws(() => v.verify("Basic abc"), AuthenticationError);
});

test("accepts well-formed development token", () => {
  const token = createDevTokenVerifier().verify("Bearer tenant-1.user-9.PHYSICIAN");
  assert.equal(token.tenantId, "tenant-1");
  assert.equal(token.sub, "user-9");
  assert.deepEqual(token.roles, ["PHYSICIAN"]);
});
