import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { after, before, beforeEach, test } from 'node:test';
import { type Database, openDatabase } from '../src/access/db.ts';
import { MysqlOAuth, type NewTokens, type NextTokens } from '../src/access/mysql-oauth.ts';
import { MysqlUserBackend } from '../src/access/mysql-users.ts';
import { type NewUser, UserStore } from '../src/access/users.ts';
import { holdTestDatabase, resetTestDatabase, TEST_MYSQL, testDatabase, WITHOUT_MYSQL } from './mysql-helpers.ts';

const NOW = new Date('2026-11-17T15:00:00Z');
const later = (seconds: number) => new Date(NOW.getTime() + seconds * 1000);
const sha256 = (value: string) => createHash('sha256').update(value).digest();
const RESOURCE = 'https://kb.test:8787/mcp';
const REDIRECT = 'http://localhost:53682/callback';

let db: Database | undefined;
let release: (() => Promise<void>) | undefined;

before(async () => {
  if (!TEST_MYSQL) return;
  release = await holdTestDatabase();
  const { config, password } = testDatabase();
  db = openDatabase(config, password);
});

beforeEach(async () => {
  if (TEST_MYSQL) await resetTestDatabase();
});

after(async () => {
  await db?.close();
  await release?.();
});

function person(user: string): NewUser {
  return { user, name: `Nombre ${user}`, email: `${user}@viamatica.test`, role: 'contribuidor', projects: ['ERP'], validDays: 30 };
}

/** The OAuth tables over the test database, with these users and one client that registered itself. */
async function oauthWith(...names: string[]): Promise<{ oauth: MysqlOAuth; users: UserStore }> {
  const users = new UserStore(new MysqlUserBackend(db!, 0));
  await users.load();
  for (const name of names) await users.create(person(name), NOW);
  const oauth = new MysqlOAuth(db!);
  await oauth.createClient(
    { id: 'kbcl_uno', name: 'Claude Code', origin: 'dinamico', metadata: { client_name: 'Claude Code' }, redirectUris: [REDIRECT] },
    NOW,
  );
  return { oauth, users };
}

function pair(name: string, at = NOW, address = '10.10.80.68'): NextTokens {
  return {
    access: { hash: sha256(`acceso-${name}`), expires: new Date(at.getTime() + 12 * 3_600_000) },
    refresh: { hash: sha256(`refresco-${name}`), expires: new Date(at.getTime() + 30 * 86_400_000) },
    address,
  };
}

function tokens(user: string, name: string, family: string, authorization: string | null = null): NewTokens {
  return { ...pair(name), user, clientId: 'kbcl_uno', resource: RESOURCE, authorization, family };
}

/** A request answered by `user`, with the code `code`: what the token endpoint finds. */
async function grantedRequest(oauth: MysqlOAuth, id: string, user: string, code: string, at = NOW): Promise<void> {
  await oauth.createAuthorization(
    {
      id,
      clientId: 'kbcl_uno',
      redirectUri: REDIRECT,
      state: 'abc',
      codeChallenge: 'c'.repeat(43),
      resource: RESOURCE,
      expires: new Date(at.getTime() + 600_000),
    },
    at,
  );
  assert.equal(await oauth.grantAuthorization(id, user, sha256(code), at), true);
}

