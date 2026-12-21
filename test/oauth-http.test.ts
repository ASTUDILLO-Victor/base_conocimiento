import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import {
  Client,
  type OAuthClientMetadata,
  type OAuthClientProvider,
  type OAuthDiscoveryState,
  type StoredOAuthClientInformation,
  type StoredOAuthTokens,
  StreamableHTTPClientTransport,
  UnauthorizedError,
} from '@modelcontextprotocol/client';
import { PasswordHasher } from '../src/access/passwords.ts';
import { base32Decode, totpAt } from '../src/access/totp.ts';
import type { KbConfig } from '../src/config.ts';
import { createHttpApp } from '../src/http/app.ts';
import { createMcpVerifier, createPanelVerifier, createTokenVerifier } from '../src/http/auth.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { actor, createFixture, type Fixture, openService } from './helpers.ts';
import { MemoryAccounts } from './memory-accounts.ts';
import { MemoryOAuth } from './memory-oauth.ts';

/** Claude Code signing in with OAuth (ADR-023), over a real listener: the SDK's client plays Claude Code and the test plays the browser. */

const FAST = { N: 2 ** 10, r: 8, p: 1, keylen: 64 };
const PASSWORD = 'el sendero largo del cerro';
const REDIRECT = 'http://localhost:53682/callback';

let fx: Fixture;
let accounts: MemoryAccounts;
let oauth: MemoryOAuth;
let service: KnowledgeService;
let base: string;
let plain: string;
let personalToken: string;
const servers: Server[] = [];

/** Claude Code's side of OAuth, kept in memory: what it registered, its verifier and its tokens. */
class ClaudeCode implements OAuthClientProvider {
  registered: StoredOAuthClientInformation | undefined;
  saved: StoredOAuthTokens | undefined;
  verifier = '';
  discovery: OAuthDiscoveryState | undefined;
  authorizationUrl: URL | undefined;

  get redirectUrl() {
    return REDIRECT;
  }

  get clientMetadata(): OAuthClientMetadata {
    return {
      client_name: 'Claude Code (prueba)',
      redirect_uris: [REDIRECT],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
    };
  }

  clientInformation() {
    return this.registered;
  }

  saveClientInformation(information: StoredOAuthClientInformation) {
    this.registered = information;
  }

  tokens() {
    return this.saved;
  }

  saveTokens(tokens: StoredOAuthTokens) {
    this.saved = tokens;
  }

  redirectToAuthorization(url: URL) {
    this.authorizationUrl = url;
  }

  saveCodeVerifier(verifier: string) {
    this.verifier = verifier;
  }

  codeVerifier() {
    return this.verifier;
  }

  // Kept across the redirect, as the verifier: with it the SDK checks the `iss` of the answer (RFC 9207).
  saveDiscoveryState(state: OAuthDiscoveryState) {
    this.discovery = state;
  }

  discoveryState() {
    return this.discovery;
  }
}

async function serve(server: Server): Promise<string> {
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

/** The person's browser sending the sign-in form: from the server's own page, and without following the answer. */
function submit(fields: Record<string, string>, origin = base) {
  return fetch(`${base}/oauth/authorize`, {
    method: 'POST',
    redirect: 'manual',
    headers: { 'content-type': 'application/x-www-form-urlencoded', origin },
    body: new URLSearchParams(fields),
  });
}

function form(path: string, fields: Record<string, string>) {
  return fetch(`${base}${path}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(fields) });
}

/** A raw MCP request with `token` to `endpoint` (the base's or the code graphs'): its status and headers, without a client in between. */
async function mcpStatus(url: string, token?: string, endpoint = '/mcp'): Promise<{ status: number; headers: Headers }> {
  const response = await fetch(`${url}${endpoint}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'prueba', version: '1' } },
    }),
  });
  await response.text();
  return { status: response.status, headers: response.headers };
}

function pkce() {
  const verifier = randomBytes(32).toString('base64url');
  return { verifier, challenge: createHash('sha256').update(verifier).digest('base64url') };
}

/** A request opened by the service, as the GET of the page opens it, for a client registered through the service. */
async function pendingRequest(resource?: string) {
  const client = await service.registerOAuthClient({ client_name: 'Claude Code (kb)', redirect_uris: [REDIRECT] }, 'prueba');
  const { verifier, challenge } = pkce();
  const request = await service.startAuthorization({
    client_id: client.client_id,
    redirect_uri: REDIRECT,
    response_type: 'code',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state: 'xyz',
    ...(resource ? { resource } : {}),
  });
  return { client, verifier, solicitud: request.solicitud };
}

