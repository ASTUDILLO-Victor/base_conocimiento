import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { afterEach, beforeEach, test } from 'node:test';
import { PasswordHasher } from '../src/access/passwords.ts';
import { base32Decode, totpAt } from '../src/access/totp.ts';
import { KbError } from '../src/service/errors.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import {
  ACCESS_HOURS,
  AUTHORIZATION_MINUTES,
  CODE_SECONDS,
  type IssuedTokens,
  MAX_CLIENTS,
  OAuthFailure,
  REFRESH_GRACE_SECONDS,
} from '../src/service/oauth.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';
import { MemoryAccounts } from './memory-accounts.ts';
import { MemoryOAuth } from './memory-oauth.ts';

const FAST = { N: 2 ** 10, r: 8, p: 1, keylen: 64 };
const HERE = '10.10.80.68';
const ISSUER = 'https://kb.test:8787';
const RESOURCE = `${ISSUER}/mcp`;
const REDIRECT = 'http://localhost:53682/callback';
const PASSWORD = 'el sendero largo del cerro';

let fx: Fixture;
let accounts: MemoryAccounts;
let oauth: MemoryOAuth;
let hasher: PasswordHasher;
let service: KnowledgeService;
let clock: Date;

const later = (seconds: number) => {
  clock = new Date(clock.getTime() + seconds * 1000);
};

function pkce() {
  const verifier = randomBytes(32).toString('base64url');
  return { verifier, challenge: createHash('sha256').update(verifier).digest('base64url') };
}

function oauthError(error: string, redirects?: boolean) {
  return (thrown: unknown) => {
    assert.ok(thrown instanceof OAuthFailure, String(thrown));
    assert.equal(thrown.error, error, thrown.message);
    if (redirects !== undefined) assert.equal(thrown.redirect !== undefined, redirects, 'vuelve al cliente o se queda en el servidor');
    return true;
  };
}

function rejectsWith(code: string, pattern?: RegExp) {
  return (error: unknown) => {
    assert.ok(error instanceof KbError, String(error));
    assert.equal(error.code, code, error.message);
    if (pattern) assert.match(error.message, pattern);
    return true;
  };
}

const register = (redirects = [REDIRECT]) => service.registerOAuthClient({ client_name: 'Claude Code (kb)', redirect_uris: redirects }, HERE);

/** The code of the redirect the browser is sent to, after checking what goes with it. */
function codeOf(redirect: string, state?: string): string {
  const url = new URL(redirect);
  assert.equal(url.searchParams.get('iss'), ISSUER, 'el emisor va con la respuesta (RFC 9207)');
  assert.equal(url.searchParams.get('state'), state ?? null);
  const code = url.searchParams.get('code');
  assert.match(code ?? '', /^kbc_[\w-]{43}$/);
  return code!;
}

/** Registers a client and signs `user` in through it, up to the code; then exchanges it if asked. */
async function signInThrough(user: string, options: { password?: string; code?: string; redirect?: string } = {}) {
  const client = await register();
  const { verifier, challenge } = pkce();
  const redirect = options.redirect ?? REDIRECT;
  const request = await service.startAuthorization({
    client_id: client.client_id,
    redirect_uri: redirect,
    response_type: 'code',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    resource: RESOURCE,
    state: 'estado-1',
  });
  const answered = await service.authorize({ solicitud: request.solicitud, user, password: options.password ?? PASSWORD, code: options.code, address: HERE });
  const code = codeOf(answered.redirect, 'estado-1');
  const exchange = () => service.exchangeCode({ code, clientId: client.client_id, redirectUri: redirect, verifier, resource: RESOURCE, address: HERE });
  return { client, verifier, code, redirect, exchange };
}

async function connect(user: string): Promise<IssuedTokens & { clientId: string }> {
  const flow = await signInThrough(user);
  return { ...(await flow.exchange()), clientId: flow.client.client_id };
}

