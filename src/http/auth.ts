import type { OAuthTokenVerifier } from '@modelcontextprotocol/express';
import { bearerAuthChallengeResponse, OAuthError, OAuthErrorCode, verifyBearerToken } from '@modelcontextprotocol/server';
import type { RequestHandler } from 'express';
import { DatabaseError } from '../access/db.ts';
import { type Actor, hasRole } from '../access/roles.ts';
import { UserStore, type PublicUser } from '../access/users.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
import { MCP_PATH, type McpPath } from '../service/oauth.ts';
import { isUploadTicket } from '../service/upload-tickets.ts';
import { sendDatabaseFailure } from './errors.ts';
import { rejectedTokens } from './middleware.ts';

/**
 * Who calls with a token: the MCP endpoint serves agents; the panel, people (ADR-005, ADR-015); the
 * documents API, a script on the developer's machine, run by an agent or by hand (ADR-019): never a
 * person reading, so it cannot review or verify (ADR-018).
 */
const CHANNELS = {
  mcp: { client: 'http', agent: true },
  panel: { client: 'panel', agent: false },
  api: { client: 'api', agent: true },
} as const;

export type TokenChannel = keyof typeof CHANNELS;

/** One verifier for every route that takes a token, so the MCP endpoint and the panel accept the same ones. */
export function createTokenVerifier(users: UserStore): OAuthTokenVerifier {
  return {
    async verifyAccessToken(token) {
      await users.refresh();
      const record = users.verify(token);
      if (!record) throw new OAuthError(OAuthErrorCode.InvalidToken, 'Token inválido, vencido o revocado');
      // The verified user travels with the token: a route never looks it up again, so a revocation
      // between verification and handling cannot turn into an internal error.
      const user: PublicUser = {
        user: record.user,
        name: record.name,
        email: record.email,
        role: record.role,
        projects: record.projects,
        created: record.created,
        expires: record.expires,
        active: record.active,
        ...(record.service ? { service: true as const } : {}),
      };
      return { token, clientId: record.user, scopes: [], expiresAt: Math.floor(Date.parse(record.expires) / 1000), extra: { user } };
    },
  };
}

/**
 * The panel's verifier. With the accounts in the database (ADR-023) it takes only the sessions opened
 * with a password (`kbp_`): the token of an agent or a script never opens the panel (E3). With
 * `usuarios.json`, the personal tokens, as always.
 */
export function createPanelVerifier(service: KnowledgeService, users: UserStore): OAuthTokenVerifier {
  if (!service.accountsEnabled()) return createTokenVerifier(users);
  return {
    async verifyAccessToken(token) {
      const session = await service.panelSession(token);
      if (!session) throw new OAuthError(OAuthErrorCode.InvalidToken, 'Sesión inválida, vencida o cerrada');
      return {
        token,
        clientId: session.usuario.user,
        scopes: session.scope ? [session.scope] : [],
        expiresAt: Math.floor(Date.parse(session.vence) / 1000),
        extra: { user: session.usuario, scope: session.scope, session: session.sesion },
      };
    },
  };
}

/**
 * An MCP endpoint's verifier with OAuth (ADR-023): an access token Claude Code got by signing in (`kba_`),
 * only if it was issued for this endpoint (RFC 8707), so one for the base does not open the code graphs nor
 * the other way round; any other token, as `personal` takes it. An access token never opens the documents
 * API or the panel: those keep their own verifiers.
 */
export function createMcpVerifier(service: KnowledgeService, personal: OAuthTokenVerifier, path: McpPath = MCP_PATH): OAuthTokenVerifier {
  return {
    async verifyAccessToken(token) {
      if (!token.startsWith('kba_')) return personal.verifyAccessToken(token);
      const grant = await service.oauthGrant(token);
      if (!grant) throw new OAuthError(OAuthErrorCode.InvalidToken, 'Token inválido, vencido o revocado');
      if (grant.recurso !== service.oauthResource(path))
        throw new OAuthError(OAuthErrorCode.InvalidToken, 'El token se emitió para otra dirección del servidor');
      return {
        token,
        clientId: grant.usuario.user,
        scopes: [],
        expiresAt: Math.floor(Date.parse(grant.vence) / 1000),
        resource: new URL(grant.recurso),
        extra: { user: grant.usuario, oauth: true },
      };
    },
  };
}

/**
 * The personal tokens after `auth.personalTokensUntil` (ADR-023): a person's is refused with the way to
 * enter now, and its 401 still carries `resource_metadata`, so Claude Code can offer to sign in; a
 * service account's goes on.
 */