/** Through the sign-in form and the token endpoint, as `user`, for `resource` (the base's by default): the pair Claude Code would keep. */
async function connect(user: string, code?: string, resource?: string) {
  const { client, verifier, solicitud } = await pendingRequest(resource);
  const answer = await submit({ solicitud, usuario: user, contrasena: PASSWORD, ...(code ? { codigo: code } : {}), accion: 'conectar' });
  assert.equal(answer.status, 302, await answer.text());
  const exchange = {
    grant_type: 'authorization_code',
    code: new URL(answer.headers.get('location')!).searchParams.get('code')!,
    client_id: client.client_id,
    redirect_uri: REDIRECT,
    code_verifier: verifier,
  };
  const tokens = await form('/oauth/token', exchange);
  assert.equal(tokens.status, 200);
  return { clientId: client.client_id, exchange, ...((await tokens.json()) as { access_token: string; refresh_token: string }) };
}

before(async () => {
  fx = await createFixture();
  personalToken = await fx.users.create({
    user: 'dfranco',
    name: 'Domeniaca Franco',
    email: 'dfranco@test.local',
    role: 'contribuidor',
    projects: ['ERP'],
    validDays: 30,
  });
  await fx.users.create({ user: 'rita', name: 'Rita Revisora', email: 'rita@test.local', role: 'revisor', projects: ['ERP'], validDays: 30 });
  const isActive = (user: string) => fx.users.list().some((record) => record.user === user && record.active);
  accounts = new MemoryAccounts(isActive);
  oauth = new MemoryOAuth(isActive);
  const hasher = new PasswordHasher(4, FAST);
  for (const user of ['dfranco', 'rita']) await accounts.setPassword(user, await hasher.hash(PASSWORD), false);

  // The address is known once the listener has its port; the app goes on it after.
  const server = createServer();
  base = await serve(server);
  const config: KbConfig = { ...fx.config, publicUrl: base };
  service = await openService(fx, { accounts, oauth, passwords: hasher, config });
  server.on('request', createHttpApp(service, fx.users, config));
  plain = await serve(createServer(createHttpApp(fx.service, fx.users, fx.config)));
});

after(async () => {
  for (const server of servers) server.closeAllConnections();
  await Promise.all(servers.map((server) => new Promise<void>((resolve) => server.close(() => resolve()))));
  await fx.cleanup();
});

test('descubrimiento: el 401 del MCP dice dónde están los metadatos, y estos dónde entrar; sin OAuth no hay nada de eso', async () => {
  const refused = await mcpStatus(base);
  assert.equal(refused.status, 401);
  assert.match(refused.headers.get('www-authenticate') ?? '', new RegExp(`resource_metadata="${base}/\\.well-known/oauth-protected-resource/mcp"`));

  const resource = await (await fetch(`${base}/.well-known/oauth-protected-resource/mcp`)).json();
  assert.deepEqual(resource, { resource: `${base}/mcp`, authorization_servers: [base], resource_name: 'Base de conocimiento' });
  const server = await (await fetch(`${base}/.well-known/oauth-authorization-server`)).json();
  assert.deepEqual(server, {
    issuer: base,
    authorization_endpoint: `${base}/oauth/authorize`,
    token_endpoint: `${base}/oauth/token`,
    registration_endpoint: `${base}/oauth/register`,
    revocation_endpoint: `${base}/oauth/revoke`,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    code_challenge_methods_supported: ['S256'],
    token_endpoint_auth_methods_supported: ['none'],
    revocation_endpoint_auth_methods_supported: ['none'],
    authorization_response_iss_parameter_supported: true,
  });

  const withoutOAuth = await mcpStatus(plain);
  assert.equal(withoutOAuth.status, 401);
  assert.doesNotMatch(withoutOAuth.headers.get('www-authenticate') ?? '', /resource_metadata/);
  for (const path of ['/.well-known/oauth-authorization-server', '/.well-known/oauth-protected-resource/mcp']) {
    assert.equal((await fetch(`${plain}${path}`)).status, 404, path);
  }
  assert.equal((await fetch(`${plain}/oauth/register`, { method: 'POST' })).status, 404);
});

