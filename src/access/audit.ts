import { createHash } from 'node:crypto';
import { appendFile, mkdir, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

export interface AuditEvent {
  user: string;
  role: string;
  authenticated: boolean;
  tool: string;
  ids: string[];
  result: 'ok' | 'error';
  code?: string;
  commit?: string;
  served?: string;
}

interface AuditRecord extends AuditEvent {
  ts: string;
  prev: string;
  hash: string;
}

const GENESIS = '0'.repeat(64);

function digest(prev: string, event: AuditEvent & { ts: string }): string {
  return createHash('sha256').update(prev).update(JSON.stringify(event)).digest('hex');
}

/** Append-only JSONL, one file per month, chained by hash so edits or deletions are detectable. */
export class AuditLog {
  private readonly dir: string;
  private last = GENESIS;
  private queue: Promise<void> = Promise.resolve();

  constructor(configDir: string) {
    this.dir = path.join(configDir, 'auditoria');
  }

  async load(): Promise<void> {
    await mkdir(this.dir, { recursive: true });
    const files = (await readdir(this.dir)).filter((name) => name.endsWith('.jsonl')).sort();
    const latest = files.at(-1);
    if (!latest) return;
    const lines = (await readFile(path.join(this.dir, latest), 'utf8')).trim().split('\n').filter(Boolean);
    const lastLine = lines.at(-1);
    if (lastLine) this.last = (JSON.parse(lastLine) as AuditRecord).hash;
  }

  record(event: AuditEvent, now = new Date()): Promise<void> {
    this.queue = this.queue.then(async () => {
      const entry = { ts: now.toISOString(), ...event };
      const hash = digest(this.last, entry);
      const line: AuditRecord = { ...entry, prev: this.last, hash };
      await appendFile(path.join(this.dir, `${entry.ts.slice(0, 7)}.jsonl`), `${JSON.stringify(line)}\n`, 'utf8');
      this.last = hash;
    });
    return this.queue;
  }

  head(): string {
    return this.last;
  }

  /** Recomputes the whole chain; returns the first broken position, if any. */
  async verify(): Promise<{ ok: boolean; records: number; brokenAt?: string }> {
    const files = (await readdir(this.dir)).filter((name) => name.endsWith('.jsonl')).sort();
    let prev = GENESIS;
    let records = 0;
    for (const file of files) {
      const lines = (await readFile(path.join(this.dir, file), 'utf8')).split('\n').filter(Boolean);
      for (const [index, line] of lines.entries()) {
        const { prev: recordedPrev, hash, ...entry } = JSON.parse(line) as AuditRecord;
        if (recordedPrev !== prev || digest(prev, entry) !== hash) return { ok: false, records, brokenAt: `${file}:${index + 1}` };
        prev = hash;
        records++;
      }
    }
    return { ok: true, records };
  }
}
