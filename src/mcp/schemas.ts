import * as z from 'zod/v4';
import { ENTRY_ID_FORM } from '../knowledge/ids.ts';
import { COMPLIANCE_FLAGS } from '../knowledge/sensitivity.ts';
import {
  AGENT_CREATABLE_TYPES,
  PROPOSABLE_CHANGE_KINDS,
  CHANGE_STATES,
  DECISION_STATES,
  ENTRY_TYPES,
  STATE_FIELD,
  VERDICT_NOTE,
  VERDICTS,
  CONTROL_ANSWERS,
  type AgentCreatableType,
} from '../knowledge/types.ts';

/** The argument primitives the MCP tools and the administration API both validate. */

export { ENTRY_ID_FORM };
export const entryId = z
  .string()
  .min(5)
  .max(90)
  .regex(ENTRY_ID_FORM, 'Un ID de la base tiene la forma PREFIJO-…, p. ej. FIX-ERP-20261028-7K3Q')
  .describe('ID de la entrada, p. ej. FIX-ERP-20261028-7K3Q');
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
  allow_similar: z
    .union([z.boolean(), z.strictObject({ relacionada_con: entryId }), z.strictObject({ distinta_porque: z.string().trim().min(20).max(500) })])
    .optional()
    .describe(
      'Para crearla aunque el servidor haya respondido POSSIBLE_DUPLICATE: { relacionada_con: ID } (la entrada parecida con que se relaciona; queda en relacionados) o { distinta_porque: texto } (por qué no es la misma, de 20 caracteres o más; queda en el historial). true a secas solo sirve si no hay similares fuertes',
    ),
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

/** The operations of update_entry on the fields of an entry: what a `cambiar_campos` proposal carries (SC-2026-022). */
const setField = z.object({ op: z.literal('set_field'), campo: z.string().min(1).max(60), valor: fieldValue });
const addRelation = z.object({ op: z.literal('add_relation'), campo: z.enum(['afecta', 'relacionados', 'reemplaza', 'tablas']), destino_id: entryId });

export const updateEntryInput = z.object({
  id: entryId,
  expected_version: version,
  operaciones: z
    .array(
      z.discriminatedUnion('op', [
        setField,
        z.object({ op: z.literal('replace_section'), seccion: z.string().min(1).max(120), contenido: sectionContent }),
        z.object({ op: z.literal('append_section'), seccion: z.string().min(1).max(120), contenido: sectionContent }),
        addRelation,
        // A reviewer's verdict with its note (SC-2026-019): a person's, never an agent's.
        z.object({
          op: z.literal('set_verdict'),
          veredicto: z.enum(VERDICTS),
          nota: z.string().trim().min(VERDICT_NOTE.min).max(VERDICT_NOTE.max),
          // The answer to each point of the checklist of its type (SC-2026-062): required to verify.
          control: z
            .array(z.object({ punto: z.string().trim().min(1).max(200), respuesta: z.enum(CONTROL_ANSWERS) }))
            .max(20)
            .optional(),
        }),
      ]),
    )
    .min(1)
    .max(50),
  motivo: z.string().max(500).optional(),
});

/** What each kind of proposal needs besides the entry and the reason (SC-2026-022); `crear` is checked apart. */
const PROPOSAL_NEEDS: Partial<Record<(typeof PROPOSABLE_CHANGE_KINDS)[number], { field: string; message: string }>> = {
  reemplazar_cuerpo: { field: 'contenido_propuesto', message: 'Indique contenido_propuesto: la nota entera como quedaría' },
  renombrar: { field: 'nuevo_titulo', message: 'Indique nuevo_titulo' },
  mover: { field: 'destino_modulo', message: 'Indique destino_modulo: el módulo de destino' },
  cambiar_campos: { field: 'operaciones', message: 'Indique operaciones: los cambios de campos, como en update_entry' },
  marcar_restringida: { field: 'restringida', message: 'Indique restringida: true para restringirla, false para quitarle la restricción' },
};

/**
 * A proposal; `crear` names the project and brings the entry, and has no `id` because the entry does not exist yet. Every
 * other kind names its entry, and approving it applies it (SC-2026-022).
 */
function proposeSchema<T extends z.ZodType>(entry: T) {
  return z
    .object({
      id: entryId.optional(),
      project: projectCode.optional(),
      tipo_cambio: z
        .enum(PROPOSABLE_CHANGE_KINDS)
        .describe(
          'crear (una entrada con contenido sensible: confidencialidad restringida o una bandera de cumplimiento), eliminar, archivar, reemplazar_cuerpo, renombrar, mover, cambiar_campos (cambios de campos de una entrada sensible, en operaciones), retirar (la entrada pasa a obsoleto; reemplazada_por, si otra la reemplaza), reactivar (vuelve a vigente una retirada o archivada) o marcar_restringida (restringida y, si cambian, las banderas en cumplimiento)',
        ),
      expected_version: version.optional(),
      contenido_propuesto: sectionContent.optional(),
      nuevo_titulo: z.string().min(5).max(120).optional(),
      destino_modulo: entryId.optional(),
      nueva_entrada: entry.optional().describe('Para crear: la entrada, con los mismos datos de create_entry sin project'),
      operaciones: z
        .array(z.discriminatedUnion('op', [setField, addRelation]))
        .min(1)
        .max(50)
        .optional()
        .describe('Para cambiar_campos: las operaciones set_field y add_relation de update_entry'),
      reemplazada_por: entryId.optional().describe('Para retirar: la entrada que reemplaza a la retirada, si la hay'),
      restringida: z.boolean().optional().describe('Para marcar_restringida: true la restringe; false le quita la restricción'),
      cumplimiento: z
        .array(z.enum(COMPLIANCE_FLAGS))
        .max(COMPLIANCE_FLAGS.length)
        .optional()
        .describe('Para marcar_restringida: las banderas de cumplimiento que quedan puestas (las demás se quitan); sin él, no cambian'),
      motivo: z.string().min(5).max(2000),
    })
    .superRefine((input, ctx) => {
      if (input.tipo_cambio !== 'crear') {
        if (input.id === undefined) ctx.addIssue({ code: 'custom', path: ['id'], message: 'Indique id: la entrada que la propuesta cambia' });
        const needed = PROPOSAL_NEEDS[input.tipo_cambio];
        if (needed && input[needed.field as keyof typeof input] === undefined) ctx.addIssue({ code: 'custom', path: [needed.field], message: needed.message });
        return;
      }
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