test('Claude Code de punta a punta con el cliente del SDK: se registra, la persona entra en la página y el MCP responde con su rol', async () => {
  const claude = new ClaudeCode();
  const url = new URL(`${base}/mcp`);
  await assert.rejects(
    new Client({ name: 'claude-code', version: '1' }).connect(new StreamableHTTPClientTransport(url, { authProvider: claude })),
    UnauthorizedError,
  );
  assert.match(claude.registered?.client_id ?? '', /^kbcl_/, 'se registró solo (RFC 7591)');
  const authorization = claude.authorizationUrl!;
  assert.equal(`${authorization.origin}${authorization.pathname}`, `${base}/oauth/authorize`);
  assert.equal(authorization.searchParams.get('resource'), `${base}/mcp`, 'pide el recurso del MCP (RFC 8707)');
  assert.equal(authorization.searchParams.get('code_challenge_method'), 'S256');

  const shown = await fetch(authorization);
  const html = await shown.text();
  assert.equal(shown.status, 200);
  assert.match(html, /<strong>Claude Code \(prueba\)<\/strong> pide entrar a la base de conocimiento/);
  assert.doesNotMatch(html, /<script/i);
  const csp = shown.headers.get('content-security-policy') ?? '';
  assert.match(csp, /form-action 'self' http:\/\/localhost:\* http:\/\/127\.0\.0\.1:\* http:\/\/\[::1\]:\*/, 'el navegador puede volver a Claude Code');
  assert.match(csp, /frame-ancestors 'none'/);
  assert.deepEqual(
    [shown.headers.get('x-frame-options'), shown.headers.get('cache-control'), shown.headers.get('referrer-policy')],
    ['DENY', 'no-store', 'same-origin'],
  );

  const solicitud = /name="solicitud" value="([^"]+)"/.exec(html)![1]!;
  const answer = await submit({ solicitud, usuario: 'dfranco', contrasena: PASSWORD, codigo: '', accion: 'conectar' });
  assert.equal(answer.status, 302);
  const back = new URL(answer.headers.get('location')!);
  assert.equal(`${back.origin}${back.pathname}`, REDIRECT);
  await new StreamableHTTPClientTransport(url, { authProvider: claude }).finishAuth(back.searchParams);
  assert.match(claude.saved?.access_token ?? '', /^kba_/);
  assert.match(claude.saved?.refresh_token ?? '', /^kbr_/);

  const client = new Client({ name: 'claude-code', version: '1' });
  await client.connect(new StreamableHTTPClientTransport(url, { authProvider: claude }));
  try {
    const tools = (await client.listTools()).tools.map((tool) => tool.name);
    assert.ok(tools.includes('create_entry'), 'una contribuidora registra');
    assert.ok(!tools.includes('audit_vault') && !tools.includes('restore_version'), 'y no audita ni restaura: eso es del panel (SC-2026-041)');
    const answer = (await client.callTool({ name: 'get_entry', arguments: { id: 'PRY-ERP' } })) as { content: { text: string }[] };
    const envelope = JSON.parse(answer.content[0]!.text) as Record<string, unknown>;
    assert.deepEqual([envelope['ok'], envelope['rol']], [true, 'contribuidor']);
    assert.equal('expira_en_dias' in envelope, false, 'Claude Code renueva su conexión: el vencimiento del token personal no le dice nada');
  } finally {
    await client.close();
  }
});

test('la página: lo que no se puede confiar se queda en el servidor; un error del pedido vuelve al cliente con el emisor', async () => {
  const unknown = await fetch(`${base}/oauth/authorize?client_id=kbcl_nadie&redirect_uri=${encodeURIComponent(REDIRECT)}&response_type=code`, {
    redirect: 'manual',
  });
  assert.equal(unknown.status, 400);
  assert.equal(unknown.headers.get('location'), null, 'nunca manda el navegador a una vuelta que no conoce');
  assert.match(await unknown.text(), /El cliente no está registrado/);

  const { client } = await pendingRequest();
  const noChallenge = await fetch(
    `${base}/oauth/authorize?client_id=${client.client_id}&redirect_uri=${encodeURIComponent(REDIRECT)}&response_type=code&state=s1`,
    { redirect: 'manual' },
  );
  assert.equal(noChallenge.status, 302);
  const back = new URL(noChallenge.headers.get('location')!);
  assert.deepEqual([back.searchParams.get('error'), back.searchParams.get('state'), back.searchParams.get('iss')], ['invalid_request', 's1', base]);
});

