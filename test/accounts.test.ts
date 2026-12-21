import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { ADDRESS_LIMIT } from '../src/access/attempts.ts';
import { PasswordHasher } from '../src/access/passwords.ts';
import { qrModules, qrPath } from '../src/access/qr.ts';
import { base32Decode, base32Encode, hotp, totpAt, totpStep } from '../src/access/totp.ts';
import type { NewUser } from '../src/access/users.ts';
import { RESET_HOURS } from '../src/service/accounts.ts';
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
  assert.deepEqual(await service.accountStatus(ADMIN, 'mcardenas'), {
    usuario: 'mcardenas',
    contrasena: 'temporal',
    fallos: 0,
    segundo_factor: 'ninguno',
    segundo_factor_obligatorio: true,
  });

  await assert.rejects(
    service.signIn({ user: 'mcardenas', password: 'otra cosa larga', address: HERE }),
    rejectsWith('INVALID_CREDENTIALS', /^Usuario o contraseña incorrectos$/),
  );
  const first = await service.signIn({ user: ' MCardenas', password: temporal, address: HERE });
  assert.match(first.token, /^kbp_[\w-]{43}$/);
  assert.deepEqual(
    [first.debe_cambiar, first.vence, first.usuario.user],
    [true, new Date(clock.getTime() + 30 * 60_000).toISOString(), 'mcardenas'],
    'vence a los 30 minutos sin uso (SC-2026-016)',
  );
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
  assert.deepEqual((await service.panelSession(changed.token))?.scope, 'configurar_segundo_factor', 'un revisor sin segundo factor solo puede configurarlo');
  assert.equal(changed.configurar_segundo_factor, true);
  assert.deepEqual(await service.accountStatus(me, 'mcardenas'), {
    usuario: 'mcardenas',
    contrasena: 'propia',
    fallos: 0,
    segundo_factor: 'ninguno',
    segundo_factor_obligatorio: true,
  });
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
  const marks = () => accounts.attempts.filter((attempt) => /^#[0-9a-f]{63}$/.test(attempt.name)).length;
  const marksBefore = marks();
  for (const name of ['jagurto', 'fantasma']) {
    for (let index = 0; index < 5; index++) {
      await assert.rejects(service.signIn({ user: name, password: `equivocada número ${index}`, address: HERE }), rejectsWith('INVALID_CREDENTIALS'));
    }
  }
  for (const name of ['jagurto', 'fantasma']) {
    await assert.rejects(service.signIn({ user: name, password: contrasena, address: HERE }), (error: unknown) => {
      assert.ok(error instanceof KbError && error.code === 'ACCOUNT_LOCKED');
      assert.equal(error.message, 'Demasiados intentos fallidos desde esta dirección: espere 1 minuto(s) y vuelva a intentar', 'igual exista o no la cuenta');
      assert.deepEqual(error.details, { hasta: new Date(clock.getTime() + 60_000).toISOString(), reintentar_en_segundos: 60 });
      return true;
    });
  }
  // A name that is no account is kept as its mark, never as typed (SC-2026-041): it may be a password in the wrong field.
  assert.ok(!accounts.attempts.some((attempt) => attempt.name.includes('fantasma')), 'el nombre sin cuenta no queda en texto');
  assert.equal(marks() - marksBefore, 5, 'sus cinco fallos, cada uno con la misma marca');
  const fantasma = accounts.attempts
    .filter((attempt) => attempt.name.startsWith('#'))
    .slice(-5)
    .map((attempt) => attempt.name);
  assert.equal(new Set(fantasma).size, 1, 'el mismo texto da la misma marca: el bloqueo la cuenta');
  later(61);
  assert.equal((await service.signIn({ user: 'jagurto', password: contrasena, address: HERE })).usuario.user, 'jagurto');
  assert.equal((await service.accountStatus(ADMIN, 'jagurto')).fallos, 0, 'un éxito empieza la cuenta de nuevo');

  for (let index = 0; index < 50; index++)
    await accounts.recordAttempt({ user: 'jagurto', address: '10.0.0.9', channel: 'panel', factor: 'contrasena', success: false }, clock);
  later(24 * 3600);
  assert.deepEqual((await service.accountStatus(ADMIN, 'jagurto')).bloqueo, { hasta: null, direccion: '10.0.0.9' });
  await assert.rejects(
    service.signIn({ user: 'jagurto', password: contrasena, address: '10.0.0.9' }),
    rejectsWith('ACCOUNT_LOCKED', /desde esta dirección .*un administrador tiene que desbloquearla/),
  );
  await assert.rejects(service.unlockUser(actor('mcardenas', 'revisor'), 'jagurto', HERE), rejectsWith('FORBIDDEN'));
  await service.unlockUser(ADMIN, 'jagurto', 'cli');
  assert.equal((await service.signIn({ user: 'jagurto', password: contrasena, address: '10.0.0.9' })).usuario.user, 'jagurto');

  for (let index = 0; index < 50; index++)
    await accounts.recordAttempt({ user: 'jagurto', address: '10.0.0.9', channel: 'panel', factor: 'contrasena', success: false }, clock);
  // Past the address's own 15-minute limit, only the account's lock for good is left there.
  later(16 * 60);
  const { contrasena: nueva } = await service.setTemporaryPassword(ADMIN, 'jagurto', 'cli');
  assert.equal(
    (await service.signIn({ user: 'jagurto', password: nueva, address: '10.0.0.9' })).usuario.user,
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

test('el segundo factor se configura con la clave, se confirma con un código y da diez de respaldo; después el ingreso lo pide y ningún código vale dos veces', async () => {
  const { contrasena: temporal } = await service.setTemporaryPassword(ADMIN, 'mcardenas', HERE);
  const me = actor('mcardenas', 'revisor');
  const mine = 'una frase propia y larga';
  const changed = await service.changePassword(me, { actual: temporal, nueva: mine, address: HERE });
  assert.equal(changed.configurar_segundo_factor, true);

  const first = await service.startSecondFactor(me);
  assert.match(first.clave, /^[A-Z2-7]{4}( [A-Z2-7]{4}){7}$/, 'la clave en grupos de cuatro, para escribirla en la app');
  assert.deepEqual([first.emisor, first.cuenta], ['KB Viamatica', 'mcardenas']);
  assert.ok(first.enlace.startsWith(`otpauth://totp/KB%20Viamatica%3Amcardenas?secret=${base32Encode(base32Decode(first.clave))}&`));
  assert.deepEqual(first.qr, { lado: 57, trazo: qrPath(qrModules(first.enlace)) }, 'el mismo enlace como QR: versión 8 más la zona en blanco');
  const setup = await service.startSecondFactor(me);
  assert.notEqual(setup.clave, first.clave, 'empezar de nuevo antes de confirmar da otra clave');
  const key = base32Decode(setup.clave);
  assert.equal((await service.accountStatus(me, 'mcardenas')).segundo_factor, 'pendiente');

  await assert.rejects(service.confirmSecondFactor(me, { codigo: hotp(key, totpStep(clock) + 5), address: HERE }), (error: unknown) => {
    assert.ok(error instanceof KbError && error.code === 'INVALID_ARGUMENT');
    assert.match(JSON.stringify(error.details), /"campo":"codigo".*revise que la hora del teléfono sea la correcta/);
    return true;
  });
  const confirmed = await service.confirmSecondFactor(me, { codigo: totpAt(key, clock), address: HERE });
  assert.equal(new Set(confirmed.codigos_respaldo).size, 10);
  for (const code of confirmed.codigos_respaldo) assert.match(code, /^[a-hjkmnp-z2-9]{4}-[a-hjkmnp-z2-9]{4}$/);
  assert.equal(confirmed.configurar_segundo_factor, false);
  assert.equal((await service.panelSession(confirmed.token))?.scope, '', 'con el factor, la sesión es completa');
  assert.equal(await service.panelSession(changed.token), undefined, 'la sesión con la que se configuró se cierra');
  const active = await service.accountStatus(me, 'mcardenas');
  assert.deepEqual([active.segundo_factor, active.codigos_respaldo], ['activo', 10]);
  await assert.rejects(service.startSecondFactor(me), /Ya tiene un segundo factor: quítelo antes de configurar otro/);

  await assert.rejects(service.signIn({ user: 'mcardenas', password: mine, address: HERE }), rejectsWith('TOTP_REQUIRED', /código de su aplicación/));
  await assert.rejects(
    service.signIn({ user: 'mcardenas', password: 'otra cosa larga', address: HERE, code: totpAt(key, clock) }),
    rejectsWith('INVALID_CREDENTIALS'),
  );
  await assert.rejects(
    service.signIn({ user: 'mcardenas', password: mine, address: HERE, code: totpAt(key, clock) }),
    rejectsWith('INVALID_CREDENTIALS', /no es correcto o ya se usó/),
    'el código con el que se confirmó ya está usado',
  );
  assert.equal((await service.accountStatus(me, 'mcardenas')).fallos, 2, 'la contraseña equivocada y el código usado cuentan como intentos fallidos');
  later(30);
  const code = totpAt(key, clock);
  const spaced = `${code.slice(0, 3)} ${code.slice(3)}`;
  assert.equal((await service.signIn({ user: 'mcardenas', password: mine, address: HERE, code: spaced })).configurar_segundo_factor, false);
  await assert.rejects(service.signIn({ user: 'mcardenas', password: mine, address: HERE, code }), rejectsWith('INVALID_CREDENTIALS'), 'ni el de recién');
  const backup = confirmed.codigos_respaldo[0]!;
  const typed = backup.toUpperCase().replace('-', ' ');
  assert.equal((await service.signIn({ user: 'mcardenas', password: mine, address: HERE, code: typed })).usuario.user, 'mcardenas');
  await assert.rejects(
    service.signIn({ user: 'mcardenas', password: mine, address: HERE, code: backup }),
    rejectsWith('INVALID_CREDENTIALS'),
    'un código de respaldo sirve una vez',
  );
  assert.equal((await service.accountStatus(me, 'mcardenas')).codigos_respaldo, 9);

  await assert.rejects(
    service.renewBackupCodes(me, { contrasena: 'no es la mía', codigo: '000000', address: HERE }),
    rejectsWith('INVALID_CREDENTIALS', /contraseña no es correcta/),
  );
  // The password alone is not enough (SC-2026-016): a code of the second factor too.
  await assert.rejects(service.renewBackupCodes(me, { contrasena: mine, codigo: '000000', address: HERE }), rejectsWith('INVALID_CREDENTIALS', /código/));
  later(30);
  const renewed = await service.renewBackupCodes(me, { contrasena: mine, codigo: totpAt(key, clock), address: HERE });
  assert.equal(renewed.codigos_respaldo.length, 10);
  await assert.rejects(
    service.signIn({ user: 'mcardenas', password: mine, address: HERE, code: confirmed.codigos_respaldo[1]! }),
    rejectsWith('INVALID_CREDENTIALS'),
    'los anteriores dejan de valer',
  );
  assert.equal((await service.signIn({ user: 'mcardenas', password: mine, address: HERE, code: renewed.codigos_respaldo[0]! })).usuario.user, 'mcardenas');

  later(30);
  await assert.rejects(service.removeSecondFactor(me, 'mcardenas', { contrasena: mine, address: HERE }), rejectsWith('INVALID_CREDENTIALS', /código/));
  await service.removeSecondFactor(me, 'mcardenas', { contrasena: mine, codigo: totpAt(key, clock), address: HERE });
  assert.equal((await service.accountStatus(me, 'mcardenas')).segundo_factor, 'ninguno');
  const again = await service.signIn({ user: 'mcardenas', password: mine, address: HERE });
  assert.equal(again.configurar_segundo_factor, true, 'sin él, el revisor vuelve a configurarlo');
});

test('el administrador quita el segundo factor de otro sin código y le cierra las sesiones; por la CLI, también el propio; un lector no está obligado', async () => {
  const reader = actor('jagurto', 'lector');
  const { contrasena } = await service.setTemporaryPassword(ADMIN, 'jagurto', HERE);
  const open = await service.changePassword(reader, { actual: contrasena, nueva: 'la frase del lector larga', address: HERE });
  assert.equal(open.configurar_segundo_factor, false, 'para un lector es opcional');
  assert.equal((await service.accountStatus(reader, 'jagurto')).segundo_factor_obligatorio, false);
  const key = base32Decode((await service.startSecondFactor(reader)).clave);
  const confirmed = await service.confirmSecondFactor(reader, { codigo: totpAt(key, clock), address: HERE });

  await assert.rejects(service.removeSecondFactor(actor('mcardenas', 'revisor'), 'jagurto', { address: HERE }), rejectsWith('FORBIDDEN'));
  assert.deepEqual(await service.removeSecondFactor(ADMIN, 'jagurto', { address: HERE }), { usuario: 'jagurto', quitado: true });
  assert.equal(await service.panelSession(confirmed.token), undefined, 'teléfono perdido: sus sesiones se cierran');
  await assert.rejects(service.removeSecondFactor(ADMIN, 'jagurto', { address: HERE }), rejectsWith('NOT_FOUND', /jagurto no tiene segundo factor/));

  await fx.service.createUser(ADMIN, { user: 'tomas', name: 'Tomás Admin', email: 'tomas@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  const { contrasena: temporal } = await service.setTemporaryPassword(ADMIN, 'tomas', HERE);
  const admin = actor('tomas', 'admin');
  await service.changePassword(admin, { actual: temporal, nueva: 'la frase del administrador', address: HERE });
  const adminKey = base32Decode((await service.startSecondFactor(admin)).clave);
  await service.confirmSecondFactor(admin, { codigo: totpAt(adminKey, clock), address: HERE });
  await assert.rejects(
    service.removeSecondFactor({ ...admin, client: 'panel' }, 'tomas', { address: HERE }),
    rejectsWith('INVALID_CREDENTIALS'),
    'por el panel, el propio pide contraseña y código',
  );
  await service.removeSecondFactor({ ...admin, client: 'cli' }, 'tomas', { address: 'cli' });
  assert.equal((await service.accountStatus(admin, 'tomas')).segundo_factor, 'ninguno', 'por la CLI del servidor, sin código: la salida si perdió el teléfono');
});

const PUBLIC_URL = 'https://kb.test:8787';

/** The service with the address the team reaches it at: the base of the links it hands out. */
function withPublicUrl(): Promise<KnowledgeService> {
  return openService(fx, { accounts, passwords: new PasswordHasher(4, FAST), now: () => clock, config: { ...fx.config, publicUrl: PUBLIC_URL } });
}

const codeOf = (link: string) => new URL(link).searchParams.get('codigo') ?? '';

/** An administrator that exists, as the one running the CLI or the panel: a link records who issued it. */
async function boss() {
  await fx.service.createUser(ADMIN, { user: 'jefa', name: 'Jefa de Sistemas', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  return actor('jefa', 'admin');
}

test('el administrador emite un enlace de un solo uso por 24 horas; con él el usuario elige su contraseña, se le cierran las sesiones y se desbloquea', async () => {
  const jefa = await boss();
  // Without the server's address there is no link to give (SC-2026-026: the code of the kit, not «no passwords»).
  await assert.rejects(service.issueReset(jefa, 'jagurto', { withSecondFactor: false }), rejectsWith('NO_PUBLIC_URL', /Falta "publicUrl".*Sistema → Servidor/));
  const linked = await withPublicUrl();
  await assert.rejects(linked.issueReset(actor('mcardenas', 'revisor'), 'jagurto', { withSecondFactor: false }), rejectsWith('FORBIDDEN'));
  await assert.rejects(linked.issueReset(jefa, 'nadie', { withSecondFactor: false }), rejectsWith('NOT_FOUND'));

  const { contrasena: temporal } = await linked.setTemporaryPassword(ADMIN, 'jagurto', HERE);
  const open = await linked.signIn({ user: 'jagurto', password: temporal, address: HERE });
  for (let i = 0; i < 5; i++) await assert.rejects(linked.signIn({ user: 'jagurto', password: 'no es la de él', address: HERE }));
  assert.ok((await linked.accountStatus(ADMIN, 'jagurto')).bloqueo, 'cinco fallos la bloquean');

  const issued = await linked.issueReset(jefa, 'jagurto', { withSecondFactor: false });
  assert.match(issued.enlace, /^https:\/\/kb\.test:8787\/cuenta\/restablecer\?codigo=[A-Za-z0-9_-]{43}$/);
  assert.deepEqual([issued.usuario, issued.vence, issued.reinicia_segundo_factor], ['jagurto', '2026-11-14T15:00:00.000Z', false]);
  const code = codeOf(issued.enlace);

  await assert.rejects(linked.redeemReset({ code, password: 'corta', address: HERE }), (error: unknown) => {
    assert.ok(error instanceof KbError && error.code === 'INVALID_ARGUMENT');
    assert.match(JSON.stringify(error.details), /"campo":"nueva"/);
    return true;
  });
  later(60);
  assert.deepEqual(
    await linked.redeemReset({ code, password: 'mi frase nueva y bien larga', address: HERE }),
    { usuario: 'jagurto', segundo_factor_quitado: false },
    'una contraseña rechazada no gastó el enlace',
  );
  const status = await linked.accountStatus(ADMIN, 'jagurto');
  assert.deepEqual([status.contrasena, status.fallos, status.bloqueo], ['propia', 0, undefined], 'propia, y la cuenta desbloqueada');
  assert.equal(await linked.panelSession(open.token), undefined, 'las sesiones abiertas se cerraron');
  assert.equal((await linked.signIn({ user: 'jagurto', password: 'mi frase nueva y bien larga', address: HERE })).debe_cambiar, false);

  await assert.rejects(
    linked.redeemReset({ code, password: 'otra frase distinta y larga', address: HERE }),
    rejectsWith('INVALID_CREDENTIALS', /^El enlace no es válido, venció o ya se usó/),
  );
  const again = codeOf((await linked.issueReset(jefa, 'jagurto', { withSecondFactor: false })).enlace);
  await assert.rejects(
    linked.redeemReset({ code: again, password: 'mi frase nueva y bien larga', address: HERE }),
    rejectsWith('INVALID_ARGUMENT', /una de las últimas/),
  );

  const older = codeOf((await linked.issueReset(jefa, 'jagurto', { withSecondFactor: false })).enlace);
  const newer = codeOf((await linked.issueReset(jefa, 'jagurto', { withSecondFactor: false })).enlace);
  await assert.rejects(
    linked.redeemReset({ code: older, password: 'otra frase distinta y larga', address: HERE }),
    rejectsWith('INVALID_CREDENTIALS'),
    'uno nuevo anula los anteriores sin usar',
  );
  later(RESET_HOURS * 3600 + 1);
  await assert.rejects(
    linked.redeemReset({ code: newer, password: 'otra frase distinta y larga', address: HERE }),
    rejectsWith('INVALID_CREDENTIALS'),
    'vencido',
  );
  for (const wrong of ['', 'no-es-un-codigo', 'x'.repeat(5000)]) {
    await assert.rejects(
      linked.redeemReset({ code: wrong, password: 'otra frase distinta y larga', address: HERE }),
      rejectsWith('INVALID_CREDENTIALS', /^El enlace no es válido/),
    );
  }

  const revoked = codeOf((await linked.issueReset(jefa, 'jagurto', { withSecondFactor: false })).enlace);
  await fx.service.revokeUser(ADMIN, 'jagurto');
  await assert.rejects(
    linked.redeemReset({ code: revoked, password: 'otra frase distinta y larga', address: HERE }),
    rejectsWith('INVALID_CREDENTIALS'),
    'de un usuario revocado, no sirve',
  );

  const month = clock.toISOString().slice(0, 7);
  const lines = JSON.stringify((await fx.audit.read(month, { limit: 1000 })).records);
  for (const secret of [code, again, older, newer, revoked]) assert.ok(!lines.includes(secret), 'ningún código llega a la auditoría');
  const redeemed = (await fx.audit.read(month, { tool: 'restablecer_contrasena', limit: 1000 })).records;
  assert.deepEqual(
    redeemed.filter((line) => line.result === 'ok').map((line) => [line.user, line.address]),
    [['jagurto', HERE]],
  );
  assert.ok((await fx.audit.read(month, { tool: 'emitir_restablecimiento', limit: 1000 })).records.length >= 5);
});

test('con el segundo factor, el enlace también lo quita: el revisor que perdió el teléfono y sus códigos configura uno nuevo al entrar', async () => {
  const jefa = await boss();
  const linked = await withPublicUrl();
  const { contrasena: temporal } = await linked.setTemporaryPassword(ADMIN, 'mcardenas', HERE);
  const me = actor('mcardenas', 'revisor');
  await linked.changePassword(me, { actual: temporal, nueva: 'una frase propia y larga', address: HERE });
  const key = base32Decode((await linked.startSecondFactor(me)).clave);
  await linked.confirmSecondFactor(me, { codigo: totpAt(key, clock), address: HERE });

  const plain = codeOf((await linked.issueReset(jefa, 'mcardenas', { withSecondFactor: false })).enlace);
  await linked.redeemReset({ code: plain, password: 'la segunda frase propia', address: HERE });
  assert.equal((await linked.accountStatus(ADMIN, 'mcardenas')).segundo_factor, 'activo', 'sin pedirlo, el factor se queda');

  const issued = await linked.issueReset(jefa, 'mcardenas', { withSecondFactor: true });
  assert.equal(issued.reinicia_segundo_factor, true);
  assert.deepEqual(await linked.redeemReset({ code: codeOf(issued.enlace), password: 'la tercera frase propia', address: HERE }), {
    usuario: 'mcardenas',
    segundo_factor_quitado: true,
  });
  assert.equal((await linked.accountStatus(ADMIN, 'mcardenas')).segundo_factor, 'ninguno');
  const session = await linked.signIn({ user: 'mcardenas', password: 'la tercera frase propia', address: HERE });
  assert.equal(session.configurar_segundo_factor, true, 'entra sin código y solo puede configurar uno nuevo');
});

test('los enlaces equivocados cuentan contra la dirección: a los 30 se frena aunque el siguiente sea bueno; desde otra dirección sirve', async () => {
  const jefa = await boss();
  const linked = await withPublicUrl();
  for (let i = 0; i < ADDRESS_LIMIT.failures; i++) {
    await assert.rejects(
      linked.redeemReset({ code: `adivinado-${i}`, password: 'una frase cualquiera larga', address: HERE }),
      rejectsWith('INVALID_CREDENTIALS'),
    );
  }
  const code = codeOf((await linked.issueReset(jefa, 'jagurto', { withSecondFactor: false })).enlace);
  await assert.rejects(
    linked.redeemReset({ code, password: 'una frase cualquiera larga', address: HERE }),
    rejectsWith('ACCOUNT_LOCKED', /desde esta dirección/),
  );
  assert.equal((await linked.redeemReset({ code, password: 'una frase cualquiera larga', address: '10.10.80.99' })).usuario, 'jagurto');
});

test('una cuenta de servicio: solo con la base, hasta contribuidor, sin contraseña, enlace ni ingreso; su token entra como siempre', async () => {
  const robot: NewUser = { user: 'prueba-humo', name: 'Prueba de humo', email: 'prueba-humo@test.local', role: 'lector', projects: ['*'], validDays: 90 };
  await assert.rejects(fx.service.createUser(ADMIN, { ...robot, service: true }), rejectsWith('NOT_CONFIGURED', /"auth\.database"/));
  for (const role of ['revisor', 'admin'] as const) {
    await assert.rejects(service.createUser(ADMIN, { ...robot, role, service: true }), rejectsWith('INVALID_ARGUMENT', /como mucho a contribuidor/));
  }
  const { usuario, token } = await service.createUser(ADMIN, { ...robot, service: true });
  assert.ok(token);
  assert.equal(usuario.service, true);
  assert.equal(fx.users.verify(token)?.user, 'prueba-humo', 'entra con su token');
  const person = fx.users.list().find((record) => record.user === 'jagurto')!;
  assert.equal('service' in person, false, 'una persona no lleva la marca');

  await service.updateUser(ADMIN, 'prueba-humo', { role: 'contribuidor' });
  await assert.rejects(service.updateUser(ADMIN, 'prueba-humo', { role: 'revisor' }), rejectsWith('INVALID_ARGUMENT', /como mucho a contribuidor/));
  await service.updateUser(ADMIN, 'jagurto', { role: 'revisor' });

  await assert.rejects(service.setTemporaryPassword(ADMIN, 'prueba-humo', HERE), rejectsWith('INVALID_ARGUMENT', /cuenta de servicio/));
  fx.config.publicUrl = 'https://kb.test:8787';
  await assert.rejects(service.issueReset(ADMIN, 'prueba-humo', { withSecondFactor: false }), rejectsWith('INVALID_ARGUMENT', /cuenta de servicio/));

  // A password written into the database by hand still does not open a session.
  const hasher = new PasswordHasher(4, FAST);
  await accounts.setPassword('prueba-humo', await hasher.hash('una contraseña puesta a mano'), false, clock);
  await assert.rejects(service.signIn({ user: 'prueba-humo', password: 'una contraseña puesta a mano', address: HERE }), rejectsWith('INVALID_CREDENTIALS'));
});

/** An administrator with its own password and an active second factor, and its full panel session; `key` makes its codes. */
async function confirmedAdmin(linked: KnowledgeService, user: string): Promise<{ panel: ReturnType<typeof actor>; key: Buffer }> {
  await linked.createUser(ADMIN, { user, name: `Nombre ${user}`, email: `${user}@test.local`, role: 'admin', projects: ['*'], validDays: 30 });
  const { contrasena } = await linked.setTemporaryPassword(ADMIN, user, HERE);
  const me = actor(user, 'admin');
  await linked.changePassword(me, { actual: contrasena, nueva: 'una frase propia bastante larga', address: HERE });
  const key = base32Decode((await linked.startSecondFactor(me)).clave);
  const enrolled = await linked.confirmSecondFactor(me, { codigo: totpAt(key, clock), address: HERE });
  const session = await linked.panelSession(enrolled.token);
  assert.ok(session);
  return { panel: { ...me, client: 'panel', session: session.sesion }, key };
}

test('cada operación de alto riesgo pide una sesión del panel confirmada con el segundo factor hace menos de 5 minutos; un código equivocado cuenta como intento (SC-2026-016)', async () => {
  const linked = await withPublicUrl();
  const { panel, key } = await confirmedAdmin(linked, 'jefa');
  // mcardenas, a reviewer with a second factor of its own, for removing another's.
  const { contrasena } = await linked.setTemporaryPassword(ADMIN, 'mcardenas', HERE);
  const reviewer = actor('mcardenas', 'revisor');
  await linked.changePassword(reviewer, { actual: contrasena, nueva: 'la frase larga del revisor', address: HERE });
  await linked.confirmSecondFactor(reviewer, { codigo: totpAt(base32Decode((await linked.startSecondFactor(reviewer)).clave), clock), address: HERE });
  const credential = await linked.addGitlabCredential(ADMIN, { alcance: 'https://gitlab.test/grupo/', token: 'glpat-del-panel-para-probar' });
  let created = 0;
  const operations: Array<[string, () => Promise<unknown>]> = [
    ['contraseña temporal', () => linked.setTemporaryPassword(panel, 'jagurto', HERE)],
    ['enlace para elegir contraseña', () => linked.issueReset(panel, 'jagurto', { withSecondFactor: true })],
    ['quitar el segundo factor de otro', () => linked.removeSecondFactor(panel, 'mcardenas', { address: HERE })],
    [
      'crear un revisor',
      () =>
        linked.createUser(panel, {
          user: `rev${++created}`,
          name: 'Revisor nuevo',
          email: 'rev@test.local',
          role: 'revisor',
          projects: ['ERP'],
          validDays: 30,
        }),
    ],
    ['hacer administrador a otro', () => linked.updateUser(panel, 'jagurto', { role: 'admin' })],
    ['renovar el token de otro', () => linked.renewToken(panel, 'jagurto', 30)],
    [
      'cargar una credencial de GitLab',
      () => linked.addGitlabCredential(panel, { alcance: `https://gitlab.test/otro${++created}/`, token: 'glpat-otro-para-probar' }),
    ],
    ['reemplazar una credencial de GitLab', () => linked.replaceGitlabCredential(panel, credential.id, { nota: 'reemplazada' })],
    ['quitar una credencial de GitLab', () => linked.removeGitlabCredential(panel, credential.id)],
  ];
  const refusedAll = async (why: string) => {
    for (const [name, operation] of operations) {
      await assert.rejects(operation(), rejectsWith('CONFIRMATION_REQUIRED', /código de su segundo factor/), `${name}: ${why}`);
    }
  };
  await refusedAll('sin confirmar');
  assert.equal((await linked.renewToken(panel, 'jefa', 30)).usuario.user, 'jefa', 'el propio token se renueva sin confirmar');

  const before = (await linked.accountStatus(ADMIN, 'jefa')).fallos;
  await assert.rejects(linked.confirmSession(panel, { codigo: '000000', address: HERE }), rejectsWith('INVALID_CREDENTIALS', /no es correcto/));
  assert.equal((await linked.accountStatus(ADMIN, 'jefa')).fallos, before + 1, 'un código equivocado cuenta como intento fallido');
  await assert.rejects(
    linked.confirmSession({ ...panel, session: undefined }, { codigo: '000000', address: HERE }),
    rejectsWith('FORBIDDEN'),
    'sin sesión del panel no hay qué confirmar',
  );
  later(30);
  const confirmed = await linked.confirmSession(panel, { codigo: totpAt(key, clock), address: HERE });
  assert.equal(confirmed.confirmada_hasta, new Date(clock.getTime() + 5 * 60_000).toISOString());
  await assert.rejects(
    linked.setTemporaryPassword({ ...panel, session: 'otra-sesion' }, 'jagurto', HERE),
    rejectsWith('CONFIRMATION_REQUIRED'),
    'vale para esa sesión, no para otra de la misma persona',
  );

  later(4 * 60 + 59);
  for (const [name, operation] of operations) await assert.doesNotReject(operation(), name);
  // Back to a reader, so the next round is a promotion again.
  await linked.updateUser(ADMIN, 'jagurto', { role: 'lector' });

  later(2);
  await refusedAll('a los 5 minutos y un segundo');

  const audit = (await readFile(path.join(fx.config.configDir, 'auditoria', `${clock.toISOString().slice(0, 7)}.jsonl`), 'utf8'))
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as Record<string, unknown>);
  const confirmedTools = audit.filter((line) => line['confirmada'] === true).map((line) => line['tool']);
  assert.deepEqual(
    [...new Set(confirmedTools)].sort(),
    [
      'cargar_credencial_gitlab',
      'crear_usuario',
      'editar_usuario',
      'emitir_restablecimiento',
      'fijar_contrasena_temporal',
      'quitar_credencial_gitlab',
      'quitar_segundo_factor',
      'reemplazar_credencial_gitlab',
      'renovar_token',
    ],
    'cada operación de alto riesgo anota que se hizo con la sesión confirmada',
  );
  assert.ok(audit.some((line) => line['tool'] === 'confirmar_sesion' && line['result'] === 'ok' && line['user'] === 'jefa'));
  assert.ok(audit.some((line) => line['tool'] === 'confirmar_sesion' && line['result'] === 'error' && line['code'] === 'INVALID_CREDENTIALS'));
});

test('quitar el segundo factor de un administrador o crear uno deja un aviso para todos los administradores durante 7 días; la CLI no pide confirmar (SC-2026-016)', async () => {
  const linked = await withPublicUrl();
  const { panel, key } = await confirmedAdmin(linked, 'jefa');
  const { panel: other } = await confirmedAdmin(linked, 'tomas');
  later(30);
  await linked.confirmSession(panel, { codigo: totpAt(key, clock), address: HERE });
  await linked.removeSecondFactor(panel, 'tomas', { address: HERE });
  later(60);
  await linked.createUser(
    { ...actor('jefa', 'admin'), client: 'cli' },
    { user: 'nueva', name: 'Admin nueva', email: 'nueva@test.local', role: 'admin', projects: ['*'], validDays: 30 },
  );
  await linked.updateUser(panel, 'mcardenas', { name: 'Nombre cambiado' });
  later(60);
  await linked.updateUser(panel, 'jagurto', { role: 'admin' });
  const { avisos } = await linked.securityNotices(other);
  assert.deepEqual(
    avisos.map((aviso) => [aviso.texto, aviso.por]),
    [
      ['jefa hizo administrador a jagurto', 'jefa'],
      ['jefa creó el administrador nueva', 'jefa'],
      ['jefa quitó el segundo factor de tomas', 'jefa'],
      ['admin creó el administrador tomas', 'admin'],
      ['admin creó el administrador jefa', 'admin'],
    ],
    'lo ve otro administrador, del más nuevo al más viejo; cambiar un nombre no avisa',
  );
  await assert.rejects(linked.securityNotices(actor('mcardenas', 'revisor')), rejectsWith('FORBIDDEN'));
  later(7 * 24 * 3600 - 60);
  assert.deepEqual(
    (await linked.securityNotices(other)).avisos.map((aviso) => aviso.texto),
    ['jefa hizo administrador a jagurto', 'jefa creó el administrador nueva'],
    'a los 7 días se va',
  );
});

test('un enlace que quita el segundo factor de un administrador deja un aviso a los demás; el de otro rol, o sin quitarlo, no (SC-2026-041)', async () => {
  const linked = await withPublicUrl();
  const { panel, key } = await confirmedAdmin(linked, 'jefa');
  const { panel: other } = await confirmedAdmin(linked, 'tomas');
  const before = (await linked.securityNotices(other)).avisos.length;
  later(30);
  await linked.confirmSession(panel, { codigo: totpAt(key, clock), address: HERE });
  await linked.issueReset(panel, 'mcardenas', { withSecondFactor: true });
  await linked.issueReset(panel, 'tomas', { withSecondFactor: false });
  assert.equal((await linked.securityNotices(other)).avisos.length, before, 'ninguno de los dos avisa');
  later(60);
  await linked.issueReset(panel, 'tomas', { withSecondFactor: true });
  const { avisos } = await linked.securityNotices(other);
  assert.equal(avisos.length, before + 1);
  assert.deepEqual([avisos[0]?.texto, avisos[0]?.por], ['jefa emitió un enlace que quita el segundo factor de tomas', 'jefa']);
});

test('un administrador limitado a ERP gestiona solo usuarios de ERP y nunca da «todos» (SC-2026-016)', async () => {
  const limited = actor('erp-admin', 'admin', ['ERP']);
  await assert.rejects(service.updateUser(limited, 'mcardenas', { projects: ['*'] }), rejectsWith('FORBIDDEN', /no da acceso a todos/));
  await assert.rejects(
    service.createUser(limited, { user: 'global', name: 'Usuario global', email: 'global@test.local', role: 'lector', projects: ['*'], validDays: 30 }),
    rejectsWith('FORBIDDEN', /no da acceso a todos/),
  );
  await fx.service.createUser(ADMIN, { user: 'jefa', name: 'Jefa de Sistemas', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  await assert.rejects(service.updateUser(limited, 'jefa', { name: 'Otra jefa' }), rejectsWith('FORBIDDEN'), 'un usuario de todos los proyectos no es suyo');
  await assert.rejects(service.setTemporaryPassword(limited, 'jefa', HERE), rejectsWith('FORBIDDEN'), 'ni le da una contraseña');
  await assert.rejects(service.renewToken(limited, 'jefa', 30), rejectsWith('FORBIDDEN'), 'ni le renueva el token');
  await assert.rejects(service.removeSecondFactor(limited, 'jefa', { address: HERE }), rejectsWith('FORBIDDEN'), 'ni le quita el segundo factor');
  await assert.rejects(service.revokeUser(limited, 'jefa'), rejectsWith('FORBIDDEN'), 'ni lo revoca (SC-2026-026)');
  assert.equal((await service.updateUser(limited, 'jagurto', { name: 'Lector de ERP' })).name, 'Lector de ERP', 'uno de ERP, sí');
  // A user of another project is not its own either, nor may it give that project.
  await fx.service.createProject(ADMIN, { codigo: 'MV3', nombre: 'Murano V3', descripcion: 'Microservicios', tecnologias: [], repositorios: [] });
  await fx.service.createUser(ADMIN, {
    user: 'dev-mv3',
    name: 'Desarrollador MV3',
    email: 'mv3@test.local',
    role: 'contribuidor',
    projects: ['MV3'],
    validDays: 30,
  });
  await assert.rejects(service.updateUser(limited, 'dev-mv3', { name: 'Otro' }), rejectsWith('FORBIDDEN', /MV3 no es de los suyos/));
  await assert.rejects(service.updateUser(limited, 'jagurto', { projects: ['ERP', 'MV3'] }), rejectsWith('FORBIDDEN', /MV3 no es de los suyos/));
});

test('la sesión del panel vence a los 30 minutos sin uso: un pedido de la persona la estira, uno que la página hace sola no, y nunca pasa de 8 horas (SC-2026-016)', async () => {
  const { contrasena } = await service.setTemporaryPassword(ADMIN, 'jagurto', HERE);
  const reader = actor('jagurto', 'lector');
  const { token } = await service.changePassword(reader, { actual: contrasena, nueva: 'la frase del lector larga', address: HERE });
  const end = async () => (await service.panelSession(token))?.vence;
  assert.equal(await end(), new Date(clock.getTime() + 30 * 60_000).toISOString());
  const opened = clock.getTime();

  later(20 * 60);
  await service.touchPanelSession(token, new Date((await end())!), 5);
  assert.equal(await end(), new Date(clock.getTime() + 30 * 60_000).toISOString(), 'la persona hizo clic hace 5 s: se estira');
  later(25 * 60);
  await service.touchPanelSession(token, new Date((await end())!), 1500);
  await service.touchPanelSession(token, new Date((await end())!), undefined);
  assert.equal(await end(), new Date(opened + 50 * 60_000).toISOString(), 'una página que se actualiza sola no la estira');
  later(5 * 60 + 1);
  assert.equal(await service.panelSession(token), undefined, 'a los 30 minutos sin uso, vence');

  const again = (await service.signIn({ user: 'jagurto', password: 'la frase del lector larga', address: HERE })).token;
  const start = clock.getTime();
  for (let minute = 25; minute <= 8 * 60 + 30; minute += 25) {
    later(25 * 60);
    const current = await service.panelSession(again);
    if (!current) break;
    await service.touchPanelSession(again, new Date(current.vence), 0);
  }
  assert.equal(await service.panelSession(again), undefined, 'aun usándola, a las 8 horas se termina');
  assert.ok(clock.getTime() - start <= 8 * 3_600_000 + 25 * 60_000);
});

/** The service with the panel on the network (SC-2026-017): on every interface, by HTTPS, for the development network. */
function onTheNetwork(): Promise<KnowledgeService> {
  const admin = { enabled: true, host: '0.0.0.0', port: 8788, allowedNetworks: ['10.10.80.0/24', '127.0.0.0/8', '::1/128'] };
  return openService(fx, { accounts, passwords: new PasswordHasher(4, FAST), now: () => clock, config: { ...fx.config, admin } });
}

test('con el panel en la red, un revisor sin segundo factor no obtiene sesión desde otra máquina y se le indica activarlo en el servidor; ahí sí, y con el factor activo entra desde su PC (SC-2026-017)', async () => {
  const network = await onTheNetwork();
  const fromServer = rejectsWith('SECOND_FACTOR_ON_SERVER', /actívelo primero desde el propio servidor/);
  const { contrasena: temporal } = await network.setTemporaryPassword(ADMIN, 'mcardenas', HERE);
  await assert.rejects(network.signIn({ user: 'mcardenas', password: temporal, address: HERE }), fromServer, 'ni la sesión para cambiar la temporal');
  await assert.rejects(
    network.signIn({ user: 'mcardenas', password: 'otra cosa bien larga', address: HERE }),
    rejectsWith('INVALID_CREDENTIALS'),
    'sin la contraseña, lo de siempre',
  );

  // On the server itself it changes the temporary password and sets the factor up.
  assert.equal((await network.signIn({ user: 'mcardenas', password: temporal, address: '127.0.0.1' })).debe_cambiar, true);
  const reviewer = actor('mcardenas', 'revisor');
  const changed = await network.changePassword(reviewer, { actual: temporal, nueva: 'la frase larga del revisor', address: '::1' });
  assert.equal(changed.configurar_segundo_factor, true);
  await assert.rejects(
    network.signIn({ user: 'mcardenas', password: 'la frase larga del revisor', address: '::ffff:10.10.80.70' }),
    fromServer,
    'una IPv4 escrita como IPv6 también es otra máquina',
  );
  const key = base32Decode((await network.startSecondFactor(reviewer)).clave);
  await network.confirmSecondFactor(reviewer, { codigo: totpAt(key, clock), address: '127.0.0.1' });
  later(30);
  const remote = await network.signIn({ user: 'mcardenas', password: 'la frase larga del revisor', code: totpAt(key, clock), address: HERE });
  assert.deepEqual([remote.debe_cambiar, remote.configurar_segundo_factor], [false, false], 'con el factor activo entra desde su PC');

  // A reader needs no second factor; with the panel on this machine only, nothing changes.
  const { contrasena: lector } = await network.setTemporaryPassword(ADMIN, 'jagurto', HERE);
  assert.equal((await network.signIn({ user: 'jagurto', password: lector, address: HERE })).debe_cambiar, true);
  await fx.service.createUser(ADMIN, { user: 'rsolis', name: 'Revisora local', email: 'rsolis@test.local', role: 'revisor', projects: ['ERP'], validDays: 30 });
  const onlyHere = await openService(fx, {
    accounts,
    passwords: new PasswordHasher(4, FAST),
    now: () => clock,
    config: { ...fx.config, admin: { enabled: true, host: '127.0.0.1', port: 8788 } },
  });
  const { contrasena: local } = await onlyHere.setTemporaryPassword(ADMIN, 'rsolis', HERE);
  assert.equal(
    (await onlyHere.signIn({ user: 'rsolis', password: local, address: HERE })).debe_cambiar,
    true,
    'con el panel solo en esta máquina, la regla no corre',
  );
  const audit = await readFile(path.join(fx.config.configDir, 'auditoria', `${clock.toISOString().slice(0, 7)}.jsonl`), 'utf8');
  assert.match(audit, /"code":"SECOND_FACTOR_ON_SERVER"/, 'el rechazo queda en la auditoría');
});

test('con el panel en la red, Inicio dice quién necesita el segundo factor y no lo tiene, y las sesiones del panel del último día con su dirección; solo el administrador (SC-2026-017)', async () => {
  const network = await onTheNetwork();
  const { panel, key } = await confirmedAdmin(network, 'jefa');
  assert.deepEqual(
    (await network.securityNotices(panel)).sin_segundo_factor,
    [{ usuario: 'mcardenas', rol: 'revisor' }],
    'jefa lo tiene y el lector no lo necesita',
  );
  assert.deepEqual((await service.securityNotices(panel)).sin_segundo_factor, [], 'con el panel solo en esta máquina, nadie');

  later(25 * 3600);
  await network.signIn({ user: 'jefa', password: 'una frase propia bastante larga', code: totpAt(key, clock), address: HERE });
  const jefaAt = clock.toISOString();
  later(60);
  const { contrasena } = await network.setTemporaryPassword(ADMIN, 'jagurto', HERE);
  await network.signIn({ user: 'jagurto', password: contrasena, address: '10.10.80.71' });
  assert.deepEqual(
    (await network.recentSessions(panel)).sesiones,
    [
      { usuario: 'jagurto', rol: 'lector', direccion: '10.10.80.71', desde: clock.toISOString() },
      { usuario: 'jefa', rol: 'admin', direccion: HERE, desde: jefaAt },
    ],
    'de la más nueva a la más vieja; las de hace más de 24 horas no',
  );
  await assert.rejects(network.recentSessions(actor('mcardenas', 'revisor')), rejectsWith('FORBIDDEN'));
  assert.deepEqual((await fx.service.recentSessions(ADMIN)).sesiones, [], 'sin la base de cuentas no hay sesiones del panel');
});

/** The lines of this month's audit trail of one operation, as the service's clock dates them. */
async function auditOf(tool: string): Promise<Array<Record<string, unknown>>> {
  const text = await readFile(path.join(fx.config.configDir, 'auditoria', `${clock.toISOString().slice(0, 7)}.jsonl`), 'utf8');
  return text
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as Record<string, unknown>)
    .filter((line) => line['tool'] === tool);
}

test('el alta en un paso entrega el enlace de primer ingreso: sin la dirección del servidor no se crea nada; con ella, la persona elige su contraseña y entra; el token, solo si se pide (SC-2026-026)', async () => {
  const jefa = await boss();
  const nora: NewUser = { user: 'nora', name: 'Nora Nueva', email: 'nora@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 };
  await assert.rejects(service.createUser(jefa, { ...nora, delivery: 'enlace' }), rejectsWith('NO_PUBLIC_URL', /Sistema → Servidor/));
  assert.equal(
    fx.users.list().some((record) => record.user === 'nora'),
    false,
    'sin la dirección, no se crea nada',
  );
  await assert.rejects(fx.service.createUser(jefa, { ...nora, delivery: 'enlace' }), rejectsWith('NOT_CONFIGURED', /"auth\.database"/));

  const linked = await withPublicUrl();
  await assert.rejects(
    linked.createUser(jefa, { ...nora, user: 'robot', service: true, delivery: 'enlace_y_token' }),
    rejectsWith('INVALID_ARGUMENT', /solo con su token/),
    'una cuenta de servicio no tiene contraseña',
  );
  const created = await linked.createUser(jefa, { ...nora, delivery: 'enlace' });
  assert.equal(created.token, undefined, 'el token, solo si se pide');
  assert.match(created.enlace ?? '', /^https:\/\/kb\.test:8787\/cuenta\/restablecer\?codigo=[A-Za-z0-9_-]{43}$/);
  assert.equal(created.vence, '2026-11-14T15:00:00.000Z', 'vale un día, como el de restablecer');
  assert.equal((await linked.accountStatus(ADMIN, 'nora')).contrasena, 'ninguna');
  await linked.redeemReset({ code: codeOf(created.enlace ?? ''), password: 'una frase propia para entrar al panel', address: HERE });
  assert.equal(
    (await linked.signIn({ user: 'nora', password: 'una frase propia para entrar al panel', address: HERE })).debe_cambiar,
    false,
    'entra con la suya',
  );

  const both = await linked.createUser(jefa, { ...nora, user: 'ines', email: 'ines@test.local', delivery: 'enlace_y_token' });
  assert.ok(both.token && both.enlace, 'los dos, si se piden');
  // With the clock of the test: the token lasts 30 days from it, and the real date is later.
  assert.equal(fx.users.verify(both.token, clock)?.user, 'ines');
  const plain = await linked.createUser(jefa, { ...nora, user: 'tito', email: 'tito@test.local' });
  assert.deepEqual([Boolean(plain.token), plain.enlace], [true, undefined], 'sin decir la entrega, el token, como siempre');

  const lines = await auditOf('crear_usuario');
  assert.deepEqual(
    lines.slice(-3).map((line) => line['counts']),
    [{ servicio: 0, enlace: 1, token: 0 }, { servicio: 0, enlace: 1, token: 1 }, undefined],
    'la auditoría dice qué se entregó',
  );
  const trail = JSON.stringify(lines);
  assert.equal(trail.includes(codeOf(created.enlace ?? '')) || trail.includes(both.token), false, 'nunca el enlace ni el token');
});

test('el último administrador activo de todos los proyectos no pierde el rol, todos los proyectos ni el acceso: 409 LAST_ADMIN; con otro, sí; la consola sigue siendo la salida (SC-2026-026)', async () => {
  const jefa = await boss();
  await assert.rejects(service.updateUser(jefa, 'jefa', { projects: ['ERP'] }), rejectsWith('LAST_ADMIN', /último administrador activo/));
  await assert.rejects(service.updateUser(ADMIN, 'jefa', { role: 'revisor' }), rejectsWith('LAST_ADMIN'));
  await assert.rejects(service.revokeUser(ADMIN, 'jefa'), rejectsWith('LAST_ADMIN'));
  assert.equal((await service.updateUser(jefa, 'jefa', { name: 'La jefa' })).name, 'La jefa', 'lo demás se edita');
  await assert.rejects(
    service.revokeUser(actor('erp-admin', 'admin', ['ERP']), 'jefa'),
    rejectsWith('FORBIDDEN'),
    'uno limitado no revoca a quien tiene todos los proyectos',
  );

  await fx.service.createUser(ADMIN, { user: 'tomas', name: 'Tomás Admin', email: 'tomas@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  assert.deepEqual((await service.updateUser(jefa, 'jefa', { projects: ['ERP'] })).projects, ['ERP'], 'con otro administrador de todo, sí');
  await assert.rejects(service.revokeUser(ADMIN, 'tomas'), rejectsWith('LAST_ADMIN'), 'ahora el último es tomas');
  await service.revokeUser({ ...ADMIN, client: 'cli' }, 'tomas');
  assert.equal(
    fx.users.list().some((record) => record.user === 'tomas' && record.active),
    false,
    'por la consola del servidor, sí',
  );
});

test('quitarse el propio segundo factor por la ruta de otro se rechaza sin contar un intento fallido: va por «Mi cuenta», con contraseña y código (SC-2026-026)', async () => {
  await boss();
  const jefa = actor('jefa', 'admin');
  const { contrasena } = await service.setTemporaryPassword(ADMIN, 'jefa', HERE);
  await service.changePassword(jefa, { actual: contrasena, nueva: 'una frase propia bastante larga', address: HERE });
  const key = base32Decode((await service.startSecondFactor(jefa)).clave);
  await service.confirmSecondFactor(jefa, { codigo: totpAt(key, clock), address: HERE });
  const before = (await accounts.failuresOf('jefa')).length;
  await assert.rejects(
    service.removeSecondFactor({ ...jefa, client: 'panel' }, 'jefa', { address: HERE, ofAnother: true }),
    rejectsWith('INVALID_ARGUMENT', /desde «Mi cuenta»/),
  );
  assert.equal((await accounts.failuresOf('jefa')).length, before, 'no es un intento fallido');
  assert.equal((await service.accountStatus(jefa, 'jefa')).segundo_factor, 'activo');
  later(30);
  await service.removeSecondFactor({ ...jefa, client: 'panel' }, 'jefa', {
    contrasena: 'una frase propia bastante larga',
    codigo: totpAt(key, clock),
    address: HERE,
  });
  assert.equal((await service.accountStatus(jefa, 'jefa')).segundo_factor, 'ninguno', 'desde «Mi cuenta», con contraseña y código');
});

test('«Mi cuenta» muestra las sesiones abiertas del panel y cuál es esta, sin su hash; «Cerrar las demás» deja solo esta y queda en la auditoría (SC-2026-026)', async () => {
  const reader = actor('jagurto', 'lector');
  const { contrasena } = await service.setTemporaryPassword(ADMIN, 'jagurto', HERE);
  const first = await service.changePassword(reader, { actual: contrasena, nueva: 'la frase del lector larga', address: HERE });
  later(60);
  const second = await service.signIn({ user: 'jagurto', password: 'la frase del lector larga', address: '10.10.80.70' });
  const session = (await service.panelSession(second.token))?.sesion;
  assert.ok(session);
  const here = { ...reader, client: 'panel', session };
  const { sesiones } = await service.ownSessions(here);
  assert.deepEqual(
    sesiones.map((open) => [open.direccion, open.actual, open.abierta]),
    [
      ['10.10.80.70', true, clock.toISOString()],
      [HERE, false, new Date(clock.getTime() - 60_000).toISOString()],
    ],
  );
  assert.equal(JSON.stringify(sesiones).includes(session), false, 'nunca el hash de su token');
  assert.deepEqual(await service.ownSessions(actor('mcardenas', 'revisor')), { sesiones: [] }, 'cada uno ve solo las suyas');

  await assert.rejects(service.closeOtherSessions(reader), rejectsWith('INVALID_ARGUMENT'), 'sin una sesión con contraseña no hay «demás»');
  assert.deepEqual(await service.closeOtherSessions(here), { cerradas: 1 });
  assert.equal(await service.panelSession(first.token), undefined, 'la otra se cerró');
  assert.ok(await service.panelSession(second.token), 'esta sigue');
  assert.deepEqual((await auditOf('cerrar_sesiones')).at(-1)?.['counts'], { cerradas: 1 });
});

test('la purga de la base de cuentas usa auth.retentionDays (90 si falta), deja los enlaces 30 días y queda en la auditoría; sin la base, no hace nada (SC-2026-041)', async () => {
  const cutoffs: Array<{ attempts: string; tokens: string; resets: string }> = [];
  const spy = Object.assign(Object.create(accounts) as MemoryAccounts, {
    purge: async (given: { attempts: Date; tokens: Date; resets: Date }) => {
      cutoffs.push({ attempts: given.attempts.toISOString(), tokens: given.tokens.toISOString(), resets: given.resets.toISOString() });
      return { intentos: 3, tokens: 2, restablecimientos: 1 };
    },
  });
  const ago = (days: number) => new Date(clock.getTime() - days * 86_400_000).toISOString();
  const byDefault = await openService(fx, { accounts: spy, now: () => clock });
  assert.deepEqual(await byDefault.purgeAccounts(), { intentos: 3, tokens: 2, restablecimientos: 1 });
  const shorter = await openService(fx, { accounts: spy, now: () => clock, config: { ...fx.config, auth: { retentionDays: 30 } } });
  await shorter.purgeAccounts();
  assert.deepEqual(cutoffs, [
    { attempts: ago(90), tokens: ago(90), resets: ago(30) },
    { attempts: ago(30), tokens: ago(30), resets: ago(30) },
  ]);
  const audit = await readFile(path.join(fx.config.configDir, 'auditoria', `${clock.toISOString().slice(0, 7)}.jsonl`), 'utf8');
  const lines = audit
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as Record<string, unknown>)
    .filter((line) => line['tool'] === 'purgar_cuentas');
  assert.deepEqual(
    lines.map((line) => [line['user'], line['client'], line['counts']]),
    [
      ['servidor', 'scheduler', { intentos: 3, tokens: 2, restablecimientos: 1, dias: 90 }],
      ['servidor', 'scheduler', { intentos: 3, tokens: 2, restablecimientos: 1, dias: 30 }],
    ],
  );
  assert.equal(await fx.service.purgeAccounts(), undefined, 'sin la base de cuentas');
});
