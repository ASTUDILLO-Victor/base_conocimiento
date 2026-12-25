import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import * as z from 'zod/v4';
import { JsonFile } from '../graph/json-file.ts';

/**
 * How the base is used (SC-2026-034), in `<configDir>/uso/`: per day and person, how many searches, reads of
 * an entry and queries to the graphs; per entry, how many reads and the last one; and what the consumers
 * reported. Counters only: what was searched or asked is never kept.
 */
export const USAGE_DIR = 'uso';
const READS_FILE = 'lecturas.json';
const REPORTS_FILE = 'reportes.json';
/** The searches that found nothing (SC-2026-059), by day and project: never their text nor who searched. */
export const ZERO_RESULTS_FILE = 'sin-resultado.json';
/** The project of a search without one. */
export const NO_PROJECT = 'sin-proyecto';
const MONTH_FILE = /^\d{4}-\d{2}\.jsonl$/;
/** The counters are written at most this often; a server that stops writes them first (`flush`). */
const WRITE_EVERY_MS = 5 * 60_000;

export const USES = ['busquedas', 'lecturas', 'consultas_grafos'] as const;
export type Use = (typeof USES)[number];

/** One line of a month's file: one person's uses on one day. */
export interface DayUse {
  dia: string;
  usuario: string;
  busquedas: number;
  lecturas: number;
  consultas_grafos: number;
}

export const REPORT_RESULTS = ['util', 'incorrecta', 'desactualizada'] as const;
export type ReportResult = (typeof REPORT_RESULTS)[number];

/** What someone who used an entry said of it (`report_entry`); the next verdict of a reviewer attends it. */
export interface EntryReport {
  id: string;
  resultado: ReportResult;
  nota?: string;
  por: string;
  en: string;
  atendido?: { por: string; en: string };
}

/** A report that says the entry is wrong or old, and no verdict has attended yet: it puts the entry in the queue. */
export function isOpenReport(report: EntryReport): boolean {
  return report.resultado !== 'util' && !report.atendido;
}

const count = z.number().int().min(0);
const dayUse = z.strictObject({
  dia: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  usuario: z.string().min(1),
  busquedas: count,
  lecturas: count,
  consultas_grafos: count,
});
/** The reads of an entry: all of them, the last, and those of each of the last days (SC-2026-062), absent before. */
const entryReads = z.strictObject({
  lecturas: count,
  ultima_lectura: z.iso.datetime(),
  por_dia: z.record(z.string().regex(/^\d{4}-\d{2}-\d{2}$/), count).optional(),
});
const readsFile = z.strictObject({
  version: z.literal(1),
  entradas: z.record(z.string(), entryReads),
});

/** How many days of reads per entry are kept, and what the priority of the queue counts (SC-2026-062). */
export const RECENT_READ_DAYS = 30;

/** The first day of the last `RECENT_READ_DAYS` that end on `day` (YYYY-MM-DD). */
export function recentSince(day: string): string {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(Date.UTC(year!, month! - 1, date! - (RECENT_READ_DAYS - 1))).toISOString().slice(0, 10);
}

/** The reads of the last days, those before `since` dropped. */
function keptDays(days: Record<string, number> | undefined, since: string): Record<string, number> {
  return Object.fromEntries(Object.entries(days ?? {}).filter(([day]) => day >= since));
}
const reportsFile = z.strictObject({
  version: z.literal(1),
  reportes: z.array(
    z.strictObject({
      id: z.string(),
      resultado: z.enum(REPORT_RESULTS),
      nota: z.string().optional(),
      por: z.string(),
      en: z.iso.datetime(),
      atendido: z.strictObject({ por: z.string(), en: z.iso.datetime() }).optional(),
    }),
  ),
});
type ReadsFile = z.infer<typeof readsFile>;
const zeroResultsFile = z.strictObject({
  version: z.literal(1),
  dias: z.array(z.strictObject({ dia: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), proyecto: z.string().min(1).max(20), cuantas: count })),
});
type ZeroResultsFile = z.infer<typeof zeroResultsFile>;
type ReportsFile = z.infer<typeof reportsFile>;

