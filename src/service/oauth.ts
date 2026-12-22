import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { attemptedName } from '../access/attempts.ts';
import type { NextTokens } from '../access/mysql-oauth.ts';
import { type Actor, secondFactorRequired } from '../access/roles.ts';
import type { PublicUser } from '../access/users.ts';
import { accountsOf, activeUser, attemptAudit, checkCredentials, type SignInInput } from './accounts.ts';
import { now, type ServiceContext, requireWholeServer } from './context.ts';
import { KbError } from './errors.ts';
import { requireConfirmation } from './high-risk.ts';
import type { OAuthPort } from './ports.ts';
import { withRequest } from './request-context.ts';
import { trackOperation } from './tracking.ts';

/**
 * The server as an OAuth 2.1 authorization server for its own MCP endpoint (ADR-023): Claude Code
 * registers itself (RFC 7591), the person signs in on the server's page with the same password, second
 * factor and lock as the panel, and Claude Code exchanges the code (with PKCE) for an access token, which
 * it renews with a refresh token. Only with the accounts in the database and a `publicUrl`. Codes and
 * tokens are shown once and only their hashes are kept; none reaches the audit trail.
 */

/** An access token lasts a working day: if the client does not renew it, its person signs in once a day. */
export const ACCESS_HOURS = 12;
export const REFRESH_DAYS = 30;
/** A refresh token just rotated still rotates for this long: two sessions of the same client that renew at once. */
export const REFRESH_GRACE_SECONDS = 120;
/** A code is exchanged right after it is issued. */
export const CODE_SECONDS = 60;
/** How long the sign-in page of a request waits for its person. */
export const AUTHORIZATION_MINUTES = 10;
/** Clients that registered themselves; each Claude Code registers once. */
export const MAX_CLIENTS = 200;
/** A client that registered itself and was not used for this long goes away. */
export const CLIENT_IDLE_DAYS = 90;
const MAX_REDIRECTS = 5;
const MAX_STATE = 512;
const ACCESS_PREFIX = 'kba_';
const REFRESH_PREFIX = 'kbr_';
const CODE_PREFIX = 'kbc_';
const CLIENT_PREFIX = 'kbcl_';
const LOOPBACK_HOSTS: ReadonlySet<string> = new Set(['localhost', '127.0.0.1', '[::1]']);
/** RFC 7636: 43 to 128 unreserved characters; S256 of it is 43 base64url characters. */
const VERIFIER = /^[A-Za-z0-9._~-]{43,128}$/;
const CHALLENGE = /^[A-Za-z0-9_-]{43}$/;
const EXPIRED_REQUEST = 'La solicitud venció o ya se respondió: vuelva a Claude Code y pida conectar de nuevo';

/** The error codes of RFC 6749, 7591 and 8707 this server answers. */
export type OAuthErrorCode =
  | 'invalid_request'
  | 'invalid_client'
  | 'invalid_grant'
  | 'unsupported_grant_type'
  | 'unsupported_response_type'
  | 'access_denied'
  | 'invalid_target'
  | 'invalid_redirect_uri'
  | 'invalid_client_metadata'
  | 'temporarily_unavailable';

/**
 * A refusal in OAuth terms. With `redirect`, the client and its redirect are known: the person's browser
 * goes back to the client with the error. Without it, the error stays on the server's page: a request
 * whose client or redirect is not trusted never sends the browser anywhere.
 */
export class OAuthFailure extends Error {
  readonly error: OAuthErrorCode;
  readonly redirect: string | undefined;

  constructor(error: OAuthErrorCode, description: string, redirect?: string) {
    super(description);
    this.name = 'OAuthFailure';
    this.error = error;
    this.redirect = redirect;
  }
}

/** The registration the server answers (RFC 7591 §3.2.1): no secret, the client is public. */
export interface RegisteredClient {
  client_id: string;
  client_id_issued_at: number;
  client_name: string;
  redirect_uris: string[];
  grant_types: string[];
  response_types: string[];
  token_endpoint_auth_method: 'none';
}

/** What the token endpoint answers (RFC 6749 §5.1). */
export interface IssuedTokens {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  refresh_token: string;
}

