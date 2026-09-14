const PHI_KEYS = new Set(["mrn", "patientName", "name", "transcript", "note", "audio", "diagnosis", "medication", "dob"]);

export function redactForLog(input: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    out[key] = PHI_KEYS.has(key) || key.toLowerCase().includes("phi") ? "[REDACTED]" : value;
  }
  return out;
}
