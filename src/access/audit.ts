import { createHash, createHmac } from 'node:crypto';
import { appendFile, mkdir, open, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { auditKeyOf } from './crypto-box.ts';

export interface AuditEvent {
  user: string;
  role: string;
  authenticated: boolean;
  /** Channel that originated the request: http, stdio, cli, scheduler, panel, api, oauth, cuenta. */
  client?: string;
  /** Same id as the `KB-Request-Id` trailer of the commit this operation made, if any. */
  request_id?: string;
  tool: string;
  ids: string[];
  result: 'ok' | 'error';
  code?: string;
  commit?: string;
  served?: string;
  /**
   * Where the request came from: every HTTP request since SC-2026-032 (panel, API, MCP); before it, only the sign-ins,
   * OAuth and the rejected tokens. The console, the local MCP and the server itself have none.
   */
  address?: string;
  /** How much a bulk write did, such as the tables an import of the map of the database added, changed or retired. */
  counts?: Record<string, number>;
  /** An operation of high risk done with a session confirmed with the second factor (SC-2026-016). */
  confirmada?: true;
  /** The verdict a reviewer gave (SC-2026-019); its note is in the vault, not here. */
  veredicto?: string;
  /** What a change of the server's configuration changed (SC-2026-024): each key, with its value before and after. */
  cambios?: ConfigChange[];
  /** The operation wrote (SC-2026-056): what the alert «fuera de horario» looks at. Absent in reads and in older lines. */
  escritura?: true;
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
  /** The channel (`client`): http, stdio, cli, scheduler, panel, api, oauth, cuenta. */
  client?: string;
  /** Every line one request left: the operation and what it set off (a sync and the manual edits it found). */
  request_id?: string;
  /** One of the ids the record names: an entry, or a user as `USR-<usuario>` (SC-2026-032). */
  entry?: string;
  /** Where the request came from; `::ffff:10.0.0.5` and `10.0.0.5` are the same address. */
  address?: string;
  /** From this day on (`AAAA-MM-DD`, included), by the server's local date. */
  from?: string;
  /** Up to this day (`AAAA-MM-DD`, included), by the server's local date. */
  to?: string;
  offset?: number;
  limit?: number;
}

export interface AuditRecord extends AuditEvent {
  ts: string;
  /** 2 when `hash` is an HMAC with the key of the audit trail (SC-2026-032); absent in the SHA-256 records of before. */
  v?: 2;
  prev: string;
  hash: string;
}

/** What `verify()` finds: the chain holds (or breaks at `brokenAt`, and why), and the lines that are not records. */
export interface AuditVerification {
  ok: boolean;
  records: number;
  brokenAt?: string;
  /** Why the chain breaks at `brokenAt`, in words the administrator reads. */
  motivo?: string;
  /** `archivo:línea` of each line that is not a record: a write cut short by a crash. The chain goes on around it. */
  saltadas: string[];
  /** `archivo:línea` of the first record chained with the key (SC-2026-032): every record after it carries it too. */
  con_clave_desde?: string;
  /** How many daily anchors the chain was compared against. */
  anclas: number;
}

/** A daily anchor (SC-2026-032): how many records the chain had that day and the hash of the last one, signed. */
export interface AuditAnchor {
  fecha: string;
  registros: number;
  cabeza: string;
  mac: string;
}

const GENESIS = '0'.repeat(64);
const HASH = /^[0-9a-f]{64}$/;
/** A monthly file is `AAAA-MM.jsonl`; the month is also part of a path, so nothing else is accepted. */
const MONTH = /^\d{4}-\d{2}$/;
/** The files of the chain, one per month: anything else in the folder, like the anchors, is not part of it. */
const MONTH_FILE = /^\d{4}-\d{2}\.jsonl$/;
/** Where the daily anchors are kept, next to the months; the backup takes them too. */
export const ANCHORS_FILE = 'anclas.jsonl';

/** Why a record does not chain: what the trail said before there were other reasons. */
const ALTERED = 'un registro alterado o borrado';
/** A last line that is not a record: a write cut by a crash, or an end cut on purpose. The next record settles it. */
const LAST_LINE = 'la última línea es ilegible: una escritura cortada o un final recortado';

function digest(prev: string, event: object): string {
  return createHash('sha256').update(prev).update(JSON.stringify(event)).digest('hex');
}

/** The hash of a record chained with the key: whoever edits the file cannot make it again without `clave.key`. */
function keyedDigest(key: Buffer, prev: string, event: object): string {
  return createHmac('sha256', key).update(prev).update(JSON.stringify(event)).digest('hex');
}

function anchorMac(key: Buffer, anchor: Omit<AuditAnchor, 'mac'>): string {
  return createHmac('sha256', key)
    .update(JSON.stringify(['ancla', anchor.fecha, anchor.registros, anchor.cabeza]))
    .digest('hex');
}

/** The server's local day of a moment, `AAAA-MM-DD`: what the filters by date and the anchors name. */
export function localDay(at: Date): string {
  return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
}

/** An IPv4 address seen through an IPv6 socket (`::ffff:10.0.0.5`) is the IPv4 address. */
function bareAddress(address: string): string {
  return address.toLowerCase().replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/, '');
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
  const day = filter.from || filter.to ? localDay(new Date(record.ts)) : '';
  return (
    (!filter.user || record.user === filter.user) &&
    (!filter.tool || record.tool === filter.tool) &&
    (!filter.result || record.result === filter.result) &&
    (!filter.client || record.client === filter.client) &&
    (!filter.request_id || record.request_id === filter.request_id) &&
    (!filter.entry || (Array.isArray(record.ids) && record.ids.includes(filter.entry))) &&
    (!filter.address || (typeof record.address === 'string' && bareAddress(record.address) === bareAddress(filter.address))) &&
    (!filter.from || day >= filter.from) &&
    (!filter.to || day <= filter.to)
  );
}

