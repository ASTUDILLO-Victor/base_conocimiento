import type { IncomingMessage } from 'node:http';
import type { ErrorRequestHandler, Request, RequestHandler } from 'express';
import { withRequest } from '../service/request-context.ts';
import { LOOPBACK_NETWORKS, networkCheck } from '../access/networks.ts';

/** Middleware shared by every route of the HTTP server: the MCP endpoint and the administration panel. */

const WINDOW_MS = 60_000;
export const LIMITED = 'Demasiadas solicitudes; espere un minuto';

/** Error body in the JSON-RPC shape the SDK uses for its own rejections (host and origin checks). */
export function rpcError(code: number, message: string) {
  return { jsonrpc: '2.0', error: { code, message }, id: null };
}

/**
 * Fixed one-minute window per key. Expired windows are swept once a minute, so the map does not keep
 * every client that ever connected. A limit given as a function is read on every request: the panel
 * changes it while the server runs (SC-2026-024).
 */
export function rateLimit(
  limit: number | (() => number),
  keyOf: (req: Request) => string,
  limited: () => unknown = () => rpcError(-32000, LIMITED),
): RequestHandler {
  const perMinuteNow = typeof limit === 'function' ? limit : () => limit;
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
    if (window.count > perMinuteNow()) {
      res
        .status(429)
        .set('Retry-After', String(Math.ceil((window.start + WINDOW_MS - now) / 1000)))
        .json(limited());
      return;
    }
    next();
  };
}

/**
 * Watches for a 401 of a request that brought a token: a guess, or a token that expired. A probe or a
 * browser that brings none is not an attempt. The verifier cannot see the address; the response can.
 */
export function rejectedTokens(note: (address: string) => void): RequestHandler {
  return (req, res, next) => {
    if (req.headers.authorization) {
      res.on('finish', () => {
        if (res.statusCode === 401) note(req.ip ?? 'desconocido');
      });
    }
    next();
  };
}

export const baseHeaders: RequestHandler = (req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' });
  // With TLS, the browser keeps to https for half a year (SC-2026-016): a link by http never reaches the panel in clear.
  if (req.secure) res.set('Strict-Transport-Security', 'max-age=15552000');
  next();
};

/** Errors raised before a route answers (a body over the limit, malformed JSON) answered in the same shape. */
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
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

/** Requests that arrived through the panel's own listener. */
const viaPanelListener = new WeakSet<IncomingMessage>();

export function markPanelRequest(req: IncomingMessage): void {
  viaPanelListener.add(req);
}

/**
 * When the panel has its own listener, its routes answer 404 to a request that came in through the
 * other one, as if they did not exist: the MCP port can face the network and the panel still cannot.
 * And they answer only the networks of `admin.allowedNetworks` (SC-2026-017; this machine when absent): from any
 * other address, 403 `FORBIDDEN_NETWORK` before the token is looked at. The address is the connection's, unless
 * `trustProxy` names a proxy in front.
 */
export function panelGate(ownListener: boolean, networks: readonly string[] = LOOPBACK_NETWORKS): RequestHandler {
  const allowed = networkCheck(networks);
  return (req, res, next) => {
    if (ownListener && !viaPanelListener.has(req)) {
      res.status(404).json({ ok: false, error: { code: 'NOT_FOUND', message: 'No existe' } });
      return;
    }
    if (!allowed(req.ip)) {
      res.status(403).json({
        ok: false,
        error: { code: 'FORBIDDEN_NETWORK', message: 'El panel no se abre desde esta red: el administrador la agrega en "admin.allowedNetworks"' },
      });
      return;
    }
    next();
  };
}

/**
 * Opens the request context of a request of the given channel (panel, api, http for the MCP): the audit line
 * and the commit of the operation carry its id, and the response returns it in `X-Request-Id`. The audit line
 * also names the address it came from (SC-2026-032).
 */
export function requestContext(client: string): RequestHandler {
  return (req, res, next) => {
    void withRequest({ client, address: (req.ip ?? req.socket.remoteAddress ?? 'desconocido').slice(0, 45) }, async (request) => {
      res.locals['requestId'] = request.requestId;
      res.set('X-Request-Id', request.requestId);
      next();
    });
  };
}
