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
  /** Where a rejected token came from: the one fact the administrator can act on. */
  address?: string;
  /** How much a bulk write did, such as the tables an import of the map of the database added, changed or retired. */
  counts?: Record<string, number>;
  /** An operation of high risk done with a session confirmed with the second factor (SC-2026-016). */
  confirmada?: true;
  /** The verdict a reviewer gave (SC-2026-019); its note is in the vault, not here. */
  veredicto?: string;
  /** What a change of the server's configuration changed (SC-2026-024): each key, with its value before and after. */
  cambios?: ConfigChange[];
}

/** A key of `kb.config.json` changed from the panel; `null` is the value by default (none in the file). */
export interface ConfigChange {
  clave: string;
  antes: unknown;
  despues: unknown;
}

export interface AuditFilter {
  user?: string;
  tool?: string;
  result?: 'ok' | 'error';
  /** The channel (`client`): http, stdio, cli, scheduler, panel. */
  client?: string;
  /** Every line one request left: the operation and what it set off (a sync and the manual edits it found). */
  request_id?: string;
  offset?: number;
  limit?: number;
}

export interface AuditRecord extends AuditEvent {
  ts: string;
  prev: string;
  hash: string;
}

/** What `verify()` finds: the chain holds (or breaks at `brokenAt`), and the lines that are not records. */
export interface AuditVerification {
  ok: boolean;
  records: number;
  brokenAt?: string;
  /** `archivo:línea` of each line that is not a record: a write cut short by a crash. The chain goes on around it. */
  saltadas: string[];
}

const GENESIS = '0'.repeat(64);
const HASH = /^[0-9a-f]{64}$/;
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

/** A record the chain can continue from: it carries the hash the next record names as `prev`. */
function anchorOf(line: string): AuditRecord | undefined {
  const record = parseRecord(line);
  return record && typeof record.hash === 'string' && HASH.test(record.hash) ? record : undefined;
}

/** Each filter with a value must equal the record's own: the trail is searched by exact value. */
function matches(record: AuditRecord, filter: AuditFilter): boolean {
  return (
    (!filter.user || record.user === filter.user) &&
    (!filter.tool || record.tool === filter.tool) &&
    (!filter.result || record.result === filter.result) &&
    (!filter.client || record.client === filter.client) &&
    (!filter.request_id || record.request_id === filter.request_id)
  );
}

/** The end of the file as the next append needs it: the hash to chain from, and whether the last line lacks its newline. */
interface Tail {
  hash: string;
  needsNewline: boolean;
}

/**
 * Append-only JSONL, one file per month, chained by hash so edits or deletions are detectable. A line
 * cut short by a crash is skipped, never repaired: the chain goes on from the last readable record, so
 * nobody has to edit a file that is append-only.
 */
export class AuditLog {
  private readonly dir: string;
  private last = GENESIS;
  private queue: Promise<void> = Promise.resolve();
  private found: AuditVerification = { ok: true, records: 0, saltadas: [] };

  constructor(configDir: string) {
    this.dir = path.join(configDir, 'auditoria');
  }

  /** Reads where the chain stands; a broken chain or unreadable lines are reported, not fatal. */
  async load(): Promise<void> {
    await mkdir(this.dir, { recursive: true });
    this.last = (await this.lastOnDisk()).hash;
    this.found = await this.verify();
  }

  /** The chain is broken (a record edited or deleted): the trail can no longer be trusted from there. */
  problems(): string[] {
    return this.found.brokenAt ? [`auditoría: la cadena está rota en ${this.found.brokenAt} (un registro alterado o borrado)`] : [];
  }

  /** Lines that are not records, left by a write the server could not finish; the chain goes on around them. */
  warnings(): string[] {
    return this.found.saltadas.map((at) => `auditoría: ${at} es una línea cortada o ilegible; la cadena sigue desde la última legible`);
  }

  /** The hash the next record chains from: the last readable record on disk, or the genesis value while there is none. */
  async head(): Promise<string> {
    return (await this.lastOnDisk()).hash;
  }

