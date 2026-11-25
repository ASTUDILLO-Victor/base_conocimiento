import * as z from 'zod/v4';
import { PROJECT_CODE } from '../knowledge/ids.ts';

/**
 * What the server knows of a stored graph (`manifest.json`): whose it is, which commit of which branch
 * it describes, who uploaded it and what it holds. Written last when a graph is saved, so it always
 * names files that are complete.
 */

export const MANIFEST_VERSION = 1;

/** The repository name a graph is kept under: the last part of its URL, in lower case; `_contratos` is the overlay. */
export const REPO_NAME = /^(_contratos|[a-z0-9][a-z0-9._-]{0,99})$/;
export const OVERLAY_REPO = '_contratos';

const manifestSchema = z.strictObject({
  version: z.literal(MANIFEST_VERSION),
  proyecto: z.string().regex(PROJECT_CODE),
  /** The repository URL as the project card has it; `_contratos` for the overlay. */
  repositorio: z.string().min(1),
  repo: z.string().regex(REPO_NAME),
  rama: z.string().min(1).max(250),
  commit: z.string().regex(/^[0-9a-f]{7,64}$/),
  /** When that commit was made, if whoever uploaded it said so. */
  fecha_commit: z.iso.datetime({ offset: true }).optional(),
  /** graphify's version, if whoever uploaded it said so. */
  graphify: z.string().min(1).max(40).optional(),
  subido_en: z.iso.datetime(),
  /** The last time its builder sent this same file again: it still is the graph of the branch. */
  comprobado_en: z.iso.datetime().optional(),
  subido_por: z.string().min(1),
  canal: z.string().min(1),
  /** SHA-256 of the `graph.json` uploaded: names the folder of this version. */
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  bytes: z.number().int().positive(),
  nodos: z.number().int().min(0),
  aristas: z.number().int().min(0),
  comunidades: z.number().int().min(0),
  colgantes: z.number().int().min(0),
  omitidos: z.number().int().min(0),
  externos: z.number().int().min(0),
  /** Uploaded although it had far fewer nodes than the one it replaced. */
  forzado: z.boolean(),
});

export type GraphManifest = z.infer<typeof manifestSchema>;

const DAY_MS = 86_400_000;

/**
 * Whole days since its builder last sent the graph (uploaded it, or sent the same file again): the builder
 * sends it again when nothing changed, so a quiet repository stays at 0 and a stopped builder does not.
 */
export function daysUnsent(manifest: GraphManifest, at: number): number {
  return Math.floor((at - Date.parse(manifest.comprobado_en ?? manifest.subido_en)) / DAY_MS);
}

/** The manifest in `file`, checked; an error says which one and why. */
export function parseManifest(raw: unknown, file: string): GraphManifest {
  const parsed = manifestSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  const issues = parsed.error.issues.map((issue) => `${issue.path.map(String).join('.') || '(raíz)'}: ${issue.message}`);
  throw new Error(`${file} no es un manifiesto de grafo (versión ${MANIFEST_VERSION}): ${issues.slice(0, 10).join('; ')}`);
}
