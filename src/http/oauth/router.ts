import { mcpAuthMetadataRouter } from '@modelcontextprotocol/express';
import type { OAuthMetadata } from '@modelcontextprotocol/server';
import express, { type Request, type RequestHandler, type Response, Router } from 'express';
import { DatabaseError } from '../../access/db.ts';
import { KbError } from '../../service/errors.ts';
import type { KnowledgeService } from '../../service/knowledge-service.ts';
import { GRAPHS_MCP_PATH, OAuthFailure } from '../../service/oauth.ts';
import { escapeHtml, fieldAria, pageCsp, pageHeaders, problem, sendPage } from '../account/pages.ts';
import { reportDatabaseFailure } from '../errors.ts';
import { rateLimit } from '../middleware.ts';

/**
 * The OAuth 2.1 endpoints with which Claude Code signs in to the MCP endpoint (ADR-023): the discovery
 * documents (RFC 9728 and RFC 8414), registration (RFC 7591), the sign-in page, the token endpoint and
 * revocation (RFC 7009). On the same listener as `/mcp`, only with OAuth enabled.
 */

const AUTHORIZE_PATH = '/oauth/authorize';
const TITLE = 'Conectar Claude Code';
const FORM_LIMIT = '8kb';
/** A person types a password, a script guesses: as on the page of the reset link. */
const PAGE_REQUESTS_PER_MINUTE = 20;
/** Registering happens once per Claude Code; more is a script. */
const REGISTRATIONS_PER_MINUTE = 10;
/** Exchanging and renewing tokens: a few per session. */
const TOKEN_REQUESTS_PER_MINUTE = 60;
/**
 * The sign-in page answers its form by sending the browser back to Claude Code, on the machine it runs
 * on: the browser checks that redirect against `form-action` too.
 */
const AUTHORIZE_CSP = pageCsp(['http://localhost:*', 'http://127.0.0.1:*', 'http://[::1]:*']);

const address = (req: Request) => req.ip ?? 'desconocido';

/** A field of a form or a query, as sent: text, or nothing. */
function textOf(source: unknown, name: string): string | undefined {
  const value = (source as Record<string, unknown> | undefined)?.[name];
  return typeof value === 'string' ? value : undefined;
}

/** An OAuth error as the client reads it (RFC 6749 §5.2). */
function sendOAuthError(res: Response, error: OAuthFailure): void {
  const status = error.error === 'invalid_client' ? 401 : error.error === 'temporarily_unavailable' ? 503 : 400;
  res.status(status).json({ error: error.error, error_description: error.message });
}

/** The JSON endpoints: an OAuth error as such, the database that fails as a temporary one, anything else to the console. */
function oauthJson(work: (req: Request, res: Response) => Promise<void>): RequestHandler {
  return (req, res) => {
    work(req, res).catch((error: unknown) => {
      if (error instanceof OAuthFailure) {
        sendOAuthError(res, error);
      } else if (error instanceof DatabaseError) {
        reportDatabaseFailure(error);
        if (error.unavailable) res.set('Retry-After', '5');
        sendOAuthError(res, new OAuthFailure('temporarily_unavailable', 'La base de cuentas no responde: intente de nuevo en unos segundos'));
      } else {
        console.error('[kb] error de OAuth:', error);
        res.status(500).json({ error: 'server_error', error_description: 'Error interno del servidor' });
      }
    });
  };
}

/** The sign-in form of request `solicitud`, with what the person typed (never the password) and, after a refusal, why. */
function signInForm(solicitud: string, cliente: string, typed: { usuario?: string; refusal?: string } = {}): string {
  const refused = Boolean(typed.refusal);
  return `${typed.refusal ? problem(typed.refusal) : ''}
<p><strong>${escapeHtml(cliente)}</strong> pide entrar a la base de conocimiento con su usuario. Siga solo si acaba de pedir conectar desde Claude Code en este equipo.</p>
<form method="post" action="${AUTHORIZE_PATH}">
<input type="hidden" name="solicitud" value="${escapeHtml(solicitud)}">
<label for="usuario">Usuario</label>
<input id="usuario" name="usuario" autocomplete="username" required maxlength="64" value="${escapeHtml(typed.usuario ?? '')}"${fieldAria(refused)}>
<label for="contrasena">Contraseña</label>
<input id="contrasena" name="contrasena" type="password" autocomplete="current-password" required maxlength="1024"${fieldAria(refused)}>
<label for="codigo">Código de verificación</label>
<input id="codigo" name="codigo" autocomplete="one-time-code" maxlength="32"${fieldAria(refused, 'codigo-pista')}>
<p id="codigo-pista" class="hint">Solo si tiene segundo factor: el código de su aplicación o uno de sus códigos de respaldo.</p>
<button type="submit" name="accion" value="conectar">Conectar</button>
<button type="submit" name="accion" value="cancelar" class="secondary" formnovalidate>Cancelar</button>
</form>`;
}

/** Why the page cannot go on, in words for whoever is reading it, with the status that goes with it. */
function pageRefusal(error: unknown): { status: number; text: string; retryAfter?: number } {
  if (error instanceof OAuthFailure) return { status: 400, text: error.message };
  if (error instanceof DatabaseError) {
    reportDatabaseFailure(error);
    return { status: 503, text: 'La base de cuentas no responde: intente de nuevo en unos segundos.', retryAfter: 5 };
  }
  if (error instanceof KbError) {
    const seconds = (error.details as { reintentar_en_segundos?: unknown } | undefined)?.reintentar_en_segundos;
    const status: Record<string, number> = { INVALID_CREDENTIALS: 401, TOTP_REQUIRED: 401, FORBIDDEN: 403, NOT_FOUND: 404, ACCOUNT_LOCKED: 429, BUSY: 503 };
    return {
      status: status[error.code] ?? 400,
      text: error.message,
      ...(typeof seconds === 'number' ? { retryAfter: seconds } : error.code === 'BUSY' ? { retryAfter: 5 } : {}),
    };
  }
  console.error('[kb] error de la página de OAuth:', error);
  return { status: 500, text: 'Error interno del servidor: avise al administrador.' };
}

