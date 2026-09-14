import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ApprovalBoundSummaryProvider,
  GroundedOnlyStructuringProvider,
} from "../../apps/api/src/transcription/clinical-providers.ts";

test("structuring preserves the spoken statement and does not invent fields", async () => {
  const provider = new GroundedOnlyStructuringProvider();
  const fields = await provider.structure({
    tenantId: "t1",
    transcriptText: "Creatinine is better.",
    transcriptionPath: "LOCAL",
    providerOrEngine: "unconfigured-local",
  });
  assert.equal(fields.length, 1);
  assert.equal(fields[0]?.key, "physician_statement");
  assert.equal(fields[0]?.value, "Creatinine is better.");
  assert.equal(fields.some((f) => f.key === "creatinine"), false);
});

test("summary only uses approved text", async () => {
  const summary = await new ApprovalBoundSummaryProvider().summarize({
    tenantId: "t1",
    approvedSectionText: [],
  });
  assert.equal(summary.summary, "");
  assert.equal(summary.grounded, true);
});
