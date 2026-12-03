import * as z from 'zod/v4';
import { JsonFile } from '../graph/json-file.ts';

/** Next to the configuration: who has which kit and when they last used the base by MCP (SC-2026-033). */
export const KIT_ACTIVITY_FILE = 'actividad-kit.json';

/** The last use is written at most this often per person: every request would mean a write of the file. */
const WRITE_EVERY_MS = 10 * 60_000;

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const userActivity = z.strictObject({
  /** The kit's version of the person's last MCP request that said it. */
  kit: z.string().max(20).optional(),
  /** When the person last used a tool of the base or of the graphs (ISO 8601). */
  ultima_actividad: z.iso.datetime().optional(),
  /** The day the person was last told that a newer kit exists: once per day. */
  aviso_kit: day.optional(),
});
const activityFile = z.strictObject({ version: z.literal(1), usuarios: z.record(z.string(), userActivity) });

export type UserActivity = z.infer<typeof userActivity>;
type ActivityFile = z.infer<typeof activityFile>;

function parseActivity(raw: unknown, file: string): ActivityFile {
  const parsed = activityFile.safeParse(raw);
  if (!parsed.success) throw new Error(`${file} no tiene la forma esperada: ${parsed.error.issues[0]?.message ?? 'inválido'}`);
  return parsed.data;
}

/**
 * The kit's version and the last MCP activity of each person, in memory and in `actividad-kit.json`. Only
 * counters of a person, never what they asked: what they asked stays out (SC-2026-034 counts uses, never texts).
 */
export class KitActivity {
  readonly #file: JsonFile<ActivityFile>;
  #users: Promise<Map<string, UserActivity>> | undefined;
  /** When each person's record was last written, to write the last use at most every `WRITE_EVERY_MS`. */
  readonly #written = new Map<string, number>();

  constructor(file: string) {
    this.#file = new JsonFile(file, parseActivity, () => ({ version: 1, usuarios: {} }));
  }

  #load(): Promise<Map<string, UserActivity>> {
    this.#users ??= this.#file.read().then((content) => new Map(Object.entries(content.usuarios)));
    return this.#users;
  }

  /** Every person with a record, as it is now. */
  async all(): Promise<ReadonlyMap<string, UserActivity>> {
    return this.#load();
  }

  async #save(users: Map<string, UserActivity>, user: string, at: Date): Promise<void> {
    this.#written.set(user, at.getTime());
    const usuarios = Object.fromEntries(users);
    await this.#file.update(() => ({ next: { version: 1, usuarios }, result: undefined }));
  }

  /** The kit a person's request said: written at once when it changes. */
  async noteKit(user: string, kit: string, at: Date): Promise<void> {
    const users = await this.#load();
    const current = users.get(user) ?? {};
    if (current.kit === kit) return;
    users.set(user, { ...current, kit });
    await this.#save(users, user, at);
  }

  /** A use of a tool: always in memory, on disk the first time and then at most every ten minutes. */
  async noteUse(user: string, at: Date): Promise<void> {
    const users = await this.#load();
    const current = users.get(user) ?? {};
    users.set(user, { ...current, ultima_actividad: at.toISOString() });
    const written = this.#written.get(user);
    if (current.ultima_actividad && written !== undefined && at.getTime() - written < WRITE_EVERY_MS) return;
    await this.#save(users, user, at);
  }

  /** Whether the person still has to be told today about a newer kit; telling them is noted, so it happens once a day. */
  async noticeDue(user: string, today: string, at: Date): Promise<boolean> {
    const users = await this.#load();
    const current = users.get(user) ?? {};
    if (current.aviso_kit === today) return false;
    users.set(user, { ...current, aviso_kit: today });
    await this.#save(users, user, at);
    return true;
  }
}
