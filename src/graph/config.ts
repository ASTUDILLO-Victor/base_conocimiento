import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import * as z from 'zod/v4';
import { PROJECT_CODE } from '../knowledge/ids.ts';
import { contractRules } from './contracts/rules.ts';

/**
 * What the builder graphs (ADR-025, SC-2026-002): which repositories of each project, on which branch, with
 * which profile of exclusions, and how often it looks at GitLab. It lives next to the graphs
 * (`<configDir>/grafos/config.json`), outside the vault: it is operation, not knowledge, and a change of
 * branch on a module's card would send the card back to be verified (ADR-020).
 */

export const GRAPH_CONFIG_FILE = 'config.json';
export const GRAPH_CONFIG_VERSION = 1;

/** The profiles of exclusions graphify runs with; `personalizado` uses only the repository's own `excluir`. */
export const PROFILES = ['node-ts', 'node-ts-vendor', 'angular', 'gateway', 'personalizado'] as const;
export type Profile = (typeof PROFILES)[number];

/** One line of a `.graphifyignore`: no line break nor control character. */
const excludeLine = z
  .string()
  .trim()
  .min(1)
  .max(300)
  .regex(/^[^\p{Cc}]+$/u, 'sin saltos de línea ni caracteres de control');

export const repoGraphConfig = z.strictObject({
  activo: z.boolean(),
  /** When absent, the main branch of the module whose code lives there, else the project's. */
  rama: z.string().trim().min(1).max(250).optional(),
  perfil: z.enum(PROFILES),
  /** Added to the profile's lines. */
  excluir: z.array(excludeLine).max(200).optional(),
});

/** The rules of the contracts between the repositories of a project (SC-2026-003); what is left out takes its default. */
export const contractsConfig = contractRules;

/** A repository's URL as a key: never a name alone, nor `__proto__`. */
const repoKey = z.string().trim().min(1).max(500).regex(/[/:]/, 'la URL del repositorio, como la lista la ficha del proyecto');

export const projectGraphConfig = z.strictObject({
  repos: z.record(repoKey, repoGraphConfig, {
    error: (issue) => (issue.code === 'invalid_key' ? 'cada clave es la URL del repositorio, como la lista la ficha del proyecto' : undefined),
  }),
  contratos: contractsConfig.optional(),
});

export const builderConfig = z.strictObject({
  /** How often the builder asks GitLab for the heads of the branches. */
  intervaloMinutos: z.number().int().min(1).max(1440),
  /** How many graphs it builds at once. */
  paralelo: z.number().int().min(1).max(16),
  /** How many records of its runs the state keeps. */
  registros: z.number().int().min(1).max(1000),
  /** Every how many days a graph is built from scratch, even without new commits. */
  reconstruirCadaDias: z.number().int().min(1).max(365),
  /** At what hour of the day (0–23, the server's clock) those rebuilds start. */
  horaReconstruccion: z.number().int().min(0).max(23),
});

export type RepoGraphConfig = z.infer<typeof repoGraphConfig>;
export type ContractsConfig = z.infer<typeof contractsConfig>;
export type ProjectGraphConfig = z.infer<typeof projectGraphConfig>;
export type BuilderConfig = z.infer<typeof builderConfig>;

export interface GraphConfig {
  version: typeof GRAPH_CONFIG_VERSION;
  constructor: BuilderConfig;
  proyectos: Record<string, ProjectGraphConfig>;
}

export const DEFAULT_BUILDER: BuilderConfig = { intervaloMinutos: 5, paralelo: 4, registros: 50, reconstruirCadaDias: 7, horaReconstruccion: 2 };

const fileSchema = z.strictObject({
  version: z.literal(GRAPH_CONFIG_VERSION),
  constructor: builderConfig.partial().optional(),
  proyectos: z.record(z.string().regex(PROJECT_CODE), projectGraphConfig),
});

