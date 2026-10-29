import { readFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { createMcpExpressApp, requireBearerAuth, type OAuthTokenVerifier } from '@modelcontextprotocol/express';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, OAuthError, OAuthErrorCode } from '@modelcontextprotocol/server';
import type { Express, RequestHandler } from 'express';
import type { Actor } from '../access/roles.ts';
import { UserStore } from '../access/users.ts';
import type { KbConfig } from '../config.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { buildMcpServer } from './tools.ts';

function rateLimit(perMinute: number): RequestHandler {
  const windows = new Map<string, { start: number; count: number }>();
  return (req, res, next) => {
    const key = req.auth?.clientId ?? req.ip ?? 'anonimo';
    const now = Date.now();
    const window = windows.get(key);
    if (!window || now - window.start >= 60_000) {
      windows.set(key, { start: now, count: 1 });
      next();
      return;
    }
    window.count++;
    if (window.count > perMinute) {
      res.status(429).json({ error: 'RATE_LIMITED', message: 'Demasiadas solicitudes; esperá un minuto' });
      return;
    }
    next();
  };
}

export function createHttpApp(service: KnowledgeService, users: UserStore, config: KbConfig): Express {
  const app = createMcpExpressApp({ host: config.host, allowedHosts: config.allowedHosts });

  const verifier: OAuthTokenVerifier = {
    async verifyAccessToken(token) {
      await users.refresh();
      const record = users.verify(token);
      if (!record) throw new OAuthError(OAuthErrorCode.InvalidToken, 'Token inválido, vencido o revocado');
      // The actor travels with the verified token: the handler never looks the user up again, so a
      // revocation between verification and handling cannot turn into an internal error.
      return {
        token,
        clientId: record.user,
        scopes: [],
        expiresAt: Math.floor(Date.parse(record.expires) / 1000),
        extra: { user: record.user, actor: UserStore.toActor(record, true, 'http', true) },
      };
    },
  };

  const mcp = toNodeHandler(
    createMcpHandler(({ authInfo }) => {
      const actor = authInfo?.extra?.['actor'] as Actor | undefined;
      if (!actor) throw new OAuthError(OAuthErrorCode.InvalidToken, 'Solicitud MCP sin identidad verificada');
      return buildMcpServer(service, actor);
    }),
  );

  app.get('/healthz', (_req, res) => {
    res.json({ ok: true });
  });
  app.all('/mcp', requireBearerAuth({ verifier }), rateLimit(config.limits.requestsPerMinute), (req, res) => {
    void mcp(req, res, req.body);
  });
  return app;
}

export function listen(app: Express, config: KbConfig): Server {
  if (config.tls) {
    const server = createHttpsServer({ cert: readFileSync(config.tls.certFile), key: readFileSync(config.tls.keyFile) }, app);
    return server.listen(config.port, config.host);
  }
  return app.listen(config.port, config.host);
}