beforeEach(async () => {
  fx = await createFixture();
  clock = new Date('2026-11-17T15:00:00Z');
  for (const [user, role] of [
    ['dfranco', 'contribuidor'],
    ['mcardenas', 'revisor'],
  ] as const) {
    await fx.service.createUser(ADMIN, { user, name: `Nombre ${user}`, email: `${user}@test.local`, role, projects: ['ERP'], validDays: 30 });
  }
  const isActive = (user: string) => fx.users.list().some((record) => record.user === user && record.active);
  accounts = new MemoryAccounts(isActive);
  oauth = new MemoryOAuth(isActive);
  hasher = new PasswordHasher(4, FAST);
  for (const user of ['dfranco', 'mcardenas']) await accounts.setPassword(user, await hasher.hash(PASSWORD), false, clock);
  fx.config.publicUrl = ISSUER;
  service = await openService(fx, { accounts, oauth, passwords: hasher, now: () => clock });
});

afterEach(async () => {
  await fx.cleanup();
});

test('sin la base de cuentas o sin publicUrl no hay OAuth', async () => {
  assert.equal(fx.service.oauthEnabled(), false);
  assert.equal(await fx.service.oauthGrant('kba_cualquiera'), undefined);
  delete fx.config.publicUrl;
  const withoutAddress = await openService(fx, { accounts, oauth, passwords: hasher, now: () => clock });
  assert.equal(withoutAddress.oauthEnabled(), false);
  await assert.rejects(withoutAddress.registerOAuthClient({ redirect_uris: [REDIRECT] }, HERE), rejectsWith('NOT_CONFIGURED', /"publicUrl"/));
  fx.config.publicUrl = ISSUER;
  assert.equal(service.oauthEnabled(), true);
  assert.deepEqual([service.oauthIssuer(), service.oauthResource()], [ISSUER, RESOURCE]);
});

test('registro dinámico: solo clientes públicos que vuelven a este mismo equipo, con tope y poda', async () => {
  const client = await register([REDIRECT, 'http://127.0.0.1/callback']);
  assert.match(client.client_id, /^kbcl_[\w-]{22}$/);
  assert.deepEqual(
    { ...client, client_id: '' },
    {
      client_id: '',
      client_id_issued_at: clock.getTime() / 1000,
      client_name: 'Claude Code (kb)',
      redirect_uris: [REDIRECT, 'http://127.0.0.1/callback'],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
    },
  );
  assert.equal((await oauth.client(client.client_id))?.origin, 'dinamico');

  for (const redirects of [
    [],
    ['https://otro.sitio/callback'],
    ['http://10.10.80.5/callback'],
    ['http://localhost/#x'],
    Array(6).fill(REDIRECT),
    'http://localhost/',
  ]) {
    await assert.rejects(service.registerOAuthClient({ redirect_uris: redirects }, HERE), oauthError('invalid_redirect_uri'), JSON.stringify(redirects));
  }
  for (const extra of [
    { token_endpoint_auth_method: 'client_secret_basic' },
    { grant_types: ['implicit'] },
    { grant_types: ['refresh_token'] },
    { grant_types: ['authorization_code', 'client_credentials'] },
    { response_types: ['token'] },
  ]) {
    await assert.rejects(
      service.registerOAuthClient({ redirect_uris: [REDIRECT], ...extra }, HERE),
      oauthError('invalid_client_metadata'),
      JSON.stringify(extra),
    );
  }
  assert.equal((await register()).client_name, 'Claude Code (kb)');
  assert.equal((await service.registerOAuthClient({ redirect_uris: [REDIRECT] }, HERE)).client_name, 'Cliente sin nombre');

  for (let index = await oauth.dynamicClients(); index < MAX_CLIENTS; index++) {
    await oauth.createClient({ id: `kbcl_relleno${index}`, name: 'relleno', origin: 'dinamico', metadata: {}, redirectUris: [REDIRECT] }, clock);
  }
  await assert.rejects(register(), oauthError('temporarily_unavailable'));
  later(91 * 86_400);
  await register();
  assert.equal(await oauth.dynamicClients(), 1, 'los que nadie usó en 90 días se van al registrar uno nuevo');
});