/** The end of the file as the next append needs it: the hash to chain from, and whether the last line lacks its newline. */
interface Tail {
  hash: string;
  needsNewline: boolean;
}

/** The anchors on disk: those that can be read, where each is, and the lines that cannot. */
interface Anchors {
  list: Array<AuditAnchor & { at: string }>;
  saltadas: string[];
  needsNewline: boolean;
}

export interface AuditLogOptions {
  /** The folder with `clave.key`: the configuration folder by default; a backup keeps it in `config/`. */
  keyDir?: string;
}

/**
 * Append-only JSONL, one file per month, chained by hash so edits or deletions are detectable. Since
 * SC-2026-032 each record is chained with an HMAC under a key derived from `clave.key` (`v: 2`), and once a day
 * the head of the chain is anchored, so a chain cut or made again before the last anchor is detected too. A
 * line cut short by a crash is skipped, never repaired: the chain goes on from the last readable record, so
 * nobody has to edit a file that is append-only.
 */
export class AuditLog {
  private readonly dir: string;
  private readonly keyDir: string;
  private key: Buffer | undefined;
  private last = GENESIS;
  private queue: Promise<void> = Promise.resolve();
  private found: AuditVerification = { ok: true, records: 0, saltadas: [], anclas: 0 };

  constructor(configDir: string, options: AuditLogOptions = {}) {
    this.dir = path.join(configDir, 'auditoria');
    this.keyDir = options.keyDir ?? configDir;
  }

  /** The key of the chain, once its folder has one: looked for again while there is none. */
  private async keyOf(): Promise<Buffer | undefined> {
    this.key ??= await auditKeyOf(this.keyDir);
    return this.key;
  }

  /** Reads where the chain stands; a broken chain or unreadable lines are reported, not fatal. */
  async load(): Promise<void> {
    await mkdir(this.dir, { recursive: true });
    this.last = (await this.lastOnDisk()).hash;
    this.found = await this.verify();
  }

  /** The chain is broken (a record edited or deleted, an end cut): the trail can no longer be trusted from there. */
  problems(): string[] {
    return this.found.brokenAt ? [`auditoría: la cadena está rota en ${this.found.brokenAt} (${this.found.motivo ?? ALTERED})`] : [];
  }

  /** Lines that are not records, left by a write the server could not finish; the chain goes on around them. */
  warnings(): string[] {
    return this.found.saltadas.map((at) => `auditoría: ${at} es una línea cortada o ilegible; la cadena sigue desde la última legible`);
  }

