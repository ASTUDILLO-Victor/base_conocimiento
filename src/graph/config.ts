import { readFile } from 'node:fs/promises';
import * as z from 'zod/v4';
import { PROJECT_CODE } from '../knowledge/ids.ts';
import { contractRules } from './contracts/rules.ts';
import { JsonFile } from './json-file.ts';

/**
 * What the builder graphs (ADR-025, SC-2026-002): which repositories of each project, on which branch, with
 * which profile of exclusions, and how often it looks at GitLab. It lives next to the graphs
 * (`<configDir>/grafos/config.json`), outside the vault: it is operation, not knowledge, and a change of
 * branch on a module's card would send the card back to be verified (ADR-020).
 */

export const GRAPH_CONFIG_FILE = 'config.json';
export const GRAPH_CONFIG_VERSION = 1;

/**
 * The profiles of exclusions graphify runs with: Node and TypeScript, Angular, the gateway, PHP with Zend Framework 1
 * (Murano V2 and V1, SC-2026-012); `personalizado` uses only the repository's own `excluir`.
 */
export const PROFILES = ['node-ts', 'node-ts-vendor', 'angular', 'gateway', 'php', 'personalizado'] as const;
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

/**
 * When the builder looks at a project's repositories (SC-2026-013): every few minutes (`periodica`, by default
 * every `intervaloMinutos` of the builder) or only when someone asks from the panel (`a_pedido`).
 */
export const REVISION_MODES = ['periodica', 'a_pedido'] as const;
export type RevisionMode = (typeof REVISION_MODES)[number];

export const projectRevision = z.strictObject({
  modo: z.enum(REVISION_MODES),
  /** For `periodica`: its own minutes; the builder's `intervaloMinutos` when absent. */
  minutos: z.number().int().min(1).max(1440).optional(),
});

export const projectGraphConfig = z.strictObject({
  repos: z.record(repoKey, repoGraphConfig, {
    error: (issue) => (issue.code === 'invalid_key' ? 'cada clave es la URL del repositorio, como la lista la ficha del proyecto' : undefined),
  }),
  contratos: contractsConfig.optional(),
  /** Periodic, at the builder's interval, when absent. */
  revision: projectRevision.optional(),
});

/** An hour of the day, `HH:MM`. */
const clockTime = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'una hora HH:MM, como 20:00');

export const builderConfig = z.strictObject({
  /** How often the builder asks GitLab for the heads of the branches. */
  intervaloMinutos: z.number().int().min(1).max(1440),
  /** How many graphs it builds at once. */
  paralelo: z.number().int().min(1).max(16),
  /**
   * How many of them may run heavy builds at once (SC-2026-013), never more than `paralelo`: the rest stay for the
   * light ones, so a long build never takes every worker.
   */
  pesados: z.number().int().min(1).max(16),
  /** A build is heavy when the last one of its repository took longer than this, or when it has none yet. */
  umbralPesadoMinutos: z.number().int().min(1).max(600),
  /**
   * The local hours the programmed heavy rebuilds from scratch (the weekly one and the one a new graphify brings)
   * wait for; a request from the panel does not wait. The same hour twice: any hour.
   */
  ventana: z.strictObject({ desde: clockTime, hasta: clockTime }),
  /** How many records of its runs the state keeps. */
  registros: z.number().int().min(1).max(1000),
  /** Every how many days a graph is built from scratch, even without new commits. */
  reconstruirCadaDias: z.number().int().min(1).max(365),
  /** At what hour of the day (0–23, the server's clock) those rebuilds start. */
  horaReconstruccion: z.number().int().min(0).max(23),
  /** Whether the server runs the builder itself, as a child process (SC-2026-010); changed by «Encender» and «Detener». */
  encendido: z.boolean(),
  /** The mirrors' folder of the builder the server runs; `C:\kb-grafos\espejos` when absent. Short: graphify fails past 260 characters. */
  espejos: z
    .string()
    .trim()
    .max(120)
    .regex(/^(?:[A-Za-z]:[\\/]|\/)[^\p{Cc}]*$/u, 'una ruta absoluta, como C:\\kb-grafos\\espejos')
    .optional(),
  /** The graphify it runs; `KB_GRAPHIFY`, else `graphify` of the PATH, when absent. */
  graphify: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .regex(/^[^\p{Cc}]+$/u, 'sin saltos de línea ni caracteres de control')
    .optional(),
});

export type RepoGraphConfig = z.infer<typeof repoGraphConfig>;
export type ContractsConfig = z.infer<typeof contractsConfig>;
export type ProjectGraphConfig = z.infer<typeof projectGraphConfig>;
export type ProjectRevision = z.infer<typeof projectRevision>;
export type BuilderConfig = z.infer<typeof builderConfig>;

export interface GraphConfig {
  version: typeof GRAPH_CONFIG_VERSION;
  constructor: BuilderConfig;
  proyectos: Record<string, ProjectGraphConfig>;
}

export const DEFAULT_BUILDER: BuilderConfig = {
  intervaloMinutos: 5,
  paralelo: 4,
  pesados: 1,
  umbralPesadoMinutos: 10,
  ventana: { desde: '20:00', hasta: '06:00' },
  registros: 50,
  reconstruirCadaDias: 7,
  horaReconstruccion: 2,
  encendido: false,
};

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

/** The configuration file: without one, the default configuration (nothing active). */
export class GraphConfigFile extends JsonFile<GraphConfig> {
  constructor(file: string) {
    super(file, parseGraphConfig, defaultGraphConfig);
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
 * the server does not see the code until the builder mirrors it. A project written in PHP (and not also in
 * Node or Angular) takes `php` (SC-2026-012); else the gateway, the Angular front, `archivo` with a vendor of its
 * own, `environments` (settings, not code) and Node/TypeScript for the rest.
 */
export function suggestProfile(name: string, technologies: readonly string[]): Profile {
  const php = technologies.some((tech) => /\bphp\b/i.test(tech)) && !technologies.some((tech) => /node|typescript|angular/i.test(tech));
  if (php) return 'php';
  if (name === 'environments') return 'personalizado';
  if (name === 'gateway') return 'gateway';
  if (name === 'front' || name === 'frontend') return 'angular';
  if (name === 'archivo') return 'node-ts-vendor';
  return 'node-ts';
}
