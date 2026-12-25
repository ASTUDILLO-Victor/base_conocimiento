import * as z from 'zod/v4';
import { JsonFile } from '../graph/json-file.ts';

/**
 * Whether the commits of a verified change reached the main branch (SC-2026-045), in `<configDir>/integracion.json`: a
 * derived fact like the evidence, never written in the note. Kept by entry with the commits and the branch it checked: a
 * result of other commits, or of another main branch, than the ones the entry has now is no result.
 */
export const INTEGRATION_FILE = 'integracion.json';
export const INTEGRATION_STATES = ['integrada', 'pendiente', 'sin-rama-principal', 'sin-acceso'] as const;
export type IntegrationState = (typeof INTEGRATION_STATES)[number];

const result = z.strictObject({
  repositorio: z.string(),
  rama_principal: z.string(),
  commits: z.array(z.string()),
  estado: z.enum(INTEGRATION_STATES),
  faltan: z.array(z.string()).optional(),
  /** The commits that reached it as another one (a cherry-pick or a rebase): which one, on the main branch. */
  equivalentes: z.array(z.strictObject({ commit: z.string(), en: z.string() })).optional(),
  motivo: z.string().optional(),
  comprobada_en: z.iso.datetime(),
});
const file = z.strictObject({ version: z.literal(1), entradas: z.record(z.string(), result) });

export type IntegrationResult = z.infer<typeof result>;
type IntegrationFile = z.infer<typeof file>;

/** What a verified change asks to be checked: its repository, its commits and the main branch they should reach. */
export interface DeclaredIntegration {
  repositorio: string;
  rama_principal: string;
  commits: string[];
}

/** Whether a result is of what the entry has now. */
export function sameIntegration(found: IntegrationResult, declared: DeclaredIntegration): boolean {
  const key = (commits: readonly string[]) =>
    [...commits]
      .map((commit) => commit.toLowerCase())
      .sort()
      .join(',');
  return found.repositorio === declared.repositorio && found.rama_principal === declared.rama_principal && key(found.commits) === key(declared.commits);
}

/** The results by entry, in memory once loaded and on disk. */
export class IntegrationCache {
  readonly #file: JsonFile<IntegrationFile>;
  #entries: Record<string, IntegrationResult> = {};

  constructor(path: string) {
    this.#file = new JsonFile(
      path,
      (raw, where) => {
        const parsed = file.safeParse(raw);
        if (!parsed.success) throw new Error(`${where} no tiene la forma esperada: ${parsed.error.issues[0]?.message ?? 'inválido'}`);
        return parsed.data;
      },
      () => ({ version: 1, entradas: {} }),
    );
  }

  async load(): Promise<void> {
    this.#entries = (await this.#file.read()).entradas;
  }

  peek(id: string): IntegrationResult | undefined {
    return this.#entries[id];
  }

  async save(id: string, found: IntegrationResult): Promise<void> {
    this.#entries = { ...this.#entries, [id]: found };
    const entradas = this.#entries;
    await this.#file.update(() => ({ next: { version: 1, entradas }, result: undefined }));
  }
}
