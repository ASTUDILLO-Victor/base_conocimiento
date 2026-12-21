import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { after, before, beforeEach, test } from 'node:test';
import { type Database, openDatabase, toSqlDate } from '../src/access/db.ts';
import { MysqlAccounts, PASSWORD_HISTORY, type SessionScope } from '../src/access/mysql-accounts.ts';
import { MysqlUserBackend } from '../src/access/mysql-users.ts';
import { PasswordHasher } from '../src/access/passwords.ts';
import { type NewUser, UserStore } from '../src/access/users.ts';
import { holdTestDatabase, resetTestDatabase, TEST_MYSQL, testDatabase, WITHOUT_MYSQL } from './mysql-helpers.ts';

const FAST = { N: 2 ** 10, r: 8, p: 1, keylen: 64 };
const NOW = new Date('2026-11-13T15:00:00Z');
const later = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);
const sha256 = (token: string) => createHash('sha256').update(token).digest();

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
  return { user, name: `Nombre ${user}`, email: `${user}@viamatica.test`, role: 'revisor', projects: ['ERP'], validDays: 30 };
}

/** The accounts over the test database, with these users created. */
async function accountsWith(...names: string[]): Promise<{ accounts: MysqlAccounts; users: UserStore }> {
  const users = new UserStore(new MysqlUserBackend(db!, 0));
  await users.load();
  for (const name of names) await users.create(person(name), NOW);
  return { accounts: new MysqlAccounts(db!), users };
}

test('la contraseña se guarda con sus parámetros, la anterior pasa al historial, que guarda solo las últimas', { skip: WITHOUT_MYSQL }, async () => {
  const { accounts } = await accountsWith('mcardenas');
  const hasher = new PasswordHasher(4, FAST);
  assert.equal(await accounts.password('mcardenas'), undefined, 'sin contraseña todavía');

  const first = await hasher.hash('la primera de todas');
  await accounts.setPassword('mcardenas', first, true, NOW);
  const stored = await accounts.password('mcardenas');
  assert.deepEqual(stored, { ...first, mustChange: true, created: NOW.toISOString() });
  assert.equal(await hasher.verify('la primera de todas', stored), true);
  assert.deepEqual(await accounts.previousPasswords('mcardenas'), []);

  const passwords = [first];
  for (let index = 2; index <= PASSWORD_HISTORY + 3; index++) {
    passwords.push(await hasher.hash(`la número ${index} de muchas`));
    await accounts.setPassword('mcardenas', passwords.at(-1)!, false, later(index));
  }
  const previous = await accounts.previousPasswords('mcardenas');
  assert.equal(previous.length, PASSWORD_HISTORY);
  assert.deepEqual(previous, passwords.slice(-PASSWORD_HISTORY - 1, -1).reverse(), 'las anteriores, de la más nueva a la más vieja');
  const [kept] = await db!.rows<{ count: number | string }>('SELECT COUNT(*) AS count FROM contrasena_historial');
  assert.equal(Number(kept?.count), PASSWORD_HISTORY, 'las más viejas se borran de la tabla');
  assert.equal((await accounts.password('mcardenas'))?.mustChange, false);

  const rehashed = await new PasswordHasher(4, { ...FAST, N: 2 ** 11 }).hash('la número 8 de muchas');
  await accounts.rehashPassword('mcardenas', rehashed);
  assert.deepEqual((await accounts.password('mcardenas'))?.params, rehashed.params);
  assert.equal((await accounts.previousPasswords('mcardenas')).length, PASSWORD_HISTORY, 'recalcular no suma al historial');
});

test('un usuario revocado no tiene contraseña que valga ni se le puede poner una', { skip: WITHOUT_MYSQL }, async () => {
  const { accounts, users } = await accountsWith('dcrespo');
  const hasher = new PasswordHasher(4, FAST);
  await accounts.setPassword('dcrespo', await hasher.hash('una contraseña buena'), false, NOW);
  await users.revoke('dcrespo');
  assert.equal(await accounts.password('dcrespo'), undefined);
  await assert.rejects(accounts.setPassword('dcrespo', await hasher.hash('otra contraseña buena'), false, NOW), /no hay un usuario activo dcrespo/);
  await assert.rejects(accounts.setPassword('nadie', await hasher.hash('otra contraseña buena'), false, NOW), /no hay un usuario activo nadie/);
});