test('los clientes: se registran con sus vueltas, se listan, se podan los que nadie usó y quitarlos corta sus tokens', {
  skip: WITHOUT_MYSQL,
}, async () => {
  const { oauth } = await oauthWith('dfranco');
  await oauth.createClient(
    {
      id: 'kbcl_dos',
      name: 'A mano',
      origin: 'manual',
      metadata: { client_name: 'A mano' },
      redirectUris: ['http://localhost:8080/callback', 'http://127.0.0.1:8080/callback'],
    },
    later(60),
  );
  assert.deepEqual(await oauth.client('kbcl_dos'), {
    id: 'kbcl_dos',
    name: 'A mano',
    origin: 'manual',
    metadata: { client_name: 'A mano' },
    redirectUris: ['http://127.0.0.1:8080/callback', 'http://localhost:8080/callback'],
    registered: later(60).toISOString(),
    lastUsed: null,
  });
  assert.equal(await oauth.client('kbcl_nadie'), undefined);
  assert.deepEqual(
    (await oauth.clients()).map((client) => client.id),
    ['kbcl_uno', 'kbcl_dos'],
  );
  assert.equal(await oauth.dynamicClients(), 1);

  await oauth.issueTokens(tokens('dfranco', 'a', 'familia-a'), later(120));
  assert.equal((await oauth.client('kbcl_uno'))?.lastUsed, later(120).toISOString(), 'emitir tokens cuenta como uso');
  assert.equal(await oauth.pruneClients(later(100)), 0, 'usado después del corte: se queda');
  assert.equal(await oauth.pruneClients(later(200)), 1, 'uno que se registró solo y no se usó desde el corte se va');
  assert.equal(await oauth.client('kbcl_uno'), undefined);
  assert.ok(await oauth.client('kbcl_dos'), 'los registrados a mano no se podan');
  assert.ok(await oauth.accessGrant(sha256('acceso-a'), later(300)), 'el acceso ya emitido sigue hasta vencer');
  assert.deepEqual(
    await oauth.rotateRefresh(sha256('refresco-a'), 'kbcl_uno', pair('b'), NOW, later(300)),
    { kind: 'invalid' },
    'sin el cliente no se renueva',
  );
  await oauth.issueTokens({ ...tokens('dfranco', 'c', 'familia-c'), clientId: 'kbcl_dos' }, later(300));
  assert.ok(await oauth.accessGrant(sha256('acceso-c'), later(310)));
  assert.equal(await oauth.removeClient('kbcl_dos', later(320)), true);
  assert.equal(await oauth.accessGrant(sha256('acceso-c'), later(330)), undefined, 'quitado por el administrador, su acceso se corta ya');
  assert.ok(await oauth.accessGrant(sha256('acceso-a'), later(330)), 'y solo el suyo');
  assert.equal(await oauth.removeClient('kbcl_dos'), false);
});

test('una solicitud espera a su persona, se responde una sola vez y el código se gasta una sola vez', { skip: WITHOUT_MYSQL }, async () => {
  const { oauth, users } = await oauthWith('dfranco');
  await oauth.createAuthorization(
    { id: 'sol-1', clientId: 'kbcl_uno', redirectUri: REDIRECT, state: null, codeChallenge: 'c'.repeat(43), resource: RESOURCE, expires: later(600) },
    NOW,
  );
  assert.deepEqual(await oauth.pendingAuthorization('sol-1', later(1)), {
    id: 'sol-1',
    clientId: 'kbcl_uno',
    clientName: 'Claude Code',
    redirectUri: REDIRECT,
    state: null,
    codeChallenge: 'c'.repeat(43),
    resource: RESOURCE,
    expires: later(600).toISOString(),
  });
  assert.equal(await oauth.pendingAuthorization('sol-1', later(600)), undefined, 'vencida');
  assert.equal(await oauth.grantAuthorization('sol-1', 'nadie', sha256('x'), later(1)), false, 'solo para un usuario activo');
  const answers = await Promise.all([
    oauth.grantAuthorization('sol-1', 'dfranco', sha256('k1'), later(1)),
    oauth.grantAuthorization('sol-1', 'dfranco', sha256('k2'), later(1)),
  ]);
  assert.deepEqual(answers.sort(), [false, true], 'dos respuestas a la vez: pasa una');
  assert.equal(await oauth.pendingAuthorization('sol-1', later(2)), undefined, 'respondida ya no espera');
  assert.equal(await oauth.denyAuthorization('sol-1', later(2)), false);

  const spent = [await oauth.spendCode(sha256('k1'), NOW, later(3)), await oauth.spendCode(sha256('k2'), NOW, later(3))];
  assert.deepEqual(spent.map((result) => result.kind).sort(), ['invalid', 'spent'], 'solo existe el código de la respuesta que pasó');
  const code = spent[0]?.kind === 'spent' ? 'k1' : 'k2';
  assert.deepEqual(
    await oauth.spendCode(sha256(code), NOW, later(4)),
    { kind: 'reused', authorization: 'sol-1', user: 'dfranco' },
    'el mismo código otra vez se reconoce',
  );
  assert.deepEqual(await oauth.spendCode(sha256('no-existe'), NOW, later(4)), { kind: 'invalid' });

  await grantedRequest(oauth, 'sol-2', 'dfranco', 'k3');
  const twice = await Promise.all([oauth.spendCode(sha256('k3'), NOW, later(1)), oauth.spendCode(sha256('k3'), NOW, later(1))]);
  assert.deepEqual(twice.map((result) => result.kind).sort(), ['reused', 'spent'], 'dos pedidos con el mismo código a la vez: lo gasta uno');
  assert.deepEqual(
    twice.find((result) => result.kind === 'spent'),
    { kind: 'spent', authorization: 'sol-2', user: 'dfranco', clientId: 'kbcl_uno', redirectUri: REDIRECT, codeChallenge: 'c'.repeat(43), resource: RESOURCE },
  );

  await grantedRequest(oauth, 'sol-3', 'dfranco', 'k4');
  assert.deepEqual(await oauth.spendCode(sha256('k4'), later(1), later(61)), { kind: 'invalid' }, 'emitido antes del corte: vencido');
  assert.equal((await oauth.spendCode(sha256('k4'), NOW, later(62))).kind, 'reused', 'y quedó gastado');

  await grantedRequest(oauth, 'sol-4', 'dfranco', 'k5');
  await users.revoke('dfranco');
  assert.deepEqual(await oauth.spendCode(sha256('k5'), NOW, later(1)), { kind: 'invalid' }, 'de un usuario revocado no sirve');

  await oauth.createAuthorization(
    { id: 'sol-5', clientId: 'kbcl_uno', redirectUri: REDIRECT, state: 's', codeChallenge: 'c'.repeat(43), resource: RESOURCE, expires: later(600) },
    NOW,
  );
  assert.equal(await oauth.denyAuthorization('sol-5', later(1)), true);
  assert.equal(await oauth.pendingAuthorization('sol-5', later(2)), undefined, 'cancelada ya no espera');
  await oauth.createAuthorization(
    { id: 'sol-6', clientId: 'kbcl_uno', redirectUri: REDIRECT, state: null, codeChallenge: 'c'.repeat(43), resource: RESOURCE, expires: later(600) },
    later(2 * 86_400),
  );
  const [left] = await db!.rows<{ count: number | string }>('SELECT COUNT(*) AS count FROM autorizacion');
  assert.equal(Number(left?.count), 1, 'las vencidas hace más de un día se borran al crear otra');
});

