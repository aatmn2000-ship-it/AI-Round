import type { TranscriptionPath } from "../../../../packages/shared-types/src/index.ts";

export type StreamSession = {
  sessionId: string;
  path: TranscriptionPath;
  providerOrEngine: string;
  modelVersion?: string;
};

export interface SpeechToTextProvider {
  readonly kind: TranscriptionPath;
  readonly name: string;
  health(): Promise<boolean>;
  startSession(tenantId: string): Promise<StreamSession>;
}

export interface LocalSpeechToTextProvider extends SpeechToTextProvider {
  readonly kind: "LOCAL";
}

export interface OnlineSpeechToTextProvider extends SpeechToTextProvider {
  readonly kind: "ONLINE";
}

export class UnavailableLocalProvider implements LocalSpeechToTextProvider {
  readonly kind = "LOCAL" as const;
  readonly name = "unconfigured-local";
  async health(): Promise<boolean> {
    return false;
  }
  async startSession(): Promise<StreamSession> {
    throw new Error("Local STT engine is not configured");
  }
}

export class UnavailableOnlineProvider implements OnlineSpeechToTextProvider {
  readonly kind = "ONLINE" as const;
  readonly name = "unconfigured-online";
  async health(): Promise<boolean> {
    return false;
  }
  async startSession(): Promise<StreamSession> {
    throw new Error("Online STT provider is not configured; credentials stay server-side");
  }
}

export type ProviderRegistry = {
  local: LocalSpeechToTextProvider;
  online: OnlineSpeechToTextProvider;
};

export function defaultProviderRegistry(): ProviderRegistry {
  return { local: new UnavailableLocalProvider(), online: new UnavailableOnlineProvider() };
}
