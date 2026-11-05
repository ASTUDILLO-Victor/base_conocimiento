import * as z from 'zod/v4';
import { AGENT_CREATABLE_TYPES, CHANGE_STATES, DECISION_STATES, ENTRY_TYPES, STATE_FIELD } from '../knowledge/types.ts';

/** The argument primitives the MCP tools and the administration API both validate. */

export const entryId = z.string().min(5).max(90).describe('ID de la entrada, p. ej. FIX-ERP-20261028-7K3Q');
export const projectCode = z
  .string()
  .min(2)
  .max(8)
  .describe('Código del proyecto, de 2 a 8 letras o números; get_project lo da a partir de la URL del repositorio git');
export const entryTypes = z.array(z.enum(ENTRY_TYPES)).max(ENTRY_TYPES.length);
export const version = z
  .string()
  .regex(/^[0-9a-f]{64}$/)
  .describe('Campo "version" devuelto por get_entry');
export const commitSha = z.string().regex(/^[0-9a-f]{7,40}$/);
export const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const fieldValue = z.union([z.string().max(2000), z.number(), z.boolean(), z.array(z.string().max(500)).max(50), z.null()]);
export const sectionContent = z.string().max(200_000);

/** The bodies of the writes, shared by the MCP tools and the administration API. */

export const createEntryInput = z.object({
  project: projectCode,
  tipo: z.enum(AGENT_CREATABLE_TYPES),
  titulo: z.string().min(5).max(120),
  campos: z
    .record(z.string().max(60), fieldValue)
    .optional()
    .describe('Campos específicos del tipo, p. ej. severidad, incidencia, commits, codigo_modulo, subtipo'),
  secciones: z.record(z.string().max(120), sectionContent).optional(),
  modulo: entryId.optional(),
  afecta: z.array(entryId).max(30).optional(),
  relacionados: z.array(entryId).max(30).optional(),
  allow_similar: z.boolean().optional(),
});

/**
 * The agent always writes from a repository (the server checks that it belongs to the project) and
 * states how far a change or a decision got: without that, the server would record every fix as
 * resolved. The panel picks the project by hand and does not create changes.
 */
export const createEntryToolInput = createEntryInput
  .extend({
    repositorio: z
      .string()
      .min(5)
      .max(300)
      .describe('URL del remoto git del repositorio en que trabaja: la que da `git remote get-url origin` (si incluye un token, quítelo)'),
    estado: z
      .enum([...CHANGE_STATES, ...DECISION_STATES])
      .optional()
      .describe(
        'Estado real de lo que registra; obligatorio en fix, funcionalidad y decisión. Fix o funcionalidad: reportado (sin arreglo), en-analisis (en curso, sin commit o sin probar), resuelto (con commit y pruebas), verificado (confirmado por QA o por el usuario) o descartado. Decisión: propuesta, aceptada, reemplazada o rechazada.',
      ),
  })
  .superRefine((input, ctx) => {
    const field = STATE_FIELD[input.tipo];
    if (!field) return;
    const allowed: readonly string[] = field === 'estado_cambio' ? CHANGE_STATES : DECISION_STATES;
    if (input.estado === undefined) {
      ctx.addIssue({ code: 'custom', path: ['estado'], message: `Indique estado (${allowed.join(', ')}): el estado real de lo que registra` });
    } else if (!allowed.includes(input.estado)) {
      ctx.addIssue({ code: 'custom', path: ['estado'], message: `Para ${input.tipo}, estado debe ser ${allowed.join(', ')}` });
    }
  });

export const updateEntryInput = z.object({
  id: entryId,
  expected_version: version,
  operaciones: z
    .array(
      z.discriminatedUnion('op', [
        z.object({ op: z.literal('set_field'), campo: z.string().min(1).max(60), valor: fieldValue }),
        z.object({ op: z.literal('replace_section'), seccion: z.string().min(1).max(120), contenido: sectionContent }),
        z.object({ op: z.literal('append_section'), seccion: z.string().min(1).max(120), contenido: sectionContent }),
        z.object({ op: z.literal('add_relation'), campo: z.enum(['afecta', 'relacionados', 'reemplaza']), destino_id: entryId }),
      ]),
    )
    .min(1)
    .max(50),
  motivo: z.string().max(500).optional(),
});

export const proposeInput = z.object({
  id: entryId.optional(),
  project: projectCode.optional(),
  tipo_cambio: z.enum(['eliminar', 'reemplazar_cuerpo', 'renombrar', 'mover', 'otro']),
  expected_version: version.optional(),
  contenido_propuesto: sectionContent.optional(),
  nuevo_titulo: z.string().min(5).max(120).optional(),
  destino_modulo: entryId.optional(),
  motivo: z.string().min(5).max(2000),
});

export const reviewInput = z.object({ id: entryId, decision: z.enum(['aprobar', 'rechazar']), comentario: z.string().min(3).max(2000) });

export const restoreInput = z.object({
  id: entryId,
  commit: commitSha
    .optional()
    .describe('Commit cuyo contenido se restaura. Si la entrada fue eliminada y se omite, vuelve su última versión antes del borrado'),
  expected_version: version.optional().describe('Obligatorio si la entrada existe (su "version" actual); se omite si la entrada fue eliminada'),
  motivo: z.string().min(5).max(500),
});
