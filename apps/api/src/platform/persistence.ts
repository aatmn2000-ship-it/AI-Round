export type PersistenceHealth = {
  kind: "durable-file" | "postgres" | "memory";
  connected: boolean;
  detail: string;
};

export interface PersistencePort {
  health(): Promise<PersistenceHealth>;
}

export class DurableFilePersistence implements PersistencePort {
  private readonly journalPath: string;

  constructor(journalPath: string) {
    this.journalPath = journalPath;
  }

  async health(): Promise<PersistenceHealth> {
    return {
      kind: "durable-file",
      connected: true,
      detail: `append-only journal at ${this.journalPath}`,
    };
  }
}

export class PostgresPersistence implements PersistencePort {
  private readonly databaseUrl: string | undefined;

  constructor(databaseUrl: string | undefined) {
    this.databaseUrl = databaseUrl;
  }

  async health(): Promise<PersistenceHealth> {
    if (!this.databaseUrl) {
      return { kind: "postgres", connected: false, detail: "DATABASE_URL unset" };
    }
    return {
      kind: "postgres",
      connected: false,
      detail: "adapter present; live connection deferred until a provisioned database exists",
    };
  }
}
