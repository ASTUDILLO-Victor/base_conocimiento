import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { PasswordHasher } from '../src/access/passwords.ts';
import { KbError } from '../src/service/errors.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';
import { MemoryAccounts } from './memory-accounts.ts';

const FAST = { N: 2 ** 10, r: 8, p: 1, keylen: 64 };
const HERE = '10.10.80.68';

let fx: Fixture;
let accounts: MemoryAccounts;
let service: KnowledgeService;
let clock: Date;

const later = (seconds: number) => {
  clock = new Date(clock.getTime() + seconds * 1000);
};

/** The service of the fixture with the accounts in memory, the test's clock and cheap password hashes. */
async function withAccounts(hasher = new PasswordHasher(4, FAST)): Promise<KnowledgeService> {
  return openService(fx, { accounts, passwords: hasher, now: () => clock });
}

function rejectsWith(code: string, pattern?: RegExp) {
  return (error: unknown) => {
    assert.ok(error instanceof KbError, String(error));
    assert.equal(error.code, code, error.message);
    if (pattern) assert.match(error.message, pattern);
    return true;
  };
}

beforeEach(async () => {
  fx = await createFixture();
  clock = new Date('2026-11-13T15:00:00Z');
  for (const [user, role] of [
    ['mcardenas', 'revisor'],
    ['jagurto', 'lector'],
  ] as const) {
    await fx.service.createUser(ADMIN, { user, name: `Nombre ${user}`, email: `${user}@test.local`, role, projects: ['ERP'], validDays: 30 });
  }
  accounts = new MemoryAccounts((user) => fx.users.list().some((record) => record.user === user && record.active));
  service = await withAccounts();
});

afterEach(async () => {
  await fx.cleanup();
});

test('sin la base de cuentas no hay contraseñas ni sesiones del panel', async () => {
  await assert.rejects(fx.service.setTemporaryPassword(ADMIN, 'mcardenas', 'cli'), rejectsWith('NOT_CONFIGURED', /solo con las cuentas en la base de datos/));
  await assert.rejects(fx.service.signIn({ user: 'mcardenas', password: 'lo que sea de largo', address: HERE }), rejectsWith('NOT_CONFIGURED'));
  assert.equal(await fx.service.panelSession('kbp_cualquiera'), undefined);
});