  /** The hash the next record chains from: the last readable record on disk, or the genesis value while there is none. */
  async head(): Promise<string> {
    return (await this.lastOnDisk()).hash;
  }

  /** The monthly files, oldest first. */
  private async monthFiles(): Promise<string[]> {
    return (await readdir(this.dir)).filter((name) => MONTH_FILE.test(name)).sort();
  }

  /** The last record on disk, newest file first: the server and the CLI append to the same log from different processes. */
  private async lastOnDisk(): Promise<Tail> {
    const files = (await this.monthFiles()).reverse();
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
   * left without its newline by a crash gets one first, so the new record never sticks to it. With the
   * key, the record is chained with it (`v: 2`), and the hash covers that mark too.
   */
  record(event: AuditEvent, now = new Date()): Promise<void> {
    const append = this.queue.then(async () => {
      const key = await this.keyOf();
      const entry = { ts: now.toISOString(), ...event, ...(key ? { v: 2 as const } : {}) };
      const tail = await this.lastOnDisk();
      this.last = tail.hash;
      const hash = key ? keyedDigest(key, this.last, entry) : digest(this.last, entry);
      const line: AuditRecord = { ...entry, prev: this.last, hash };
      await appendFile(path.join(this.dir, `${entry.ts.slice(0, 7)}.jsonl`), `${tail.needsNewline ? '\n' : ''}${JSON.stringify(line)}\n`, 'utf8');
      this.last = hash;
      // A cut last line is no longer the last one: from now on it is a skipped line, as verify() says.
      if (this.found.motivo === LAST_LINE) {
        const { brokenAt: _at, motivo: _why, ...rest } = this.found;
        this.found = { ...rest, ok: true };
      }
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
      .filter((name) => MONTH_FILE.test(name))
      .map((name) => name.slice(0, 7))
      .sort()
      .reverse();
  }

  /**
   * The records of one month, newest first, filtered by user, tool, result, channel, request, entry, address
   * and days, one page at a time. A line that cannot be read is left out, so the rest of the month can still be
   * read; verify() reports that the chain breaks there.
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

  /** The anchors written so far, oldest first; a line that is not one (a write cut by a crash) is skipped. */
  private async readAnchors(): Promise<Anchors> {
    const text = await readFile(path.join(this.dir, ANCHORS_FILE), 'utf8').catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return '';
      throw error;
    });
    const list: Anchors['list'] = [];
    const saltadas: string[] = [];
    for (const [index, line] of text.split('\n').entries()) {
      if (!line.trim()) continue;
      const value = parseRecord(line) as Partial<AuditAnchor> | undefined;
      const at = `${ANCHORS_FILE}:${index + 1}`;
      const valid =
        value && typeof value.fecha === 'string' && Number.isSafeInteger(value.registros) && typeof value.cabeza === 'string' && typeof value.mac === 'string';
      if (valid) list.push({ fecha: value.fecha!, registros: value.registros!, cabeza: value.cabeza!, mac: value.mac!, at });
      else saltadas.push(at);
    }
    return { list, saltadas, needsNewline: text.length > 0 && !text.endsWith('\n') };
  }

  /** How many readable records the chain has, and the hash of the last one: what an anchor keeps. */
  private async count(): Promise<{ records: number; head: string }> {
    let records = 0;
    let head = GENESIS;
    for (const file of await this.monthFiles()) {
      for (const line of (await readFile(path.join(this.dir, file), 'utf8')).split('\n')) {
        const record = line.trim() ? anchorOf(line) : undefined;
        if (!record) continue;
        records++;
        head = record.hash;
      }
    }
    return { records, head };
  }

  /**
   * Notes the head of the chain once a day (SC-2026-032) in `anclas.jsonl`, signed with the key: a chain cut, or
   * made again, before the last anchor no longer matches it. Nothing without the key, without records, or when the
   * day already has its anchor. Queued with the appends, so it never counts half of one.
   */
  anchor(now = new Date()): Promise<AuditAnchor | undefined> {
    const run = this.queue.then(async () => {
      const key = await this.keyOf();
      if (!key) return undefined;
      const anchors = await this.readAnchors();
      const fecha = localDay(now);
      if (anchors.list.some((anchor) => anchor.fecha === fecha)) return undefined;
      const { records, head } = await this.count();
      if (!records) return undefined;
      const body = { fecha, registros: records, cabeza: head };
      const anchor: AuditAnchor = { ...body, mac: anchorMac(key, body) };
      await appendFile(path.join(this.dir, ANCHORS_FILE), `${anchors.needsNewline ? '\n' : ''}${JSON.stringify(anchor)}\n`, 'utf8');
      return anchor;
    });
    this.queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  /**
   * Recomputes the whole chain; returns the first broken position, if any, and why. A line that is not a record
   * is skipped and listed: a record edited and then garbled would still break the chain, because the next
   * record names the hash of the original, not of its predecessor; a last line that is not one breaks it, since
   * nothing after it says what it was. Once a record carries the key, every later one must; each anchor must be
   * signed with the key, and the chain must still have, at its count, the head it noted.
   */
  async verify(): Promise<AuditVerification> {
    const key = await this.keyOf();
    const files = await this.monthFiles();
    const anchors = await this.readAnchors();
    const saltadas: string[] = [...anchors.saltadas];
    let prev = GENESIS;
    let records = 0;
    let keyedFrom: string | undefined;
    let lastUnreadable: string | undefined;
    let lastRead: string | undefined;
    const broken = (brokenAt: string, motivo: string): AuditVerification => ({
      ok: false,
      records,
      brokenAt,
      motivo,
      saltadas,
      ...(keyedFrom ? { con_clave_desde: keyedFrom } : {}),
      anclas: anchors.list.length,
    });

    const byCount = new Map<number, AuditAnchor[]>();
    for (const anchor of anchors.list) {
      if (!key) return broken(anchor.at, 'hay anclas y falta la clave del servidor (clave.key) para comprobarlas');
      if (anchorMac(key, anchor) !== anchor.mac) return broken(anchor.at, 'un ancla alterada');
      byCount.set(anchor.registros, [...(byCount.get(anchor.registros) ?? []), anchor]);
    }

    for (const file of files) {
      const lines = (await readFile(path.join(this.dir, file), 'utf8')).split('\n');
      for (const [index, line] of lines.entries()) {
        if (!line.trim()) continue;
        const at = `${file}:${index + 1}`;
        const record = anchorOf(line);
        if (!record) {
          saltadas.push(at);
          lastUnreadable = at;
          continue;
        }
        lastUnreadable = undefined;
        lastRead = at;
        const { prev: recordedPrev, hash, ...entry } = record;
        const keyed = entry.v === 2;
        if (keyed && !key) return broken(at, 'un registro con clave y falta la clave del servidor (clave.key) para comprobarlo');
        if (!keyed && keyedFrom) return broken(at, 'un registro sin clave después de que rige la clave');
        const expected = keyed ? keyedDigest(key!, prev, entry) : digest(prev, entry);
        if (recordedPrev !== prev || expected !== hash) return broken(at, ALTERED);
        if (keyed && !keyedFrom) keyedFrom = at;
        prev = hash;
        records++;
        for (const anchor of byCount.get(records) ?? []) {
          if (anchor.cabeza !== hash) return broken(at, `no coincide con el ancla del ${anchor.fecha}: la auditoría se rehízo desde antes de esa fecha`);
        }
      }
    }

    const longest = anchors.list.reduce<AuditAnchor | undefined>((max, anchor) => (!max || anchor.registros > max.registros ? anchor : max), undefined);
    if (longest && records < longest.registros) {
      return broken(
        lastRead ?? (files.at(-1) ? `${files.at(-1)}:1` : ANCHORS_FILE),
        `el ancla del ${longest.fecha} cuenta ${longest.registros} registros y la auditoría tiene ${records}: le cortaron el final`,
      );
    }
    if (lastUnreadable) return broken(lastUnreadable, LAST_LINE);
    return { ok: true, records, saltadas, ...(keyedFrom ? { con_clave_desde: keyedFrom } : {}), anclas: anchors.list.length };
  }
}
