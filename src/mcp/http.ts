import { requireBearerAuth, type OAuthTokenVerifier } from '@modelcontextprotocol/express';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, OAuthError, OAuthErrorCode } from '@modelcontextprotocol/server';
import type { RequestHandler } from 'express';
import type { KbConfig } from '../config.ts';
import { actorFromAuth, watchRejectedTokens } from '../http/auth.ts';
import { rateLimit } from '../http/middleware.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { buildMcpServer } from './tools.ts';

/** The `/mcp` route: the MCP protocol over HTTP, for agents that bring a user's token. */
export function createMcpRoute(service: KnowledgeService, verifier: OAuthTokenVerifier, config: KbConfig): RequestHandler[] {
  const mcp = toNodeHandler(
    createMcpHandler(
      ({ authInfo }) => {
        const actor = actorFromAuth(authInfo, 'mcp');
        if (!actor) throw new OAuthError(OAuthErrorCode.InvalidToken, 'Solicitud MCP sin identidad verificada');
        return buildMcpServer(service, actor);
      },
      { onerror: (error) => console.error('[kb-mcp] MCP:', error) },
    ),
    { maxRequestBodySize: config.limits.maxRequestBytes },
  );
  return [
    // Before authentication, per address: bounds token guessing. After it, per user: fair use.
    rateLimit(config.limits.requestsPerMinutePerIp, (req) => req.ip ?? 'desconocido'),
    watchRejectedTokens(service, 'mcp'),
    requireBearerAuth({ verifier }),
    rateLimit(config.limits.requestsPerMinute, (req) => req.auth?.clientId ?? req.ip ?? 'anonimo'),
    (req, res, next) => {
      mcp(req, res, req.body).catch(next);
    },
  ];
}
