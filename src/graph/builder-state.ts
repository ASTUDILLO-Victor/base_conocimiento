import * as z from 'zod/v4';
import { PROJECT_CODE } from '../knowledge/ids.ts';
import { manualContract, repoName, serviceName } from './contracts/rules.ts';
import { CREDENTIAL_STATES, scopeText } from './credentials.ts';
import { JsonFile } from './json-file.ts';

/**
 * What the graph builder (SC-2026-004) last said of itself, kept by the server in `<configDir>/grafos/estado.json`:
 * its heartbeat, the last jobs, the contracts report of each project with the sources it was built from, and
 * the «rebuild now» requests the plan hands it. The builder never writes this file: it reports to the server,
 * which writes it. Not in the backup: the builder reports it again on its next cycle.
 */

export const BUILDER_STATE_FILE = 'estado.json';
export const JOB_RESULTS = ['construido', 'sin_cambios', 'error'] as const;
export const JOB_ORIGINS = ['sondeo', 'panel', 'webhook'] as const;
/** A heavy build takes one of the few workers that may run them; a light one, any (SC-2026-013). */
export const LANES = ['liviano', 'pesado'] as const;
/** Why a repository waits in the builder's queue, in the order it is attended: asked, changed, its turn, programmed. */
export const QUEUE_REASONS = ['pedido', 'cambio', 'revision', 'programada'] as const;
/** What a repository is at: asking GitLab for the head of its branch, or building its graph. */
export const JOB_PHASES = ['revisar', 'construir'] as const;
/** «Rebuild now» builds from scratch; «update now» asks GitLab at once and builds only what moved. */
export const REQUEST_MODES = ['reconstruir', 'actualizar'] as const;
export type Lane = (typeof LANES)[number];
export type QueueReason = (typeof QUEUE_REASONS)[number];
export type JobPhase = (typeof JOB_PHASES)[number];
export type RequestMode = (typeof REQUEST_MODES)[number];

const projectCode = z.string().regex(PROJECT_CODE);
const line = z.number().int().min(1);
/** A variable's name: never what follows its `=`. */
const variableName = z.string().regex(/^[^\s=]{1,200}$/, 'solo el nombre de la variable');

export const builderJob = z.strictObject({
  proyecto: projectCode,
  repo: repoName,
  rama: z.string().min(1).max(250),
  commit: z
    .string()
    .regex(/^[0-9a-f]{7,64}$/)
    .optional(),
  inicio: z.iso.datetime(),
  duracion_ms: z.number().int().min(0),
  resultado: z.enum(JOB_RESULTS),
  /** Built from scratch (`extract`), not updated (`update`). */
  de_cero: z.boolean(),
  origen: z.enum(JOB_ORIGINS),
  error: z.string().max(2000).optional(),
  /** How long each stage took (SC-2026-013): git (ls-remote, fetch and checkout), graphify, and sending it to the server. */
  etapas: z
    .strictObject({
      git_ms: z.number().int().min(0),
      graphify_ms: z.number().int().min(0).optional(),
      servidor_ms: z.number().int().min(0).optional(),
    })
    .optional(),
  /** The lane its build ran in; absent when it built nothing. */
  carril: z.enum(LANES).optional(),
});

const count = z.number().int().min(0);

/** A repository the builder is working on (SC-2026-013). */
export const runningJob = z.strictObject({
  proyecto: projectCode,
  repo: repoName,
  desde: z.iso.datetime(),
  fase: z.enum(JOB_PHASES),
  carril: z.enum(LANES).optional(),
  de_cero: z.boolean().optional(),
  /** How long its last build took, when it builds. */
  estimado_ms: count.optional(),
});

/** A repository waiting in the builder's queue (SC-2026-013). */
export const queuedJob = z.strictObject({
  proyecto: projectCode,
  repo: repoName,
  motivo: z.enum(QUEUE_REASONS),
  fase: z.enum(JOB_PHASES),
  desde: z.iso.datetime(),
});

export type RunningJob = z.infer<typeof runningJob>;
export type QueuedJob = z.infer<typeof queuedJob>;

/** What `extractSources` read: names, files and lines (SC-2026-003). */
export const contractSourcesSchema = z.strictObject({
  declaraciones: z.record(repoName, z.record(serviceName, z.strictObject({ variable: variableName, linea: line }))),
  usos: z.record(
    repoName,
    z.record(
      serviceName,
      z.strictObject({
        variable: variableName,
        archivos: z.record(z.string().min(1).max(500), z.array(z.tuple([line, z.boolean()])).max(10_000)),
      }),
    ),
  ),
  gateway: z.array(z.tuple([serviceName, line])).optional(),
  proxy: z.record(z.string().min(1).max(100), line).optional(),
});

