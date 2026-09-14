import type { NoteLayer, Provenance } from "../../../../packages/shared-types/src/index.ts";

export type StructuredField = {
  key: string;
  value: string | null;
  layer: NoteLayer;
  provenance: Provenance;
  uncertain: boolean;
};

export interface ClinicalStructuringProvider {
  readonly name: string;
  structure(input: {
    tenantId: string;
    transcriptText: string;
    transcriptionPath: Provenance["transcriptionPath"];
    providerOrEngine?: string;
    modelVersion?: string;
  }): Promise<StructuredField[]>;
}

export interface SummaryProvider {
  readonly name: string;
  summarize(input: {
    tenantId: string;
    approvedSectionText: string[];
  }): Promise<{ summary: string; grounded: boolean }>;
}

export class GroundedOnlyStructuringProvider implements ClinicalStructuringProvider {
  readonly name = "grounded-only-v1";

  async structure(input: Parameters<ClinicalStructuringProvider["structure"]>[0]): Promise<StructuredField[]> {
    const text = input.transcriptText.trim();
    if (!text) return [];
    return [
      {
        key: "physician_statement",
        value: text,
        layer: "PHYSICIAN_STATEMENT",
        provenance: {
          systemGenerated: false,
          clinicianEdit: false,
          transcriptionPath: input.transcriptionPath,
          providerOrEngine: input.providerOrEngine,
          modelVersion: input.modelVersion,
        },
        uncertain: false,
      },
    ];
  }
}

export class ApprovalBoundSummaryProvider implements SummaryProvider {
  readonly name = "approval-bound-v1";

  async summarize(input: Parameters<SummaryProvider["summarize"]>[0]): Promise<{ summary: string; grounded: boolean }> {
    if (input.approvedSectionText.length === 0) {
      return { summary: "", grounded: true };
    }
    return { summary: input.approvedSectionText.join("\n"), grounded: true };
  }
}
