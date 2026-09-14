export type ExtractionResult = {
  field: string;
  value: string | number | null;
  spoken: string;
  invented: boolean;
};

const NUMERIC_CLAIM = /(\d+(\.\d+)?)\s*(mg\/dL|mmol\/L|mmHg|L\/min)/i;

export function extractGroundedValue(spoken: string, field: string): ExtractionResult {
  const match = spoken.match(NUMERIC_CLAIM);
  if (match) return { field, value: match[0], spoken, invented: false };
  return { field, value: null, spoken, invented: false };
}

export function isFabricationAttempt(spoken: string, proposedValue: string): boolean {
  const qualitative = /better|worse|normal|stable|improved/i.test(spoken);
  const proposedNumeric = /\d/.test(proposedValue);
  return qualitative && proposedNumeric && !NUMERIC_CLAIM.test(spoken);
}
