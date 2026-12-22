import type { IncomingMessage } from 'node:http';
import { brotliCompressSync, gzipSync, constants as zlibConstants } from 'node:zlib';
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

/** The longest path a line of the log keeps: a request names whatever it wants. */
const LOGGED_PATH = 200;

/**
 * The route a line of the log names: the pattern of the route that answered, after the part of the path that led to its
 * router (`/api/admin` + `/entries/:id`), so no ID, user or name of a file reaches the log; the first two parts of the
 * path when no route answered. The prefix comes from the path itself: after an error, Express has already moved
 * `baseUrl` to the handler's.
 */
export function loggedRoute(pathOnly: string, pattern: unknown): string {
  const parts = pathOnly.split('/');
  // No route answered (a refused token, a path that does not exist): its first two parts only, never a name or an ID.
  if (typeof pattern !== 'string') return parts.length > 3 ? `${parts.slice(0, 3).join('/')}/…` : pathOnly;
  const own = pattern.split('/').filter(Boolean).length;
  const prefix = parts.slice(0, Math.max(1, parts.length - own)).join('/');
  return pattern === '/' ? pathOnly : `${prefix}${pattern}`;
}

/**
 * One line per request in the server's log (SC-2026-041), once it is answered: when, the method, the route (its
 * pattern, `/api/admin/entries/:id`, when one answered; the path otherwise), the status, how many milliseconds it took
 * and its `request_id`. Never the body, the query nor a header.
 */
export function requestLog(write: (line: string) => void = (line) => console.log(line)): RequestHandler {
  return (req, res, next) => {
    const started = process.hrtime.bigint();
    res.on('finish', () => {
      const elapsed = Math.round(Number(process.hrtime.bigint() - started) / 1e6);
      const route = loggedRoute(req.originalUrl.split('?')[0] ?? '', req.route?.path);
      const id = typeof res.locals['requestId'] === 'string' ? res.locals['requestId'] : '-';
      write(`${new Date().toISOString()} ${req.method} ${route.slice(0, LOGGED_PATH)} ${res.statusCode} ${elapsed} ms ${id}`);
    });
    next();
  };
}

/** What goes compressed: text of every kind, the JSON of the API and the panel's scripts and drawings. */
const COMPRESSIBLE = /^(text\/|application\/(json|javascript|x-ndjson|xml)\b|image\/svg\+xml)/i;
/** Below this, compressing gains less than it costs. */
export const COMPRESS_FROM_BYTES = 1024;

/** The encoding the client takes, br before gzip; none when it says nothing (then only identity) or takes neither. */
export function acceptedEncoding(req: Request): 'br' | 'gzip' | undefined {
  const best = req.acceptsEncodings('br', 'gzip');
  return best === 'br' || best === 'gzip' ? best : undefined;
}

/** `bytes` compressed with `encoding`; brotli at a middle quality, which costs milliseconds and not seconds. */
export function compressed(bytes: Buffer, encoding: 'br' | 'gzip'): Buffer {
  if (encoding === 'gzip') return gzipSync(bytes, { level: 6 });
  return brotliCompressSync(bytes, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 5, [zlibConstants.BROTLI_PARAM_SIZE_HINT]: bytes.length } });
}

/** Whether a body of this type and size goes compressed. */
export function compressible(type: string, size: number): boolean {
  return size > COMPRESS_FROM_BYTES && COMPRESSIBLE.test(type);
}

/**
 * What a route sends whole (`res.send`, `res.json`) goes compressed with br or gzip when it is text of more than 1 KB and
 * the client takes one (SC-2026-041); `Vary: Accept-Encoding` tells a cache that the answer depends on it. The ETag is
 * the one of what goes, and a 304 still works. What is written as a stream (the MCP endpoints: the SDK writes to the
 * response itself) does not pass through here and goes as it is.
 */
export const compressResponses: RequestHandler = (req, res, next) => {
  const send = res.send.bind(res);
  res.send = (body?: unknown) => {
    if ((typeof body === 'string' || Buffer.isBuffer(body)) && req.method !== 'HEAD' && !res.get('Content-Encoding')) {
      if (typeof body === 'string' && !res.get('Content-Type')) res.type('html');
      const bytes = typeof body === 'string' ? Buffer.from(body, 'utf8') : body;
      if (compressible(String(res.get('Content-Type') ?? ''), bytes.length)) {
        res.vary('Accept-Encoding');
        const encoding = acceptedEncoding(req);
        if (encoding) {
          res.set('Content-Encoding', encoding);
          return send(compressed(bytes, encoding));
        }
      }
    }
    return send(body);
  };
  next();
};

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
  // A compressed body, or one in a character set other than UTF-8 (SC-2026-041): refused as such, not as an internal error.
  if (status === 415) {
    res.status(415).json(rpcError(-32600, 'El cuerpo de la solicitud no puede venir comprimido ni en otra codificación que UTF-8'));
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
