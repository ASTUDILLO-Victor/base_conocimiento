import type { OAuthTokenVerifier } from '@modelcontextprotocol/express';
import { OAuthError, OAuthErrorCode } from '@modelcontextprotocol/server';
import type { RequestHandler } from 'express';
import { type Actor, hasRole } from '../access/roles.ts';
import { UserStore, type PublicUser } from '../access/users.ts';
import type { KnowledgeService } from '../service/knowledge-service.ts';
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
      };
      return { token, clientId: record.user, scopes: [], expiresAt: Math.floor(Date.parse(record.expires) / 1000), extra: { user } };
    },
  };
}

/** The actor of a verified request, as the channel it came through presents it. */
export function actorFromAuth(auth: { extra?: Record<string, unknown> } | undefined, channel: TokenChannel): Actor | undefined {
  const user = auth?.extra?.['user'] as PublicUser | undefined;
  if (!user) return undefined;
  const { client, agent } = CHANNELS[channel];
  return UserStore.toActor(user, true, client, agent);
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
 * After the token check, the panel admits reviewers and administrators (ADR-018); their actor goes in
 * `res.locals.actor`. This only opens the door: what is the administrator's (users, health, audit
 * trail, documents, restoring) is refused by the service, never by the router alone.
 */
export const requirePanelAccess: RequestHandler = (req, res, next) => {
  const actor = actorFromAuth(req.auth, 'panel');
  if (!actor || !hasRole(actor.role, 'revisor')) {
    res.status(403).json({ ok: false, error: { code: 'FORBIDDEN', message: 'El panel es para revisores y administradores' } });
    return;
  }
  res.locals['actor'] = actor;
  next();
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
