import * as z from 'zod/v4';
import { REPORT_RESULTS } from '../../usage/usage.ts';
import { REPORT_NOTE } from '../../service/usage.ts';
import { ROLES } from '../../access/roles.ts';
import { MAX_TOKEN_DAYS } from '../../access/users.ts';
import { REQUEST_MODES } from '../../graph/builder-state.ts';
import { builderConfig, contractsConfig, PROFILES, projectGraphConfig, repoGraphConfig } from '../../graph/config.ts';
import { WIZARD_STEPS } from '../../service/graph-wizard.ts';
import { ENTRY_TYPES, VERIFICATION_CLASSES } from '../../knowledge/types.ts';
import { PROJECT_CODE, USER_NAME } from '../../knowledge/ids.ts';
import { REVIEW_DECISIONS } from '../../service/access-review.ts';
import { EXPIRY_CLASSES } from '../../service/expiries.ts';
import { REQUEST_STATES } from '../../service/requests.ts';
import { QUEUE_ORDERS } from '../../service/verification-queue.ts';
import { commitSha, entryId, familyName, isoDay, projectCode, sectionContent } from '../../mcp/schemas.ts';
import { ENTRY_ORDERS } from '../../service/entries.ts';
import { MAX_REPOSITORIES, PROJECT_TABS } from '../../service/projects.ts';
import { DELIVERIES, MAX_REQUEST_TEXT } from '../../service/users.ts';

/**
 * What the administration API accepts beyond the bodies it shares with the MCP tools. Query strings
 * arrive as text: numbers are converted and lists come separated by commas (`tipo=fix,modulo`).
 */

function commaList<T extends z.ZodType>(item: T, max: number) {
  return z.preprocess(
    (value) =>
      typeof value === 'string'
        ? value
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean)
        : value,
    z.array(item).max(max),
  );
}

function limit(max: number, fallback: number) {
  return z.coerce.number().int().min(1).max(max).default(fallback);
}

const cursor = z.string().max(10).optional();
const days = z.number().int().min(1).max(MAX_TOKEN_DAYS);
/** Only what a person verified (SC-2026-021): `solo_verificadas=true`. */
const verifiedOnly = z.stringbool().optional();

// ---------------------------------------------------------------- users

/**
 * What is known about a person (SC-2026-049): each field a text; empty (or null, in a change) takes it away. The service
 * checks each value: the area against the configuration, the phone, who answers for the access, the tie and its last day.
 */
const personData = z
  .object({
    cargo: z.string().max(80).nullable().optional(),
    area: z.string().max(60).nullable().optional(),
    telefono: z.string().max(20).nullable().optional(),
    responsable: z.string().max(40).nullable().optional(),
    vinculo: z.string().max(20).nullable().optional(),
    fin_acceso: z.string().max(10).nullable().optional(),
  })
  .strict();

export const newUserBody = z
  .object({
    usuario: z.string().max(40),
    nombre: z.string().max(120),
    email: z.string().max(200),
    rol: z.enum(ROLES),
    proyectos: z.array(z.string().max(8)).min(1).max(50),
    dias: days.optional(),
    // A script or the continuous integration, not a person (SC-2026-026): its expiry is chosen, never the default.
    servicio: z.boolean().optional(),
    // How the person gets in: the link of its first sign-in, its token or both; without it, the token.
    entrega: z.enum(DELIVERIES).optional(),
    datos: personData.optional(),
    // The request or reason of the account: the audit line of its creation keeps it (SC-2026-049).
    solicitud: z.string().max(MAX_REQUEST_TEXT).optional(),
  })
  .refine((body) => !body.servicio || body.dias !== undefined, {
    path: ['dias'],
    message: 'Una cuenta de servicio lleva los días de vencimiento elegidos a mano',
  })
  .transform((body) => ({ ...body, dias: body.dias ?? 180 }));

/** Registering a client of Claude Code by hand (SC-2026-026): its name and the port its callback listens on. */
export const oauthClientBody = z.object({ nombre: z.string().max(100), puerto: z.number().int() });

export const userPatchBody = z
  .object({
    nombre: z.string().max(120).optional(),
    email: z.string().max(200).optional(),
    rol: z.enum(ROLES).optional(),
    proyectos: z.array(z.string().max(8)).max(50).optional(),
    vence: z.string().max(30).optional(),
    datos: personData.optional(),
  })
  .strict();

