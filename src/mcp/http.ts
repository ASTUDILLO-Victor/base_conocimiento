import type { OAuthTokenVerifier } from '@modelcontextprotocol/express';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, type McpServer, OAuthError, OAuthErrorCode } from '@modelcontextprotocol/server';
import type { RequestHandler } from 'express';
import type { Actor } from '../access/roles.ts';
import type { KbConfig } from '../config.ts';
import { actorFromAuth, requireToken, watchRejectedTokens } from '../http/auth.ts';
import { rateLimit, requestContext } from '../http/middleware.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { buildMcpServer } from './tools.ts';

/**
 * An MCP route: the MCP protocol over HTTP, for agents that bring a user's token, with the tools `build`
 * gives (the base's on `/mcp`, the code graphs' on `/grafos/mcp`). With OAuth, a request without a valid
 * token learns from the 401 where to sign in (`resourceMetadataUrl`).
 */
export function createMcpRoute(
  service: KnowledgeService,
  verifier: OAuthTokenVerifier,
  config: KbConfig,
  discovery: { resourceMetadataUrl?: string } = {},
  build: (service: KnowledgeService, actor: Actor) => McpServer = buildMcpServer,
): RequestHandler[] {
  const mcp = toNodeHandler(
    createMcpHandler(
      ({ authInfo }) => {
        const actor = actorFromAuth(authInfo, 'mcp');
        if (!actor) throw new OAuthError(OAuthErrorCode.InvalidToken, 'Solicitud MCP sin identidad verificada');
        return build(service, actor);
      },
      { onerror: (error) => console.error('[kb-mcp] MCP:', error) },
    ),
    { maxRequestBodySize: config.limits.maxRequestBytes },
  );
  return [
    // Before authentication, per address: bounds token guessing. After it, per user: fair use.
    rateLimit(
      () => config.limits.requestsPerMinutePerIp,
      (req) => req.ip ?? 'desconocido',
    ),
    watchRejectedTokens(service, 'mcp'),
    requireToken(verifier, discovery),
    rateLimit(
      () => config.limits.requestsPerMinute,
      (req) => req.auth?.clientId ?? req.ip ?? 'anonimo',
    ),
    // The kit says its version on every request (SC-2026-033); noting it never stops the request.
    (req, _res, next) => {
      const user = (req.auth?.extra?.['user'] as { user?: string } | undefined)?.user;
      if (!user) {
        next();
        return;
      }
      service.noteKitVersion(user, req.get('x-kb-kit')).then(
        () => next(),
        (error: unknown) => {
          console.error('[kb-mcp] versión del kit:', error);
          next();
        },
      );
    },
    // Each tool's audit line names the address the request came from (SC-2026-032).
    requestContext('http'),
    (req, res, next) => {
      mcp(req, res, req.body).catch(next);
    },
  ];
}