export function withPersonalTokenCut(service: KnowledgeService, personal: OAuthTokenVerifier): OAuthTokenVerifier {
  return {
    async verifyAccessToken(token) {
      const info = await personal.verifyAccessToken(token);
      const cut = service.personalTokenCut((info.extra?.['user'] as PublicUser | undefined) ?? {});
      if (cut) throw new OAuthError(OAuthErrorCode.InvalidToken, cut);
      return info;
    },
  };
}

/**
 * The documents API's verifier (ADR-023): an upload ticket of `/kb:doc` (`kbu_`), which this check
 * spends, for the user that asked for it; any other token, as `personal` takes it.
 */
export function createDocumentsVerifier(service: KnowledgeService, personal: OAuthTokenVerifier): OAuthTokenVerifier {
  return {
    async verifyAccessToken(token) {
      if (!isUploadTicket(token)) return personal.verifyAccessToken(token);
      const spent = await service.uploadTicketUser(token);
      if (!spent) throw new OAuthError(OAuthErrorCode.InvalidToken, 'Ticket de subida inválido, vencido o ya usado: pida otro');
      const user = spent.usuario;
      return { token, clientId: user.user, scopes: [], expiresAt: Math.floor(spent.vence.getTime() / 1000), extra: { user, ticket: true } };
    },
  };
}

/**
 * The token check of every route that takes one: `requireBearerAuth` of the SDK, with its same 401 and
 * 403, except for what it would turn into a bare 500 nobody hears of. A database that fails while
 * checking the token answers 503 and tells the console why (ADR-023); any other failure is told to the
 * console before its 500. With `resourceMetadataUrl`, the 401 says where to find how to sign in (RFC 9728).
 */
export function requireToken(verifier: OAuthTokenVerifier, discovery: { resourceMetadataUrl?: string } = {}): RequestHandler {
  const options = { verifier, ...discovery };
  return async (req, res, next) => {
    try {
      req.auth = await verifyBearerToken(req.headers.authorization, options);
    } catch (error) {
      if (error instanceof DatabaseError) {
        sendDatabaseFailure(res, error);
        return;
      }
      if (!(error instanceof OAuthError)) console.error('[kb] error al verificar el token:', error);
      const response = bearerAuthChallengeResponse(error, discovery);
      const challenge = response.headers.get('WWW-Authenticate');
      if (challenge !== null) res.set('WWW-Authenticate', challenge);
      const body = error instanceof OAuthError ? error : new OAuthError(OAuthErrorCode.ServerError, 'Internal Server Error');
      res.status(response.status).json(body.toResponseObject());
      return;
    }
    next();
  };
}

/** The actor of a verified request, as the channel it came through presents it. */
export function actorFromAuth(auth: { extra?: Record<string, unknown> } | undefined, channel: TokenChannel): Actor | undefined {
  const user = auth?.extra?.['user'] as PublicUser | undefined;
  if (!user) return undefined;
  const { client, agent } = CHANNELS[channel];
  const session = channel === 'panel' && typeof auth?.extra?.['session'] === 'string' ? auth.extra['session'] : undefined;
  const actor = { ...UserStore.toActor(user, true, client, agent), ...(session ? { session } : {}) };
  if (!auth?.extra?.['oauth']) return actor;
  // Signed in with OAuth, the client renews its own tokens: the personal token's expiry says nothing about this connection.
  const { expires: _personal, ...renewed } = actor;
  return renewed;
}

/** Counts and audits the tokens a channel rejects, and tells the console once per address and minute. */
export function watchRejectedTokens(service: KnowledgeService, channel: TokenChannel): RequestHandler {
  return rejectedTokens((address) => {
    service
      .noteRejectedToken(address, CHANNELS[channel].client)
      .then(({ count, audited }) => {
        if (audited) console.error(`[kb] token rechazado desde ${address} (${count} en la última hora)`);
      })
      .catch((error: unknown) => console.error('[kb] auditoría de tokens rechazados:', error));
  });
}

/**
 * What a contributor or a reader reaches of the panel (SC-2026-033): their own account, to change their
 * password and download the kit; and, since SC-2026-026, to set up or remove their second factor, renew its
 * backup codes, see and close their sessions, and follow their proposals and what came back to them. The panel
 * is for reviewers and administrators (ADR-018).
 */
const OWN_ACCOUNT_ROUTES: ReadonlySet<string> = new Set([
  'GET /me',
  'PUT /me/contrasena',
  'GET /me/kit',
  // The routes of induction of the person's projects (SC-2026-061).
  'GET /me/rutas',
  // Their drafts from GitLab, to complete (SC-2026-060).
  'GET /me/borradores',
  'GET /me/kit/info',
  'DELETE /session',
  'GET /me/cuenta',
  'POST /me/segundo-factor',
  'POST /me/segundo-factor/confirmar',
  'POST /me/segundo-factor/codigos',
  'POST /me/segundo-factor/quitar',
  'GET /me/sessions',
  'POST /me/sessions/close-others',
  'GET /me/propuestas',
  'GET /me/devueltas',
  // Each person's notices (SC-2026-051).
  'GET /me/avisos',
  // «Mi día» (SC-2026-052).
  'GET /me/dia',
  'POST /me/avisos/leidos',
]);