test('con la contraseña temporal la sesión solo sirve para cambiarla; al cambiarla se cierran las demás y se abre una completa', async () => {
  await assert.rejects(service.setTemporaryPassword(actor('mcardenas', 'revisor'), 'jagurto', HERE), rejectsWith('FORBIDDEN'));
  const { contrasena: temporal } = await service.setTemporaryPassword(ADMIN, 'mcardenas', HERE);
  assert.deepEqual(await service.accountStatus(ADMIN, 'mcardenas'), { usuario: 'mcardenas', contrasena: 'temporal', fallos: 0 });

  await assert.rejects(
    service.signIn({ user: 'mcardenas', password: 'otra cosa larga', address: HERE }),
    rejectsWith('INVALID_CREDENTIALS', /^Usuario o contraseña incorrectos$/),
  );
  const first = await service.signIn({ user: ' MCardenas', password: temporal, address: HERE });
  assert.match(first.token, /^kbp_[\w-]{43}$/);
  assert.deepEqual([first.debe_cambiar, first.vence, first.usuario.user], [true, new Date(clock.getTime() + 8 * 3_600_000).toISOString(), 'mcardenas']);
  assert.equal((await service.panelSession(first.token))?.scope, 'cambiar_contrasena');
  const other = await service.signIn({ user: 'mcardenas', password: temporal, address: '10.10.80.70' });

  const me = actor('mcardenas', 'revisor');
  await assert.rejects(service.changePassword(me, { actual: temporal, nueva: 'corta', address: HERE }), (error: unknown) => {
    assert.ok(error instanceof KbError && error.code === 'INVALID_ARGUMENT');
    assert.deepEqual(error.details, { problemas: [{ campo: 'nueva', mensaje: 'La contraseña debe tener al menos 12 caracteres' }] });
    return true;
  });
  await assert.rejects(
    service.changePassword(me, { actual: temporal, nueva: temporal, address: HERE }),
    rejectsWith('INVALID_ARGUMENT', /una de las últimas que usó/),
  );
  await assert.rejects(
    service.changePassword(me, { actual: 'no es la actual', nueva: 'una frase nueva y larga', address: HERE }),
    rejectsWith('INVALID_CREDENTIALS', /actual no es correcta/),
  );
  assert.equal((await service.accountStatus(me, 'mcardenas')).fallos, 1, 'una contraseña actual equivocada cuenta como fallo');
  for (let index = 0; index < 4; index++) {
    await assert.rejects(
      service.changePassword(me, { actual: `tampoco es ${index}`, nueva: 'una frase nueva y larga', address: HERE }),
      /actual no es correcta/,
    );
  }
  await assert.rejects(
    service.changePassword(me, { actual: temporal, nueva: 'una frase nueva y larga', address: HERE }),
    rejectsWith('ACCOUNT_LOCKED'),
    'una sesión abierta no sirve para adivinar la contraseña',
  );
  later(61);

  const changed = await service.changePassword(me, { actual: temporal, nueva: 'una frase nueva y larga', address: HERE });
  assert.equal(changed.debe_cambiar, false);
  assert.equal(await service.panelSession(first.token), undefined, 'la sesión con la que se cambió se cierra');
  assert.equal(await service.panelSession(other.token), undefined, 'y la de la otra dirección también');
  assert.deepEqual((await service.panelSession(changed.token))?.scope, '');
  assert.deepEqual(await service.accountStatus(me, 'mcardenas'), { usuario: 'mcardenas', contrasena: 'propia', fallos: 0 });
  await assert.rejects(service.signIn({ user: 'mcardenas', password: temporal, address: HERE }), rejectsWith('INVALID_CREDENTIALS'), 'la temporal ya no vale');

  await assert.rejects(
    service.changePassword(me, { actual: 'una frase nueva y larga', nueva: temporal, address: HERE }),
    /una de las últimas que usó/,
    'ni vuelve',
  );
  assert.deepEqual(await service.signOut(me, changed.token), { cerrada: true });
  assert.equal(await service.panelSession(changed.token), undefined);
  assert.equal(await service.panelSession('kb_no-es-de-panel'), undefined);

  await assert.rejects(service.accountStatus(me, 'jagurto'), rejectsWith('FORBIDDEN'), 'solo la propia, salvo el administrador');
  const strict = await openService(fx, { accounts, passwords: new PasswordHasher(4, FAST), config: { ...fx.config, auth: { passwordMinLength: 30 } } });
  await assert.rejects(
    strict.changePassword(me, { actual: 'una frase nueva y larga', nueva: 'otra frase distinta y larga', address: HERE }),
    /al menos 30 caracteres/,
  );
});

test('los fallos bloquean el nombre, exista o no, antes de mirar la contraseña; a los 50 solo el administrador la abre', async () => {
  const { contrasena } = await service.setTemporaryPassword(ADMIN, 'jagurto', HERE);
  for (const name of ['jagurto', 'fantasma']) {
    for (let index = 0; index < 5; index++) {
      await assert.rejects(service.signIn({ user: name, password: `equivocada número ${index}`, address: HERE }), rejectsWith('INVALID_CREDENTIALS'));
    }
  }
  for (const name of ['jagurto', 'fantasma']) {
    await assert.rejects(service.signIn({ user: name, password: contrasena, address: HERE }), (error: unknown) => {
      assert.ok(error instanceof KbError && error.code === 'ACCOUNT_LOCKED');
      assert.equal(error.message, 'Demasiados intentos fallidos: espere 1 minuto(s) y vuelva a intentar', 'igual exista o no la cuenta');
      assert.deepEqual(error.details, { hasta: new Date(clock.getTime() + 60_000).toISOString(), reintentar_en_segundos: 60 });
      return true;
    });
  }
  later(61);
  assert.equal((await service.signIn({ user: 'jagurto', password: contrasena, address: HERE })).usuario.user, 'jagurto');
  assert.equal((await service.accountStatus(ADMIN, 'jagurto')).fallos, 0, 'un éxito empieza la cuenta de nuevo');

  for (let index = 0; index < 50; index++)
    await accounts.recordAttempt({ user: 'jagurto', address: '10.0.0.9', channel: 'panel', factor: 'contrasena', success: false }, clock);
  later(24 * 3600);
  assert.deepEqual((await service.accountStatus(ADMIN, 'jagurto')).bloqueo, { hasta: null });
  await assert.rejects(
    service.signIn({ user: 'jagurto', password: contrasena, address: HERE }),
    rejectsWith('ACCOUNT_LOCKED', /un administrador tiene que desbloquearla/),
  );
  await assert.rejects(service.unlockUser(actor('mcardenas', 'revisor'), 'jagurto', HERE), rejectsWith('FORBIDDEN'));
  await service.unlockUser(ADMIN, 'jagurto', 'cli');
  assert.equal((await service.signIn({ user: 'jagurto', password: contrasena, address: HERE })).usuario.user, 'jagurto');

  for (let index = 0; index < 50; index++)
    await accounts.recordAttempt({ user: 'jagurto', address: '10.0.0.9', channel: 'panel', factor: 'contrasena', success: false }, clock);
  const { contrasena: nueva } = await service.setTemporaryPassword(ADMIN, 'jagurto', 'cli');
  assert.equal(
    (await service.signIn({ user: 'jagurto', password: nueva, address: HERE })).usuario.user,
    'jagurto',
    'una contraseña temporal también desbloquea',
  );

  const audit = await readFile(path.join(fx.config.configDir, 'auditoria', `${clock.toISOString().slice(0, 7)}.jsonl`), 'utf8');
  const signIns = audit
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as Record<string, unknown>)
    .filter((line) => line['tool'] === 'iniciar_sesion');
  assert.ok(
    signIns.some((line) => line['user'] === 'desconocido' && line['code'] === 'INVALID_CREDENTIALS'),
    'un nombre sin cuenta queda como desconocido',
  );
  assert.ok(signIns.some((line) => line['user'] === 'jagurto' && line['code'] === 'ACCOUNT_LOCKED' && line['address'] === HERE));
  assert.ok(signIns.some((line) => line['user'] === 'jagurto' && line['result'] === 'ok' && line['authenticated'] === true));
  assert.ok(!audit.includes('fantasma'), 'lo que se escribió como nombre no se audita: puede ser una contraseña');
  assert.ok(!audit.includes(contrasena) && !audit.includes('equivocada'), 'ninguna contraseña llega a la auditoría');
});

