import { serveStdio } from '@modelcontextprotocol/server/stdio';
import type { Actor } from '../access/roles.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { buildMcpServer } from './tools.ts';

/** Local development transport: the actor comes from configuration and is recorded as not authenticated. */
export function startStdio(service: KnowledgeService, actor: Actor) {
  return serveStdio(() => buildMcpServer(service, { ...actor, authenticated: false, client: 'stdio', agent: true }));
}