test('los tokens: el acceso sirve hasta vencer; la renovación rota, con gracia para dos sesiones; pasada, el reuso corta la familia', {
  skip: WITHOUT_MYSQL,
}, async () => {
  const { oauth } = await oauthWith('dfranco');
  await oauth.issueTokens(tokens('dfranco', 'a', 'familia-a', null), NOW);
  assert.deepEqual(await oauth.accessGrant(sha256('acceso-a'), later(1)), {
    user: 'dfranco',
    clientId: 'kbcl_uno',
    resource: RESOURCE,
    expires: later(12 * 3600).toISOString(),
  });
  assert.equal(await oauth.accessGrant(sha256('refresco-a'), later(1)), undefined, 'el de renovación no es de acceso');
  assert.equal(await oauth.accessGrant(sha256('acceso-a'), later(12 * 3600)), undefined, 'vencido');

  assert.deepEqual(await oauth.rotateRefresh(sha256('refresco-a'), 'kbcl_otro', pair('x'), NOW, later(10)), { kind: 'invalid' }, 'de otro cliente');
  assert.deepEqual(await oauth.rotateRefresh(sha256('acceso-a'), 'kbcl_uno', pair('x'), NOW, later(10)), { kind: 'invalid' }, 'uno de acceso');
  const concurrent = await Promise.all([
    oauth.rotateRefresh(sha256('refresco-a'), 'kbcl_uno', pair('b', later(10)), later(-110), later(10)),
    oauth.rotateRefresh(sha256('refresco-a'), 'kbcl_uno', pair('c', later(10)), later(-110), later(10)),
  ]);
  assert.deepEqual(
    concurrent.map((outcome) => outcome.kind),
    ['rotated', 'rotated'],
    'dos sesiones que renuevan a la vez: cada una recibe su par',
  );
  for (const name of ['b', 'c']) assert.ok(await oauth.accessGrant(sha256(`acceso-${name}`), later(11)));
  const [replaced] = await db!.rows<{ count: number | string }>(
    "SELECT COUNT(*) AS count FROM token WHERE tipo = 'refresco' AND reemplaza_a = (SELECT id FROM (SELECT id FROM token WHERE hash = ?) a)",
    [sha256('refresco-a')],
  );
  assert.equal(Number(replaced?.count), 2, 'los dos nuevos reemplazan al presentado');

  assert.deepEqual(await oauth.rotateRefresh(sha256('refresco-a'), 'kbcl_uno', pair('d', later(200)), later(80), later(200)), {
    kind: 'reused',
    user: 'dfranco',
  });
  for (const name of ['a', 'b', 'c', 'd']) assert.equal(await oauth.accessGrant(sha256(`acceso-${name}`), later(201)), undefined, `familia cortada: ${name}`);
  assert.deepEqual(
    await oauth.rotateRefresh(sha256('refresco-b'), 'kbcl_uno', pair('e'), later(150), later(202)),
    { kind: 'invalid' },
    'una familia cerrada no se reabre',
  );
  assert.deepEqual(await oauth.rotateRefresh(sha256('refresco-a'), 'kbcl_uno', pair('f'), later(150), later(203)), { kind: 'invalid' }, 'ni la acusa de nuevo');
});

