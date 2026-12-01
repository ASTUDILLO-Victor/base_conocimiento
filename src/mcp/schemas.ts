import * as z from 'zod/v4';
import {
  AGENT_CREATABLE_TYPES,
  CHANGE_KINDS,
  CHANGE_STATES,
  DECISION_STATES,
  ENTRY_TYPES,
  STATE_FIELD,
  VERDICT_NOTE,
  VERDICTS,
  type AgentCreatableType,
} from '../knowledge/types.ts';

/** The argument primitives the MCP tools and the administration API both validate. */

export const entryId = z.string().min(5).max(90).describe('ID de la entrada, p. ej. FIX-ERP-20261028-7K3Q');
export const projectCode = z
  .string()
  .min(2)
  .max(8)
  .describe('Código del proyecto, de 2 a 8 letras o números; get_project lo da a partir de la URL del repositorio git');
export const entryTypes = z.array(z.enum(ENTRY_TYPES)).max(ENTRY_TYPES.length);
export const familyName = z
  .string()
  .regex(/^[a-z0-9-]+$/)
  .max(60)
  .describe(
    'Familia de proyectos (p. ej. murano-v2: los forks de un mismo producto); busca en todos los de esa familia que el usuario ve. No va junto con project',
  );
export const version = z
  .string()
  .regex(/^[0-9a-f]{64}$/)
  .describe('Campo "version" devuelto por get_entry');
export const commitSha = z.string().regex(/^[0-9a-f]{7,40}$/);
export const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const fieldValue = z.union([z.string().max(2000), z.number(), z.boolean(), z.array(z.string().max(500)).max(50), z.null()]);
export const sectionContent = z.string().max(200_000);

/** How far a change or a decision got. Optional in the API, where the panel preselects the default; the MCP tool requires it (`stateCheck`). */
const stateField = z
  .enum([...CHANGE_STATES, ...DECISION_STATES])
  .optional()
  .describe(
    'Estado real de lo que registra; obligatorio en fix, funcionalidad y decisión. Fix o funcionalidad: reportado (sin arreglo), en-analisis (en curso, sin commit o sin probar), resuelto (con commit subido y pruebas) o descartado; verificado no es un estado: lo marca una persona en el panel. Decisión: propuesta, aceptada, reemplazada o rechazada.',
  );

/** The bodies of the writes, shared by the MCP tools and the administration API. */

export const createEntryInput = z.object({
  project: projectCode,
  tipo: z.enum(AGENT_CREATABLE_TYPES),
  titulo: z.string().min(5).max(120),
  campos: z
    .record(z.string().max(60), fieldValue)
    .optional()
    .describe(
      'Campos específicos del tipo, p. ej. severidad, incidencia, codigo_modulo, subtipo. Un fix o una funcionalidad resuelto lleva su evidencia: rama (la rama donde está el commit), commits (los SHA) y, si lo comprobó, commits_en_rama (true cuando el commit ya está en el remoto); el repositorio va en el parámetro repositorio',
    ),
  secciones: z.record(z.string().max(120), sectionContent).optional(),
  modulo: entryId.optional(),
  afecta: z.array(entryId).max(30).optional(),
  relacionados: z.array(entryId).max(30).optional(),
  tablas: z
    .array(entryId)
    .max(30)
    .optional()
    .describe('Tablas de la base de datos que toca, por su ID (TBL-<PRY>-<NOMBRE>): búsquelas con search_knowledge y tipo ["tabla"]'),
  allow_similar: z.boolean().optional(),
  estado: stateField,
});

/**
 * The agent always writes from a repository (the server checks that it belongs to the project) and
 * states how far a change or a decision got: without that, the server would record every fix as
 * resolved. The panel picks the project by hand, and offers the state with the default preselected.
 */
export const repositoryField = z
  .string()
  .min(5)
  .max(300)
  .describe('URL del remoto git del repositorio en que trabaja: la que da `git remote get-url origin` (si incluye un token, quítelo)');