test('una dirección que falla con muchos nombres espera, aunque la contraseña sea buena; desde otra se entra', async () => {
  const { contrasena } = await service.setTemporaryPassword(ADMIN, 'mcardenas', HERE);
  for (let index = 0; index < 30; index++)
    await accounts.recordAttempt({ user: `nombre${index}`, address: '10.9.9.9', channel: 'panel', factor: 'contrasena', success: false }, clock);
  await assert.rejects(service.signIn({ user: 'mcardenas', password: contrasena, address: '10.9.9.9' }), rejectsWith('ACCOUNT_LOCKED', /desde esta dirección/));
  assert.equal((await service.signIn({ user: 'mcardenas', password: contrasena, address: HERE })).usuario.user, 'mcardenas');
  later(15 * 60 + 1);
  assert.equal((await service.signIn({ user: 'mcardenas', password: contrasena, address: '10.9.9.9' })).usuario.user, 'mcardenas', 'pasada la ventana');
});

test('más contraseñas a la vez que el límite responden BUSY; un hash viejo se recalcula al entrar; un revocado no entra', async () => {
  const { contrasena } = await service.setTemporaryPassword(ADMIN, 'mcardenas', HERE);
  const narrow = await withAccounts(new PasswordHasher(1, FAST));
  const results = await Promise.allSettled([
    narrow.signIn({ user: 'mcardenas', password: contrasena, address: HERE }),
    narrow.signIn({ user: 'mcardenas', password: contrasena, address: HERE }),
  ]);
  assert.deepEqual(
    results.map((result) => (result.status === 'fulfilled' ? 'ok' : (result.reason as KbError).code)),
    ['ok', 'BUSY'],
  );

  const stronger = await withAccounts(new PasswordHasher(4, { ...FAST, N: 2 ** 11 }));
  await stronger.signIn({ user: 'mcardenas', password: contrasena, address: HERE });
  assert.equal((await accounts.password('mcardenas'))?.params.N, 2 ** 11);
  assert.equal((await stronger.signIn({ user: 'mcardenas', password: contrasena, address: HERE })).usuario.user, 'mcardenas', 'y sigue entrando');

  const session = await service.signIn({ user: 'mcardenas', password: contrasena, address: HERE });
  const { contrasena: again } = await service.setTemporaryPassword(ADMIN, 'mcardenas', HERE);
  assert.equal(await service.panelSession(session.token), undefined, 'una contraseña temporal nueva cierra las sesiones abiertas');
  const last = await service.signIn({ user: 'mcardenas', password: again, address: HERE });
  await fx.service.revokeUser(ADMIN, 'mcardenas');
  assert.equal(await service.panelSession(last.token), undefined);
  await assert.rejects(service.signIn({ user: 'mcardenas', password: again, address: HERE }), rejectsWith('INVALID_CREDENTIALS'));
});
