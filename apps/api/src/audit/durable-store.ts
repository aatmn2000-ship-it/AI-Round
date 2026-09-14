import { appendFile, mkdir, readFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { AuditEvent } from "./events.ts";
import { type AuditStore } from "./store.ts";
import { type ChainedAuditRecord, genesisHash, link, verifyChain } from "./chain.ts";

export class DurableAuditStore implements AuditStore {
  private records: ChainedAuditRecord[] = [];
  private tip = genesisHash();
  private loaded = false;
  private readonly journalPath: string;

  constructor(journalPath: string) {
    this.journalPath = journalPath;
  }

  async load(): Promise<void> {
    if (this.loaded) return;
    try {
      const raw = await readFile(this.journalPath, "utf8");
      const lines = raw.split("\n").filter((line) => line.length > 0);
      this.records = lines.map((line) => JSON.parse(line) as ChainedAuditRecord);
      verifyChain(this.records);
      const last = this.records.at(-1);
      this.tip = last?.hash ?? genesisHash();
    } catch (error) {
      const err = error as NodeJS.ErrnoException;
      if (err.code !== "ENOENT") throw error;
      this.records = [];
      this.tip = genesisHash();
    }
    this.loaded = true;
  }

  async append(event: AuditEvent): Promise<void> {
    await this.load();
    const record = link(this.tip, event);
    await mkdir(dirname(this.journalPath), { recursive: true });
    await appendFile(this.journalPath, `${JSON.stringify(record)}\n`, { encoding: "utf8", mode: 0o600 });
    this.records.push(record);
    this.tip = record.hash;
  }

  async listByTenant(tenantId: string): Promise<readonly AuditEvent[]> {
    await this.load();
    return this.records.filter((r) => r.event.tenantId === tenantId).map((r) => r.event);
  }

  async tipHash(): Promise<string> {
    await this.load();
    return this.tip;
  }
}