export const renewBody = z.object({ dias: days.default(180) });

// ---------------------------------------------------------------- who answers for the queues (SC-2026-052)

export const assignBody = z.object({ ids: z.array(z.string().max(80)).min(1).max(100), a: z.string().max(40), motivo: z.string().max(600) }).strict();

/** The day a reviewer comes back (`AAAA-MM-DD`); without it, back now. */
export const absenceBody = z.object({ hasta: z.string().max(10).optional() }).strict();

/** Who an element of a project may go to: its reviewers (para=revision), or anyone of the project (para=autor). */
export const assigneesQuery = z.object({ project: projectCode, para: z.enum(['revision', 'autor']).default('revision') });

export const evolutionQuery = z.object({ semanas: z.coerce.number().int().min(1).max(52).default(8) });

// ---------------------------------------------------------------- each person's notices (SC-2026-051)

export const noticesQuery = z.object({ no_leidos: z.stringbool().optional() });

/** The own notices read: those of `ids`, or all of them with `todos`. */
export const noticesReadBody = z.object({ ids: z.array(z.string().max(20)).max(200).optional(), todos: z.boolean().optional() }).strict();

/** A report of an entry from the panel (SC-2026-053): what `report_entry` takes, with the same note rule. */
export const reportBody = z.object({ resultado: z.enum(REPORT_RESULTS), nota: z.string().min(REPORT_NOTE.min).max(REPORT_NOTE.max).optional() }).strict();

/** «Preguntar al autor»: the question, which the service bounds. */
export const questionBody = z.object({ texto: z.string().max(2000) }).strict();

// ---------------------------------------------------------------- sessions and passwords (ADR-023)

/** Bounded before any hashing: the policy says the rest, and a long body must not cost scrypt. */
const secret = z.string().min(1).max(1024);

/** The code of the authenticator app (6 digits) or a backup code (`xxxx-xxxx`), as typed. */
const code = z.string().max(64);

export const signInBody = z.object({ usuario: z.string().min(1).max(200), contrasena: secret, codigo: code.optional() });

export const passwordChangeBody = z.object({ actual: secret, nueva: secret });

export const secondFactorCodeBody = z.object({ codigo: code.min(1) });

/** The owner's password and a code of its second factor: to remove it, and to renew the backup codes (SC-2026-016). */
export const passwordAndCodeBody = z.object({ contrasena: secret, codigo: code.min(1) });

/** A link to set a new password; `segundo_factor` also removes the second factor when it is used. */
export const resetBody = z.object({ segundo_factor: z.boolean().optional() });

// ---------------------------------------------------------------- projects and modules

/** Where each group of what a revoked person had in charge goes (SC-2026-055): a user, or `null` for nobody. */
const destinations = z.strictObject({
  cambios: z.union([z.string().regex(USER_NAME), z.null()]).optional(),
  proyectos_y_modulos: z.union([z.string().regex(USER_NAME), z.null()]).optional(),
  asignaciones: z.union([z.string().regex(USER_NAME), z.null()]).optional(),
});

/** The review of an access (SC-2026-055): it stays, it changes (role or projects) or it is revoked. */
export const reviewBody = z.strictObject({
  decision: z.enum(REVIEW_DECISIONS),
  rol: z.enum(ROLES).optional(),
  proyectos: z.array(z.string().max(10)).max(200).optional(),
  destinos: destinations.optional(),
});

/** Revoking a person with a destination for what it had in charge (SC-2026-055). */
export const revokeBody = z.strictObject({ destinos: destinations.default({}) });

/** The saved views and the changes in batch (SC-2026-066). */
export const viewBody = z.object({ nombre: z.string().max(80), filtros: z.record(z.string(), z.string().max(200)), publica: z.boolean().optional() });
export const viewPatchBody = z.object({
  nombre: z.string().max(80).optional(),
  filtros: z.record(z.string(), z.string().max(200)).optional(),
  publica: z.boolean().optional(),
});
const tag = z
  .string()
  .regex(/^[a-z0-9][a-z0-9/-]*$/, 'una etiqueta en minúsculas, números, guion o barra')
  .max(60);