test('el formulario: contraseña mala, código que falta, cancelar, otro sitio y una solicitud vencida', async () => {
  const { solicitud } = await pendingRequest();
  const wrong = await submit({ solicitud, usuario: 'dfranco', contrasena: 'no es la contraseña', accion: 'conectar' });
  const wrongPage = await wrong.text();
  assert.equal(wrong.status, 401);
  assert.match(wrongPage, /Usuario o contraseña incorrectos/);
  assert.match(wrongPage, /name="usuario" autocomplete="username" required maxlength="64" value="dfranco"/, 'conserva el usuario');
  assert.doesNotMatch(wrongPage, /no es la contraseña/, 'nunca la contraseña');
  assert.match(wrongPage, new RegExp(`name="solicitud" value="${solicitud}"`), 'la misma solicitud, para intentar de nuevo');

  const reviewer = actor('rita', 'revisor');
  const key = base32Decode((await service.startSecondFactor(reviewer)).clave);
  await service.confirmSecondFactor(reviewer, { codigo: totpAt(key, new Date(Date.now() - 30_000)), address: 'prueba' });
  const withoutCode = await submit({ solicitud, usuario: 'rita', contrasena: PASSWORD, accion: 'conectar' });
  assert.equal(withoutCode.status, 401);
  assert.match(await withoutCode.text(), /Escriba el código de su aplicación/);
  const withCode = await submit({ solicitud, usuario: 'rita', contrasena: PASSWORD, codigo: totpAt(key, new Date()), accion: 'conectar' });
  assert.equal(withCode.status, 302);
  assert.ok(new URL(withCode.headers.get('location')!).searchParams.get('code')?.startsWith('kbc_'));

  const other = await pendingRequest();
  const foreign = await submit({ solicitud: other.solicitud, usuario: 'dfranco', contrasena: PASSWORD, accion: 'conectar' }, 'https://otro.sitio');
  assert.equal(foreign.status, 403, 'un formulario de otro sitio no llega');
  const cancelled = await submit({ solicitud: other.solicitud, accion: 'cancelar' });
  assert.equal(cancelled.status, 302);
  assert.deepEqual(
    [new URL(cancelled.headers.get('location')!).searchParams.get('error'), new URL(cancelled.headers.get('location')!).searchParams.get('state')],
    ['access_denied', 'xyz'],
  );
  const late = await submit({ solicitud: other.solicitud, usuario: 'dfranco', contrasena: PASSWORD, accion: 'conectar' });
  assert.equal(late.status, 404);
  const latePage = await late.text();
  assert.match(latePage, /venció o ya se respondió/);
  assert.doesNotMatch(latePage, /<form/, 'sin solicitud no hay formulario');
});

test('el token: errores de OAuth, la renovación, devolverlo, y el acceso solo abre el MCP de esta dirección', async () => {
  assert.deepEqual(await (await form('/oauth/token', { grant_type: 'password' })).json(), {
    error: 'unsupported_grant_type',
    error_description: 'grant_type: authorization_code o refresh_token',
  });
  const missing = await form('/oauth/token', { grant_type: 'authorization_code', client_id: 'kbcl_x' });
  assert.deepEqual([missing.status, ((await missing.json()) as { error: string }).error], [400, 'invalid_request']);
  const bad = await form('/oauth/token', {
    grant_type: 'authorization_code',
    client_id: 'kbcl_x',
    code: 'kbc_no',
    redirect_uri: REDIRECT,
    code_verifier: 'v'.repeat(43),
  });
  assert.deepEqual([bad.status, ((await bad.json()) as { error: string }).error], [400, 'invalid_grant']);

  const tokens = await connect('dfranco');
  assert.equal((await mcpStatus(base, tokens.access_token)).status, 200);
  assert.equal((await mcpStatus(base, personalToken)).status, 200, 'el token personal sigue entrando hasta la transición');
  const documents = await fetch(`${base}/api/documents?project=ERP`, { headers: { authorization: `Bearer ${tokens.access_token}` } });
  assert.equal(documents.status, 401, 'el de Claude Code no abre la API de documentos');
  await assert.rejects(createPanelVerifier(service, fx.users).verifyAccessToken(tokens.access_token), /Sesión inválida/, 'ni el panel');

  const foreign = await form('/oauth/token', {
    grant_type: 'refresh_token',
    refresh_token: tokens.refresh_token,
    client_id: tokens.clientId,
    resource: 'https://otro.sitio/mcp',
  });
  assert.deepEqual([foreign.status, ((await foreign.json()) as { error: string }).error], [400, 'invalid_target'], 'solo para el MCP de este servidor');
  const renewed = await form('/oauth/token', { grant_type: 'refresh_token', refresh_token: tokens.refresh_token, client_id: tokens.clientId });
  assert.equal(renewed.status, 200);
  assert.equal(renewed.headers.get('cache-control'), 'no-store');
  const next = (await renewed.json()) as { access_token: string; refresh_token: string; expires_in: number; token_type: string };
  assert.deepEqual([next.token_type, next.expires_in], ['Bearer', 12 * 3600]);
  assert.equal((await mcpStatus(base, next.access_token)).status, 200);

  const revoked = await form('/oauth/revoke', { token: next.refresh_token });
  assert.equal(revoked.status, 200);
  const after = await mcpStatus(base, next.access_token);
  assert.equal(after.status, 401, 'devuelto el de renovación, cae su familia');
  assert.match(after.headers.get('www-authenticate') ?? '', /resource_metadata=/, 'y el 401 dice dónde volver a entrar');
  assert.equal((await form('/oauth/revoke', {})).status, 400);

  const replayed = await connect('dfranco');
  const again = await form('/oauth/token', replayed.exchange);
  assert.deepEqual([again.status, ((await again.json()) as { error: string }).error], [400, 'invalid_grant']);
  assert.equal((await mcpStatus(base, replayed.access_token)).status, 401, 'un código usado dos veces corta lo que se emitió con él');

  const elsewhere = await openService(fx, { accounts, oauth, config: { ...fx.config, publicUrl: 'https://kb.otra.direccion:8787' } });
  const fresh = await connect('dfranco');
  await assert.rejects(createMcpVerifier(elsewhere, createTokenVerifier(fx.users)).verifyAccessToken(fresh.access_token), /otra dirección del servidor/);
});

