import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { fileURLToPath } from 'node:url';
import { createMcpExpressApp, getOAuthProtectedResourceMetadataUrl } from '@modelcontextprotocol/express';
import type { Express } from 'express';
import type { UserStore } from '../access/users.ts';
import type { KbConfig } from '../config.ts';
import { buildGraphsMcpServer } from '../mcp/graph-tools.ts';
import { createMcpRoute } from '../mcp/http.ts';
import { buildMcpServer } from '../mcp/tools.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { GRAPHS_MCP_PATH, MCP_PATH } from '../service/oauth.ts';
import { createAccountRouter } from './account/router.ts';
import { createAdminRouter } from './admin/router.ts';
import { createAdminStatic } from './admin/static.ts';
import { createMcpVerifier, createPanelVerifier, createTokenVerifier, withPersonalTokenCut } from './auth.ts';
import { createDocumentsRouter } from './documents/router.ts';
import { createGraphsRouter } from './graphs/router.ts';
import { apiErrorHandler, apiNotFound } from './errors.ts';
import { baseHeaders, errorHandler, markPanelRequest, panelGate } from './middleware.ts';
import { createOAuthRouter } from './oauth/router.ts';
import { certificateWarning, readCertificate } from './warnings.ts';

/** The HTTP server: the health probe, the MCP endpoint, the documents API (ADR-019) and, when enabled, the administration panel (ADR-015). */

const LOOPBACK = new Set(['127.0.0.1', 'localhost', '::1']);
/** Each MCP endpoint and the server it answers with: the base, and the code graphs apart (ADR-025). */
const MCP_SERVERS = [
  [MCP_PATH, buildMcpServer],
  [GRAPHS_MCP_PATH, buildGraphsMcpServer],
] as const;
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

/** A host as it goes in an address, and as the SDK compares `Host` and `Origin`: an IPv6 one in brackets. */
function urlHost(host: string): string {
  return host.includes(':') ? `[${host}]` : host;
}

/** The start of an address as a browser takes it. */
function origin(tls: boolean, host: string, port: number): string {
  return `${tls ? 'https' : 'http'}://${urlHost(host)}:${port}`;
}

/** Where an MCP endpoint answers, as `kb serve` announces it: the base's, or the code graphs' (`/grafos/mcp`). */
export function mcpUrl(config: KbConfig, path: string = MCP_PATH): string {
  return `${origin(Boolean(config.tls), config.host, config.port)}${path}`;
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
  // The panel is opened from the server itself, by its loopback names, and on the network by the name of `publicUrl`
  // (SC-2026-017): its requests carry the name in `Host` and, when they change something, in `Origin`, so both lists
  // take it, even an `allowedOrigins` of the configuration.
  const publicName = config.publicUrl ? [new URL(config.publicUrl).hostname] : [];
  const panelNames = config.admin.enabled ? ['localhost', '127.0.0.1', urlHost(config.admin.host), ...publicName] : [];
  const allowedHosts = [...new Set([...config.allowedHosts, ...panelNames])];
  const app = createMcpExpressApp({
    host: config.host,
    allowedHosts,
    // Checked for every bind, not only loopback: a browser page must never reach the server cross-site.
    allowedOrigins: [...new Set([...(config.allowedOrigins ?? config.allowedHosts), ...panelNames])],
    jsonLimit: String(config.limits.maxRequestBytes),
  });
  if (config.trustProxy !== undefined) app.set('trust proxy', config.trustProxy);
  app.use(baseHeaders);

  // A personal token is refused from `auth.personalTokensUntil`, on every channel that takes one (ADR-023).
  const verifier = withPersonalTokenCut(service, createTokenVerifier(users));
  // No token and no vault data: the probe learns whether the server works (503 when it does not) and why, as codes.
  const certificate = readCertificate(config);
  app.get('/healthz', (_req, res) => {
    const probe = service.probe();
    const avisos = [...probe.avisos, ...(certificateWarning(certificate) ? ['certificado_por_vencer'] : [])];
    res.status(probe.ok ? 200 : 503).json({ ...probe, avisos });
  });
  // The base on `/mcp` and, next to it, the code graphs on an MCP server of their own (ADR-025).
  if (service.oauthEnabled()) {
    // Claude Code signs in through the browser (ADR-023): the discovery documents, the sign-in page and
    // the token endpoint; each MCP endpoint takes the access tokens issued for it and says, in its 401, where to start.
    app.use(createOAuthRouter(service));
    for (const [path, build] of MCP_SERVERS) {
      const discovery = { resourceMetadataUrl: getOAuthProtectedResourceMetadataUrl(new URL(service.oauthResource(path))) };
      app.all(path, ...createMcpRoute(service, createMcpVerifier(service, verifier, path), config, discovery, build));
    }
  } else {
    for (const [path, build] of MCP_SERVERS) app.all(path, ...createMcpRoute(service, verifier, config, {}, build));
  }
  // On the same listener as `/mcp`, never behind the panel's gate: a developer's script reaches it from the network.
  app.use('/api/documents', createDocumentsRouter(service, verifier, config));
  // The builder of the code graphs uploads them here, with a service account's token (ADR-025).
  app.use('/api/graphs', createGraphsRouter(service, verifier, config));
  // The pages for whoever has a password and may not reach the panel (U-D6); only with the accounts in the database.
  if (service.accountsEnabled()) app.use(createAccountRouter(service, config));
  if (config.admin.enabled) {
    const ownListener = panelHasOwnListener(config);
    app.use('/api/admin', createAdminRouter(service, createPanelVerifier(service, users), config, ownListener));
    app.use('/admin', panelGate(ownListener, config.admin.allowedNetworks), createAdminStatic(options.webDir ?? WEB_DIR));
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
