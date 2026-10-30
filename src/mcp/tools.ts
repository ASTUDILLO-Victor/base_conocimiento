import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { hasRole, type Actor } from '../access/roles.ts';
import { SECTIONS } from '../knowledge/templates.ts';
import { AGENT_CREATABLE_TYPES, ENTRY_TYPES } from '../knowledge/types.ts';
import { KbError } from '../service/errors.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { HINTS, INSTRUCTIONS, UNTRUSTED } from './texts.ts';

/** The version in package.json, the one place it is set; `src/mcp/` and `dist/mcp/` are both two levels below it. */
export const SERVER_VERSION = (JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string }).version;

const SECTION_GUIDE = AGENT_CREATABLE_TYPES.map((type) => `${type}: ${SECTIONS[type].join(', ')}`).join('; ');

const entryId = z.string().min(5).max(90).describe('ID de la entrada, p. ej. FIX-ERP-20261028-7K3Q');
const projectCode = z.string().min(2).max(8).describe('Código del proyecto, p. ej. ERP');
const entryTypes = z.array(z.enum(ENTRY_TYPES)).max(ENTRY_TYPES.length);
const version = z
  .string()
  .regex(/^[0-9a-f]{64}$/)
  .describe('Campo "version" devuelto por get_entry');
const commitSha = z.string().regex(/^[0-9a-f]{7,40}$/);
const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const fieldValue = z.union([z.string().max(2000), z.number(), z.boolean(), z.array(z.string().max(500)).max(50), z.null()]);
const sectionContent = z.string().max(200_000);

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

async function execute(service: KnowledgeService, task: () => Promise<unknown>): Promise<ToolResult> {
  try {
    const data = await task();
    return toResult({ ok: true, served_commit: service.servedCommit(), data });
  } catch (error) {
    if (error instanceof KbError) {
      // The service states the fact; the hint names the tools to use next.
      const hint = error.suggestion ? HINTS[error.suggestion] : undefined;
      const suggestion = error.suggestion ? { sugerencia: error.suggestion, ...(hint ? { pista: hint } : {}) } : {};
      return toResult({ ok: false, error: { code: error.code, message: error.message, details: error.details ?? null, ...suggestion } }, true);
    }
    console.error('[kb-mcp] error interno:', error);
    return toResult({ ok: false, error: { code: 'INTERNAL', message: 'Error interno del servidor' } }, true);
  }
}