test('los fallos se cuentan por nombre desde el último éxito o desbloqueo, y por dirección en una ventana', { skip: WITHOUT_MYSQL }, async () => {
  const { accounts } = await accountsWith('jagurto');
  const attempt = (user: string, success: boolean, minute: number, address = '10.10.80.68') =>
    accounts.recordAttempt({ user, address, channel: 'panel', factor: 'contrasena', success }, later(minute));
  await attempt('jagurto', false, 0);
  await attempt('jagurto', true, 1);
  await attempt('JAgurto ', false, 2);
  await attempt('jagurto', false, 3, '10.10.80.70');
  await attempt('no-existe', false, 4);
  assert.deepEqual(
    await accounts.failuresOf('jagurto'),
    [
      { at: later(3), address: '10.10.80.70' },
      { at: later(2), address: '10.10.80.68' },
    ],
    'después del éxito, sin importar mayúsculas, cada uno con su dirección (SC-2026-016)',
  );
  assert.deepEqual(await accounts.failuresOf('no-existe'), [{ at: later(4), address: '10.10.80.68' }], 'un nombre sin cuenta también se cuenta');
  assert.equal(await accounts.failuresFrom('10.10.80.68', later(0)), 3);
  assert.equal(await accounts.failuresFrom('10.10.80.68', later(2)), 2);

  await accounts.unlock('jagurto', 'cli', later(5));
  assert.deepEqual(await accounts.failuresOf('jagurto'), [], 'el desbloqueo empieza la cuenta de nuevo');
});

test('la purga borra los intentos, las sesiones y los enlaces viejos, conserva lo reciente y los fallos que sostienen un bloqueo, y nunca un token personal (SC-2026-041)', {
  skip: WITHOUT_MYSQL,
}, async () => {
  const { accounts } = await accountsWith('jagurto', 'rita', 'vastudillo');
  const ago = (days: number) => new Date(NOW.getTime() - days * 86_400_000);
  const attempt = (user: string, success: boolean, at: Date) =>
    accounts.recordAttempt({ user, address: '10.10.80.68', channel: 'panel', factor: 'contrasena', success }, at);
  await attempt('jagurto', false, ago(200));
  await attempt('jagurto', true, ago(150));
  await attempt('jagurto', false, ago(5));
  // Rita failed long ago and never got in since: those failures hold her lock, however old.
  await attempt('rita', true, ago(300));
  await attempt('rita', false, ago(120));
  await attempt('rita', false, ago(110));
  // A name that is no account (its mark): the old goes, whatever streak it has.
  await attempt('#0a1b', false, ago(100));
  await attempt('#0a1b', false, ago(1));

  const session = (token: string, expires: Date) =>
    accounts.createSession({ user: 'jagurto', tokenHash: sha256(token), expires, address: '127.0.0.1', scope: '' }, ago(200));
  await session('kbp_vencida', ago(100));
  await session('kbp_vigente', later(480));
  await session('kbp_cerrada_hace_tiempo', later(480));
  await accounts.revokeSession(sha256('kbp_cerrada_hace_tiempo'), ago(95));
  await session('kbp_cerrada_ayer', later(480));
  await accounts.revokeSession(sha256('kbp_cerrada_ayer'), ago(1));
  // The personal token of Rita, expired long ago: it is never purged.
  await db!.run("UPDATE token t JOIN usuario u ON u.id = t.usuario_id SET t.expira_en = ? WHERE u.nombre_usuario = 'rita' AND t.tipo = 'personal'", [
    toSqlDate(ago(400)),
  ]);

  const reset = (code: string, issued: Date, expires: Date) =>
    accounts.createReset({ user: 'rita', hash: sha256(code), issuedBy: 'vastudillo', withSecondFactor: false, expires }, issued);
  await reset('viejo', ago(45), ago(44));
  await reset('reciente', ago(10), ago(9));

  const purged = await accounts.purge({ attempts: ago(90), tokens: ago(90), resets: ago(30) });
  assert.deepEqual(purged, { intentos: 4, tokens: 2, restablecimientos: 1 });
  assert.deepEqual(await accounts.failuresOf('jagurto'), [{ at: ago(5), address: '10.10.80.68' }]);
  assert.deepEqual(
    await accounts.failuresOf('rita'),
    [
      { at: ago(110), address: '10.10.80.68' },
      { at: ago(120), address: '10.10.80.68' },
    ],
    'el bloqueo por intentos no cambia',
  );
  assert.deepEqual(await accounts.failuresOf('#0a1b'), [{ at: ago(1), address: '10.10.80.68' }]);
  const tokens = await db!.rows<{ tipo: string; n: number | string }>(
    "SELECT t.tipo, COUNT(*) AS n FROM token t JOIN usuario u ON u.id = t.usuario_id WHERE u.nombre_usuario IN ('jagurto', 'rita') GROUP BY t.tipo ORDER BY t.tipo",
  );
  assert.deepEqual(
    tokens.map((row) => [row.tipo, Number(row.n)]),
    [
      ['personal', 2],
      ['panel', 2],
    ],
    'los dos tokens personales siguen; de las sesiones, la vigente y la cerrada ayer',
  );
  const [left] = await db!.rows<{ n: number | string }>('SELECT COUNT(*) AS n FROM restablecimiento');
  assert.equal(Number(left?.n), 1, 'queda el enlace reciente');
  assert.deepEqual(
    await accounts.purge({ attempts: ago(90), tokens: ago(90), resets: ago(30) }),
    { intentos: 0, tokens: 0, restablecimientos: 0 },
    'otra vez, nada',
  );
});