/** A request waiting on the sign-in page: the nonce the page carries and whom it asks for. */
export interface AuthorizationRequest {
  solicitud: string;
  cliente: string;
  vence: string;
}

/** The parameters of an authorization request (RFC 6749 §4.1.1, RFC 7636, RFC 8707), as they came. */
export interface AuthorizationParams {
  client_id?: string;
  redirect_uri?: string;
  response_type?: string;
  code_challenge?: string;
  code_challenge_method?: string;
  resource?: string;
  state?: string;
}

/** The person answers the sign-in page of request `solicitud`. */
export interface AuthorizeInput extends SignInInput {
  solicitud: string;
}

export interface CodeExchange {
  code: string;
  clientId: string;
  redirectUri: string;
  verifier: string;
  resource?: string;
  address: string;
}

export interface RefreshInput {
  refreshToken: string;
  clientId: string;
  resource?: string;
  address: string;
}

/** An access token that works, with its person as the server sees it now. */
export interface OAuthGrant {
  usuario: PublicUser;
  cliente: string | null;
  recurso: string;
  vence: string;
}

function hashOf(secret: string): Buffer {
  return createHash('sha256').update(secret, 'utf8').digest();
}

function newSecret(prefix: string): string {
  return `${prefix}${randomBytes(32).toString('base64url')}`;
}

/** OAuth exists with the accounts in the database and the address the team reaches the server by. */
export function oauthEnabled(ctx: ServiceContext): boolean {
  return Boolean(ctx.deps.accounts && ctx.deps.oauth && ctx.deps.config.publicUrl);
}

function oauthOf(ctx: ServiceContext): { oauth: OAuthPort; issuer: string } {
  const { oauth } = ctx.deps;
  const issuer = ctx.deps.config.publicUrl;
  if (!ctx.deps.accounts || !oauth || !issuer) {
    throw new KbError('NOT_CONFIGURED', 'Claude Code entra con OAuth solo con las cuentas en la base ("auth.database") y "publicUrl" en la configuración');
  }
  return { oauth, issuer };
}

/** The issuer (RFC 8414): the public address of the server. */
export function issuerOf(ctx: ServiceContext): string {
  return oauthOf(ctx).issuer;
}

/** The MCP endpoint of the base and the one of the code graphs (ADR-025): each is a resource of its own. */
export const MCP_PATH = '/mcp';
export const GRAPHS_MCP_PATH = '/grafos/mcp';
export type McpPath = typeof MCP_PATH | typeof GRAPHS_MCP_PATH;
const MCP_PATHS: readonly McpPath[] = [MCP_PATH, GRAPHS_MCP_PATH];

/** The resource the tokens of an MCP endpoint are for (RFC 8707): the endpoint at the public address. */
export function resourceOf(ctx: ServiceContext, path: McpPath = MCP_PATH): string {
  return `${oauthOf(ctx).issuer}${path}`;
}

/** The resource `given` names, however it is written, if it is one of this server's. */
function knownResource(ctx: ServiceContext, given: string): string | undefined {
  return MCP_PATHS.map((path) => resourceOf(ctx, path)).find((resource) => sameResource(given, resource));
}

/** The same resource however it is written: without a trailing slash, with the default port or not. */
function sameResource(given: string, resource: string): boolean {
  try {
    const url = new URL(given);
    return `${url.origin}${url.pathname.replace(/\/+$/, '')}` === resource && !url.search && !url.hash;
  } catch {
    return false;
  }
}

/** A redirect a client may register: back to the machine it runs on (RFC 8252 §7.3), over plain HTTP. */
function loopbackRedirect(uri: unknown): uri is string {
  if (typeof uri !== 'string' || uri.length > 512) return false;
  try {
    const url = new URL(uri);
    return url.protocol === 'http:' && LOOPBACK_HOSTS.has(url.hostname) && !url.username && !url.password && !url.hash;
  } catch {
    return false;
  }
}