export const batchBody = z.object({
  ids: z.array(entryId).min(1).max(1000),
  cambio: z
    .object({
      modulo: entryId.optional(),
      tags_agregar: z.array(tag).max(20).optional(),
      tags_quitar: z.array(tag).max(20).optional(),
      responsable: z.string().trim().min(1).max(100).optional(),
      estado: z.enum(['archivado']).optional(),
    })
    .strict(),
  simular: z.boolean().optional(),
});

/** The closing of a project (SC-2026-064): its note. */
export const closingBody = z.object({ nota: z.string().max(1000) });

/** The route of induction of a project (SC-2026-061): up to 15 items, the service checks each one. */
export const routeBody = z.object({
  elementos: z.array(z.object({ entrada: z.string().trim().min(3).max(90), por_que: z.string().max(400).optional() })).max(50),
});

/** «Preguntar a la base» and the requests of knowledge (SC-2026-058). */
export const askQuery = z.object({ q: z.string().trim().min(2).max(200), proyecto: projectCode.optional() });
export const requestBody = z.object({ proyecto: projectCode, titulo: z.string().max(200), detalle: z.string().max(4000).optional() });
export const requestsQuery = z.object({ proyecto: projectCode.optional(), estado: z.enum(REQUEST_STATES).optional(), limit: limit(200, 50), cursor });
export const resolveRequestBody = z.object({ entrada: entryId });
export const discardRequestBody = z.object({ motivo: z.string().max(500) });

/** The alerts of unusual use (SC-2026-056): those not seen (`vistas=false`), those seen, or all. */
export const alertsQuery = z.object({
  vistas: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
});
export const alertSeenBody = z.object({ nota: z.string().max(500) });

/** The calendar of expiries (SC-2026-057): 90 days by default (recommendation 3), by class and by project. */
export const expiriesQuery = z.object({
  dias: z.coerce.number().int().min(1).max(365).default(90),
  clase: z.enum(EXPIRY_CLASSES).optional(),
  proyecto: projectCode.optional(),
});

/** «Seguimiento» (SC-2026-045): one project, one person, or every one the reviewer reaches. */
export const workQuery = z.object({ proyecto: projectCode.optional(), usuario: z.string().trim().min(1).max(100).optional() });

/** Proyectos a page at a time (SC-2026-054): 50 by default. */
export const projectsQuery = z.object({
  q: z.string().trim().max(120).optional(),
  tab: z.enum(PROJECT_TABS).optional(),
  familia: z.string().max(60).optional(),
  area: z.string().max(60).optional(),
  criticidad: z.string().max(20).optional(),
  limit: limit(200, 50),
  cursor,
});

/** The choices of a project for a selector (SC-2026-054): 20 by default, or the projects of `codigo`, up to 50 codes. */
export const projectOptionsQuery = z
  .object({
    q: z.string().trim().max(120).optional(),
    codigo: z
      .string()
      .max(50 * 9)
      .transform((text) => text.split(',').map((code) => code.trim().toUpperCase()))
      .pipe(z.array(z.string().regex(PROJECT_CODE)).min(1).max(50))
      .optional(),
    limit: limit(50, 20),
  })
  .transform(({ codigo, ...rest }) => ({ ...rest, ...(codigo ? { codigos: codigo } : {}) }));

export const projectBody = z.object({
  codigo: projectCode,
  nombre: z.string().min(2).max(120),
  descripcion: z.string().min(1).max(2000),
  slug: z.string().max(60).optional(),
  tecnologias: z.array(z.string().max(60)).max(30).default([]),
  repositorios: z.array(z.string().max(300)).max(MAX_REPOSITORIES).default([]),
  rama_principal: z.string().max(120).optional(),
  familia: z.string().max(60).optional(),
  // Who answers for it (SC-2026-049): the service and the schema of the vault check each value, with the list to choose from.
  responsable: z.string().max(60).optional(),
  area: z.string().max(60).optional(),
  criticidad: z.string().max(20).optional(),
  etapa: z.string().max(20).optional(),
  en_uso_desde: z.string().max(10).optional(),
});

export const moduleBody = z.object({
  codigo: z.string().min(2).max(8),
  titulo: z.string().min(3).max(120),
  descripcion: sectionContent.optional(),
  /** In a project of several repositories, the one the module's code lives in: one of the project's (ADR-022). */
  repositorio: z.string().max(300).optional(),
  rama_principal: z.string().max(120).optional(),
});

