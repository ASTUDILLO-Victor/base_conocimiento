import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { hasRole, type Actor } from '../access/roles.ts';
import { SECTIONS } from '../knowledge/templates.ts';
import { AGENT_CREATABLE_TYPES, ENTRY_TYPES } from '../knowledge/types.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { REPORT_NOTE } from '../service/usage.ts';
import { REQUEST_STATES } from '../service/requests.ts';
import { REPORT_RESULTS } from '../usage/usage.ts';
import { execute, READ } from './envelope.ts';
import {
  commitSha,
  createEntryToolInput,
  entryId,
  entryTypes,
  familyName,
  isoDay,
  projectCode,
  proposeToolInput,
  sectionContent,
  updateEntryInput,
} from './schemas.ts';
import { INSTRUCTIONS, UNTRUSTED } from './texts.ts';

/** The version in package.json, the one place it is set; `src/mcp/` and `dist/mcp/` are both two levels below it. */
export const SERVER_VERSION = (JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string }).version;

const SECTION_GUIDE = AGENT_CREATABLE_TYPES.map((type) => `${type}: ${SECTIONS[type].join(', ')}`).join('; ');

const ADDITIVE = { readOnlyHint: false, destructiveHint: false, openWorldHint: false } as const;
const DESTRUCTIVE = { readOnlyHint: false, destructiveHint: true, openWorldHint: false } as const;

/** Only what a person verified (SC-2026-021). */
const verifiedOnly = z.boolean().optional().describe('Solo lo que comprobó una persona (confianza verificada)');

/**
 * One server instance per request or connection, exposing only the tools the caller's role allows. The code
 * graphs answer on a server of their own, `kb-grafos` (`graph-tools.ts`).
 */