function parsed<T>(schema: z.ZodType<T>) {
  return (raw: unknown, file: string): T => {
    const result = schema.safeParse(raw);
    if (!result.success) throw new Error(`${file} no tiene la forma esperada: ${result.error.issues[0]?.message ?? 'inválido'}`);
    return result.data;
  };
}

const dayKey = (dia: string, usuario: string) => `${dia}\u0000${usuario}`;

/** How many months of the detail per person are kept, this one included. */
export const KEPT_MONTHS = 12;

/** The month (`AAAA-MM`) `count` months before the one of `at`. */
export function monthsBefore(at: Date, count: number): string {
  const month = new Date(at.getFullYear(), at.getMonth() - count, 1);
  return `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * The usage of the base: counted in memory and written now and then, the counters of a month as one line per
 * day and person (`AAAA-MM.jsonl`), the reads per entry and the reports as JSON.
 */
export class UsageStore {
  readonly dir: string;
  readonly #reads: JsonFile<ReadsFile>;
  readonly #reports: JsonFile<ReportsFile>;
  readonly #zero: JsonFile<ZeroResultsFile>;
  /** The days of the months touched since the server started, by `dia\0usuario`, loaded from their files first. */
  #days: Map<string, DayUse> | undefined;
  #entries: ReadsFile['entradas'] | undefined;
  #loading: Promise<void> | undefined;
  #lastWrite = 0;
  #dirty = false;

  constructor(configDir: string) {
    this.dir = path.join(configDir, USAGE_DIR);
    this.#reads = new JsonFile(path.join(this.dir, READS_FILE), parsed(readsFile), () => ({ version: 1, entradas: {} }));
    this.#reports = new JsonFile(path.join(this.dir, REPORTS_FILE), parsed(reportsFile), () => ({ version: 1, reportes: [] }));
    this.#zero = new JsonFile(path.join(this.dir, ZERO_RESULTS_FILE), parsed(zeroResultsFile), () => ({ version: 1, dias: [] }));
  }

  #load(): Promise<void> {
    this.#loading ??= (async () => {
      const days = new Map<string, DayUse>();
      for (const name of await this.#monthFiles()) {
        for (const line of (await readFile(path.join(this.dir, name), 'utf8')).split('\n')) {
          if (!line.trim()) continue;
          const day = dayUse.parse(JSON.parse(line));
          days.set(dayKey(day.dia, day.usuario), day);
        }
      }
      this.#days = days;
      this.#entries = (await this.#reads.read()).entradas;
    })();
    return this.#loading;
  }

  async #monthFiles(): Promise<string[]> {
    return (await readdir(this.dir).catch(() => [] as string[])).filter((name) => MONTH_FILE.test(name)).sort();
  }

  /** One use by `user` on `day`; a read names its entry. Written at most every few minutes. */
  async note(user: string, use: Use, at: Date, day: string, entry?: string): Promise<void> {
    await this.#load();
    const key = dayKey(day, user);
    const current = this.#days!.get(key) ?? { dia: day, usuario: user, busquedas: 0, lecturas: 0, consultas_grafos: 0 };
    this.#days!.set(key, { ...current, [use]: current[use] + 1 });
    if (entry) {
      const read = this.#entries![entry];
      const days = keptDays(read?.por_dia, recentSince(day));
      days[day] = (days[day] ?? 0) + 1;
      this.#entries![entry] = { lecturas: (read?.lecturas ?? 0) + 1, ultima_lectura: at.toISOString(), por_dia: days };
    }
    this.#dirty = true;
    if (at.getTime() - this.#lastWrite >= WRITE_EVERY_MS) await this.flush(at);
  }

  /**
   * Writes what is counted: each month's file whole, and the reads per entry. The detail per person is kept
   * `KEPT_MONTHS` (SC-2026-034, «Para revisar» 2): an older month's file goes.
   */
  async flush(at: Date = new Date()): Promise<void> {
    if (!this.#dirty || !this.#days) return;
    this.#dirty = false;
    this.#lastWrite = at.getTime();
    await mkdir(this.dir, { recursive: true });
    const oldest = monthsBefore(at, KEPT_MONTHS - 1);
    for (const [key, day] of this.#days) if (day.dia.slice(0, 7) < oldest) this.#days.delete(key);
    for (const name of await this.#monthFiles()) if (name.slice(0, 7) < oldest) await rm(path.join(this.dir, name), { force: true });
    const months = new Map<string, DayUse[]>();
    for (const day of this.#days.values()) {
      const month = day.dia.slice(0, 7);
      months.set(month, [...(months.get(month) ?? []), day]);
    }
    for (const [month, days] of months) {
      days.sort((a, b) => a.dia.localeCompare(b.dia) || a.usuario.localeCompare(b.usuario));
      const target = path.join(this.dir, `${month}.jsonl`);
      const temporary = `${target}.${randomBytes(4).toString('hex')}.tmp`;
      try {
        await writeFile(temporary, days.map((day) => `${JSON.stringify(day)}\n`).join(''), 'utf8');
        await rename(temporary, target);
      } finally {
        await rm(temporary, { force: true });
      }
    }
    const entradas = { ...this.#entries };
    await this.#reads.update(() => ({ next: { version: 1, entradas }, result: undefined }));
  }

  /** Every day and person counted. */
  async days(): Promise<DayUse[]> {
    await this.#load();
    return [...this.#days!.values()];
  }

  /** The reads of an entry, if it was ever read. */
  async readsOf(id: string): Promise<ReadsFile['entradas'][string] | undefined> {
    await this.#load();
    return this.#entries![id];
  }

  /** The reads of each entry in the last `RECENT_READ_DAYS` that end on `day` (SC-2026-062): what the queue orders by. */
  async recentReads(day: string): Promise<Map<string, number>> {
    await this.#load();
    const since = recentSince(day);
    const counts = new Map<string, number>();
    for (const [id, read] of Object.entries(this.#entries!)) {
      const total = Object.entries(read.por_dia ?? {}).reduce((sum, [one, reads]) => (one >= since && one <= day ? sum + reads : sum), 0);
      if (total) counts.set(id, total);
    }
    return counts;
  }

  /** One search that found nothing on `day` in `project` (SC-2026-059); the days older than `KEPT_MONTHS` go. */
  async noteZeroResult(day: string, project: string): Promise<void> {
    const oldest = monthsBefore(new Date(`${day}T12:00:00`), KEPT_MONTHS - 1);
    await this.#zero.update((current) => {
      const kept = current.dias.filter((one) => one.dia.slice(0, 7) >= oldest);
      const found = kept.find((one) => one.dia === day && one.proyecto === project);
      const dias = found
        ? kept.map((one) => (one === found ? { ...one, cuantas: one.cuantas + 1 } : one))
        : [...kept, { dia: day, proyecto: project, cuantas: 1 }];
      return { next: { version: 1, dias }, result: undefined };
    });
  }

  /** Every day and project with searches that found nothing. */
  async zeroResults(): Promise<ZeroResultsFile['dias']> {
    return (await this.#zero.read()).dias;
  }

  /** The reads of every entry ever read. */
  async allReads(): Promise<Readonly<Record<string, { lecturas: number; ultima_lectura: string }>>> {
    await this.#load();
    return { ...this.#entries };
  }

  /** Every report, oldest first. */
  async reports(): Promise<EntryReport[]> {
    return (await this.#reports.read()).reportes;
  }

  /** Adds a report, written at once: a report is rare and a reviewer acts on it. */
  async addReport(report: EntryReport): Promise<void> {
    await this.#reports.update((current) => ({ next: { version: 1, reportes: [...current.reportes, report] }, result: undefined }));
  }

  /** A verdict on the entry attends its open reports; how many it attended. */
  closeReports(id: string, por: string, en: string): Promise<number> {
    return this.#reports.update((current) => {
      let closed = 0;
      const reportes = current.reportes.map((report) => {
        if (report.id !== id || !isOpenReport(report)) return report;
        closed++;
        return { ...report, atendido: { por, en } };
      });
      return { next: { version: 1, reportes }, result: closed };
    });
  }
}