test('una sesión del panel vale hasta que vence, se cierra o se revoca el usuario; se pueden cerrar todas menos una', { skip: WITHOUT_MYSQL }, async () => {
  const { accounts, users } = await accountsWith('vastudillo', 'mcardenas');
  const open = (user: string, token: string, minutes = 480, scope: SessionScope = '') =>
    accounts.createSession({ user, tokenHash: sha256(token), expires: later(minutes), address: '127.0.0.1', scope }, NOW);
  await open('vastudillo', 'kbp_uno');
  await open('vastudillo', 'kbp_dos', 480, 'cambiar_contrasena');
  await open('vastudillo', 'kbp_tres');
  await open('mcardenas', 'kbp_cuatro', 10);

  assert.deepEqual(await accounts.session(sha256('kbp_uno'), NOW), { user: 'vastudillo', expires: later(480).toISOString(), scope: '' });
  assert.equal((await accounts.session(sha256('kbp_dos'), NOW))?.scope, 'cambiar_contrasena');
  await open('mcardenas', 'kbp_enrolar', 480, 'configurar_segundo_factor');
  assert.equal((await accounts.session(sha256('kbp_enrolar'), NOW))?.scope, 'configurar_segundo_factor');
  assert.equal(await accounts.session(sha256('kbp_inventado'), NOW), undefined);
  assert.equal(await accounts.session(sha256('kbp_cuatro'), later(10)), undefined, 'vencida');
  // The owner's open sessions in «Mi cuenta» (SC-2026-026): its own, open and not expired, the hash only in hex.
  const hex = (token: string) => sha256(token).toString('hex');
  const mine = await accounts.openSessions('vastudillo', NOW);
  assert.deepEqual(mine.map((one) => one.session).sort(), ['kbp_uno', 'kbp_dos', 'kbp_tres'].map(hex).sort());
  assert.deepEqual([mine[0]?.address, mine[0]?.opened, mine[0]?.expires], ['127.0.0.1', NOW.toISOString(), later(480).toISOString()]);
  assert.deepEqual(
    (await accounts.openSessions('mcardenas', later(10))).map((one) => one.session),
    [hex('kbp_enrolar')],
    'sin la vencida',
  );

  assert.equal(await accounts.revokeSession(sha256('kbp_uno'), NOW), true);
  assert.equal(await accounts.revokeSession(sha256('kbp_uno'), NOW), false, 'ya estaba cerrada');
  assert.equal(await accounts.session(sha256('kbp_uno'), NOW), undefined);

  assert.equal(await accounts.revokeSessions('vastudillo', NOW, sha256('kbp_tres')), 1, 'solo la de cambiar contraseña');
  assert.equal(await accounts.session(sha256('kbp_dos'), NOW), undefined);
  assert.equal((await accounts.session(sha256('kbp_tres'), NOW))?.user, 'vastudillo', 'la que se exceptúa sigue');

  await users.revoke('vastudillo');
  assert.equal(await accounts.session(sha256('kbp_tres'), NOW), undefined, 'revocar al usuario cierra sus sesiones');

  await open('mcardenas', 'kbp_seis');
  await db!.run("UPDATE usuario SET activo = 0 WHERE nombre_usuario = 'mcardenas'");
  assert.equal(await accounts.session(sha256('kbp_seis'), NOW), undefined, 'un usuario desactivado a mano en la base tampoco entra');
  await assert.rejects(open('vastudillo', 'kbp_cinco'), /no hay un usuario activo vastudillo/);
});