/** A change or a decision states its real state, in the vocabulary of its type. `.omit` and `.extend` drop refinements: each schema adds this one itself. */
function stateCheck(input: { tipo: AgentCreatableType; estado?: string | undefined }, ctx: z.core.$RefinementCtx): void {
  const field = STATE_FIELD[input.tipo];
  if (!field) return;
  const allowed: readonly string[] = field === 'estado_cambio' ? CHANGE_STATES : DECISION_STATES;
  if (input.estado === undefined) {
    ctx.addIssue({ code: 'custom', path: ['estado'], message: `Indique estado (${allowed.join(', ')}): el estado real de lo que registra` });
  } else if (!allowed.includes(input.estado)) {
    ctx.addIssue({ code: 'custom', path: ['estado'], message: `Para ${input.tipo}, estado debe ser ${allowed.join(', ')}` });
  }
}

export const createEntryToolInput = createEntryInput.extend({ repositorio: repositoryField }).superRefine(stateCheck);

/**
 * The entry a `crear` proposal asks for: what a creation takes, without the project (the proposal names
 * it). The agent gives its repository as in create_entry; a person in the panel has none.
 */
const newEntryInput = createEntryInput.omit({ project: true }).extend({ repositorio: repositoryField.optional() }).superRefine(stateCheck);
const newEntryToolInput = createEntryInput.omit({ project: true }).extend({ repositorio: repositoryField }).superRefine(stateCheck);

export const updateEntryInput = z.object({
  id: entryId,
  expected_version: version,
  operaciones: z
    .array(
      z.discriminatedUnion('op', [
        z.object({ op: z.literal('set_field'), campo: z.string().min(1).max(60), valor: fieldValue }),
        z.object({ op: z.literal('replace_section'), seccion: z.string().min(1).max(120), contenido: sectionContent }),
        z.object({ op: z.literal('append_section'), seccion: z.string().min(1).max(120), contenido: sectionContent }),
        z.object({ op: z.literal('add_relation'), campo: z.enum(['afecta', 'relacionados', 'reemplaza', 'tablas']), destino_id: entryId }),
        // A reviewer's verdict with its note (SC-2026-019): a person's, never an agent's.
        z.object({ op: z.literal('set_verdict'), veredicto: z.enum(VERDICTS), nota: z.string().trim().min(VERDICT_NOTE.min).max(VERDICT_NOTE.max) }),
      ]),
    )
    .min(1)
    .max(50),
  motivo: z.string().max(500).optional(),
});

/** A proposal; `crear` names the project and brings the entry, and has no `id` because the entry does not exist yet. */
function proposeSchema<T extends z.ZodType>(entry: T) {
  return z
    .object({
      id: entryId.optional(),
      project: projectCode.optional(),
      tipo_cambio: z
        .enum(CHANGE_KINDS)
        .describe(
          'crear (una entrada con contenido sensible: confidencialidad restringida o una bandera de cumplimiento), eliminar, reemplazar_cuerpo, renombrar, mover u otro',
        ),
      expected_version: version.optional(),
      contenido_propuesto: sectionContent.optional(),
      nuevo_titulo: z.string().min(5).max(120).optional(),
      destino_modulo: entryId.optional(),
      nueva_entrada: entry.optional().describe('Para crear: la entrada, con los mismos datos de create_entry sin project'),
      motivo: z.string().min(5).max(2000),
    })
    .superRefine((input, ctx) => {
      if (input.tipo_cambio !== 'crear') return;
      if (input.id !== undefined) ctx.addIssue({ code: 'custom', path: ['id'], message: 'Una propuesta de crear no lleva id: la entrada todavía no existe' });
      if (input.project === undefined) ctx.addIssue({ code: 'custom', path: ['project'], message: 'Indique project: el proyecto donde se crea la entrada' });
      if (input.nueva_entrada === undefined) {
        ctx.addIssue({ code: 'custom', path: ['nueva_entrada'], message: 'Indique nueva_entrada: la entrada a crear, con los datos de create_entry' });
      }
    });
}

export const proposeInput = proposeSchema(newEntryInput);
export const proposeToolInput = proposeSchema(newEntryToolInput);

export const reviewInput = z.object({ id: entryId, decision: z.enum(['aprobar', 'rechazar']), comentario: z.string().min(3).max(2000) });

export const restoreInput = z.object({
  id: entryId,
  commit: commitSha
    .optional()
    .describe('Commit cuyo contenido se restaura. Si la entrada fue eliminada y se omite, vuelve su última versión antes del borrado'),
  expected_version: version.optional().describe('Obligatorio si la entrada existe (su "version" actual); se omite si la entrada fue eliminada'),
  motivo: z.string().min(5).max(500),
});