/** Whether `requested` is one of the registered redirects; on loopback, on any port (RFC 8252 §7.3). */
function registeredRedirect(registered: readonly string[], requested: string): boolean {
  if (registered.includes(requested)) return true;
  if (!loopbackRedirect(requested)) return false;
  const asked = new URL(requested);
  return registered.some((uri) => {
    const known = new URL(uri);
    return known.hostname === asked.hostname && known.pathname === asked.pathname && known.search === asked.search;
  });
}

/** `redirect` with the query parameters of an answer to the client, and the issuer (RFC 9207). */
function answer(redirect: string, params: Record<string, string | null | undefined>, issuer: string): string {
  const url = new URL(redirect);
  for (const [key, value] of Object.entries({ ...params, iss: issuer })) if (value) url.searchParams.set(key, value);
  return url.href;
}

/** The audit line of what the OAuth endpoints do without a session; no code or token ever goes in it. */
function oauthAudit(
  ctx: ServiceContext,
  line: { user?: PublicUser | string; tool: string; result: 'ok' | 'error'; code?: string; ids?: string[]; address: string; requestId: string; at: Date },
) {
  const user = typeof line.user === 'string' ? activeUser(ctx, line.user) : line.user;
  return ctx.deps.audit.record(
    {
      user: user?.user ?? (typeof line.user === 'string' ? line.user : 'desconocido'),
      role: user?.role ?? '',
      authenticated: line.result === 'ok' && user !== undefined,
      client: 'oauth',
      request_id: line.requestId,
      tool: line.tool,
      ids: line.ids ?? (user ? [`USR-${user.user}`] : []),
      result: line.result,
      ...(line.code ? { code: line.code } : {}),
      address: line.address,
      served: ctx.state.head,
    },
    line.at,
  );
}

/** Runs `work` as one request of the OAuth channel, in flight until its audit line is written. */
function oauthRequest<T>(ctx: ServiceContext, work: (requestId: string) => Promise<T>): Promise<T> {
  return withRequest({ client: 'oauth' }, async (request) => {
    ctx.inflight.enter();
    try {
      return await work(request.requestId);
    } finally {
      ctx.inflight.leave();
    }
  });
}

/**
 * A client registers itself (RFC 7591), as Claude Code does the first time: only a public client (no
 * secret) that gets the code back on the machine it runs on. Clients unused for months go away, and
 * there is a cap on how many there are.
 */
export async function registerClient(ctx: ServiceContext, metadata: unknown, address: string): Promise<RegisteredClient> {
  const { oauth } = oauthOf(ctx);
  const at = now(ctx);
  return oauthRequest(ctx, async (requestId) => {
    const refuse = async (error: OAuthFailure): Promise<never> => {
      await oauthAudit(ctx, { tool: 'registrar_cliente', result: 'error', code: error.error, address, requestId, at });
      throw error;
    };
    const fields = (metadata !== null && typeof metadata === 'object' ? metadata : {}) as Record<string, unknown>;
    const redirects = fields['redirect_uris'];
    if (!Array.isArray(redirects) || redirects.length === 0 || redirects.length > MAX_REDIRECTS || !redirects.every(loopbackRedirect)) {
      await refuse(
        new OAuthFailure(
          'invalid_redirect_uri',
          `De 1 a ${MAX_REDIRECTS} direcciones de vuelta, todas http en este mismo equipo (localhost, 127.0.0.1 o [::1])`,
        ),
      );
    }
    const method = fields['token_endpoint_auth_method'] ?? 'none';
    if (method !== 'none') await refuse(new OAuthFailure('invalid_client_metadata', 'Solo clientes públicos: token_endpoint_auth_method "none"'));
    const grants = fields['grant_types'] ?? ['authorization_code', 'refresh_token'];
    if (
      !Array.isArray(grants) ||
      !grants.includes('authorization_code') ||
      grants.some((grant) => grant !== 'authorization_code' && grant !== 'refresh_token')
    ) {
      await refuse(new OAuthFailure('invalid_client_metadata', 'grant_types: authorization_code y, si quiere, refresh_token'));
    }
    const responses = fields['response_types'] ?? ['code'];
    if (!Array.isArray(responses) || responses.length !== 1 || responses[0] !== 'code') {
      await refuse(new OAuthFailure('invalid_client_metadata', 'response_types: solo "code"'));
    }
    const named = typeof fields['client_name'] === 'string' ? fields['client_name'].trim().slice(0, 100) : '';

    await oauth.pruneClients(new Date(at.getTime() - CLIENT_IDLE_DAYS * 86_400_000));
    if ((await oauth.dynamicClients()) >= MAX_CLIENTS) {
      await refuse(new OAuthFailure('temporarily_unavailable', 'Hay demasiados clientes registrados: avise al administrador'));
    }
    const registered: RegisteredClient = {
      client_id: `${CLIENT_PREFIX}${randomBytes(16).toString('base64url')}`,
      client_id_issued_at: Math.floor(at.getTime() / 1000),
      client_name: named || 'Cliente sin nombre',
      redirect_uris: redirects as string[],
      grant_types: grants as string[],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
    };
    const { client_id, client_id_issued_at, ...kept } = registered;
    await oauth.createClient({ id: client_id, name: registered.client_name, origin: 'dinamico', metadata: kept, redirectUris: registered.redirect_uris }, at);
    await oauthAudit(ctx, { tool: 'registrar_cliente', result: 'ok', ids: [client_id], address, requestId, at });
    return registered;
  });
}

