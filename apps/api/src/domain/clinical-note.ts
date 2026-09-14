import type { NoteLayer, Provenance } from "../../../../packages/shared-types/src/index.ts";

export type ClinicalNoteSection = {
  key: string;
  text: string;
  layer: NoteLayer;
  provenance: Provenance;
};

export type ClinicalNote = {
  id: string;
  tenantId: string;
  patientId: string;
  encounterId: string;
  bedId: string;
  version: number;
  sections: ClinicalNoteSection[];
  approvedBy?: string;
  approvedAt?: string;
};

export function promoteToOfficial(note: ClinicalNote, actorId: string): ClinicalNote {
  return {
    ...note,
    version: note.version + 1,
    approvedBy: actorId,
    approvedAt: new Date().toISOString(),
    sections: note.sections.map((s) => ({
      ...s,
      layer: "CLINICIAN_APPROVED",
      provenance: { ...s.provenance, clinicianEdit: true },
    })),
  };
}

export function assertNotSilentOfficial(layer: NoteLayer): void {
  if (layer !== "CLINICIAN_APPROVED") {
    throw new Error("AI draft cannot become the official record without clinician approval");
  }
}