/** Nothing is graphed until the administrator activates a repository. */
export function defaultGraphConfig(): GraphConfig {
  return { version: GRAPH_CONFIG_VERSION, constructor: { ...DEFAULT_BUILDER }, proyectos: {} };
}

/** The configuration in `raw`, checked, with the builder's missing values filled in; an error says where and why. */
export function parseGraphConfig(raw: unknown, file: string): GraphConfig {
  // Without a `constructor` of its own, an object answers with the one it inherits, a function: the schema would refuse it.
  const own = typeof raw === 'object' && raw !== null && !Object.hasOwn(raw, 'constructor') ? { ...raw, constructor: undefined } : raw;
  const parsed = fileSchema.safeParse(own);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => `${issue.path.map(String).join('.') || '(raíz)'}: ${issue.message}`);
    throw new Error(`${file} no es una configuración de grafos (versión ${GRAPH_CONFIG_VERSION}): ${issues.slice(0, 10).join('; ')}`);
  }
  return { version: GRAPH_CONFIG_VERSION, constructor: { ...DEFAULT_BUILDER, ...parsed.data.constructor }, proyectos: parsed.data.proyectos };
}

/**
 * The configuration file. Every change reads, changes and writes it one at a time, so two administrators
 * never undo each other's edit; it is written whole and then renamed over the old one, so a reader (the
 * builder, the backup) finds one or the other, never half.
 */
export class GraphConfigFile {
  readonly file: string;
  #tail: Promise<unknown> = Promise.resolve();

  constructor(file: string) {
    this.file = file;
  }

  /** The configuration on disk, checked; the default one when there is no file. */
  async read(): Promise<GraphConfig> {
    let text: string;
    try {
      text = await readFile(this.file, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return defaultGraphConfig();
      throw error;
    }
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch (error) {
      throw new Error(`${this.file} no es JSON válido: ${(error as Error).message}`);
    }
    return parseGraphConfig(raw, this.file);
  }

  /** Applies `change` to the current configuration and writes what it returns; `result` goes back to the caller. */
  update<T>(change: (current: GraphConfig) => { next: GraphConfig; result: T }): Promise<T> {
    const run = this.#tail.then(async () => {
      const { next, result } = change(await this.read());
      await this.#write(next);
      return result;
    });
    this.#tail = run.catch(() => undefined);
    return run;
  }

  async #write(config: GraphConfig): Promise<void> {
    const checked = parseGraphConfig(config, this.file);
    await mkdir(path.dirname(this.file), { recursive: true });
    const temporary = `${this.file}.${randomBytes(4).toString('hex')}.tmp`;
    try {
      await writeFile(temporary, `${JSON.stringify(checked, null, 2)}\n`, 'utf8');
      await rename(temporary, this.file);
    } finally {
      await rm(temporary, { force: true });
    }
  }
}

/** The lines of a predefined profile, without comments nor blanks; none for `personalizado`. */
export async function profileLines(profile: Profile): Promise<string[]> {
  if (profile === 'personalizado') return [];
  const text = await readFile(new URL(`./perfiles/${profile}.txt`, import.meta.url), 'utf8');
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
}

/**
 * The profile a repository most likely needs, by its name, as `cablear-repos.mjs` chose it in AmbienteErpIA:
 * the server does not see the code until the builder mirrors it. The gateway, the Angular front, `archivo`
 * with a vendor of its own, `environments` (settings, not code) and Node/TypeScript for the rest; in a
 * project written in PHP no predefined profile fits yet (SC-2026-009).
 */
export function suggestProfile(name: string, technologies: readonly string[]): Profile {
  const php = technologies.some((tech) => /\bphp\b/i.test(tech)) && !technologies.some((tech) => /node|typescript|angular/i.test(tech));
  if (php || name === 'environments') return 'personalizado';
  if (name === 'gateway') return 'gateway';
  if (name === 'front' || name === 'frontend') return 'angular';
  if (name === 'archivo') return 'node-ts-vendor';
  return 'node-ts';
}