// ---------------------------------------------------------------- documents (the file goes in the body, the rest in the query)

export const documentQuery = z.object({
  project: projectCode,
  fileName: z.string().min(1).max(200),
  modulo: entryId.optional(),
  titulo: z.string().min(3).max(120).optional(),
  resumen: z.string().max(2000).optional(),
  version: z.string().max(20).optional(),
  fecha_documento: isoDay.optional(),
  // SC-2026-049: what it is, who keeps it up to date and when it is reviewed again; the service checks each one.
  clase: z.string().max(20).optional(),
  responsable: z.string().max(60).optional(),
  revisar_el: z.string().max(10).optional(),
});

export const documentVersionQuery = z.object({
  fileName: z.string().min(1).max(200),
  version: z.string().max(20).optional(),
  notas: z.string().max(2000).optional(),
});

export const documentsQuery = z.object({
  project: projectCode.optional(),
  modulo: entryId.optional(),
  // SC-2026-029: words of the title, the file name or the summary, and the order by date.
  q: z.string().trim().max(200).optional(),
  orden: z.enum(['reciente', 'antiguo']).optional(),
  // SC-2026-068: only those whose day to be reviewed again passed.
  vencidos: z
    .enum(['1', 'true'])
    .transform(() => true)
    .optional(),
  limit: limit(200, 50),
  cursor,
});

// ---------------------------------------------------------------- the repairs of Salud (SC-2026-031)

const vaultPath = z.string().min(1).max(400);

export const brokenNoteQuery = z.object({ ruta: vaultPath });

/** The text of a broken link as the report gives it: what was between `[[` and `]]`. */
const brokenLinkText = z
  .string()
  .trim()
  .min(1)
  .max(300)
  .regex(/^[^[\]|\n]+$/);

export const repairBody = z.union([
  z.object({ tipo: z.literal('nota_que_no_carga'), ruta: vaultPath, contenido: z.string().max(2_000_000) }),
  z.object({ tipo: z.literal('id_repetido'), conserva: vaultPath, otra: vaultPath }),
  z.object({ tipo: z.literal('adjunto_sin_ficha'), ruta: vaultPath, accion: z.enum(['registrar', 'quitar']) }),
  z.object({ tipo: z.literal('documento_sin_archivo'), id: entryId, accion: z.literal('archivar') }),
  z.object({ tipo: z.literal('documento_modificado'), id: entryId, accion: z.enum(['aceptar', 'volver']) }),
  // Two changes that look like one: each names the other (SC-2026-035).
  z.object({ tipo: z.literal('entradas_parecidas'), a: entryId, b: entryId, accion: z.literal('relacionar') }),
  z.object({ tipo: z.literal('vault_bloqueado') }),
  // SC-2026-044: a broken link, a field that breaks the rules, two entries with the same text.
  z.object({ tipo: z.literal('enlace_roto'), id: entryId, enlace: brokenLinkText, accion: z.literal('reemplazar'), destino: entryId }),
  z.object({ tipo: z.literal('enlace_roto'), id: entryId, enlace: brokenLinkText, accion: z.literal('quitar') }),
  z.object({
    tipo: z.literal('campo_invalido'),
    id: entryId,
    campo: z.string().regex(/^[a-z][a-z0-9_]{0,59}$/),
    valor: z.union([z.string().max(2000), z.array(z.string().max(500)).max(100), z.number(), z.boolean(), z.null()]),
  }),
  z.object({ tipo: z.literal('contenido_duplicado'), a: entryId, b: entryId, accion: z.literal('relacionar') }),
]);

/** Where a broken link may have meant to point (SC-2026-044). */
export const linkSuggestionsQuery = z.object({ id: entryId, enlace: brokenLinkText });

/** The tables of a project's map of the database (SC-2026-030). */
export const databaseTablesQuery = z.object({
  q: z.string().trim().max(100).optional(),
  prefijo: z.string().trim().max(40).optional(),
  sin_descripcion: z.stringbool().optional(),
  limit: limit(200, 50),
  cursor,
});

/** An import of the map from the panel: `simular=1` only says what would change; the model travels as the body. */
export const databaseImportQuery = z.object({
  simular: z.stringbool().optional(),
  reemplazar_esquema: z.string().trim().min(1).max(64).optional(),
});