test('de punta a punta: la persona entra en la página, el código vuelve al cliente y se cambia por tokens del MCP', async () => {
  const client = await register();
  const { verifier, challenge } = pkce();
  const params = {
    client_id: client.client_id,
    redirect_uri: REDIRECT,
    response_type: 'code',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    resource: RESOURCE,
    state: 'abc',
  };
  const request = await service.startAuthorization(params);
  assert.match(request.solicitud, /^[\w-]{43}$/);
  assert.deepEqual([request.cliente, request.vence], ['Claude Code (kb)', new Date(clock.getTime() + AUTHORIZATION_MINUTES * 60_000).toISOString()]);
  assert.deepEqual(await service.pendingAuthorization(request.solicitud), request);

  await assert.rejects(
    service.authorize({ solicitud: request.solicitud, user: 'dfranco', password: 'no es la contraseña', address: HERE }),
    rejectsWith('INVALID_CREDENTIALS'),
  );
  assert.equal((await accounts.failuresOf('dfranco')).length, 1, 'el intento fallido cuenta para el bloqueo, como en el panel');
  const answered = await service.authorize({ solicitud: request.solicitud, user: ' DFranco', password: PASSWORD, address: HERE });
  assert.ok(answered.redirect.startsWith(`${REDIRECT}?`));
  const code = codeOf(answered.redirect, 'abc');
  assert.equal(await service.pendingAuthorization(request.solicitud), undefined, 'una solicitud se responde una vez');
  await assert.rejects(
    service.authorize({ solicitud: request.solicitud, user: 'dfranco', password: PASSWORD, address: HERE }),
    rejectsWith('NOT_FOUND', /venció o ya se respondió/),
  );

  const tokens = await service.exchangeCode({ code, clientId: client.client_id, redirectUri: REDIRECT, verifier, resource: RESOURCE, address: HERE });
  assert.match(tokens.access_token, /^kba_[\w-]{43}$/);
  assert.match(tokens.refresh_token, /^kbr_[\w-]{43}$/);
  assert.deepEqual([tokens.token_type, tokens.expires_in], ['Bearer', ACCESS_HOURS * 3600]);
  const grant = await service.oauthGrant(tokens.access_token);
  assert.deepEqual(
    { user: grant?.usuario.user, role: grant?.usuario.role, cliente: grant?.cliente, recurso: grant?.recurso, vence: grant?.vence },
    {
      user: 'dfranco',
      role: 'contribuidor',
      cliente: client.client_id,
      recurso: RESOURCE,
      vence: new Date(clock.getTime() + ACCESS_HOURS * 3_600_000).toISOString(),
    },
  );
  assert.equal(await service.oauthGrant(tokens.refresh_token), undefined, 'el token de renovación no abre el MCP');
  assert.equal(await service.oauthGrant(`${tokens.access_token}x`), undefined);
  later(ACCESS_HOURS * 3600);
  assert.equal(await service.oauthGrant(tokens.access_token), undefined, 'vence a las 12 horas');
});

test('el código sirve una vez, por un minuto, al mismo cliente, con la misma vuelta y el verificador; usado dos veces revoca lo emitido', async () => {
  const wrongVerifier = await signInThrough('dfranco');
  await assert.rejects(
    service.exchangeCode({
      code: wrongVerifier.code,
      clientId: wrongVerifier.client.client_id,
      redirectUri: REDIRECT,
      verifier: pkce().verifier,
      address: HERE,
    }),
    oauthError('invalid_grant'),
  );
  await assert.rejects(wrongVerifier.exchange(), oauthError('invalid_grant'), 'un intento fallido también gasta el código');

  const otherRedirect = await signInThrough('dfranco');
  await assert.rejects(
    service.exchangeCode({
      code: otherRedirect.code,
      clientId: otherRedirect.client.client_id,
      redirectUri: 'http://localhost:1/callback',
      verifier: otherRedirect.verifier,
      address: HERE,
    }),
    oauthError('invalid_grant'),
  );
  const otherClient = await signInThrough('dfranco');
  await assert.rejects(
    service.exchangeCode({
      code: otherClient.code,
      clientId: (await register()).client_id,
      redirectUri: REDIRECT,
      verifier: otherClient.verifier,
      address: HERE,
    }),
    oauthError('invalid_grant'),
  );
  const otherResource = await signInThrough('dfranco');
  await assert.rejects(
    service.exchangeCode({
      code: otherResource.code,
      clientId: otherResource.client.client_id,
      redirectUri: REDIRECT,
      verifier: otherResource.verifier,
      resource: 'https://otro.sitio/mcp',
      address: HERE,
    }),
    oauthError('invalid_target'),
  );

  const slow = await signInThrough('dfranco');
  later(CODE_SECONDS + 1);
  await assert.rejects(slow.exchange(), oauthError('invalid_grant'), 'pasado el minuto no sirve');

  const twice = await signInThrough('dfranco');
  const tokens = await twice.exchange();
  const renewed = await service.refreshTokens({ refreshToken: tokens.refresh_token, clientId: twice.client.client_id, address: HERE });
  await assert.rejects(twice.exchange(), oauthError('invalid_grant'));
  assert.equal(await service.oauthGrant(tokens.access_token), undefined, 'el código usado dos veces revoca lo que se emitió con él');
  assert.equal(await service.oauthGrant(renewed.access_token), undefined, 'también lo renovado después');
  const month = clock.toISOString().slice(0, 7);
  const reuse = (await fx.audit.read(month, { tool: 'reuso_detectado', limit: 10 })).records;
  assert.deepEqual(
    reuse.map((line) => [line.user, line.code, line.client]),
    [
      ['dfranco', 'CODE_REUSED', 'oauth'],
      ['dfranco', 'CODE_REUSED', 'oauth'],
    ],
    'el del verificador equivocado presentado de nuevo, y el usado dos veces',
  );
});