/**
 * Checks an authorization request and opens it for the sign-in page. A client that is not registered or a
 * redirect it did not register stays on the server's page; any other problem goes back to the client. The
 * tokens are for one of this server's MCP endpoints, the base's when the client does not say: a request for
 * another resource is refused.
 */
export async function startAuthorization(ctx: ServiceContext, params: AuthorizationParams): Promise<AuthorizationRequest> {
  const { oauth, issuer } = oauthOf(ctx);
  const at = now(ctx);
  const client = params.client_id ? await oauth.client(params.client_id) : undefined;
  if (!client)
    throw new OAuthFailure('invalid_client', 'El cliente no está registrado en este servidor: quite el servidor en Claude Code y agréguelo de nuevo');
  const redirect = params.redirect_uri ?? (client.redirectUris.length === 1 ? client.redirectUris[0] : undefined);
  if (!redirect || !registeredRedirect(client.redirectUris, redirect)) {
    throw new OAuthFailure('invalid_request', 'La dirección de vuelta no es una de las que registró el cliente');
  }
  const back = (error: OAuthErrorCode, description: string) =>
    new OAuthFailure(error, description, answer(redirect, { error, error_description: description, state: params.state }, issuer));
  if (params.response_type !== 'code') throw back('unsupported_response_type', 'Solo response_type=code');
  if (params.code_challenge_method !== 'S256' || !CHALLENGE.test(params.code_challenge ?? '')) {
    throw back('invalid_request', 'Hace falta PKCE con code_challenge_method=S256');
  }
  if ((params.state?.length ?? 0) > MAX_STATE) throw back('invalid_request', `state de hasta ${MAX_STATE} caracteres`);
  const resource = params.resource === undefined ? resourceOf(ctx) : knownResource(ctx, params.resource);
  if (!resource) {
    const resources = MCP_PATHS.map((path) => resourceOf(ctx, path)).join(' o ');
    throw back('invalid_target', `Este servidor da tokens solo para ${resources}: configure una de esas direcciones en Claude Code`);
  }
  const id = randomBytes(32).toString('base64url');
  const expires = new Date(at.getTime() + AUTHORIZATION_MINUTES * 60_000);
  await oauth.createAuthorization(
    { id, clientId: client.id, redirectUri: redirect, state: params.state ?? null, codeChallenge: params.code_challenge!, resource, expires },
    at,
  );
  return { solicitud: id, cliente: client.name, vence: expires.toISOString() };
}

/** The request the sign-in page carries, while it waits for its person; undefined once it expired or was answered. */
export async function pendingAuthorization(ctx: ServiceContext, solicitud: string): Promise<AuthorizationRequest | undefined> {
  const pending = await oauthOf(ctx).oauth.pendingAuthorization(solicitud, now(ctx));
  return pending ? { solicitud: pending.id, cliente: pending.clientName, vence: pending.expires } : undefined;
}