export function buildMcpServer(service: KnowledgeService, actor: Actor): McpServer {
  const server = new McpServer({ name: 'kb', version: SERVER_VERSION }, { instructions: INSTRUCTIONS });

  server.registerTool(
    'search_knowledge',
    {
      title: 'Buscar conocimiento',
      description: `Busca en la base de conocimiento por texto (título, ID, descripción, metadatos y cuerpo) y filtros (proyecto o familia de proyectos, tipo, módulo, estado, tags). Por módulo encuentra también los cambios que lo afectan. Úsela antes de investigar un problema. Primero van las entradas que tienen todas las palabras (las cuenta "total"); si son menos que limit, siguen las que tienen la mayoría. Cada resultado trae su "confianza": verificada (la comprobó una persona), sin-verificar (una hipótesis), devuelta (con su motivo_devolucion), catalogo o referencia; lo verificado sube y lo demás baja. Las entradas de tipo documento son fichas de archivos adjuntos (PDF, Word, Excel…) con su archivo, formato y resumen; el archivo no se descarga por MCP.${UNTRUSTED}`,
      inputSchema: z.object({
        query: z.string().min(2).max(500),
        project: projectCode.optional(),
        familia: familyName.optional(),
        tipo: entryTypes.optional(),
        modulo: entryId.optional(),
        estado: z.array(z.string().max(40)).max(10).optional(),
        tags: z.array(z.string().max(60)).max(10).optional(),
        incluir_inactivas: z.boolean().optional().describe('Incluye también las entradas obsoletas o archivadas y las propuestas ya resueltas'),
        solo_verificadas: verifiedOnly,
        limit: z.number().int().min(1).max(50).default(10),
        cursor: z.string().max(10).optional(),
      }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.search(actor, input)),
  );

  server.registerTool(
    'list_entries',
    {
      title: 'Listar entradas',
      description: `Lista entradas por metadatos, sin cuerpo (p. ej. los módulos de un proyecto, lo pendiente de verificación o, con tipo documento y un módulo, los documentos adjuntos de ese módulo, con su archivo, formato y resumen).${UNTRUSTED}`,
      inputSchema: z.object({
        project: projectCode.optional(),
        familia: familyName.optional(),
        tipo: entryTypes.optional(),
        modulo: entryId.optional(),
        estado: z.array(z.string().max(40)).max(10).optional(),
        verificacion: z.enum(['pendiente', 'verificado', 'devuelta', 'no-verificable']).optional(),
        actualizado_desde: isoDay.optional(),
        incluir_inactivas: z.boolean().optional().describe('Incluye también las entradas obsoletas o archivadas y las propuestas ya resueltas'),
        solo_verificadas: verifiedOnly,
        limit: z.number().int().min(1).max(200).default(50),
        cursor: z.string().max(10).optional(),
      }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.list(actor, input)),
  );

  server.registerTool(
    'get_entry',
    {
      title: 'Leer entrada',
      description: `Devuelve una entrada completa (o solo una sección) con su "version", que update_entry exige. Una entrada retirada trae "aviso" y, si otra la reemplaza, "reemplazada_por": lea esa.${UNTRUSTED}`,
      inputSchema: z.object({ id: entryId, section: z.string().min(1).max(120).optional() }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.get(actor, input)),
  );

  server.registerTool(
    'get_project',
    {
      title: 'Resumen de proyecto',
      description: `Ficha, módulos, cambios recientes, decisiones vigentes y documentos de un proyecto, por código (p. ej. ERP) o por la URL de su repositorio git; en "grafos", cuántos grafos de código tiene (se consultan con el servidor MCP kb-grafos).${UNTRUSTED}`,
      inputSchema: z.object({ project: z.string().min(2).max(300) }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.project(actor, input)),
  );

  server.registerTool(
    'get_related',
    {
      title: 'Entradas relacionadas',
      description: `Entradas vinculadas por enlaces, backlinks y relaciones (afecta, relacionados, reemplaza, tablas), hasta 2 niveles.${UNTRUSTED}`,
      inputSchema: z.object({ id: entryId, depth: z.number().int().min(1).max(2).default(1), solo_verificadas: verifiedOnly }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.related(actor, input)),
  );

  server.registerTool(
    'get_change_history',
    {
      title: 'Historial de cambios',
      description: `Historial de una entrada o de un proyecto: quién, cuándo y qué operación. Con "diff" compara dos commits de una entrada; con "autor" lista las contribuciones de una persona.${UNTRUSTED}`,
      inputSchema: z.object({
        id: entryId.optional(),
        project: projectCode.optional(),
        since: z.string().max(30).optional(),
        autor: z.string().max(60).optional(),
        limit: z.number().int().min(1).max(100).default(20),
        diff: z.object({ from: commitSha, to: commitSha }).optional(),
      }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.history(actor, input)),
  );

  server.registerTool(
    'validate_entry',
    {
      title: 'Validar entrada',
      description: 'Valida una entrada existente (id) o un borrador (frontmatter + body) contra el esquema y las reglas del vault. No escribe nada.',
      inputSchema: z.object({
        id: entryId.optional(),
        tipo: z.enum(ENTRY_TYPES).optional(),
        frontmatter: z.record(z.string(), z.unknown()).optional(),
        body: sectionContent.optional(),
        titulo: z.string().max(120).optional(),
      }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.validate(actor, input)),
  );

  // Whoever consumes an entry says whether it served, without being able to edit it (SC-2026-034).
  server.registerTool(
    'report_entry',
    {
      title: 'Reportar una entrada usada',
      description: [
        'Dice de una entrada que se usó en la tarea si sirvió (util), si estaba mal (incorrecta) o si ya no vale (desactualizada).',
        'En incorrecta y desactualizada, la nota es obligatoria (20 a 1000 caracteres): qué estaba mal o qué cambió.',
        'Una entrada incorrecta o desactualizada vuelve a la cola de verificación marcada como reportada, sin perder su veredicto, hasta que un revisor la vea.',
        'Úsela al cerrar una tarea con las entradas que trajo el contexto; nunca para opinar de una que no se usó.',
      ].join(' '),
      inputSchema: z.object({
        id: entryId,
        resultado: z.enum(REPORT_RESULTS),
        nota: z.string().min(REPORT_NOTE.min).max(REPORT_NOTE.max).optional(),
      }),
      annotations: ADDITIVE,
    },
    async (input) => execute(service, actor, () => service.reportEntry(actor, input)),
  );

  // Each person's notices (SC-2026-051): what happened that concerns the one who asks, for every role.
  server.registerTool(
    'my_notices',
    {
      title: 'Mis avisos',
      description: [
        'Devuelve sus avisos de la base de conocimiento, del más nuevo al más viejo: una entrada suya devuelta, verificada o reportada, cómo terminó una propuesta suya, lo que espera su revisión y las preguntas sobre sus entradas.',
        'Con no_leidos, solo los sin leer; con resumen, además un texto que los junta, para contarlos al empezar la sesión.',
        'Los avisos sin leer que devuelve quedan leídos.',
      ].join(' '),
      inputSchema: z.object({ no_leidos: z.boolean().optional(), resumen: z.boolean().optional() }),
      annotations: ADDITIVE,
    },
    async (input) => execute(service, actor, () => service.noticesForAgent(actor, { unreadOnly: input.no_leidos === true, summary: input.resumen === true })),
  );

  // What the person has open in the cycle (SC-2026-045): what stops the agent before it takes new work.
  server.registerTool(
    'get_my_work',
    {
      title: 'Mi trabajo',
      description: [
        'Devuelve lo que usted tiene abierto en el ciclo de la base de conocimiento: lo que QA le devolvió, lo resuelto sin sus commits en la rama, lo verificado que no llegó a la rama principal y lo que espera a QA.',
        'frenado dice si tiene que cerrar algo de eso antes de empezar otro trabajo, y motivos dice qué hacer con cada cosa.',
        'Solo lo suyo, de los proyectos que alcanza.',
      ].join(' '),
      inputSchema: z.object({}),
      annotations: READ,
    },
    async () => execute(service, actor, () => service.myWork(actor)),
  );

  // The requests of knowledge (SC-2026-058): ask for a topic nobody documented, and see what others asked for.
  server.registerTool(
    'request_knowledge',
    {
      title: 'Pedir un tema',
      description: [
        'Pide que alguien del proyecto documente un tema que la base no tiene verificado: crea una solicitud SOL-… abierta, con su nombre.',
        'Ofrézcala cuando search_knowledge no trae ninguna entrada verificada sobre lo que la persona necesita, y con su sí.',
        'titulo es lo que la persona decide pedir (de 5 a 120 caracteres); detalle, para qué lo necesita. La búsqueda no se guarda.',
      ].join(' '),
      inputSchema: z.object({ proyecto: projectCode, titulo: z.string().min(5).max(120), detalle: z.string().max(4000).optional() }),
      annotations: ADDITIVE,
    },
    async (input) => execute(service, actor, () => service.requestKnowledge(actor, input)),
  );
  server.registerTool(
    'list_requests',
    {
      title: 'Ver las solicitudes',
      description:
        'Lista las solicitudes de conocimiento de sus proyectos: las abiertas y tomadas primero, con los días que llevan abiertas y quién las tiene. take_request toma una para documentarla.',
      inputSchema: z.object({
        proyecto: projectCode.optional(),
        estado: z.enum(REQUEST_STATES).optional(),
        limit: z.number().int().min(1).max(100).default(20),
      }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.listRequests(actor, input)),
  );

  if (hasRole(actor.role, 'contribuidor')) {
    server.registerTool(
      'take_request',
      {
        title: 'Tomar una solicitud',
        description:
          'Toma una solicitud de conocimiento abierta para documentarla: queda a su nombre y quien la pidió recibe un aviso. Al registrar la entrada que la responde, resuélvala desde el panel (Solicitudes) indicando esa entrada.',
        inputSchema: z.object({ id: entryId }),
        annotations: ADDITIVE,
      },
      async (input) => execute(service, actor, () => service.takeRequest(actor, input.id)),
    );
    server.registerTool(
      'create_entry',
      {
        title: 'Registrar conocimiento',
        description: [
          'Registra conocimiento nuevo en un proyecto: fix resuelto, funcionalidad, opción nueva, decisión, conocimiento (hallazgo, patrón, convención), módulo, opción o arquitectura.',
          'Se publica al instante con verificacion=pendiente.',
          'En "estado" diga el estado real: un fix sin commit o sin probar es en-analisis, no resuelto.',
          'En "repositorio" pase la URL del remoto git del repositorio en que trabaja (git remote get-url origin): el servidor rechaza el registro si ese repositorio no es del proyecto indicado. Obtenga el código del proyecto con get_project y esa URL; no lo deduzca del nombre del repositorio.',
          `Pase el contenido en "secciones" usando los títulos del tipo: ${SECTION_GUIDE}.`,
          'Fixes y funcionalidades requieren "afecta" con al menos un módulo u opción (IDs).',
          'Si responde POSSIBLE_DUPLICATE, actualice la entrada existente en lugar de crear otra.',
          'Nunca incluya contraseñas, tokens ni datos personales.',
        ].join(' '),
        inputSchema: createEntryToolInput,
        annotations: ADDITIVE,
      },
      async (input) => execute(service, actor, () => service.create(actor, input)),
    );

    server.registerTool(
      'update_entry',
      {
        title: 'Actualizar entrada',
        description:
          'Modifica una entrada por campo, sección o relación, con control de concurrencia: expected_version es la "version" de get_entry. Ante VERSION_CONFLICT, lea la entrada otra vez y vuelva a aplicar el cambio. Si responde SENSITIVE_CHANGE, use propose_change. El veredicto (set_verdict) lo da una persona; «verificado» lleva en control la respuesta (si, no o no_aplica) a cada punto de la lista de control de su tipo, que get_entry trae en lista_control: un «no» se rechaza, y la entrada se devuelve.',
        inputSchema: updateEntryInput,
        // replace_section rewrites what a section had: not an additive change, even if the history keeps it.
        annotations: DESTRUCTIVE,
      },
      async (input) => execute(service, actor, () => service.update(actor, input)),
    );

    server.registerTool(
      'propose_change',
      {
        title: 'Proponer cambio sensible',
        description: [
          'Propone un cambio que requiere revisión: crear una entrada con contenido sensible, eliminar, archivar, retirar (la entrada pasa a obsoleta; si otra la reemplaza, su ID en reemplazada_por), reactivar, reemplazar el cuerpo, renombrar, mover de módulo, cambiar campos de una entrada sensible (operaciones, como en update_entry) o restringirla (marcar_restringida).',
          'Para crear (cuando create_entry respondió SENSITIVE_CHANGE), pase el proyecto en project y la entrada en nueva_entrada, con los mismos datos de create_entry; la entrada se crea a su nombre al aprobarse.',
          'Queda pendiente hasta que un revisor lo apruebe desde el panel de administración; al aprobarlo, el servidor lo aplica.',
        ].join(' '),
        inputSchema: proposeToolInput,
        annotations: ADDITIVE,
      },
      async (input) => execute(service, actor, () => service.propose(actor, input)),
    );

    server.registerTool(
      'request_upload',
      {
        title: 'Pedir un ticket de subida',
        description: [
          'Entrega un ticket de un solo uso, válido 10 minutos, para subir un documento a nombre del usuario con el script kb-subir.mjs (--ticket), sin token guardado en el equipo.',
          'Pídalo justo antes de subir y uno por archivo: se gasta al usarlo, aunque el servidor rechace la subida.',
          'No lo muestre al usuario ni lo guarde.',
        ].join(' '),
        inputSchema: z.object({}),
        annotations: ADDITIVE,
      },
      async () => execute(service, actor, () => service.requestUpload(actor)),
    );
  }

  // Reviewing a proposal and verifying an entry are acts of a person (ADR-018): no tool exposes them to an agent.
  // Restoring a version and the report of Salud stay in the panel, behind the second factor (SC-2026-041): a personal
  // token of up to a year, without one, does not reach them.

  return server;
}