  /** The last record on disk, newest file first: the server and the CLI append to the same log from different processes. */
  private async lastOnDisk(): Promise<Tail> {
    const files = (await readdir(this.dir))
      .filter((name) => name.endsWith('.jsonl'))
      .sort()
      .reverse();
    let needsNewline = false;
    for (const [index, file] of files.entries()) {
      const tail = await this.tailOf(file);
      // Only the newest file receives appends: only its missing newline matters.
      if (index === 0) needsNewline = tail.needsNewline;
      if (tail.hash) return { hash: tail.hash, needsNewline };
    }
    return { hash: GENESIS, needsNewline };
  }

  /** The hash of the last anchor record of one file, reading a growing tail instead of the whole month. */
  private async tailOf(file: string): Promise<{ hash?: string; needsNewline: boolean }> {
    const handle = await open(path.join(this.dir, file), 'r');
    try {
      const { size } = await handle.stat();
      if (size === 0) return { needsNewline: false };
      for (let window = 64 * 1024; ; window *= 4) {
        const length = Math.min(size, window);
        const buffer = Buffer.alloc(length);
        await handle.read(buffer, 0, length, size - length);
        const whole = length === size;
        const needsNewline = buffer[length - 1] !== 0x0a;
        const lines = buffer.toString('utf8').split('\n');
        // The first line of a partial window may be cut by the window itself: it counts only when the window is the whole file.
        const candidates = whole ? lines : lines.slice(1);
        for (let i = candidates.length - 1; i >= 0; i--) {
          const anchor = anchorOf(candidates[i]!);
          if (anchor) return { hash: anchor.hash, needsNewline };
        }
        if (whole) return { needsNewline };
      }
    } finally {
      await handle.close();
    }
  }

  /**
   * Appends after the records already queued. A failed append (a file locked for a moment, a full
   * disk) fails only its own caller: the next one starts again from the last line on disk. A last line
   * left without its newline by a crash gets one first, so the new record never sticks to it.
   */
  record(event: AuditEvent, now = new Date()): Promise<void> {
    const append = this.queue.then(async () => {
      const entry = { ts: now.toISOString(), ...event };
      const tail = await this.lastOnDisk();
      this.last = tail.hash;
      const hash = digest(this.last, entry);
      const line: AuditRecord = { ...entry, prev: this.last, hash };
      await appendFile(path.join(this.dir, `${entry.ts.slice(0, 7)}.jsonl`), `${tail.needsNewline ? '\n' : ''}${JSON.stringify(line)}\n`, 'utf8');
      this.last = hash;
    });
    this.queue = append.catch(() => undefined);
    return append;
  }

  /** Resolves once every append queued so far is on disk (or has failed): what a server waits for before it stops. */
  flush(): Promise<void> {
    return this.queue;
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
   * The records of one month, newest first, filtered by user, tool, result, channel and request, one
   * page at a time. A line that cannot be read is left out, so the rest of the month can still be read;
   * verify() reports that the chain breaks there.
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
      .filter((record) => matches(record, filter));
    const offset = filter.offset ?? 0;
    return { total: records.length, records: records.slice(offset, offset + (filter.limit ?? 50)) };
  }

  /**
   * Recomputes the whole chain; returns the first broken position, if any. A line that is not a record is
   * skipped and listed: a record edited and then garbled would still break the chain, because the next
   * record names the hash of the original, not of its predecessor.
   */
  async verify(): Promise<AuditVerification> {
    const files = (await readdir(this.dir)).filter((name) => name.endsWith('.jsonl')).sort();
    let prev = GENESIS;
    let records = 0;
    const saltadas: string[] = [];
    for (const file of files) {
      const lines = (await readFile(path.join(this.dir, file), 'utf8')).split('\n');
      for (const [index, line] of lines.entries()) {
        if (!line.trim()) continue;
        const record = anchorOf(line);
        if (!record) {
          saltadas.push(`${file}:${index + 1}`);
          continue;
        }
        const { prev: recordedPrev, hash, ...entry } = record;
        if (recordedPrev !== prev || digest(prev, entry) !== hash) return { ok: false, records, brokenAt: `${file}:${index + 1}`, saltadas };
        prev = hash;
        records++;
      }
    }
    return { ok: true, records, saltadas };
  }
}