/**
 * The person signs in on the page of a request, with the checks and the lock of the panel. A temporary
 * password does not authorize: its owner chooses one with the link the administrator gives. A role that
 * requires a second factor needs it set up first, in the panel. The code goes back to the client once,
 * with the issuer, in the address the browser is sent to.
 */
export async function authorize(ctx: ServiceContext, input: AuthorizeInput): Promise<{ redirect: string }> {
  const { oauth, issuer } = oauthOf(ctx);
  const accounts = accountsOf(ctx);
  const at = now(ctx);
  return oauthRequest(ctx, async (requestId) => {
    await ctx.deps.users.refresh();
    const known = activeUser(ctx, attemptedName(input.user));
    const { audit, refuse } = attemptAudit(ctx, { client: 'oauth', requestId, tool: 'autorizar_cliente', known, address: input.address, at });
    const pending = await oauth.pendingAuthorization(input.solicitud, at);
    if (!pending) return refuse(new KbError('NOT_FOUND', EXPIRED_REQUEST));
    const { usuario, stored } = await checkCredentials(ctx, accounts, { input, known, channel: 'oauth', at, refuse });
    if (stored.mustChange) {
      await refuse(new KbError('FORBIDDEN', 'Su contraseña es temporal: entre al panel con ella, elija la suya en «Mi cuenta» y vuelva a intentar'));
    }
    if (secondFactorRequired(usuario.role) && !(await accounts.secondFactor(usuario.user))?.confirmed) {
      await refuse(new KbError('FORBIDDEN', 'Su rol exige un segundo factor: configúrelo primero en el panel y vuelva a intentar'));
    }
    const code = newSecret(CODE_PREFIX);
    if (!(await oauth.grantAuthorization(pending.id, usuario.user, hashOf(code), at))) await refuse(new KbError('NOT_FOUND', EXPIRED_REQUEST));
    await audit('ok');
    return { redirect: answer(pending.redirectUri, { code, state: pending.state }, issuer) };
  });
}

/** The person cancels on the sign-in page: the browser goes back to the client with `access_denied`. */
export async function denyAuthorization(ctx: ServiceContext, solicitud: string): Promise<{ redirect: string }> {
  const { oauth, issuer } = oauthOf(ctx);
  const at = now(ctx);
  const pending = await oauth.pendingAuthorization(solicitud, at);
  if (!pending || !(await oauth.denyAuthorization(pending.id, at))) throw new KbError('NOT_FOUND', EXPIRED_REQUEST);
  return {
    redirect: answer(pending.redirectUri, { error: 'access_denied', error_description: 'La persona canceló la conexión', state: pending.state }, issuer),
  };
}

/** A new pair of one family, shown once; the database keeps their hashes. */
function newPair(at: Date, address: string): { tokens: IssuedTokens; next: NextTokens } {
  const access = newSecret(ACCESS_PREFIX);
  const refresh = newSecret(REFRESH_PREFIX);
  return {
    tokens: { access_token: access, token_type: 'Bearer', expires_in: ACCESS_HOURS * 3600, refresh_token: refresh },
    next: {
      access: { hash: hashOf(access), expires: new Date(at.getTime() + ACCESS_HOURS * 3_600_000) },
      refresh: { hash: hashOf(refresh), expires: new Date(at.getTime() + REFRESH_DAYS * 86_400_000) },
      address,
    },
  };
}

/** RFC 7636 §4.6: the verifier hashes to the challenge of the request. */
function provesChallenge(verifier: string, challenge: string): boolean {
  if (!VERIFIER.test(verifier)) return false;
  const computed = Buffer.from(createHash('sha256').update(verifier, 'ascii').digest('base64url'));
  const expected = Buffer.from(challenge);
  return computed.length === expected.length && timingSafeEqual(computed, expected);
}

/**
 * The client exchanges a code for a pair of tokens (RFC 6749 §4.1.3). The code is spent whatever the
 * outcome; the same client, the same redirect and the verifier of the challenge must come with it. A code
 * presented again revokes everything issued with it: someone else may have it (RFC 6749 §4.1.2).
 */