export const contractReportSchema = z.strictObject({
  aristas: count,
  aristas_por_tipo: z.strictObject({ HTTP_CALL: count, GATEWAY_ROUTE: count, DEV_PROXY: count }),
  env_gap: count,
  repo_fallback: count,
  a_ausentes: count,
  ausentes: z.array(serviceName),
  anclas_faltantes: z.array(z.strictObject({ repo: repoName, archivo: z.string().max(300).nullable(), para: z.enum(['origen', 'destino', 'proxy']) })),
  /** Contracts declared by hand that entered the layer, and the ones left out because a node is not there (SC-2026-014). */
  manuales: count.optional(),
  manuales_sin_nodo: z.array(manualContract).max(200).optional(),
});

/** Whether the builder reached GitLab in its last cycle: a `git ls-remote` that answered, or none that did. Never the credential. */
export const GITLAB_STATES = ['ok', 'falla'] as const;

/**
 * What the builder reports (`POST /api/graphs/status`): since SC-2026-013, every minute and when a job ends, with
 * the jobs ended since its last report and what it is working on and what waits.
 */
export const builderStatus = z.strictObject({
  graphify: z.string().min(1).max(40),
  espejos_bytes: count,
  disco_libre_bytes: count,
  /** Absent when the cycle asked GitLab nothing. */
  gitlab: z.enum(GITLAB_STATES).optional(),
  trabajos: z.array(builderJob).max(500),
  contratos: z
    .array(z.strictObject({ proyecto: projectCode, informe: contractReportSchema, fuentes: contractSourcesSchema }))
    .max(50)
    .optional(),
  /** What GitLab did with each credential of the panel the cycle used (SC-2026-011), by its scope; never the token. */
  credenciales: z
    .array(z.strictObject({ alcance: scopeText, estado: z.enum(CREDENTIAL_STATES) }))
    .max(50)
    .optional(),
  /** What it is working on now and what waits in its queue (SC-2026-013); absent from a builder before them. */
  en_curso: z.array(runningJob).max(50).optional(),
  cola: z.array(queuedJob).max(500).optional(),
});

export type BuilderJob = z.infer<typeof builderJob>;
export type BuilderStatus = z.infer<typeof builderStatus>;

const stateSchema = z.strictObject({
  version: z.literal(1),
  /** When the builder last reported. */
  latido: z.iso.datetime().optional(),
  graphify: z.string().max(40).optional(),
  espejos_bytes: count.optional(),
  disco_libre_bytes: count.optional(),
  /** The last answer of GitLab to the builder, and when it came. */
  gitlab: z.strictObject({ estado: z.enum(GITLAB_STATES), en: z.iso.datetime() }).optional(),
  /** The last jobs, the oldest first, up to `constructor.registros`. */
  trabajos: z.array(builderJob),
  contratos: z.record(projectCode, z.strictObject({ en: z.iso.datetime(), informe: contractReportSchema, fuentes: contractSourcesSchema })),
  /** The last answer of GitLab to each credential of the panel, by its scope, and when it came (SC-2026-011). */
  credenciales: z.record(scopeText, z.strictObject({ estado: z.enum(CREDENTIAL_STATES), en: z.iso.datetime() })).optional(),
  /** What the builder was working on and what waited, as its last report said (SC-2026-013). */
  en_curso: z.array(runningJob).optional(),
  cola: z.array(queuedJob).optional(),
  /**
   * «Rebuild now» and «update now» from the panel, one per repository, until a job of that repository that
   * started after it is reported. A plan that hands one to the builder notes when (`entregado_en`).
   */
  pedidos: z.array(
    z.strictObject({
      proyecto: projectCode,
      repo: repoName,
      pedido_en: z.iso.datetime(),
      pedido_por: z.string().min(1).max(100),
      entregado_en: z.iso.datetime().optional(),
      /** `reconstruir` when absent: the only kind before SC-2026-013. */
      modo: z.enum(REQUEST_MODES).optional(),
      /** «Esta noche» (SC-2026-014): the builder attends it inside its window, and does not look at the repository before. */
      en_ventana: z.boolean().optional(),
    }),
  ),
});

export type BuilderState = z.infer<typeof stateSchema>;

export function emptyBuilderState(): BuilderState {
  return { version: 1, trabajos: [], contratos: {}, pedidos: [] };
}

export function parseBuilderState(raw: unknown, file: string): BuilderState {
  const parsed = stateSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  const issues = parsed.error.issues.map((issue) => `${issue.path.map(String).join('.') || '(raíz)'}: ${issue.message}`);
  throw new Error(`${file} no es un estado del constructor (versión 1): ${issues.slice(0, 10).join('; ')}`);
}

export class BuilderStateFile extends JsonFile<BuilderState> {
  constructor(file: string) {
    super(file, parseBuilderState, emptyBuilderState);
  }
}