test('cada servidor MCP es un recurso aparte (RFC 8707): el token de la base no abre los grafos, ni al revés', async () => {
  const graphs = `${base}/grafos/mcp`;
  const refused = await mcpStatus(base, undefined, '/grafos/mcp');
  assert.equal(refused.status, 401);
  assert.match(refused.headers.get('www-authenticate') ?? '', new RegExp(`resource_metadata="${base}/\\.well-known/oauth-protected-resource/grafos/mcp"`));
  const resource = await (await fetch(`${base}/.well-known/oauth-protected-resource/grafos/mcp`)).json();
  assert.deepEqual(resource, { resource: graphs, authorization_servers: [base], resource_name: 'Grafos de código' });
  assert.equal((await fetch(`${plain}/.well-known/oauth-protected-resource/grafos/mcp`)).status, 404, 'sin OAuth no hay metadatos');
  assert.doesNotMatch((await mcpStatus(plain, undefined, '/grafos/mcp')).headers.get('www-authenticate') ?? '', /resource_metadata/);

  const knowledge = await connect('dfranco');
  assert.equal((await mcpStatus(base, knowledge.access_token)).status, 200);
  assert.equal((await mcpStatus(base, knowledge.access_token, '/grafos/mcp')).status, 401, 'el de la base no abre los grafos');
  const code = await connect('dfranco', undefined, graphs);
  assert.equal((await mcpStatus(base, code.access_token, '/grafos/mcp')).status, 200);
  assert.equal((await mcpStatus(base, code.access_token)).status, 401, 'el de los grafos no abre la base');
  assert.equal((await mcpStatus(base, personalToken, '/grafos/mcp')).status, 200, 'el token personal entra en los dos');

  const renewed = await form('/oauth/token', { grant_type: 'refresh_token', refresh_token: code.refresh_token, client_id: code.clientId, resource: graphs });
  assert.equal(renewed.status, 200);
  const next = (await renewed.json()) as { access_token: string };
  assert.deepEqual(
    [(await mcpStatus(base, next.access_token, '/grafos/mcp')).status, (await mcpStatus(base, next.access_token)).status],
    [200, 401],
    'la renovación sigue siendo para los grafos',
  );
  const client = await service.registerOAuthClient({ client_name: 'Claude Code (otro recurso)', redirect_uris: [REDIRECT] }, 'prueba');
  const { challenge } = pkce();
  const params = { client_id: client.client_id, redirect_uri: REDIRECT, response_type: 'code', code_challenge: challenge, code_challenge_method: 'S256' };
  await assert.rejects(
    service.startAuthorization({ ...params, resource: `${base}/otra/mcp` }),
    (error: Error) => /solo para .*\/mcp o .*\/grafos\/mcp/.test(error.message),
    'otro recurso del mismo servidor, no',
  );
  assert.ok((await service.startAuthorization({ ...params, resource: `${graphs}/` })).solicitud, 'el de los grafos, escrito con barra al final, sí');
});

test('el registro por HTTP: 201 con el cliente; una vuelta fuera de este equipo, 400 con el error de OAuth', async () => {
  const refused = await fetch(`${base}/oauth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ redirect_uris: ['https://otro.sitio/callback'] }),
  });
  assert.equal(refused.status, 400);
  assert.equal(((await refused.json()) as { error: string }).error, 'invalid_redirect_uri');
  const created = await fetch(`${base}/oauth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ client_name: 'Claude Code', redirect_uris: [REDIRECT] }),
  });
  assert.equal(created.status, 201);
  assert.match(((await created.json()) as { client_id: string }).client_id, /^kbcl_/);
});