export async function exchangeCode(ctx: ServiceContext, input: CodeExchange): Promise<IssuedTokens> {
  const { oauth } = oauthOf(ctx);
  const at = now(ctx);
  return oauthRequest(ctx, async (requestId) => {
    const spent = await oauth.spendCode(hashOf(input.code), new Date(at.getTime() - CODE_SECONDS * 1000), at);
    if (spent.kind === 'reused') {
      await oauth.revokeAuthorization(spent.authorization, at);
      await ctx.deps.users.refresh();
      await oauthAudit(ctx, { user: spent.user, tool: 'reuso_detectado', result: 'error', code: 'CODE_REUSED', address: input.address, requestId, at });
    }
    if (spent.kind !== 'spent') throw new OAuthFailure('invalid_grant', 'El código no es válido, venció o ya se usó');
    if (spent.clientId !== input.clientId || spent.redirectUri !== input.redirectUri) {
      throw new OAuthFailure('invalid_grant', 'El código se emitió para otro cliente u otra dirección de vuelta');
    }
    if (!provesChallenge(input.verifier, spent.codeChallenge)) throw new OAuthFailure('invalid_grant', 'code_verifier no corresponde al code_challenge');
    if (input.resource !== undefined && !sameResource(input.resource, spent.resource))
      throw new OAuthFailure('invalid_target', `Los tokens son para ${spent.resource}`);
    const { tokens, next } = newPair(at, input.address);
    const family = randomBytes(16).toString('base64url');
    await oauth.issueTokens({ ...next, user: spent.user, clientId: spent.clientId, resource: spent.resource, authorization: spent.authorization, family }, at);
    await ctx.deps.users.refresh();
    await oauthAudit(ctx, { user: spent.user, tool: 'emitir_token_oauth', result: 'ok', address: input.address, requestId, at });
    return tokens;
  });
}

/**
 * The client renews its pair with the refresh token (RFC 6749 §6), which rotates: the one presented stops
 * working. One presented again after the grace revokes its family: someone else had it. The new pair is
 * for the resource of the family, the one its sign-in was for.
 */
export async function refreshTokens(ctx: ServiceContext, input: RefreshInput): Promise<IssuedTokens> {
  const { oauth } = oauthOf(ctx);
  const at = now(ctx);
  return oauthRequest(ctx, async (requestId) => {
    if (input.resource !== undefined && !knownResource(ctx, input.resource)) {
      throw new OAuthFailure('invalid_target', `Los tokens son para ${MCP_PATHS.map((path) => resourceOf(ctx, path)).join(' o ')}`);
    }
    const { tokens, next } = newPair(at, input.address);
    const outcome = input.refreshToken.startsWith(REFRESH_PREFIX)
      ? await oauth.rotateRefresh(hashOf(input.refreshToken), input.clientId, next, new Date(at.getTime() - REFRESH_GRACE_SECONDS * 1000), at)
      : ({ kind: 'invalid' } as const);
    if (outcome.kind !== 'invalid') await ctx.deps.users.refresh();
    if (outcome.kind === 'reused') {
      await oauthAudit(ctx, { user: outcome.user, tool: 'reuso_detectado', result: 'error', code: 'REFRESH_REUSED', address: input.address, requestId, at });
    }
    if (outcome.kind !== 'rotated') throw new OAuthFailure('invalid_grant', 'El token de renovación no es válido, venció o ya se usó');
    await oauthAudit(ctx, { user: outcome.user, tool: 'renovar_token_oauth', result: 'ok', address: input.address, requestId, at });
    return tokens;
  });
}

/**
 * The client gives a token back (RFC 7009): an access token stops working; a refresh token, with every
 * token of its family. The answer is the same whether the token worked or not.
 */
export async function revokeOAuthToken(ctx: ServiceContext, input: { token: string; address: string }): Promise<void> {
  const { oauth } = oauthOf(ctx);
  const at = now(ctx);
  return oauthRequest(ctx, async (requestId) => {
    const user = /^kb[ar]_/.test(input.token) ? await oauth.revokeToken(hashOf(input.token), at) : undefined;
    if (!user) return;
    await ctx.deps.users.refresh();
    await oauthAudit(ctx, { user, tool: 'revocar_token_oauth', result: 'ok', address: input.address, requestId, at });
  });
}