export function createOAuthRouter(service: KnowledgeService): Router {
  const issuer = service.oauthIssuer();
  const metadata: OAuthMetadata = {
    issuer,
    authorization_endpoint: `${issuer}${AUTHORIZE_PATH}`,
    token_endpoint: `${issuer}/oauth/token`,
    registration_endpoint: `${issuer}/oauth/register`,
    revocation_endpoint: `${issuer}/oauth/revoke`,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    code_challenge_methods_supported: ['S256'],
    token_endpoint_auth_methods_supported: ['none'],
    revocation_endpoint_auth_methods_supported: ['none'],
    authorization_response_iss_parameter_supported: true,
  };
  const router = Router();
  // A protected resource per MCP endpoint (RFC 9728), both pointing at this server to sign in.
  router.use(mcpAuthMetadataRouter({ oauthMetadata: metadata, resourceServerUrl: new URL(service.oauthResource()), resourceName: 'Base de conocimiento' }));
  router.use(
    mcpAuthMetadataRouter({ oauthMetadata: metadata, resourceServerUrl: new URL(service.oauthResource(GRAPHS_MCP_PATH)), resourceName: 'Grafos de código' }),
  );

  const form = express.urlencoded({ extended: false, limit: FORM_LIMIT });
  const pageLimit = rateLimit(PAGE_REQUESTS_PER_MINUTE, address);

  router.post(
    '/oauth/register',
    rateLimit(REGISTRATIONS_PER_MINUTE, address),
    oauthJson(async (req, res) => {
      res.status(201).json(await service.registerOAuthClient(req.body, address(req)));
    }),
  );

  const refuse = (res: Response, error: unknown, body: (text: string) => string) => {
    const { status, text, retryAfter } = pageRefusal(error);
    if (retryAfter !== undefined) res.set('Retry-After', String(retryAfter));
    sendPage(res, status, TITLE, body(text));
  };

  router.get(AUTHORIZE_PATH, pageLimit, pageHeaders(AUTHORIZE_CSP), async (req, res) => {
    try {
      const params = Object.fromEntries(
        ['client_id', 'redirect_uri', 'response_type', 'code_challenge', 'code_challenge_method', 'resource', 'state'].map((name) => [
          name,
          textOf(req.query, name),
        ]),
      );
      const request = await service.startAuthorization(params);
      sendPage(res, 200, TITLE, signInForm(request.solicitud, request.cliente));
    } catch (error) {
      if (error instanceof OAuthFailure && error.redirect) {
        res.redirect(302, error.redirect);
        return;
      }
      refuse(res, error, problem);
    }
  });

  router.post(AUTHORIZE_PATH, pageLimit, pageHeaders(AUTHORIZE_CSP), form, async (req, res) => {
    const solicitud = textOf(req.body, 'solicitud') ?? '';
    const usuario = textOf(req.body, 'usuario') ?? '';
    try {
      const answered =
        textOf(req.body, 'accion') === 'cancelar'
          ? await service.denyAuthorization(solicitud)
          : await service.authorize({
              solicitud,
              user: usuario,
              password: textOf(req.body, 'contrasena') ?? '',
              code: textOf(req.body, 'codigo'),
              address: address(req),
            });
      res.redirect(302, answered.redirect);
    } catch (error) {
      const pending = error instanceof KbError && error.code !== 'NOT_FOUND' ? await service.pendingAuthorization(solicitud).catch(() => undefined) : undefined;
      refuse(res, error, (text) => (pending ? signInForm(pending.solicitud, pending.cliente, { usuario, refusal: text }) : problem(text)));
    }
  });

  router.post(
    '/oauth/token',
    rateLimit(TOKEN_REQUESTS_PER_MINUTE, address),
    form,
    oauthJson(async (req, res) => {
      const field = (name: string) => textOf(req.body, name);
      const required = (name: string) => {
        const value = field(name);
        if (!value) throw new OAuthFailure('invalid_request', `Falta ${name}`);
        return value;
      };
      const grant = field('grant_type');
      if (grant !== 'authorization_code' && grant !== 'refresh_token') {
        throw new OAuthFailure('unsupported_grant_type', 'grant_type: authorization_code o refresh_token');
      }
      const resource = field('resource');
      const common = { clientId: required('client_id'), address: address(req), ...(resource ? { resource } : {}) };
      res.set('Pragma', 'no-cache');
      res.json(
        grant === 'authorization_code'
          ? await service.exchangeCode({ ...common, code: required('code'), redirectUri: required('redirect_uri'), verifier: required('code_verifier') })
          : await service.refreshTokens({ ...common, refreshToken: required('refresh_token') }),
      );
    }),
  );

  router.post(
    '/oauth/revoke',
    rateLimit(TOKEN_REQUESTS_PER_MINUTE, address),
    form,
    oauthJson(async (req, res) => {
      const token = textOf(req.body, 'token');
      if (!token) throw new OAuthFailure('invalid_request', 'Falta token');
      await service.revokeOAuthToken({ token, address: address(req) });
      res.status(200).end();
    }),
  );

  return router;
}