test('la solicitud: un cliente o una vuelta desconocidos se quedan en el servidor; lo demás vuelve al cliente con el error y el emisor', async () => {
  const client = await register();
  const { challenge } = pkce();
  const good = {
    client_id: client.client_id,
    redirect_uri: REDIRECT,
    response_type: 'code',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state: 'xyz',
  };

  await assert.rejects(service.startAuthorization({ ...good, client_id: 'kbcl_nadie' }), oauthError('invalid_client', false));
  await assert.rejects(service.startAuthorization({ ...good, client_id: undefined }), oauthError('invalid_client', false));
  await assert.rejects(service.startAuthorization({ ...good, redirect_uri: 'http://localhost:53682/otra' }), oauthError('invalid_request', false));
  await assert.rejects(service.startAuthorization({ ...good, redirect_uri: 'https://otro.sitio/callback' }), oauthError('invalid_request', false));
  assert.ok(await service.startAuthorization({ ...good, redirect_uri: 'http://localhost:61000/callback' }), 'en este equipo, cualquier puerto (RFC 8252)');
  assert.ok(await service.startAuthorization({ ...good, redirect_uri: undefined }), 'con una sola vuelta registrada, puede omitirla');
  assert.ok(await service.startAuthorization({ ...good, resource: `${RESOURCE}/` }), 'el recurso con barra final es el mismo');

  const cases: Array<[Record<string, string | undefined>, string]> = [
    [{ response_type: 'token' }, 'unsupported_response_type'],
    [{ code_challenge: undefined }, 'invalid_request'],
    [{ code_challenge_method: 'plain' }, 'invalid_request'],
    [{ code_challenge: 'corto' }, 'invalid_request'],
    [{ state: 'x'.repeat(513) }, 'invalid_request'],
    [{ resource: 'https://10.10.80.68:8787/mcp' }, 'invalid_target'],
  ];
  for (const [change, error] of cases) {
    await assert.rejects(service.startAuthorization({ ...good, ...change }), (thrown: unknown) => {
      assert.ok(thrown instanceof OAuthFailure && thrown.error === error, `${JSON.stringify(change)}: ${String(thrown)}`);
      const back = new URL(thrown.redirect!);
      assert.equal(`${back.origin}${back.pathname}`, 'http://localhost:53682/callback');
      assert.deepEqual([back.searchParams.get('error'), back.searchParams.get('iss')], [error, ISSUER]);
      if (change.state === undefined) assert.equal(back.searchParams.get('state'), 'xyz');
      return true;
    });
  }

  const cancelled = await service.startAuthorization(good);
  const denied = new URL((await service.denyAuthorization(cancelled.solicitud)).redirect);
  assert.deepEqual([denied.searchParams.get('error'), denied.searchParams.get('state'), denied.searchParams.get('iss')], ['access_denied', 'xyz', ISSUER]);
  await assert.rejects(service.denyAuthorization(cancelled.solicitud), rejectsWith('NOT_FOUND'));
  await assert.rejects(service.authorize({ solicitud: cancelled.solicitud, user: 'dfranco', password: PASSWORD, address: HERE }), rejectsWith('NOT_FOUND'));

  const waited = await service.startAuthorization(good);
  later(AUTHORIZATION_MINUTES * 60);
  await assert.rejects(
    service.authorize({ solicitud: waited.solicitud, user: 'dfranco', password: PASSWORD, address: HERE }),
    rejectsWith('NOT_FOUND', /venció/),
  );
});

