import assert from "node:assert/strict";
import { test } from "node:test";
import { assertPermission, AuthorizationError, permissionsForRoles } from "./rbac.ts";

test("physician cannot export audio by default", () => {
  const perms = permissionsForRoles(["PHYSICIAN"]);
  assert.equal(perms.includes("audio.export"), false);
  assert.throws(() => assertPermission(perms, "audio.export"), AuthorizationError);
});

test("auditor can read audit but not approve rounds", () => {
  const perms = permissionsForRoles(["AUDITOR"]);
  assert.equal(perms.includes("audit.read"), true);
  assert.equal(perms.includes("round.approve"), false);
});
