import { readFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { createMcpExpressApp, requireBearerAuth, type OAuthTokenVerifier } from '@modelcontextprotocol/express';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, OAuthError, OAuthErrorCode } from '@modelcontextprotocol/server';
import type { ErrorRequestHandler, Express, Request, RequestHandler } from 'express';
import type { Actor } from '../access/roles.ts';
import { UserStore } from '../access/users.ts';
import type { KbConfig } from '../config.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { buildMcpServer } from './tools.ts';

const WINDOW_MS = 60_000;

/** Error body in the JSON-RPC shape the SDK uses for its own rejections (host and origin checks). */
function rpcError(code: number, message: string) {
  return { jsonrpc: '2.0', error: { code, message }, id: null };
}

/**
 * Fixed one-minute window per key. Expired windows are swept once a minute, so the map does not keep
 * every client that ever connected.
 */
export function rateLimit(perMinute: number, keyOf: (req: Request) => string): RequestHandler {
  const windows = new Map<string, { start: number; count: number }>();
  let sweepAt = 0;
  return (req, res, next) => {
    const now = Date.now();
    if (now >= sweepAt) {
      for (const [key, window] of windows) if (now - window.start >= WINDOW_MS) windows.delete(key);
      sweepAt = now + WINDOW_MS;
    }
    const key = keyOf(req);
    const window = windows.get(key);
    if (!window || now - window.start >= WINDOW_MS) {
      windows.set(key, { start: now, count: 1 });
      next();
      return;
    }
    window.count++;
    if (window.count > perMinute) {
      res
        .status(429)
        .set('Retry-After', String(Math.ceil((window.start + WINDOW_MS - now) / 1000)))
        .json(rpcError(-32000, 'Demasiadas solicitudes; espere un minuto'));
      return;
    }
    next();
  };
}

const securityHeaders: RequestHandler = (_req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' });
  next();
};

/** Errors raised before the MCP handler (a body over the limit, malformed JSON) answered in the same shape. */
const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const status = (error as { status?: unknown }).status;
  if (status === 413) {
    res.status(413).json(rpcError(-32600, 'El cuerpo de la solicitud supera el tamaño permitido'));
    return;
  }
  if (status === 400) {
    res.status(400).json(rpcError(-32700, 'El cuerpo de la solicitud no es JSON válido'));
    return;
  }
  console.error('[kb-mcp] error HTTP:', error);
  res.status(500).json(rpcError(-32603, 'Error interno del servidor'));
};

export function createHttpApp(service: KnowledgeService, users: UserStore, config: KbConfig): Express {
  const app = createMcpExpressApp({
    host: config.host,
    allowedHosts: config.allowedHosts,
    // Checked for every bind, not only loopback: a browser page must never reach the server cross-site.
    allowedOrigins: config.allowedOrigins ?? config.allowedHosts,
    jsonLimit: String(config.limits.maxRequestBytes),
  });
  if (config.trustProxy !== undefined) app.set('trust proxy', config.trustProxy);
  app.use(securityHeaders);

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
    createMcpHandler(
      ({ authInfo }) => {
        const actor = authInfo?.extra?.['actor'] as Actor | undefined;
        if (!actor) throw new OAuthError(OAuthErrorCode.InvalidToken, 'Solicitud MCP sin identidad verificada');
        return buildMcpServer(service, actor);
      },
      { onerror: (error) => console.error('[kb-mcp] MCP:', error) },
    ),
    { maxRequestBodySize: config.limits.maxRequestBytes },
  );

  // No token and no vault data: the probe only learns the server answers and the sync loop is alive.
  app.get('/healthz', (_req, res) => {
    const { ultima_sincronizacion } = service.status();
    res.json({ ok: true, ...(ultima_sincronizacion ? { ultima_sincronizacion } : {}) });
  });
  app.all(
    '/mcp',
    // Before authentication, per address: bounds token guessing. After it, per user: fair use.
    rateLimit(config.limits.requestsPerMinutePerIp, (req) => req.ip ?? 'desconocido'),
    requireBearerAuth({ verifier }),
    rateLimit(config.limits.requestsPerMinute, (req) => req.auth?.clientId ?? req.ip ?? 'anonimo'),
    (req, res, next) => {
      mcp(req, res, req.body).catch(next);
    },
  );
  app.use(errorHandler);
  return app;
}

export function listen(app: Express, config: KbConfig): Server {
  if (config.tls) {
    const server = createHttpsServer({ cert: readFileSync(config.tls.certFile), key: readFileSync(config.tls.keyFile) }, app);
    return server.listen(config.port, config.host);
  }
  return app.listen(config.port, config.host);
}