test('la renovación rota; dos sesiones que renuevan a la vez caben en la gracia; pasada, el reuso corta la familia', async () => {
  const tokens = await connect('dfranco');
  await assert.rejects(
    service.refreshTokens({ refreshToken: tokens.refresh_token, clientId: (await register()).client_id, address: HERE }),
    oauthError('invalid_grant'),
  );
  await assert.rejects(
    service.refreshTokens({ refreshToken: tokens.refresh_token, clientId: tokens.clientId, resource: 'https://otro.sitio/mcp', address: HERE }),
    oauthError('invalid_target'),
  );
  await assert.rejects(service.refreshTokens({ refreshToken: tokens.access_token, clientId: tokens.clientId, address: HERE }), oauthError('invalid_grant'));

  const first = await service.refreshTokens({ refreshToken: tokens.refresh_token, clientId: tokens.clientId, resource: RESOURCE, address: HERE });
  assert.notEqual(first.refresh_token, tokens.refresh_token);
  assert.equal((await service.oauthGrant(first.access_token))?.usuario.user, 'dfranco');
  later(REFRESH_GRACE_SECONDS - 1);
  const second = await service.refreshTokens({ refreshToken: tokens.refresh_token, clientId: tokens.clientId, address: HERE });
  assert.ok(await service.oauthGrant(second.access_token), 'otra sesión con el mismo token, dentro de la gracia, recibe su par');
  assert.ok(await service.oauthGrant(first.access_token), 'sin cortar la de la primera');

  later(2);
  await assert.rejects(service.refreshTokens({ refreshToken: tokens.refresh_token, clientId: tokens.clientId, address: HERE }), oauthError('invalid_grant'));
  for (const issued of [tokens, first, second])
    assert.equal(await service.oauthGrant(issued.access_token), undefined, 'pasada la gracia, el reuso corta toda la familia');
  await assert.rejects(service.refreshTokens({ refreshToken: second.refresh_token, clientId: tokens.clientId, address: HERE }), oauthError('invalid_grant'));

  const other = await connect('dfranco');
  assert.ok(await service.oauthGrant(other.access_token), 'otra conexión es otra familia');
  const month = clock.toISOString().slice(0, 7);
  assert.equal((await fx.audit.read(month, { tool: 'reuso_detectado', limit: 10 })).records.length, 1);
  assert.equal((await fx.audit.read(month, { tool: 'renovar_token_oauth', limit: 10 })).records.length, 2);
});

test('con contraseña temporal o sin el segundo factor que exige su rol no se autoriza; con el factor pide el código', async () => {
  const { contrasena: temporal } = await service.setTemporaryPassword(ADMIN, 'dfranco', HERE);
  await assert.rejects(
    signInThrough('dfranco', { password: temporal }),
    rejectsWith('FORBIDDEN', /temporal: entre al panel con ella, elija la suya en «Mi cuenta»/),
  );

  await assert.rejects(signInThrough('mcardenas'), rejectsWith('FORBIDDEN', /segundo factor: configúrelo primero en el panel/));
  const reviewer = actor('mcardenas', 'revisor');
  const key = base32Decode((await service.startSecondFactor(reviewer)).clave);
  await service.confirmSecondFactor(reviewer, { codigo: totpAt(key, clock), address: HERE });
  later(30);
  await assert.rejects(signInThrough('mcardenas'), rejectsWith('TOTP_REQUIRED'));
  await assert.rejects(signInThrough('mcardenas', { code: '000000' }), rejectsWith('INVALID_CREDENTIALS', /código/));
  const flow = await signInThrough('mcardenas', { code: totpAt(key, clock) });
  assert.equal((await service.oauthGrant((await flow.exchange()).access_token))?.usuario.role, 'revisor');

  for (let index = 0; index < 5; index++)
    await assert.rejects(signInThrough('dfranco', { password: 'equivocada de nuevo' }), rejectsWith('INVALID_CREDENTIALS'));
  await assert.rejects(signInThrough('dfranco', { password: temporal }), rejectsWith('ACCOUNT_LOCKED'), 'el bloqueo es el mismo que el del panel');
});

