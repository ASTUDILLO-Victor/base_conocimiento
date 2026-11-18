import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { hasRole, type Actor } from '../access/roles.ts';
import { SECTIONS } from '../knowledge/templates.ts';
import { AGENT_CREATABLE_TYPES, ENTRY_TYPES } from '../knowledge/types.ts';
import { KbError, type Suggestion } from '../service/errors.ts';
import { tokenNotice } from '../service/health.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import {
  commitSha,
  createEntryToolInput,
  entryId,
  entryTypes,
  familyName,
  isoDay,
  projectCode,
  proposeToolInput,
  restoreInput,
  sectionContent,
  updateEntryInput,
} from './schemas.ts';
import { HINTS, INSTRUCTIONS, UNTRUSTED } from './texts.ts';

/** The version in package.json, the one place it is set; `src/mcp/` and `dist/mcp/` are both two levels below it. */
export const SERVER_VERSION = (JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string }).version;

const SECTION_GUIDE = AGENT_CREATABLE_TYPES.map((type) => `${type}: ${SECTIONS[type].join(', ')}`).join('; ');

type ToolResult = {
  content: Array<{ type: 'text'; text: string }>;
  structuredContent: Record<string, unknown>;
  isError?: boolean;
};

const READ = { readOnlyHint: true, openWorldHint: false } as const;
const ADDITIVE = { readOnlyHint: false, destructiveHint: false, openWorldHint: false } as const;
const DESTRUCTIVE = { readOnlyHint: false, destructiveHint: true, openWorldHint: false } as const;

function toResult(payload: Record<string, unknown>, isError = false): ToolResult {
  return {
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
    ...(isError ? { isError: true } : {}),
  };
}

/** A result that points at what to do next (`sugerencia`) gets the hint in the words of the tools, as an error does. */
function withHint(data: unknown): unknown {
  if (!data || typeof data !== 'object' || !('sugerencia' in data)) return data;
  const hint = HINTS[(data as { sugerencia: Suggestion }).sugerencia];
  return hint ? { ...data, pista: hint } : data;
}

/**
 * Every answer, with or without an error, says the caller's role (the skills of the kit adapt to it) and how
 * many days their token has left (and warns near the end).
 */
async function execute(service: KnowledgeService, actor: Actor, task: () => Promise<unknown>): Promise<ToolResult> {
  // Before the cut of the personal tokens, its notice replaces that of the token's own expiry (ADR-023).
  const caller = { rol: actor.role, ...tokenNotice(actor.expires, service.now()), ...service.personalTokenNotice(actor) };
  try {
    const data = withHint(await task());
    return toResult({ ok: true, served_commit: service.servedCommit(), ...caller, data });
  } catch (error) {
    if (error instanceof KbError) {
      // The service states the fact; the hint names the tools to use next.
      const hint = error.suggestion ? HINTS[error.suggestion] : undefined;
      const suggestion = error.suggestion ? { sugerencia: error.suggestion, ...(hint ? { pista: hint } : {}) } : {};
      return toResult({ ok: false, ...caller, error: { code: error.code, message: error.message, details: error.details ?? null, ...suggestion } }, true);
    }
    console.error('[kb-mcp] error interno:', error);
    return toResult({ ok: false, ...caller, error: { code: 'INTERNAL', message: 'Error interno del servidor' } }, true);
  }
}

/** One server instance per request or connection, exposing only the tools the caller's role allows. */
export function buildMcpServer(service: KnowledgeService, actor: Actor): McpServer {
  const server = new McpServer({ name: 'kb', version: SERVER_VERSION }, { instructions: INSTRUCTIONS });

  server.registerTool(
    'search_knowledge',
    {
      title: 'Buscar conocimiento',
      description: `Busca en la base de conocimiento por texto (título, ID, descripción, metadatos y cuerpo) y filtros (proyecto o familia de proyectos, tipo, módulo, estado, tags). Por módulo encuentra también los cambios que lo afectan. Úsela antes de investigar un problema. Las entradas de tipo documento son fichas de archivos adjuntos (PDF, Word, Excel…) con su archivo, formato y resumen; el archivo no se descarga por MCP.${UNTRUSTED}`,
      inputSchema: z.object({
        query: z.string().min(2).max(500),
        project: projectCode.optional(),
        familia: familyName.optional(),
        tipo: entryTypes.optional(),
        modulo: entryId.optional(),
        estado: z.array(z.string().max(40)).max(10).optional(),
        tags: z.array(z.string().max(60)).max(10).optional(),
        incluir_inactivas: z.boolean().optional().describe('Incluye también las entradas obsoletas o archivadas y las propuestas ya resueltas'),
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
        verificacion: z.enum(['pendiente', 'verificado', 'no-verificable']).optional(),
        actualizado_desde: isoDay.optional(),
        incluir_inactivas: z.boolean().optional().describe('Incluye también las entradas obsoletas o archivadas y las propuestas ya resueltas'),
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
      description: `Devuelve una entrada completa (o solo una sección) con su "version", que update_entry exige.${UNTRUSTED}`,
      inputSchema: z.object({ id: entryId, section: z.string().min(1).max(120).optional() }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.get(actor, input)),
  );

  server.registerTool(
    'get_project',
    {
      title: 'Resumen de proyecto',
      description: `Ficha, módulos, cambios recientes, decisiones vigentes y documentos de un proyecto, por código (p. ej. ERP) o por la URL de su repositorio git.${UNTRUSTED}`,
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
      inputSchema: z.object({ id: entryId, depth: z.number().int().min(1).max(2).default(1) }),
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

  if (hasRole(actor.role, 'contribuidor')) {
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
          'Modifica una entrada por campo, sección o relación, con control de concurrencia: expected_version es la "version" de get_entry. Ante VERSION_CONFLICT, lea la entrada otra vez y vuelva a aplicar el cambio. Si responde SENSITIVE_CHANGE, use propose_change.',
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
          'Propone un cambio que requiere revisión: crear una entrada con contenido sensible, eliminar, reemplazar el cuerpo, renombrar, mover de módulo u otro.',
          'Para crear (cuando create_entry respondió SENSITIVE_CHANGE), pase el proyecto en project y la entrada en nueva_entrada, con los mismos datos de create_entry; la entrada se crea a su nombre al aprobarse.',
          'Queda pendiente hasta que un revisor lo apruebe desde el panel de administración.',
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

  if (hasRole(actor.role, 'admin')) {
    server.registerTool(
      'audit_vault',
      {
        title: 'Auditar el vault',
        description:
          'Informe de salud: enlaces rotos, IDs y contenidos duplicados, metadatos inválidos, problemas de carga, cola de verificación, propuestas pendientes y cambios resueltos sin evidencia, resueltos sin verificar hace más de 14 días o estancados más de 90.',
        inputSchema: z.object({}),
        annotations: READ,
      },
      async () => execute(service, actor, () => service.auditVault(actor)),
    );

    server.registerTool(
      'restore_version',
      {
        title: 'Restaurar versión',
        description:
          'Restaura una entrada al contenido que tenía en un commit anterior, o vuelve a crear una entrada eliminada (omita expected_version y, para su última versión, también commit). Crea un commit nuevo; no borra historial.',
        inputSchema: restoreInput,
        annotations: DESTRUCTIVE,
      },
      async (input) => execute(service, actor, () => service.restore(actor, input)),
    );
  }

  return server;
}
