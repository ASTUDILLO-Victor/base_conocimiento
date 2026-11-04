import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { fileURLToPath } from 'node:url';
import { createMcpExpressApp } from '@modelcontextprotocol/express';
import type { Express } from 'express';
import type { UserStore } from '../access/users.ts';
import type { KbConfig } from '../config.ts';
import { createMcpRoute } from '../mcp/http.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { createAdminRouter } from './admin/router.ts';
import { createAdminStatic } from './admin/static.ts';
import { createTokenVerifier } from './auth.ts';
import { apiErrorHandler, apiNotFound } from './errors.ts';
import { baseHeaders, errorHandler, markPanelRequest, panelGate } from './middleware.ts';

/** The HTTP server: the health probe, the MCP endpoint and, when enabled, the administration panel (ADR-015). */

const LOOPBACK = new Set(['127.0.0.1', 'localhost', '::1']);
/** The panel's pages, at the root of the repository: the same path from `src/http/` and from `dist/http/`. */
const WEB_DIR = fileURLToPath(new URL('../../web/', import.meta.url));

/** Why the panel cannot be served with this configuration, if it cannot: outside loopback it needs TLS. */
export function panelExposureIssue(config: KbConfig): string | undefined {
  if (!config.admin.enabled || LOOPBACK.has(config.admin.host) || config.tls) return undefined;
  return `El panel de administración escucharía en ${config.admin.host}, fuera de loopback, sin "tls": configure "tls" o use "admin.host": "127.0.0.1"`;
}

/** True when the panel answers on a listener of its own, apart from the MCP endpoint's. */
export function panelHasOwnListener(config: KbConfig): boolean {
  return config.admin.enabled && (config.admin.host !== config.host || config.admin.port !== config.port);
}

/** The panel's own listener uses TLS outside loopback, and only there (see `panelExposureIssue`). */
function panelListenerUsesTls(config: KbConfig): boolean {
  return !LOOPBACK.has(config.admin.host);
}

/** The start of an address as a browser takes it: an IPv6 host goes in brackets. */
function origin(tls: boolean, host: string, port: number): string {
  return `${tls ? 'https' : 'http'}://${host.includes(':') ? `[${host}]` : host}:${port}`;
}

/** Where the MCP endpoint answers, as `kb serve` announces it. */
export function mcpUrl(config: KbConfig): string {
  return `${origin(Boolean(config.tls), config.host, config.port)}/mcp`;
}

/** Where the panel answers, as `kb serve` announces it: its own listener, or the MCP endpoint's when it shares it. */
export function panelUrl(config: KbConfig): string {
  const listener = panelHasOwnListener(config)
    ? origin(panelListenerUsesTls(config), config.admin.host, config.admin.port)
    : origin(Boolean(config.tls), config.host, config.port);
  return `${listener}/admin/`;
}

export function createHttpApp(service: KnowledgeService, users: UserStore, config: KbConfig, options: { webDir?: string } = {}): Express {
  const issue = panelExposureIssue(config);
  if (issue) throw new Error(issue);
  // The panel is opened from the server itself, by its loopback names.
  const allowedHosts = config.admin.enabled ? [...new Set([...config.allowedHosts, config.admin.host, 'localhost', '127.0.0.1'])] : config.allowedHosts;
  const app = createMcpExpressApp({
    host: config.host,
    allowedHosts,
    // Checked for every bind, not only loopback: a browser page must never reach the server cross-site.
    allowedOrigins: config.allowedOrigins ?? allowedHosts,
    jsonLimit: String(config.limits.maxRequestBytes),
  });
  if (config.trustProxy !== undefined) app.set('trust proxy', config.trustProxy);
  app.use(baseHeaders);

  const verifier = createTokenVerifier(users);
  // No token and no vault data: the probe only learns the server answers and the sync loop is alive.
  app.get('/healthz', (_req, res) => {
    const { ultima_sincronizacion } = service.status();
    res.json({ ok: true, ...(ultima_sincronizacion ? { ultima_sincronizacion } : {}) });
  });
  app.all('/mcp', ...createMcpRoute(service, verifier, config));
  if (config.admin.enabled) {
    const ownListener = panelHasOwnListener(config);
    app.use('/api/admin', createAdminRouter(service, verifier, config, ownListener));
    app.use('/admin', panelGate(ownListener), createAdminStatic(options.webDir ?? WEB_DIR));
  }
  app.use('/api', apiNotFound);
  app.use('/api', apiErrorHandler);
  app.use(errorHandler);
  return app;
}

function tlsOptions(config: KbConfig) {
  return { cert: readFileSync(config.tls!.certFile), key: readFileSync(config.tls!.keyFile) };
}

export function listen(app: Express, config: KbConfig): Server {
  if (config.tls) return createHttpsServer(tlsOptions(config), app).listen(config.port, config.host);
  return app.listen(config.port, config.host);
}

/**
 * The panel's own listener, when it has one: the same app, with each request marked as having come
 * in through it. Plain HTTP on loopback; outside it, TLS is required (see `panelExposureIssue`).
 */
export function listenPanel(app: Express, config: KbConfig): Server | undefined {
  if (!panelHasOwnListener(config)) return undefined;
  const handler = (req: IncomingMessage, res: ServerResponse) => {
    markPanelRequest(req);
    app(req, res);
  };
  const server = panelListenerUsesTls(config) ? createHttpsServer(tlsOptions(config), handler) : createServer(handler);
  return server.listen(config.admin.port, config.admin.host);
}