/** One server instance per request or connection, exposing only the tools the caller's role allows. */
export function buildMcpServer(service: KnowledgeService, actor: Actor): McpServer {
  const server = new McpServer({ name: 'kb', version: SERVER_VERSION }, { instructions: INSTRUCTIONS });

  server.registerTool(
    'search_knowledge',
    {
      title: 'Buscar conocimiento',
      description: `Busca en la base de conocimiento por texto y filtros (proyecto, tipo, módulo, estado, tags). Úsela antes de investigar un problema.${UNTRUSTED}`,
      inputSchema: z.object({
        query: z.string().min(2).max(500),
        project: projectCode.optional(),
        tipo: entryTypes.optional(),
        modulo: entryId.optional(),
        estado: z.array(z.string().max(40)).max(10).optional(),
        tags: z.array(z.string().max(60)).max(10).optional(),
        limit: z.number().int().min(1).max(50).default(10),
        cursor: z.string().max(10).optional(),
      }),
      annotations: READ,
    },
    async (input) => execute(service, () => service.search(actor, input)),
  );

  server.registerTool(
    'list_entries',
    {
      title: 'Listar entradas',
      description: `Lista entradas por metadatos, sin cuerpo (p. ej. los módulos de un proyecto o lo pendiente de verificación).${UNTRUSTED}`,
      inputSchema: z.object({
        project: projectCode.optional(),
        tipo: entryTypes.optional(),
        modulo: entryId.optional(),
        estado: z.array(z.string().max(40)).max(10).optional(),
        verificacion: z.enum(['pendiente', 'verificado', 'no-verificable']).optional(),
        actualizado_desde: isoDay.optional(),
        limit: z.number().int().min(1).max(200).default(50),
        cursor: z.string().max(10).optional(),
      }),
      annotations: READ,
    },
    async (input) => execute(service, () => service.list(actor, input)),
  );

  server.registerTool(
    'get_entry',
    {
      title: 'Leer entrada',
      description: `Devuelve una entrada completa (o solo una sección) con su "version", que update_entry exige.${UNTRUSTED}`,
      inputSchema: z.object({ id: entryId, section: z.string().min(1).max(120).optional() }),
      annotations: READ,
    },
    async (input) => execute(service, () => service.get(actor, input)),
  );

  server.registerTool(
    'get_project',
    {
      title: 'Resumen de proyecto',
      description: `Ficha, módulos, cambios recientes, decisiones y documentos de un proyecto, por código (p. ej. ERP) o por la URL de su repositorio git.${UNTRUSTED}`,
      inputSchema: z.object({ project: z.string().min(2).max(300) }),
      annotations: READ,
    },
    async (input) => execute(service, () => service.project(actor, input)),
  );

  server.registerTool(
    'get_related',
    {
      title: 'Entradas relacionadas',
      description: `Entradas vinculadas por enlaces, backlinks y relaciones (afecta, relacionados, reemplaza), hasta 2 niveles.${UNTRUSTED}`,
      inputSchema: z.object({ id: entryId, depth: z.number().int().min(1).max(2).default(1) }),
      annotations: READ,
    },
    async (input) => execute(service, () => service.related(actor, input)),
  );

  server.registerTool(
    'get_change_history',
    {
      title: 'Historial de cambios',
      description:
        'Historial de una entrada o de un proyecto: quién, cuándo y qué operación. Con "diff" compara dos commits de una entrada; con "autor" lista las contribuciones de una persona.',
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
    async (input) => execute(service, () => service.history(actor, input)),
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
    async (input) => execute(service, () => service.validate(actor, input)),
  );

  if (hasRole(actor.role, 'contribuidor')) {
    server.registerTool(
      'create_entry',
      {
        title: 'Registrar conocimiento',
        description: [
          'Registra conocimiento nuevo en un proyecto: fix resuelto, funcionalidad, opción nueva, decisión, conocimiento (hallazgo, patrón, convención), módulo, opción o arquitectura.',
          'Se publica al instante con verificacion=pendiente.',
          `Pase el contenido en "secciones" usando los títulos del tipo: ${SECTION_GUIDE}.`,
          'Fixes y funcionalidades requieren "afecta" con al menos un módulo u opción (IDs).',
          'Si responde POSSIBLE_DUPLICATE, actualice la entrada existente en lugar de crear otra.',
          'Nunca incluya contraseñas, tokens ni datos personales.',
        ].join(' '),
        inputSchema: z.object({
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
        }),
        annotations: ADDITIVE,
      },
      async (input) => execute(service, () => service.create(actor, input)),
    );

    server.registerTool(
      'update_entry',
      {
        title: 'Actualizar entrada',
        description:
          'Modifica una entrada por campo, sección o relación, con control de concurrencia: expected_version es la "version" de get_entry. Ante VERSION_CONFLICT, lea la entrada otra vez y vuelva a aplicar el cambio. Si responde SENSITIVE_CHANGE, use propose_change.',
        inputSchema: z.object({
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
        }),
        annotations: ADDITIVE,
      },
      async (input) => execute(service, () => service.update(actor, input)),
    );

    server.registerTool(
      'propose_change',
      {
        title: 'Proponer cambio sensible',
        description:
          'Propone un cambio que requiere revisión (eliminar, reemplazar el cuerpo, renombrar, mover de módulo u otro). Queda pendiente hasta que un revisor lo apruebe.',
        inputSchema: z.object({
          id: entryId.optional(),
          project: projectCode.optional(),
          tipo_cambio: z.enum(['eliminar', 'reemplazar_cuerpo', 'renombrar', 'mover', 'otro']),
          expected_version: version.optional(),
          contenido_propuesto: sectionContent.optional(),
          nuevo_titulo: z.string().min(5).max(120).optional(),
          destino_modulo: entryId.optional(),
          motivo: z.string().min(5).max(2000),
        }),
        annotations: ADDITIVE,
      },
      async (input) => execute(service, () => service.propose(actor, input)),
    );
  }

  if (hasRole(actor.role, 'revisor')) {
    server.registerTool(
      'review_proposal',
      {
        title: 'Revisar propuesta',
        description:
          'Aprueba o rechaza una propuesta pendiente (PRP-…). Al aprobar, el cambio se aplica con verificación de versión. No se pueden revisar propuestas propias.',
        inputSchema: z.object({ id: entryId, decision: z.enum(['aprobar', 'rechazar']), comentario: z.string().min(3).max(2000) }),
        annotations: DESTRUCTIVE,
      },
      async (input) => execute(service, () => service.review(actor, input)),
    );
  }

  if (hasRole(actor.role, 'admin')) {
    server.registerTool(
      'audit_vault',
      {
        title: 'Auditar el vault',
        description:
          'Informe de salud: enlaces rotos, IDs y contenidos duplicados, metadatos inválidos, problemas de carga, cola de verificación y propuestas pendientes.',
        inputSchema: z.object({}),
        annotations: READ,
      },
      async () => execute(service, () => service.auditVault(actor)),
    );

    server.registerTool(
      'restore_version',
      {
        title: 'Restaurar versión',
        description: 'Restaura una entrada al contenido que tenía en un commit anterior. Crea un commit nuevo; no borra historial.',
        inputSchema: z.object({ id: entryId, commit: commitSha, expected_version: version, motivo: z.string().min(5).max(500) }),
        annotations: DESTRUCTIVE,
      },
      async (input) => execute(service, () => service.restore(actor, input)),
    );
  }

  return server;
}