/** The version of a document to download (SC-2026-029); without it, the current one. */
export const documentFileQuery = z.object({ commit: commitSha.optional() });

// ---------------------------------------------------------------- entries and proposals

export const entriesQuery = z.object({
  project: projectCode.optional(),
  familia: familyName.optional(),
  tipo: commaList(z.enum(ENTRY_TYPES), ENTRY_TYPES.length).optional(),
  // Types left out (SC-2026-030): the panel's Entradas leaves out the tables of the map unless they are asked for.
  excluir_tipo: commaList(z.enum(ENTRY_TYPES), ENTRY_TYPES.length).optional(),
  modulo: entryId.optional(),
  estado: commaList(z.string().max(40), 10).optional(),
  verificacion: z.enum(['pendiente', 'verificado', 'devuelta', 'no-verificable']).optional(),
  actualizado_desde: isoDay.optional(),
  // A label and the order of the list (SC-2026-027).
  tags: commaList(z.string().max(60), 10).optional(),
  orden: z.enum(ENTRY_ORDERS).optional(),
  // Who wrote the entry first, its `creado_por` (SC-2026-050), as the verification queue filters it.
  autor: z.string().trim().min(1).max(100).optional(),
  // SC-2026-060: the drafts from GitLab are `integracion`.
  origen: z.enum(['humano', 'ia', 'codigo', 'migracion-engram', 'migracion-docs', 'integracion']).optional(),
  solo_verificadas: verifiedOnly,
  limit: limit(200, 50),
  cursor,
});

/** The papelera (SC-2026-027): pages of commits that removed entries. */
export const deletedQuery = z.object({ project: projectCode.optional(), limit: limit(50, 20), cursor });

// ---------------------------------------------------------------- verification queue (SC-2026-018)

export const verificationQueueQuery = z.object({
  clase: z.enum(VERIFICATION_CLASSES).default('conocimiento'),
  project: projectCode.optional(),
  modulo: entryId.optional(),
  autor: z.string().trim().min(1).max(100).optional(),
  tipo: commaList(z.enum(ENTRY_TYPES), ENTRY_TYPES.length).optional(),
  estado: commaList(z.string().max(40), 10).optional(),
  espera_min: z.coerce.number().int().min(0).max(3650).optional(),
  // What Inicio counts (SC-2026-050): the changes whose commits are not on their branch, and the wait since resolved.
  evidencia: z.enum(['no-encontrada']).optional(),
  espera_desde: z.enum(['creacion', 'resolucion']).optional(),
  // By priority by default; «Más antiguas primero», the order of before (SC-2026-062).
  orden: z.enum(QUEUE_ORDERS).optional(),
  limit: limit(200, 50),
  cursor,
});

export const verificationGroupsQuery = z.object({ project: projectCode.optional() });

/** «Para revisar de nuevo» (SC-2026-035): the verified knowledge due for review, of a project or of all. */
export const verificationReviewQuery = z.object({ project: projectCode.optional(), limit: limit(200, 50), cursor });

// ---------------------------------------------------------------- indicators (SC-2026-034)

export const indicatorsQuery = z.object({ desde: isoDay.optional(), hasta: isoDay.optional(), project: projectCode.optional() });
export const monthReportQuery = z.object({ mes: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'un mes AAAA-MM') });

export const acceptGroupBody = z.strictObject({ grupo: z.string().min(3).max(400), vistas: z.array(entryId).max(50) });

export const searchQuery = z.object({
  q: z.string().min(2).max(500),
  project: projectCode.optional(),
  familia: familyName.optional(),
  tipo: commaList(z.enum(ENTRY_TYPES), ENTRY_TYPES.length).optional(),
  // Types left out (SC-2026-030): the panel's Entradas leaves out the tables of the map unless they are asked for.
  excluir_tipo: commaList(z.enum(ENTRY_TYPES), ENTRY_TYPES.length).optional(),
  modulo: entryId.optional(),
  estado: commaList(z.string().max(40), 10).optional(),
  tags: commaList(z.string().max(60), 10).optional(),
  solo_verificadas: verifiedOnly,
  // SC-2026-054: the search with text filters as the listing does.
  verificacion: z.enum(['pendiente', 'verificado', 'devuelta', 'no-verificable']).optional(),
  actualizado_desde: isoDay.optional(),
  autor: z.string().trim().min(1).max(100).optional(),
  limit: limit(50, 10),
  cursor,
});