/**
 * What a contributor or a reader reads in the panel besides its account (SC-2026-053, «Consulta»): the search, an entry
 * (the service gives only those of its projects, as by MCP), its history and what changed since it was verified, the
 * projects and the configuration for the filters, and a document of its projects with its file. All of them read; the
 * only write is «Me sirvió / Está mal / Ya no vale», which is `report_entry`, open to every role by MCP too.
 */
export const READER_ROUTES: readonly RegExp[] = [
  /^GET \/entries\/search$/,
  // The :id is an ID of the base (`ENTRY_ID_FORM`): never a word of another route, a glob nor another case of one.
  /^GET \/entries\/[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/,
  /^GET \/entries\/[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}\/history$/,
  /^GET \/entries\/[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}\/verificada$/,
  /^POST \/entries\/[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}\/report$/,
  /^GET \/projects$/,
  // The choice of a project in «Consulta» (SC-2026-054): the service answers only the reader's projects.
  /^GET \/projects\/opciones$/,
  /^GET \/config$/,
  /^GET \/documents\/[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/,
  /^GET \/documents\/[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}\/archivo$/,
  // The preview of a PDF of its projects (SC-2026-068), audited as a download.
  /^GET \/documents\/[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}\/vista$/,
  // «Preguntar a la base» and the requests (SC-2026-058): every role asks and asks for a topic; the service lets a
  // contributor take and resolve one, and a reviewer discard it.
  /^GET \/ask$/,
  /^GET \/requests$/,
  /^POST \/requests$/,
  /^POST \/requests\/SOL-[A-Za-z0-9][A-Za-z0-9._-]{1,86}\/(?:tomar|resolver)$/,
];

/** Whether a contributor or a reader may take the route: its account, or the reading of «Consulta». */
export function readerMayTake(method: string, path: string): boolean {
  const route = `${method} ${path}`;
  return OWN_ACCOUNT_ROUTES.has(route) || READER_ROUTES.some((pattern) => pattern.test(route));
}

/**
 * After the token check, the panel admits reviewers and administrators (ADR-018), and a contributor or a
 * reader only to their own account (SC-2026-033) and to read the base (SC-2026-053); the actor goes in `res.locals.actor`. This only opens the
 * door: what is the administrator's (users, health, audit trail, documents, restoring) is refused by the
 * service, never by the router alone.
 */
export const requirePanelAccess: RequestHandler = (req, res, next) => {
  const actor = actorFromAuth(req.auth, 'panel');
  if (!actor) {
    res.status(403).json({ ok: false, error: { code: 'FORBIDDEN', message: 'El panel es para revisores y administradores' } });
    return;
  }
  if (!hasRole(actor.role, 'revisor') && !readerMayTake(req.method, req.path)) {
    res.status(403).json({ ok: false, error: { code: 'FORBIDDEN', message: 'El panel es para revisores y administradores: con su rol, solo su cuenta' } });
    return;
  }
  const limited = LIMITED_SCOPES[String(req.auth?.extra?.['scope'] ?? '')];
  if (limited && !limited.routes.has(`${req.method} ${req.path}`)) {
    res.status(403).json({ ok: false, error: { code: limited.code, message: limited.message } });
    return;
  }
  res.locals['actor'] = actor;
  next();
};

/**
 * What a limited session may do: with a temporary password, see whose it is, change it and sign out;
 * without the second factor its role requires, set it up and sign out (ADR-023).
 */
const LIMITED_SCOPES: Record<string, { routes: ReadonlySet<string>; code: string; message: string }> = {
  cambiar_contrasena: {
    routes: new Set(['GET /me', 'PUT /me/contrasena', 'DELETE /session']),
    code: 'PASSWORD_CHANGE_REQUIRED',
    message: 'Cambie la contraseña temporal antes de seguir',
  },
  configurar_segundo_factor: {
    routes: new Set(['GET /me', 'POST /me/segundo-factor', 'POST /me/segundo-factor/confirmar', 'DELETE /session']),
    code: 'SECOND_FACTOR_REQUIRED',
    message: 'Configure el segundo factor antes de seguir: su rol lo exige',
  },
};

/** After the token check of the documents API: the actor, as the `api` channel presents it, goes in `res.locals.actor`. */
export const requireApiActor: RequestHandler = (req, res, next) => {
  const actor = actorFromAuth(req.auth, 'api');
  if (!actor) {
    res.status(401).json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Solicitud sin identidad verificada' } });
    return;
  }
  res.locals['actor'] = actor;
  next();
};
