import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import type { Actor } from '../access/roles.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { execute, READ } from './envelope.ts';
import { projectCode } from './schemas.ts';
import { GRAPH_INSTRUCTIONS, UNTRUSTED } from './texts.ts';
import { SERVER_VERSION } from './tools.ts';

/**
 * The code graphs of the projects (ADR-025), on an MCP server of their own, `kb-grafos`, next to the
 * knowledge base: whoever only uses the base does not get these tools, and the graph stays an extra. The
 * same token, limits, project access and envelope as the `kb` server; every tool only reads.
 */
export function buildGraphsMcpServer(service: KnowledgeService, actor: Actor): McpServer {
  const server = new McpServer({ name: 'kb-grafos', version: SERVER_VERSION }, { instructions: GRAPH_INSTRUCTIONS });

  // Built by graphify from the main branch of each repository.
  const graphTarget = {
    project: projectCode,
    repositorio: z
      .string()
      .min(1)
      .max(300)
      .optional()
      .describe(
        'URL del repositorio (la de git remote get-url origin) o su nombre, como gateway; _contratos para los contratos entre repositorios. Sin él, el único repositorio del proyecto o, si tiene varios, todos unidos por los contratos (cada nodo dice su repositorio)',
      ),
    rama: z.string().min(1).max(250).optional().describe('Sin ella, la rama principal del módulo del repositorio o la del proyecto'),
  };
  const budget = z.number().int().min(200).max(20000).default(2000).describe('Tamaño máximo de la respuesta, en tokens aproximados');
  const GRAPH_NOTE = ' Cada respuesta dice la rama, el commit y cuántos días tiene: el código local puede ser más nuevo.';

  server.registerTool(
    'graph_list',
    {
      title: 'Grafos disponibles',
      description:
        'Los grafos de código que hay, de todos los proyectos que el usuario ve o de uno (por código o por la URL de su repositorio git): repositorio, rama, commit, días desde ese commit y nodos. Úselo para saber qué se puede consultar.',
      inputSchema: z.object({
        project: z.string().min(2).max(300).optional().describe('Código del proyecto (p. ej. MV3) o la URL de su repositorio git'),
      }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.graphList(actor, input)),
  );

  server.registerTool(
    'graph_query',
    {
      title: 'Consultar el grafo de código',
      description: `Busca en el grafo de código del proyecto (símbolos, archivos y quién llama o importa a quién, hecho con graphify) los nodos que mejor coinciden con la pregunta y los recorre unos saltos alrededor; devuelve líneas NODE y EDGE. Úselo antes de buscar con grep.${GRAPH_NOTE}${UNTRUSTED}`,
      inputSchema: z.object({
        ...graphTarget,
        query: z.string().min(2).max(500).describe('Nombres de símbolos, archivos o palabras del síntoma'),
        mode: z.enum(['bfs', 'dfs']).default('bfs').describe('bfs: lo más cercano a todo lo encontrado; dfs: una cadena larga de llamadas'),
        depth: z.number().int().min(1).max(6).default(3),
        budget,
      }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.graphQuery(actor, input)),
  );

  server.registerTool(
    'graph_explain',
    {
      title: 'Explicar un nodo del grafo',
      description: `Un nodo del grafo de código, por su nombre, la ruta de su archivo o su id: dónde está, su comunidad, su grado y cada vecino, saliente (-->) y entrante (<--), con la relación y la línea.${GRAPH_NOTE}${UNTRUSTED}`,
      inputSchema: z.object({
        ...graphTarget,
        node: z.string().min(1).max(300),
        relation: z.string().max(60).optional().describe('Solo los vecinos por esa relación: calls, imports, method…'),
        budget,
      }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.graphExplain(actor, input)),
  );

  // Who depends on a node, before changing it (SC-2026-065): the same walk and answer as the panel's «Impacto».
  server.registerTool(
    'graph_impact',
    {
      title: 'Impacto de cambiar un nodo',
      description: `Quién depende de un nodo del grafo (por su nombre, la ruta de su archivo o su id): los que lo llaman o lo importan, por nivel hasta 3 saltos (depth), sin los vecinos salientes, con archivo y línea, y las entradas de la base sobre los módulos de esos archivos. Úselo antes de cambiar una función o un archivo.${GRAPH_NOTE}${UNTRUSTED}`,
      inputSchema: z.object({
        ...graphTarget,
        node: z.string().min(1).max(300),
        depth: z.number().int().min(1).max(3).default(1).describe('Saltos hacia atrás: 1, los que dependen directo; hasta 3'),
        budget: z.number().int().min(1).max(2000).optional().describe('Tope de nodos; al alcanzarlo, la respuesta dice recortado'),
      }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.graphImpact(actor, input)),
  );

  server.registerTool(
    'graph_path',
    {
      title: 'Camino entre dos nodos',
      description: `El camino más corto entre dos símbolos del grafo de código, siguiendo quién llama o importa a quién; cada paso dice su relación. Sin repositorio cruza de un repositorio a otro por los contratos; source y target aceptan también el id exacto (gateway::src_server).${GRAPH_NOTE}${UNTRUSTED}`,
      inputSchema: z.object({
        ...graphTarget,
        source: z.string().min(1).max(300),
        target: z.string().min(1).max(300),
        undirected: z.boolean().default(false).describe('Ignora el sentido de las aristas'),
        max_hops: z.number().int().min(1).max(20).default(8),
      }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.graphPath(actor, input)),
  );

  server.registerTool(
    'graph_summary',
    {
      title: 'Resumen del grafo',
      description: `Qué tiene el grafo de código: cuántos nodos y aristas, por relación y confianza, los símbolos más conectados (nodos dios) y las comunidades más grandes; con community, los miembros de esa comunidad.${GRAPH_NOTE}${UNTRUSTED}`,
      inputSchema: z.object({
        ...graphTarget,
        community: z.number().int().min(0).optional(),
        top: z.number().int().min(1).max(50).default(10),
        budget,
      }),
      annotations: READ,
    },
    async (input) => execute(service, actor, () => service.graphSummary(actor, input)),
  );

  return server;
}