export const sectionQuery = z.object({ section: z.string().min(1).max(120).optional() });

export const relatedQuery = z.object({ depth: z.coerce.number().int().min(1).max(2).default(1), solo_verificadas: verifiedOnly });

export const historyQuery = z.object({
  since: z.string().max(30).optional(),
  autor: z.string().max(60).optional(),
  limit: limit(100, 20),
  // Pages back to the first commit (SC-2026-027).
  cursor,
  from: commitSha.optional(),
  to: commitSha.optional(),
});

/** The commits of a whole project (its folder): no diff, that one is per entry. */
export const projectHistoryQuery = historyQuery.omit({ from: true, to: true });

/** A secret the server starts with (SC-2026-023): only written, never read back. */
export const secretBody = z.object({ valor: z.string().min(1).max(500) });

/** Keys of `kb.config.json` and their new values (SC-2026-024); `null` takes one back to its value by default. The service checks each. */
export const configChangeBody = z.strictObject({ cambios: z.record(z.string().min(1).max(100), z.unknown()) });

/** The schedule of the backup (SC-2026-025): the hour of the daily one (`null` stops it) and how many to keep; the service checks both. */
export const backupScheduleBody = z.strictObject({ hora: z.string().max(5).nullable(), conservar: z.number().int() });

/** A new TLS certificate, as the text of its PEM file (SC-2026-024); the service checks it against the installed key. */
export const certificateBody = z.strictObject({
  certificado: z
    .string()
    .min(1)
    .max(64 * 1024),
});

export const proposalsQuery = z.object({
  estado: z.enum(['pendiente', 'aprobada', 'rechazada']).optional(),
  project: projectCode.optional(),
  entrada: entryId.optional(),
  limit: limit(200, 50),
  cursor,
});

// ---------------------------------------------------------------- audit trail

/** Without `month`, the service looks for the `request_id` in every month. */
const auditSelection = z.object({
  month: z.string().max(7).optional(),
  user: z.string().max(40).optional(),
  tool: z.string().max(60).optional(),
  result: z.enum(['ok', 'error']).optional(),
  client: z.string().max(20).optional(),
  // It also names the exported file: letters, digits and hyphens only.
  request_id: z
    .string()
    .regex(/^[0-9A-Za-z-]{1,60}$/)
    .optional(),
  // SC-2026-032: an entry (or a user as USR-<usuario>) in every month, the address, and the days, as the service names them.
  entrada: z
    .string()
    .regex(/^[0-9A-Za-z._-]{1,80}$/)
    .optional(),
  direccion: z.string().max(45).optional(),
  desde: z.string().max(10).optional(),
  hasta: z.string().max(10).optional(),
});

/** The selection as the service names it: the new filters of SC-2026-032 come in Spanish, like the panel's. */
const asSelection = <T extends z.infer<typeof auditSelection>>({ entrada, direccion, desde, hasta, ...rest }: T) => ({
  ...rest,
  ...(entrada ? { entry: entrada } : {}),
  ...(direccion ? { address: direccion } : {}),
  ...(desde ? { from: desde } : {}),
  ...(hasta ? { to: hasta } : {}),
});

export const auditQuery = auditSelection.extend({ limit: limit(200, 50), cursor }).transform(asSelection);

/** The whole selection, without pages, and the format: what `GET /audit/export` hands over, as JSONL or CSV. */
export const auditExportQuery = auditSelection
  .extend({ formato: z.enum(['jsonl', 'csv']).default('jsonl') })
  .transform(({ formato, ...rest }) => ({ ...asSelection(rest), format: formato }));

/** The configuration of a project's code graphs, whole (SC-2026-002). */
export const graphProjectBody = projectGraphConfig;

/** The values of the graph builder to change; the rest stay. Turning it on and off has its own route (SC-2026-010). */
export const graphBuilderBody = builderConfig.omit({ encendido: true }).partial();

/** A GitLab credential of the builder (SC-2026-011); the service checks the scope, the user and the token. */
export const credentialBody = z.strictObject({
  alcance: z.string().min(1).max(300),
  usuario: z.string().max(100).optional(),
  token: z.string().min(1).max(500),
  nota: z.string().max(200).optional(),
  vence_en: z.string().max(10).optional(),
});

