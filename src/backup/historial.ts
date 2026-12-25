import * as z from 'zod/v4';
import { JsonFile } from '../graph/json-file.ts';

/**
 * The backups the server made itself and the tests of their restore (SC-2026-025), in `respaldos.json` next to the
 * configuration. Kept in memory too: Inicio reads it on every refresh, and only the server writes it.
 */

export const BACKUP_HISTORY_FILE = 'respaldos.json';
/** Records kept: two months of daily backups, more than the 30 the panel shows. */
const KEPT = 60;

const test = z.strictObject({
  en: z.iso.datetime(),
  resultado: z.enum(['ok', 'fallo']),
  /** Who asked for it: the monthly test of the server (SC-2026-057) or a person. Absent in the tests made before. */
  origen: z.enum(['programado', 'pedido']).optional(),
  /** Entries of the restored vault. */
  notas: z.number().int().min(0).optional(),
  commits: z.number().int().min(0).optional(),
  /** Why the restore does not reproduce the backup: an error, or a fact of the manifest the copy does not match. */
  problemas: z.array(z.string()),
  /** What the validation of the restored vault found (broken links…): the vault's own, the same as Salud shows. */
  hallazgos: z.array(z.string()).optional(),
  /** What the test could not check, without failing: a record made before SC-2026-040 does not say which backup it got. */
  avisos: z.array(z.string()).optional(),
  por: z.string().min(1),
});

const record = z.strictObject({
  /** The name of its folder (`kb-respaldo-…`), or `fallo-…` when there is none. */
  id: z.string().min(1),
  en: z.iso.datetime(),
  origen: z.enum(['programado', 'pedido']),
  por: z.string().min(1),
  resultado: z.enum(['ok', 'fallo']),
  motivo: z.string().optional(),
  carpeta: z.string().optional(),
  /** Bytes of content, before encrypting. */
  tamano: z.number().int().min(0).optional(),
  duracion_s: z.number().min(0),
  /** What the manifest says that deserves a look (users not exported, code not bundled…). */
  avisos: z.array(z.string()).optional(),
  /**
   * Which backup the folder got (SC-2026-040): the test of its restore fails if the folder brings another one, even a
   * good one signed with the same passphrase. Absent in the records made before.
   */
  manifiesto: z.strictObject({ id: z.string().min(1), commit: z.string().min(1) }).optional(),
  prueba: test.optional(),
});

const historySchema = z.strictObject({
  version: z.literal(1),
  respaldos: z.array(record),
  /** The day (`AAAA-MM-DD`, the server's clock) the scheduled backup last ran: it runs once a day. */
  ultimo_programado: z.string().optional(),
  /** The month (YYYY-MM) of the last scheduled test of the restore (SC-2026-057): once a month. */
  ultima_prueba_programada: z.string().optional(),
});

export type BackupTest = z.infer<typeof test>;
export type BackupRecord = z.infer<typeof record>;
type History = z.infer<typeof historySchema>;

/** A backup or a test of a restore running now: one at a time. */
export interface RunningBackup {
  tipo: 'respaldo' | 'prueba';
  desde: string;
  /** The backup a test restores. */
  id?: string;
  done: Promise<void>;
}

/** What the service keeps of its backups: the history, and what runs now. */
export interface BackupRuntime {
  readonly history: BackupHistory;
  running?: RunningBackup;
}

function parse(raw: unknown, file: string): History {
  const parsed = historySchema.safeParse(raw);
  if (!parsed.success) throw new Error(`${file} no es el registro de los respaldos: ${parsed.error.issues[0]?.message ?? ''}`);
  return parsed.data;
}

const empty = (): History => ({ version: 1, respaldos: [] });

export class BackupHistory {
  readonly #file: JsonFile<History>;
  #cache: History = empty();

  constructor(file: string) {
    this.#file = new JsonFile(file, parse, empty);
  }

  /** Reads the file into memory; one that cannot be read leaves the history empty, and says why. */
  async load(): Promise<string | undefined> {
    try {
      this.#cache = await this.#file.read();
      return undefined;
    } catch (error) {
      this.#cache = empty();
      return (error as Error).message;
    }
  }

  /** The backups, the newest first. */
  records(): BackupRecord[] {
    return [...this.#cache.respaldos].reverse();
  }

  find(id: string): BackupRecord | undefined {
    return this.#cache.respaldos.find((one) => one.id === id);
  }

  lastScheduledDay(): string | undefined {
    return this.#cache.ultimo_programado;
  }

  /** Records a backup, the newest last, and the day of the scheduled one; the oldest records go past `KEPT`. */
  async add(entry: BackupRecord, scheduledDay?: string): Promise<void> {
    this.#cache = await this.#file.update((current) => {
      const next: History = {
        ...current,
        respaldos: [...current.respaldos, entry].slice(-KEPT),
        ...(scheduledDay ? { ultimo_programado: scheduledDay } : {}),
      };
      return { next, result: next };
    });
  }

  /** Marks the day of the scheduled backup before it runs: a server that restarts during it does not run it twice. */
  async markScheduled(day: string): Promise<void> {
    this.#cache = await this.#file.update((current) => {
      const next: History = { ...current, ultimo_programado: day };
      return { next, result: next };
    });
  }

  /** The month of the last scheduled test of the restore (SC-2026-057). */
  lastScheduledTestMonth(): string | undefined {
    return this.#cache.ultima_prueba_programada;
  }

  /** Marks the month of the scheduled test before it runs: a server that restarts during it does not run it twice. */
  async markScheduledTest(month: string): Promise<void> {
    this.#cache = await this.#file.update((current) => {
      const next: History = { ...current, ultima_prueba_programada: month };
      return { next, result: next };
    });
  }

  /** Keeps the result of a test of the restore of backup `id`. */
  async setTest(id: string, result: BackupTest): Promise<void> {
    this.#cache = await this.#file.update((current) => {
      const next: History = { ...current, respaldos: current.respaldos.map((one) => (one.id === id ? { ...one, prueba: result } : one)) };
      return { next, result: next };
    });
  }
}