test('el segundo factor se configura, se confirma con sus códigos de respaldo, no repite un código y se quita entero', { skip: WITHOUT_MYSQL }, async () => {
  const { accounts, users } = await accountsWith('jagurto', 'rita');
  const sealed = (byte: number) => ({ ciphertext: Buffer.alloc(20, byte), iv: Buffer.alloc(12, byte), tag: Buffer.alloc(16, byte) });
  const mac = (code: string) => sha256(code);
  assert.equal(await accounts.secondFactor('jagurto'), undefined);

  await accounts.startSecondFactor('jagurto', sealed(1), NOW);
  await accounts.startSecondFactor('jagurto', sealed(2), NOW);
  assert.deepEqual(await accounts.secondFactor('jagurto'), { sealed: sealed(2), confirmed: null, lastStep: null }, 'uno sin confirmar se reemplaza');
  assert.equal(await accounts.useStep('jagurto', 100), false, 'sin confirmar no cuenta');

  await accounts.confirmSecondFactor('jagurto', 100, [mac('aaaa-bbbb'), mac('cccc-dddd')], later(1));
  assert.deepEqual(await accounts.secondFactor('jagurto'), { sealed: sealed(2), confirmed: later(1).toISOString(), lastStep: 100 });
  await assert.rejects(accounts.startSecondFactor('jagurto', sealed(3), NOW), /jagurto ya tiene un segundo factor: quítelo antes de configurar otro/);
  await assert.rejects(accounts.confirmSecondFactor('jagurto', 101, [], NOW), /jagurto no tiene un segundo factor por confirmar/);

  assert.equal(await accounts.useStep('jagurto', 100), false, 'el código con el que se confirmó ya está usado');
  assert.equal(await accounts.useStep('jagurto', 101), true);
  assert.equal(await accounts.useStep('jagurto', 101), false, 'el mismo código no vale dos veces');
  assert.equal(await accounts.useStep('rita', 101), false, 'sin segundo factor no hay paso que usar');

  assert.equal(await accounts.backupCodesLeft('jagurto'), 2);
  assert.equal(await accounts.useBackupCode('jagurto', mac('aaaa-bbbb'), NOW), true);
  assert.equal(await accounts.useBackupCode('jagurto', mac('aaaa-bbbb'), NOW), false, 'un código de respaldo sirve una vez');
  assert.equal(await accounts.useBackupCode('rita', mac('cccc-dddd'), NOW), false, 'ni sirve para otra cuenta');
  assert.equal(await accounts.backupCodesLeft('jagurto'), 1);
  await accounts.renewBackupCodes('jagurto', [mac('eeee-ffff'), mac('gggg-hhhh'), mac('iiii-jjjj')], NOW);
  assert.equal(await accounts.backupCodesLeft('jagurto'), 3);
  assert.equal(await accounts.useBackupCode('jagurto', mac('cccc-dddd'), NOW), false, 'los anteriores dejan de valer');

  assert.equal(await accounts.removeSecondFactor('jagurto'), true);
  assert.equal(await accounts.secondFactor('jagurto'), undefined);
  assert.equal(await accounts.backupCodesLeft('jagurto'), 0, 'con sus códigos de respaldo');
  assert.equal(await accounts.removeSecondFactor('jagurto'), false);

  await accounts.startSecondFactor('rita', sealed(4), NOW);
  await users.revoke('rita');
  assert.equal(await accounts.secondFactor('rita'), undefined, 'el de un usuario revocado no cuenta');
});

test('un enlace para restablecer vale una vez y hasta que vence; uno nuevo anula los anteriores; el de un revocado no vale', {
  skip: WITHOUT_MYSQL,
}, async () => {
  const { accounts, users } = await accountsWith('vastudillo', 'jagurto', 'rita');
  const issue = (user: string, code: string, withSecondFactor = false, expires = later(24 * 60)) =>
    accounts.createReset({ user, hash: sha256(code), issuedBy: 'vastudillo', withSecondFactor, expires }, NOW);

  await issue('jagurto', 'primero', true);
  assert.deepEqual(await accounts.reset(sha256('primero'), later(1)), { user: 'jagurto', withSecondFactor: true });
  assert.equal(await accounts.reset(sha256('otro'), later(1)), undefined);
  assert.equal(await accounts.reset(sha256('primero'), later(24 * 60)), undefined, 'vencido');
  assert.equal(await accounts.useReset(sha256('primero'), later(24 * 60)), false, 'vencido, no se gasta');

  await issue('jagurto', 'segundo');
  assert.equal(await accounts.reset(sha256('primero'), later(1)), undefined, 'el nuevo anula el anterior sin usar');
  const both = await Promise.all([accounts.useReset(sha256('segundo'), later(2)), accounts.useReset(sha256('segundo'), later(2))]);
  assert.deepEqual(both.sort(), [false, true], 'dos pedidos con el mismo enlace: solo uno pasa');
  assert.equal(await accounts.reset(sha256('segundo'), later(3)), undefined, 'usado');

  await issue('rita', 'de-rita');
  await users.revoke('rita');
  assert.equal(await accounts.reset(sha256('de-rita'), later(1)), undefined, 'de un usuario revocado');
  assert.equal(await accounts.useReset(sha256('de-rita'), later(1)), false);
  await assert.rejects(issue('rita', 'otro-de-rita'), /no hay un usuario activo rita/);
  await assert.rejects(
    accounts.createReset({ user: 'jagurto', hash: sha256('x'), issuedBy: 'rita', withSecondFactor: false, expires: later(60) }, NOW),
    /no hay un usuario activo rita/,
  );
});