/** What changes of a credential: empty or null clears the note, null clears the expiry. */
export const credentialChangeBody = z.strictObject({
  usuario: z.string().max(100).optional(),
  token: z.string().min(1).max(500).optional(),
  nota: z.string().max(200).nullable().optional(),
  vence_en: z.string().max(10).nullable().optional(),
});

/** «Encender», «Detener» or «Reiniciar» the builder the server runs (SC-2026-010). */
export const builderProcessBody = z.strictObject({ accion: z.enum(['encender', 'detener', 'reiniciar']) });

/** «Rebuild now» or «update now» (SC-2026-013): one repository of the project, by its URL or its name, or all of them. */
export const graphRebuildBody = z.strictObject({
  project: projectCode,
  repositorio: z.string().min(1).max(300).optional(),
  modo: z.enum(REQUEST_MODES).optional(),
  /** «Esta noche» (SC-2026-014): inside the builder's window. */
  ventana: z.boolean().optional(),
});

/** The graphs' wizard (SC-2026-014): the repositories to ask GitLab about, by their URL. */
export const wizardProbeBody = z.strictObject({ repositorios: z.array(z.string().min(1).max(500)).min(1).max(MAX_REPOSITORIES) });

export const wizardBranchesQuery = z.object({ repositorio: z.string().min(1).max(500) });

/** What a profile and some exclusions would leave in a repository's graph. */
export const wizardPreviewBody = z.strictObject({
  repositorio: z.string().min(1).max(500),
  rama: z.string().min(1).max(250),
  perfil: z.enum(PROFILES),
  excluir: repoGraphConfig.shape.excluir,
});

/** A step of the wizard to save: what each step confirms, and the step reached. */
export const wizardSaveBody = z.strictObject({
  paso: z.number().int().min(1).max(WIZARD_STEPS),
  nuevos: z.array(z.string().min(1).max(500)).max(MAX_REPOSITORIES).optional(),
  repos: projectGraphConfig.shape.repos.optional(),
  revision: projectGraphConfig.shape.revision,
  contratos: contractsConfig.optional(),
  construir: z.enum(['ahora', 'esta_noche']).optional(),
});

/** The nodes of a repository's graph that best match a text. */
export const graphNodesQuery = z.object({
  project: projectCode,
  repo: z.string().min(1).max(500),
  q: z.string().min(1).max(300),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

/** The wizard's last step: a question to the project's graph, and a path between two of its symbols. */
export const graphQueryBody = z.strictObject({
  project: projectCode,
  query: z.string().min(2).max(500),
  repositorio: z.string().min(1).max(300).optional(),
  budget: z.number().int().min(200).max(20000).optional(),
});

/** One node and its neighbors, and who depends on it (SC-2026-065). */
export const graphExplainBody = z.strictObject({
  project: projectCode,
  node: z.string().min(1).max(300),
  relation: z.string().max(60).optional(),
  repositorio: z.string().min(1).max(300).optional(),
});
export const graphImpactBody = z.strictObject({
  project: projectCode,
  node: z.string().min(1).max(300),
  depth: z.number().int().min(1).max(3).default(1),
  budget: z.number().int().min(1).max(2000).optional(),
  repositorio: z.string().min(1).max(300).optional(),
});

export const graphPathBody = z.strictObject({
  project: projectCode,
  source: z.string().min(1).max(300),
  target: z.string().min(1).max(300),
  repositorio: z.string().min(1).max(300).optional(),
});

/** The graph of a repository and branch to remove (SC-2026-006): the repository by its URL or its name, `_contratos` for the overlay. */
export const graphRemoveQuery = z.object({ project: projectCode, repositorio: z.string().min(1).max(300), rama: z.string().min(1).max(250) });

/** The contracts' preview (SC-2026-006): the saved rules, or rules not saved yet. */
export const contractsPreviewBody = z.strictObject({ project: projectCode, reglas: contractsConfig.optional() });

// ---------------------------------------------------------------- the drafts from GitLab (SC-2026-060)
export const integrationMerge = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[0-9a-f]{40}$/, 'el merge es un SHA de 40 caracteres');
export const assignIntegrationBody = z.strictObject({ usuario: z.string().trim().min(1).max(100) });