test('devolver, revocar por autorización o por usuario, y revocar al usuario: nada de eso deja un token que sirva', { skip: WITHOUT_MYSQL }, async () => {
  const { oauth, users } = await oauthWith('dfranco', 'mcardenas');
  await oauth.issueTokens(tokens('dfranco', 'a', 'familia-a'), NOW);
  assert.equal(await oauth.revokeToken(sha256('acceso-a'), later(1)), 'dfranco');
  assert.equal(await oauth.accessGrant(sha256('acceso-a'), later(2)), undefined);
  assert.equal(await oauth.revokeToken(sha256('acceso-a'), later(2)), undefined, 'ya devuelto');
  assert.equal(
    (await oauth.rotateRefresh(sha256('refresco-a'), 'kbcl_uno', pair('b'), NOW, later(3))).kind,
    'rotated',
    'devolver el de acceso no toca la renovación',
  );
  assert.equal(await oauth.revokeToken(sha256('refresco-b'), later(4)), 'dfranco');
  assert.equal(await oauth.accessGrant(sha256('acceso-b'), later(5)), undefined, 'el de renovación se lleva su familia');

  await grantedRequest(oauth, 'sol-1', 'dfranco', 'k1');
  await oauth.issueTokens(tokens('dfranco', 'c', 'familia-c', 'sol-1'), NOW);
  await oauth.rotateRefresh(sha256('refresco-c'), 'kbcl_uno', pair('d'), NOW, later(1));
  await oauth.issueTokens(tokens('dfranco', 'e', 'familia-e'), NOW);
  assert.equal(await oauth.revokeAuthorization('sol-1', later(2)), 3, 'el acceso c, y el acceso y la renovación d (el refresco c ya había rotado)');
  assert.equal(await oauth.accessGrant(sha256('acceso-d'), later(3)), undefined);
  assert.ok(await oauth.accessGrant(sha256('acceso-e'), later(3)), 'lo que no salió de esa autorización sigue');

  await oauth.issueTokens(tokens('mcardenas', 'f', 'familia-f'), NOW);
  assert.equal(await oauth.revokeUserTokens('dfranco', later(4)), 2);
  assert.equal(await oauth.accessGrant(sha256('acceso-e'), later(5)), undefined);
  assert.ok(await oauth.accessGrant(sha256('acceso-f'), later(5)), 'los de otro usuario siguen');

  // Deactivated by hand in the database, without the kb revoking its tokens: they stop working anyway.
  await db!.run("UPDATE usuario SET activo = 0 WHERE nombre_usuario = 'mcardenas'");
  assert.equal(await oauth.accessGrant(sha256('acceso-f'), later(6)), undefined, 'de un usuario inactivo no sirve, aunque nadie revocó el token');
  assert.deepEqual(await oauth.rotateRefresh(sha256('refresco-f'), 'kbcl_uno', pair('g'), NOW, later(6)), { kind: 'invalid' });
  await assert.rejects(oauth.issueTokens(tokens('mcardenas', 'h', 'familia-h'), later(7)), /no hay un usuario activo mcardenas/);

  await oauth.issueTokens(tokens('dfranco', 'i', 'familia-i'), later(8));
  await users.revoke('dfranco');
  assert.equal(await oauth.accessGrant(sha256('acceso-i'), later(9)), undefined, 'revocar al usuario por la kb revoca sus tokens');
});