test('cambiar o restablecer la contraseña, quitar el factor el administrador o revocar al usuario cierran también Claude Code', async () => {
  const contributor = actor('dfranco', 'contribuidor');
  const assertClosed = async (tokens: IssuedTokens & { clientId: string }, what: string) => {
    assert.equal(await service.oauthGrant(tokens.access_token), undefined, what);
    await assert.rejects(
      service.refreshTokens({ refreshToken: tokens.refresh_token, clientId: tokens.clientId, address: HERE }),
      oauthError('invalid_grant'),
      what,
    );
  };

  let tokens = await connect('dfranco');
  await service.changePassword(contributor, { actual: PASSWORD, nueva: 'otra frase larga y nueva', address: HERE });
  await assertClosed(tokens, 'cambiar la contraseña');
  await accounts.setPassword('dfranco', await hasher.hash(PASSWORD), false, clock);

  tokens = await connect('dfranco');
  await service.setTemporaryPassword(ADMIN, 'dfranco', HERE);
  await assertClosed(tokens, 'una contraseña temporal');
  await accounts.setPassword('dfranco', await hasher.hash(PASSWORD), false, clock);

  tokens = await connect('dfranco');
  await fx.service.createUser(ADMIN, { user: 'jefa', name: 'Jefa de Sistemas', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  const link = new URL((await service.issueReset(actor('jefa', 'admin'), 'dfranco', { withSecondFactor: false })).enlace);
  await service.redeemReset({ code: link.searchParams.get('codigo')!, password: 'la frase del enlace nuevo', address: HERE });
  await assertClosed(tokens, 'usar el enlace del administrador');
  await accounts.setPassword('dfranco', await hasher.hash(PASSWORD), false, clock);

  const reviewer = actor('mcardenas', 'revisor');
  const key = base32Decode((await service.startSecondFactor(reviewer)).clave);
  await service.confirmSecondFactor(reviewer, { codigo: totpAt(key, clock), address: HERE });
  later(30);
  const flow = await signInThrough('mcardenas', { code: totpAt(key, clock) });
  tokens = { ...(await flow.exchange()), clientId: flow.client.client_id };
  await service.removeSecondFactor(ADMIN, 'mcardenas', { address: HERE });
  await assertClosed(tokens, 'el administrador quita el segundo factor (teléfono perdido)');

  tokens = await connect('dfranco');
  await service.revokeUser(ADMIN, 'dfranco');
  await assertClosed(tokens, 'revocar al usuario');
});

test('devolver un token (RFC 7009): el de acceso solo; el de renovación con toda su familia; la respuesta no dice nada', async () => {
  const tokens = await connect('dfranco');
  await service.revokeOAuthToken({ token: tokens.access_token, address: HERE });
  assert.equal(await service.oauthGrant(tokens.access_token), undefined);
  const renewed = await service.refreshTokens({ refreshToken: tokens.refresh_token, clientId: tokens.clientId, address: HERE });
  await service.revokeOAuthToken({ token: renewed.refresh_token, address: HERE });
  assert.equal(await service.oauthGrant(renewed.access_token), undefined, 'con el de renovación cae su familia');
  for (const token of ['kba_no-existe', 'cualquier cosa', renewed.refresh_token]) await service.revokeOAuthToken({ token, address: HERE });
});

test('la auditoría registra cada paso de OAuth sin códigos, tokens ni contraseñas', async () => {
  const flow = await signInThrough('dfranco');
  const tokens = await flow.exchange();
  const renewed = await service.refreshTokens({ refreshToken: tokens.refresh_token, clientId: flow.client.client_id, address: HERE });
  await service.revokeOAuthToken({ token: renewed.refresh_token, address: HERE });
  await assert.rejects(signInThrough('dfranco', { password: 'la equivocada larga' }));

  const month = clock.toISOString().slice(0, 7);
  const records = (await fx.audit.read(month, { client: 'oauth', limit: 100 })).records;
  assert.deepEqual(
    records.map((line) => [line.tool, line.result, line.user, line.code ?? '']).sort(),
    [
      ['autorizar_cliente', 'error', 'dfranco', 'INVALID_CREDENTIALS'],
      ['autorizar_cliente', 'ok', 'dfranco', ''],
      ['emitir_token_oauth', 'ok', 'dfranco', ''],
      ['registrar_cliente', 'ok', 'desconocido', ''],
      ['registrar_cliente', 'ok', 'desconocido', ''],
      ['renovar_token_oauth', 'ok', 'dfranco', ''],
      ['revocar_token_oauth', 'ok', 'dfranco', ''],
    ].sort(),
  );
  const lines = JSON.stringify(records);
  for (const secret of [
    flow.code,
    flow.verifier,
    tokens.access_token,
    tokens.refresh_token,
    renewed.access_token,
    renewed.refresh_token,
    PASSWORD,
    'la equivocada larga',
  ]) {
    assert.ok(!lines.includes(secret), 'ningún secreto llega a la auditoría');
  }
  assert.ok(lines.includes(flow.client.client_id), 'el registro nombra al cliente');
});

test('el administrador lista, registra a mano y quita clientes; quitar uno corta ya sus tokens; nadie más puede', async () => {
  const tokens = await connect('dfranco');
  later(60);
  const manual = await service.registerManualOAuthClient(ADMIN, { name: '  Claude Code de dfranco  ', port: 8080 });
  assert.match(manual.client_id, /^kbcl_[\w-]{22}$/);
  assert.deepEqual([manual.nombre, manual.vuelta], ['Claude Code de dfranco', 'http://localhost:8080/callback']);
  assert.equal(manual.comando, `claude mcp add --transport http --client-id ${manual.client_id} --callback-port 8080 kb ${RESOURCE}`);

  const listed = await service.listOAuthClients(ADMIN);
  assert.deepEqual(
    listed.map((client) => [client.client_id, client.origen, client.vueltas]),
    [
      [tokens.clientId, 'dinamico', [REDIRECT]],
      [manual.client_id, 'manual', ['http://localhost:8080/callback']],
    ],
  );
  assert.ok(listed[0]!.ultimo_uso, 'el que emitió tokens tiene uso');

  // The manual client signs in like any other, on any loopback port of its path (RFC 8252 §7.3).
  const { challenge } = pkce();
  const request = await service.startAuthorization({
    client_id: manual.client_id,
    redirect_uri: 'http://localhost:8080/callback',
    response_type: 'code',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    resource: RESOURCE,
  });
  assert.match(request.cliente, /Claude Code de dfranco/);

  for (const [input, pattern] of [
    [{ name: ' ', port: 8080 }, /nombre/],
    [{ name: 'x', port: 80 }, /de 1024 a 65535/],
    [{ name: 'x', port: 70_000 }, /de 1024 a 65535/],
    [{ name: 'x', port: 8080.5 }, /de 1024 a 65535/],
  ] as const) {
    await assert.rejects(service.registerManualOAuthClient(ADMIN, input), rejectsWith('INVALID_ARGUMENT', pattern));
  }
  const reviewer = actor('mcardenas', 'revisor');
  await assert.rejects(service.listOAuthClients(reviewer), rejectsWith('FORBIDDEN'));
  await assert.rejects(service.registerManualOAuthClient(reviewer, { name: 'x', port: 8080 }), rejectsWith('FORBIDDEN'));
  await assert.rejects(service.removeOAuthClient(reviewer, tokens.clientId), rejectsWith('FORBIDDEN'));

  assert.ok(await service.oauthGrant(tokens.access_token));
  await service.removeOAuthClient(ADMIN, tokens.clientId);
  assert.equal(await service.oauthGrant(tokens.access_token), undefined, 'el acceso se corta ya, no a las 12 horas');
  await assert.rejects(service.refreshTokens({ refreshToken: tokens.refresh_token, clientId: tokens.clientId, address: HERE }), oauthError('invalid_grant'));
  await assert.rejects(service.removeOAuthClient(ADMIN, tokens.clientId), rejectsWith('NOT_FOUND'));
  assert.deepEqual(
    (await service.listOAuthClients(ADMIN)).map((client) => client.client_id),
    [manual.client_id],
  );

  // The month of the service's clock: every audit line follows it.
  const month = clock.toISOString().slice(0, 7);
  for (const [tool, ok] of [
    ['registrar_cliente', 1],
    ['quitar_cliente', 1],
  ] as const) {
    const lines = (await fx.audit.read(month, { tool, limit: 50 })).records.filter((line) => line.user === 'admin' && line.result === 'ok');
    assert.equal(lines.length, ok, tool);
  }
});