/** The access token of a request to the MCP endpoint: its person, if the token works and the person is active. */
export async function oauthGrant(ctx: ServiceContext, token: string): Promise<OAuthGrant | undefined> {
  if (!token.startsWith(ACCESS_PREFIX) || !oauthEnabled(ctx)) return undefined;
  const grant = await ctx.deps.oauth!.accessGrant(hashOf(token), now(ctx));
  if (!grant) return undefined;
  await ctx.deps.users.refresh();
  const usuario = activeUser(ctx, grant.user);
  return usuario ? { usuario, cliente: grant.clientId, recurso: grant.resource, vence: grant.expires } : undefined;
}

// ---------------------------------------------------------------- the administrator's side

/** A client as the administrator sees it: who it is, how it came, and when it was last used. */
export interface ClientSummary {
  client_id: string;
  nombre: string;
  origen: 'dinamico' | 'manual';
  registrado: string;
  ultimo_uso: string | null;
  vueltas: string[];
}

/** The clients that may ask for tokens, the oldest first. */
export function listClients(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'listar_clientes', 'read', async () => {
    requireWholeServer(actor);
    const clients = await oauthOf(ctx).oauth.clients();
    const value: ClientSummary[] = clients.map((client) => ({
      client_id: client.id,
      nombre: client.name,
      origen: client.origin,
      registrado: client.registered,
      ultimo_uso: client.lastUsed,
      vueltas: [...client.redirectUris],
    }));
    return { value };
  });
}

/** The ports a person may give Claude Code for its callback: not the reserved ones. */
const CALLBACK_PORTS = { min: 1024, max: 65_535 };

/**
 * The administrator registers a client for a Claude Code that cannot register itself (`claude mcp add
 * --client-id … --callback-port …`): the way out when registration fails. It is never pruned nor counted
 * in the cap of the clients that register themselves.
 */
export function registerManualClient(ctx: ServiceContext, actor: Actor, input: { name: string; port: number }) {
  return trackOperation(ctx, actor, 'registrar_cliente', 'write', async () => {
    requireWholeServer(actor);
    const { oauth } = oauthOf(ctx);
    // From the panel, with a confirmed session (SC-2026-026): a client gets tokens for whoever signs in through it.
    const confirmed = requireConfirmation(ctx, actor);
    const name = input.name.trim().slice(0, 100);
    if (!name) throw new KbError('INVALID_ARGUMENT', 'Indique el nombre del cliente, por ejemplo "Claude Code de dfranco"');
    if (!Number.isInteger(input.port) || input.port < CALLBACK_PORTS.min || input.port > CALLBACK_PORTS.max) {
      throw new KbError('INVALID_ARGUMENT', `El puerto de vuelta va de ${CALLBACK_PORTS.min} a ${CALLBACK_PORTS.max}`);
    }
    const id = `${CLIENT_PREFIX}${randomBytes(16).toString('base64url')}`;
    const redirect = `http://localhost:${input.port}/callback`;
    const metadata = {
      client_name: name,
      redirect_uris: [redirect],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
    };
    await oauth.createClient({ id, name, origin: 'manual', metadata, redirectUris: [redirect] }, now(ctx));
    const comando = `claude mcp add --transport http --client-id ${id} --callback-port ${input.port} kb ${resourceOf(ctx)}`;
    return { value: { client_id: id, nombre: name, vuelta: redirect, comando }, ids: [id], confirmed };
  });
}

/** The administrator removes a client: its pending requests go, and every token it got stops working now. */
export function removeOAuthClient(ctx: ServiceContext, actor: Actor, clientId: string) {
  return trackOperation(ctx, actor, 'quitar_cliente', 'write', async () => {
    requireWholeServer(actor);
    const { oauth } = oauthOf(ctx);
    const confirmed = requireConfirmation(ctx, actor);
    if (!(await oauth.removeClient(clientId, now(ctx)))) throw new KbError('NOT_FOUND', `No hay un cliente ${clientId}`);
    return { value: { client_id: clientId, quitado: true }, ids: [clientId], confirmed };
  });
}
