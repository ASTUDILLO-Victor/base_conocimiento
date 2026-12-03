import * as z from 'zod/v4';
import { JsonFile } from '../graph/json-file.ts';

/**
 * What the server found of the commits an entry declares (SC-2026-020), in `<configDir>/evidencia.json`: a derived
 * fact, never written in the note. Kept by entry, with the commits, repository and branch it checked: a result of
 * other commits than the ones the entry declares now is no result.
 */
export const EVIDENCE_FILE = 'evidencia.json';
export const EVIDENCE_STATES = ['comprobada', 'no-encontrada', 'sin-acceso'] as const;
export type EvidenceState = (typeof EVIDENCE_STATES)[number];

const result = z.strictObject({
  repositorio: z.string(),
  rama: z.string(),
  commits: z.array(z.string()),
  estado: z.enum(EVIDENCE_STATES),
  faltan: z.array(z.string()).optional(),
  motivo: z.string().optional(),
  comprobada_en: z.iso.datetime(),
});
const file = z.strictObject({ version: z.literal(1), entradas: z.record(z.string(), result) });

export type EvidenceResult = z.infer<typeof result>;
type EvidenceFile = z.infer<typeof file>;

/** What an entry declares to be checked: its repository, branch and commits. */
export interface DeclaredEvidence {
  repositorio: string;
  rama: string;
  commits: string[];
}

/** Whether a result is of the evidence the entry declares now. */
export function sameEvidence(result: EvidenceResult, declared: DeclaredEvidence): boolean {
  const key = (commits: readonly string[]) =>
    [...commits]
      .map((commit) => commit.toLowerCase())
      .sort()
      .join(',');
  return result.repositorio === declared.repositorio && result.rama === declared.rama && key(result.commits) === key(declared.commits);
}

/** The results by entry, in memory once loaded (the summaries read them at once) and on disk. */
export class EvidenceCache {
  readonly #file: JsonFile<EvidenceFile>;
  #entries: Record<string, EvidenceResult> = {};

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

  /** Reads what was found before: the server does it when it starts. */
  async load(): Promise<void> {
    this.#entries = (await this.#file.read()).entradas;
  }

  /** The last result of an entry, if any. */
  peek(id: string): EvidenceResult | undefined {
    return this.#entries[id];
  }

  async save(id: string, found: EvidenceResult): Promise<void> {
    this.#entries = { ...this.#entries, [id]: found };
    const entradas = this.#entries;
    await this.#file.update(() => ({ next: { version: 1, entradas }, result: undefined }));
  }
}
