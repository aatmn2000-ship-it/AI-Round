export type AppSecrets = {
  databaseUrl: string;
  jwtIssuer: string;
  jwtAudience: string;
  jwtPublicKeyPem?: string;
  onlineTranscriptionApiKey?: string;
  auditHashSecret?: string;
};

export function loadServerSecrets(env: NodeJS.ProcessEnv = process.env): AppSecrets {
  if (env.NODE_ENV === "production" && env.TRANSCRIPTION_ONLINE_API_KEY && env.TRANSCRIPTION_ONLINE_API_KEY.length < 8) {
    throw new Error("Refusing weak online transcription credential in production");
  }
  return {
    databaseUrl: env.DATABASE_URL ?? "postgresql://airound:airound@localhost:5432/airound",
    jwtIssuer: env.JWT_ISSUER ?? "ai-round",
    jwtAudience: env.JWT_AUDIENCE ?? "ai-round-api",
    jwtPublicKeyPem: env.JWT_PUBLIC_KEY_PEM,
    onlineTranscriptionApiKey: env.TRANSCRIPTION_ONLINE_API_KEY,
    auditHashSecret: env.AUDIT_HASH_SECRET,
  };
}

export function assertNoClientSecrets(bundle: Record<string, unknown>): void {
  const banned = ["TRANSCRIPTION_ONLINE_API_KEY", "DATABASE_URL", "JWT_PRIVATE_KEY", "AUDIT_HASH_SECRET"];
  for (const key of banned) {
    if (key in bundle && bundle[key]) {
      throw new Error(`Secret ${key} must never be sent to a client bundle`);
    }
  }
}
