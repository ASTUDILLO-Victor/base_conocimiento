import { createHash } from 'node:crypto';
import { appendFile, mkdir, open, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

export interface AuditEvent {
  user: string;
  role: string;
  authenticated: boolean;
  /** Channel that originated the request: http, stdio, cli, scheduler, panel. */
  client?: string;
  /** Same id as the `KB-Request-Id` trailer of the commit this operation made, if any. */
  request_id?: string;
  tool: string;
  ids: string[];
  result: 'ok' | 'error';
  code?: string;
  commit?: string;
  served?: string;
}

export interface AuditFilter {
  user?: string;
  tool?: string;
  result?: 'ok' | 'error';
  offset?: number;
  limit?: number;
}

export interface AuditRecord extends AuditEvent {
  ts: string;
  prev: string;
  hash: string;
}

const GENESIS = '0'.repeat(64);
/** A monthly file is `AAAA-MM.jsonl`; the month is also part of a path, so nothing else is accepted. */
const MONTH = /^\d{4}-\d{2}$/;

function digest(prev: string, event: AuditEvent & { ts: string }): string {
  return createHash('sha256').update(prev).update(JSON.stringify(event)).digest('hex');
}

/** A line that is not a JSON object (cut short by a crash, or edited by hand) cannot be a record. */
function parseRecord(line: string): AuditRecord | undefined {
  try {
    const value = JSON.parse(line) as unknown;
    return value !== null && typeof value === 'object' ? (value as AuditRecord) : undefined;
  } catch {
    return undefined;
  }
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
    this.last = await this.lastOnDisk();
  }

  /** Hash of the last record on disk: the server and the CLI append to the same log from different processes. */
  private async lastOnDisk(): Promise<string> {
    const files = (await readdir(this.dir)).filter((name) => name.endsWith('.jsonl')).sort();
    const latest = files.at(-1);
    if (!latest) return GENESIS;
    const handle = await open(path.join(this.dir, latest), 'r');
    try {
      const { size } = await handle.stat();
      // Reads a growing tail until it holds the whole last line, instead of the whole monthly file.
      for (let window = 64 * 1024; ; window *= 4) {
        const length = Math.min(size, window);
        const buffer = Buffer.alloc(length);
        await handle.read(buffer, 0, length, size - length);
        const text = buffer.toString('utf8').trimEnd();
        const start = text.lastIndexOf('\n');
        if (start >= 0 || length === size) {
          const lastLine = text.slice(start + 1);
          return lastLine ? (JSON.parse(lastLine) as AuditRecord).hash : GENESIS;
        }
      }
    } finally {
      await handle.close();
    }
  }

  /**
   * Appends after the records already queued. A failed append (a file locked for a moment, a full
   * disk) fails only its own caller: the next one starts again from the last line on disk.
   */
  record(event: AuditEvent, now = new Date()): Promise<void> {
    const append = this.queue.then(async () => {
      const entry = { ts: now.toISOString(), ...event };
      this.last = await this.lastOnDisk();
      const hash = digest(this.last, entry);
      const line: AuditRecord = { ...entry, prev: this.last, hash };
      await appendFile(path.join(this.dir, `${entry.ts.slice(0, 7)}.jsonl`), `${JSON.stringify(line)}\n`, 'utf8');
      this.last = hash;
    });
    this.queue = append.catch(() => undefined);
    return append;
  }

  /** Months with records (`AAAA-MM`), newest first. */
  async months(): Promise<string[]> {
    const files = await readdir(this.dir).catch(() => [] as string[]);
    return files
      .filter((name) => /^\d{4}-\d{2}\.jsonl$/.test(name))
      .map((name) => name.slice(0, 7))
      .sort()
      .reverse();
  }

  /**
   * The records of one month, newest first, filtered by user, tool and result, one page at a time. A
   * line that cannot be read is left out, so the rest of the month can still be read; verify() reports
   * that the chain breaks there.
   */
  async read(month: string, filter: AuditFilter = {}): Promise<{ total: number; records: AuditRecord[] }> {
    if (!MONTH.test(month)) throw new Error(`Mes inválido: ${month}; use AAAA-MM`);
    const text = await readFile(path.join(this.dir, `${month}.jsonl`), 'utf8').catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return '';
      throw error;
    });
    const records = text
      .split('\n')
      .filter(Boolean)
      .map(parseRecord)
      .filter((record) => record !== undefined)
      .reverse()
      .filter(
        (record) =>
          (!filter.user || record.user === filter.user) && (!filter.tool || record.tool === filter.tool) && (!filter.result || record.result === filter.result),
      );
    const offset = filter.offset ?? 0;
    return { total: records.length, records: records.slice(offset, offset + (filter.limit ?? 50)) };
  }

  /** Recomputes the whole chain; returns the first broken position, if any. */
  async verify(): Promise<{ ok: boolean; records: number; brokenAt?: string }> {
    const files = (await readdir(this.dir)).filter((name) => name.endsWith('.jsonl')).sort();
    let prev = GENESIS;
    let records = 0;
    for (const file of files) {
      const lines = (await readFile(path.join(this.dir, file), 'utf8')).split('\n').filter(Boolean);
      for (const [index, line] of lines.entries()) {
        const record = parseRecord(line);
        if (!record) return { ok: false, records, brokenAt: `${file}:${index + 1}` };
        const { prev: recordedPrev, hash, ...entry } = record;
        if (recordedPrev !== prev || digest(prev, entry) !== hash) return { ok: false, records, brokenAt: `${file}:${index + 1}` };
        prev = hash;
        records++;
      }
    }
    return { ok: true, records };
  }
}
