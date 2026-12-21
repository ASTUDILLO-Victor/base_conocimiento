import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { canAccessProject } from '../src/access/roles.ts';
import { type Database, DatabaseError } from '../src/access/db.ts';
import { MysqlUserBackend } from '../src/access/mysql-users.ts';
import { readRecords, UserStore, type NewUser } from '../src/access/users.ts';
import { firstAdmin } from '../src/cli/identity.ts';
import { contentVersion } from '../src/vault/repository.ts';
import { actor, ADMIN, createFixture, openService, unreliableGit, type Fixture } from './helpers.ts';

const run = promisify(execFile);
const DAY = 86_400_000;

let fx: Fixture;
const tokens: Record<string, string> = {};

before(async () => {
  fx = await createFixture();
});

after(async () => {
  await fx.cleanup();
});

async function auditText(fixture: Fixture = fx): Promise<string> {
  const dir = path.join(fixture.config.configDir, 'auditoria');
  const files = (await readdir(dir)).filter((name) => name.endsWith('.jsonl')).sort();
  return (await Promise.all(files.map((file) => readFile(path.join(dir, file), 'utf8')))).join('');
}

async function lastAudit(fixture: Fixture = fx): Promise<Record<string, unknown>> {
  return JSON.parse((await auditText(fixture)).trimEnd().split('\n').at(-1)!) as Record<string, unknown>;
}

async function filesOf(commit: string): Promise<string[]> {
  const { stdout } = await run('git', ['-c', 'core.quotepath=off', 'show', '--name-only', '--format=', commit], { cwd: fx.config.vaultDir, windowsHide: true });
  return stdout.split('\n').filter(Boolean).sort();
}

async function lastOperation(id: string): Promise<string | undefined> {
  return (await fx.service.history(ADMIN, { id, limit: 1 })).commits[0]?.operation;
}

test('crear un usuario devuelve su token una sola vez, crea su ficha con el administrador como autor y lo audita', async () => {
  const { usuario, token } = await fx.service.createUser(ADMIN, {
    user: 'ana',
    name: 'Ana Pérez',
    email: 'ana@test.local',
    role: 'contribuidor',
    projects: ['erp'],
    validDays: 30,
  });
  assert.ok(token, 'sin decir la entrega, el token: lo que la consola y la API dieron siempre (SC-2026-026)');
  tokens['ana'] = token;
  assert.match(token, /^kb_[\w-]{43}$/);
  assert.equal('tokenSha256' in usuario, false);
  assert.deepEqual(usuario.projects, ['ERP']);
  assert.equal(fx.users.verify(token)?.user, 'ana');

  const profile = await fx.service.get(ADMIN, { id: 'USR-ana' });
  assert.equal(profile.ruta, '_Usuarios/ana/USR-ana.md');
  assert.equal(profile.frontmatter['nombre'], 'Ana Pérez');
  assert.equal(profile.frontmatter['rol'], 'contribuidor');
  assert.equal(profile.frontmatter['creado_por'], '[[USR-admin]]');
  const head = await fx.git.head();
  assert.deepEqual(await filesOf(head), ['_Usuarios/ana/Contribuciones.md', '_Usuarios/ana/USR-ana.md']);
  assert.equal(await lastOperation('USR-ana'), 'crear-usuario');

  const line = await lastAudit();
  assert.deepEqual([line['tool'], line['ids'], line['commit'], line['result']], ['crear_usuario', ['USR-ana'], head, 'ok']);
  assert.ok(!(await auditText()).includes(token), 'el token nunca llega a la auditoría');
});

test('no se crea un usuario activo dos veces; los datos inválidos y los roles sin permiso se rechazan', async () => {
  const valid: NewUser = { user: 'beto', name: 'Beto Ruiz', email: 'beto@test.local', role: 'lector', projects: ['*'], validDays: 30 };
  await assert.rejects(fx.service.createUser(ADMIN, { ...valid, user: 'ana' }), { code: 'POSSIBLE_DUPLICATE' });
  await assert.rejects(fx.service.createUser(actor('rev1', 'revisor'), valid), { code: 'FORBIDDEN' });
  const wrongs = [
    { user: 'Beto Ruiz' },
    { user: 'servidor' },
    { user: 'desconocido' },
    { user: 'nuevo' },
    { name: 'B' },
    { name: 'Beto <b>' },
    { email: 'beto' },
    { role: 'superusuario' },
    { projects: ['ERP-1'] },
    { projects: [] },
    { projects: ['ASM'] },
    { validDays: 0 },
    { validDays: 1.5 },
    { validDays: 366 },
  ];
  for (const wrong of wrongs) {
    await assert.rejects(fx.service.createUser(ADMIN, { ...valid, ...wrong } as NewUser), { code: 'INVALID_ARGUMENT' }, JSON.stringify(wrong));
  }
  await assert.rejects(
    fx.service.createUser(ADMIN, { ...valid, user: 'scheduler' }),
    { code: 'INVALID_ARGUMENT', details: { problemas: [{ campo: 'usuario', mensaje: 'Este nombre lo usa el sistema: elija otro usuario.' }] } },
    'un nombre del sistema se rechaza nombrando el campo',
  );
  await assert.rejects(fx.users.create({ ...valid, user: 'administrador' }), /reservado por el sistema/, 'el store lo rechaza aunque no pase por el servicio');
  await assert.rejects(
    fx.service.createUser(ADMIN, { ...valid, projects: [] }),
    { code: 'INVALID_ARGUMENT', details: { problemas: [{ campo: 'proyectos', mensaje: 'Elija al menos un proyecto, o * para todos.' }] } },
    'sin proyectos no hay acceso a nada: se rechaza nombrando el campo',
  );
  await assert.rejects(
    fx.service.createUser(ADMIN, { ...valid, projects: ['ASM'] }),
    { code: 'INVALID_ARGUMENT', details: { problemas: [{ campo: 'proyectos', mensaje: 'No hay un proyecto ASM.' }] } },
    'un proyecto que no está en el vault se rechaza nombrando el campo',
  );
  assert.equal(
    fx.users.list().some((user) => user.user === 'beto'),
    false,
  );
});

test('editar nombre y rol actualiza usuarios.json y la ficha; un cambio que no toca la ficha no hace commit', async () => {
  const updated = await fx.service.updateUser(ADMIN, 'ana', { role: 'revisor', name: 'Ana María Pérez' });
  assert.equal(updated.role, 'revisor');
  const profile = await fx.service.get(ADMIN, { id: 'USR-ana' });
  assert.equal(profile.frontmatter['rol'], 'revisor');
  assert.equal(profile.frontmatter['titulo'], 'Ana María Pérez');
  assert.deepEqual(profile.frontmatter['aliases'], ['Ana María Pérez', 'Ana Pérez']);
  assert.equal(profile.frontmatter['actualizado_por'], '[[USR-admin]]');
  assert.equal(await lastOperation('USR-ana'), 'editar-usuario');
  // The audit line keeps the access before and after (SC-2026-041), never the email.
  const edited = (await auditText())
    .trimEnd()
    .split('\n')
    .map((text) => JSON.parse(text) as Record<string, unknown>)
    .findLast((record) => record['tool'] === 'editar_usuario');
  assert.deepEqual(edited?.['cambios'], [
    { clave: 'rol', antes: 'contribuidor', despues: 'revisor' },
    { clave: 'proyectos', antes: ['ERP'], despues: ['ERP'] },
  ]);
  assert.ok(!JSON.stringify(edited).includes('@test.local'), 'sin el correo');

  const head = await fx.git.head();
  const inHalfAYear = new Date(Date.now() + 180 * DAY).toISOString().slice(0, 10);
  const changed = await fx.service.updateUser(ADMIN, 'ana', { email: 'ana.perez@test.local', projects: ['erp'], expires: inHalfAYear });
  assert.equal(changed.email, 'ana.perez@test.local');
  assert.deepEqual(changed.projects, ['ERP']);
  assert.equal(changed.expires, `${inHalfAYear}T00:00:00.000Z`);
  assert.equal(await fx.git.head(), head);
  const line = await lastAudit();
  assert.deepEqual([line['tool'], line['ids'], line['commit']], ['editar_usuario', ['USR-ana'], undefined]);
  assert.equal(fx.users.verify(tokens['ana']!)?.role, 'revisor', 'el token sigue sirviendo con el rol nuevo');

  await assert.rejects(fx.service.updateUser(ADMIN, 'ana', {}), { code: 'INVALID_ARGUMENT' });
  await assert.rejects(fx.service.updateUser(ADMIN, 'ana', { expires: 'el mes que viene' }), { code: 'INVALID_ARGUMENT' });
  await assert.rejects(fx.service.updateUser(ADMIN, 'ana', { projects: [] }), { code: 'INVALID_ARGUMENT' }, 'editar tampoco deja sin proyectos');
  await assert.rejects(fx.service.updateUser(ADMIN, 'ana', { projects: ['ASM'] }), { code: 'INVALID_ARGUMENT' }, 'ni da un proyecto que no existe');
  await assert.rejects(
    fx.service.updateUser(ADMIN, 'ana', { expires: '2020-01-01' }),
    { code: 'INVALID_ARGUMENT', details: { problemas: [{ campo: 'vence', mensaje: 'La fecha ya pasó. Para quitarle el acceso, revoque el usuario.' }] } },
    'una fecha pasada no es una forma de revocar',
  );
  await assert.rejects(
    fx.service.updateUser(ADMIN, 'ana', { expires: new Date(Date.now() + 400 * DAY).toISOString() }),
    { code: 'INVALID_ARGUMENT', details: { problemas: [{ campo: 'vence', mensaje: 'Elija una fecha dentro de los próximos 365 días.' }] } },
    'ni más de un año',
  );
  await assert.rejects(
    fx.service.renewToken(ADMIN, 'ana', 366),
    { code: 'INVALID_ARGUMENT', details: { problemas: [{ campo: 'dias', mensaje: 'Indique un número entero de días, de 1 a 365.' }] } },
    'renovar tiene el mismo tope',
  );
  assert.equal((await fx.service.getUser(ADMIN, 'ana')).expires, `${inHalfAYear}T00:00:00.000Z`, 'nada de eso cambió el vencimiento');
  assert.deepEqual((await fx.service.getUser(ADMIN, 'ana')).projects, ['ERP']);
  await assert.rejects(fx.service.updateUser(ADMIN, 'nadie', { name: 'Nadie Nunca' }), { code: 'NOT_FOUND' });
});

test('renovar entrega un token nuevo y el anterior deja de servir', async () => {
  const { usuario, token } = await fx.service.renewToken(ADMIN, 'ana', 90);
  assert.notEqual(token, tokens['ana']);
  assert.equal(fx.users.verify(tokens['ana']!), undefined);
  assert.equal(fx.users.verify(token)?.user, 'ana');
  assert.ok(Math.abs(Date.parse(usuario.expires) - (Date.now() + 90 * DAY)) < 60_000);
  tokens['ana'] = token;

  const line = await lastAudit();
  assert.deepEqual([line['tool'], line['ids'], line['commit']], ['renovar_token', ['USR-ana'], undefined]);
  assert.ok(!(await auditText()).includes(token));
});

test('cualquiera ve su propio registro (la sesión del panel empieza ahí), y solo un administrador el de los demás', async () => {
  const ana = actor('ana', 'contribuidor', ['ERP']);
  const seen = await fx.service.getUser(ana, 'ana');
  assert.deepEqual([seen.user, seen.role], ['ana', 'revisor'], 'lo que dice el registro (editado arriba), no el actor');
  await assert.rejects(fx.service.getUser(ana, 'admin'), { code: 'FORBIDDEN' });
  await assert.rejects(fx.service.getUser(ana, 'ANA'), { code: 'FORBIDDEN' }, 'el nombre se compara tal cual: ante la duda, no');
  await assert.rejects(fx.service.listUsers(ana), { code: 'FORBIDDEN' });
});

test('un administrador no puede revocarse ni quitarse el rol, pero sí cambiar su nombre', async () => {
  await fx.service.createUser(ADMIN, { user: 'jefa', name: 'Jefa de Sistemas', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  const me = actor('jefa', 'admin');
  await assert.rejects(fx.service.revokeUser(me, 'jefa'), { code: 'FORBIDDEN' });
  await assert.rejects(fx.service.updateUser(me, 'jefa', { role: 'revisor' }), { code: 'FORBIDDEN' });
  const renamed = await fx.service.updateUser(me, 'jefa', { name: 'Jefa del Área de Sistemas' });
  assert.equal(renamed.name, 'Jefa del Área de Sistemas');
  assert.equal((await fx.service.get(ADMIN, { id: 'USR-jefa' })).frontmatter['actualizado_por'], '[[USR-jefa]]');
});

test('revocar corta el acceso y archiva la ficha; un revocado se puede volver a crear y su ficha vuelve a estar vigente', async () => {
  const revoked = await fx.service.revokeUser(ADMIN, 'ana');
  assert.equal(revoked.active, false);
  assert.equal(fx.users.verify(tokens['ana']!), undefined);
  const archived = await fx.service.get(ADMIN, { id: 'USR-ana' });
  assert.deepEqual(
    [archived.frontmatter['usuario'], archived.frontmatter['estado'], archived.frontmatter['actualizado_por']],
    ['ana', 'archivado', '[[USR-admin]]'],
    'la ficha queda, archivada',
  );
  assert.equal(await lastOperation('USR-ana'), 'revocar-usuario');
  const line = await lastAudit();
  assert.deepEqual([line['tool'], line['ids'], line['commit']], ['revocar_usuario', ['USR-ana'], await fx.git.head()]);
  const { stdout: subject } = await run('git', ['log', '-1', '--format=%s'], { cwd: fx.config.vaultDir, windowsHide: true });
  assert.equal(subject.trim(), 'kb(usuario): USR-ana revocado');
  await assert.rejects(fx.service.revokeUser(ADMIN, 'ana'), { code: 'NOT_FOUND' });
  await assert.rejects(fx.service.renewToken(ADMIN, 'ana', 30), { code: 'NOT_FOUND' });
  assert.equal((await fx.service.getUser(ADMIN, 'ana')).active, false);
  assert.deepEqual(
    (await fx.service.listUsers(ADMIN)).map((user) => [user.user, user.active]),
    [
      ['ana', false],
      ['jefa', true],
    ],
  );

  const head = await fx.git.head();
  const again = await fx.service.createUser(ADMIN, {
    user: 'ana',
    name: 'Ana María Pérez',
    email: 'ana@test.local',
    role: 'revisor',
    projects: ['ERP'],
    validDays: 30,
  });
  assert.equal(again.usuario.active, true);
  assert.ok(again.token);
  assert.equal(fx.users.verify(again.token)?.user, 'ana');
  assert.notEqual(await fx.git.head(), head, 'la ficha vuelve a estar vigente: hay commit');
  assert.equal((await fx.service.get(ADMIN, { id: 'USR-ana' })).frontmatter['estado'], 'vigente');
  assert.equal(await lastOperation('USR-ana'), 'crear-usuario');
});

test('si falla el commit de la ficha, el usuario no se crea y basta con reintentar', async () => {
  const git = unreliableGit(fx.git);
  const service = await openService(fx, { git });
  const input: NewUser = { user: 'caro', name: 'Carolina Vera', email: 'caro@test.local', role: 'lector', projects: ['*'], validDays: 30 };

  git.failNextCommit = true;
  await assert.rejects(service.createUser(ADMIN, input), { code: 'WRITE_FAILED' });
  assert.equal(
    fx.users.list().some((user) => user.user === 'caro'),
    false,
    'nadie recibió un token',
  );
  assert.deepEqual(await fx.git.changedPaths(), []);

  const retried = await service.createUser(ADMIN, input);
  assert.equal(retried.usuario.user, 'caro');
  assert.equal((await service.get(ADMIN, { id: 'USR-caro' })).frontmatter['rol'], 'lector');
});

test('el primer administrador se registra a sí mismo: su ficha se escribe una sola vez y su alta queda como no autenticada', async () => {
  const fresh = await createFixture();
  try {
    // The name arrives as typed on the command line; the service trims it.
    const input: NewUser = { user: 'vastudillo', name: '  Victor Astudillo ', email: 'vastudillo@test.local', role: 'admin', projects: ['*'], validDays: 30 };
    const { usuario } = await fresh.service.createUser(firstAdmin(input), input);
    assert.equal(usuario.name, 'Victor Astudillo');

    const line = await lastAudit(fresh);
    assert.deepEqual([line['tool'], line['user'], line['authenticated'], line['client']], ['crear_usuario', 'vastudillo', false, 'cli']);
    const { stdout } = await run('git', ['log', '-1', '--format=%(trailers:key=KB-Authenticated,valueonly)'], {
      cwd: fresh.config.vaultDir,
      windowsHide: true,
    });
    assert.equal(stdout.trim(), 'false');

    const profile = await fresh.service.get(ADMIN, { id: 'USR-vastudillo' });
    const raw = await readFile(path.join(fresh.config.vaultDir, ...profile.ruta.split('/')), 'utf8');
    assert.equal(profile.version, contentVersion(raw), 'el índice sirve la misma ficha que hay en disco');
    assert.equal(profile.frontmatter['titulo'], 'Victor Astudillo');
    assert.equal(profile.frontmatter['creado_por'], '[[USR-vastudillo]]');
  } finally {
    await fresh.cleanup();
  }
});

test('reparar la identidad acredita a un usuario registrado lo firmado con un nombre que nunca lo fue, en un solo commit', async () => {
  const fresh = await createFixture();
  try {
    // The fixture's ADMIN is not in usuarios.json: it plays the "administrador" the CLI signed as before C1.
    await fresh.service.create(ADMIN, {
      project: 'ERP',
      tipo: 'modulo',
      titulo: 'Cuentas por Cobrar',
      campos: { codigo_modulo: 'CXC' },
      secciones: { Descripción: 'Lo mantiene [[USR-admin|el administrador]].' },
      origen: 'humano',
    });
    await fresh.service.createUser(ADMIN, {
      user: 'vastudillo',
      name: 'Victor Astudillo',
      email: 'vastudillo@test.local',
      role: 'admin',
      projects: ['*'],
      validDays: 30,
    });
    const me = actor('vastudillo', 'admin');
    const dates = Object.fromEntries(
      await Promise.all(['PRY-ERP', 'MOD-ERP-CXC'].map(async (id) => [id, (await fresh.service.get(me, { id })).frontmatter['actualizado']] as const)),
    );

    const { ids, commit } = await fresh.service.repairIdentity(me, 'admin', 'vastudillo');
    assert.deepEqual(ids, ['IDX-ERP', 'MOD-ERP-CXC', 'PRY-ERP', 'USR-vastudillo']);
    for (const id of ids) {
      const entry = await fresh.service.get(me, { id });
      assert.equal(entry.frontmatter['creado_por'], '[[USR-vastudillo]]', id);
      assert.equal(entry.frontmatter['actualizado_por'], '[[USR-vastudillo]]', id);
    }
    for (const [id, date] of Object.entries(dates))
      assert.equal((await fresh.service.get(me, { id })).frontmatter['actualizado'], date, 'las fechas no cambian');
    const module = await fresh.service.get(me, { id: 'MOD-ERP-CXC' });
    assert.match(await readFile(path.join(fresh.config.vaultDir, ...module.ruta.split('/')), 'utf8'), /\[\[USR-vastudillo\|el administrador\]\]/);
    await assert.rejects(fresh.service.get(me, { id: 'USR-admin' }), { code: 'NOT_FOUND' });
    assert.deepEqual((await fresh.service.auditVault(me)).enlaces_rotos, []);

    const { stdout } = await run('git', ['-c', 'core.quotepath=off', 'show', '--name-status', '--format=%s%n%(trailers:key=KB-Operation,valueonly)', commit], {
      cwd: fresh.config.vaultDir,
      windowsHide: true,
    });
    assert.match(stdout, /^kb\(reparar\): la autoría de USR-admin pasa a USR-vastudillo\nreparar-identidad\n/);
    assert.match(stdout, /^D\t_Usuarios\/admin\/USR-admin\.md$/m);
    assert.match(stdout, /^D\t_Usuarios\/admin\/Contribuciones\.md$/m);
    const line = (await auditText(fresh))
      .trimEnd()
      .split('\n')
      .map((text) => JSON.parse(text) as Record<string, unknown>)
      .findLast((record) => record['tool'] === 'reparar_identidad')!;
    assert.deepEqual([line['user'], line['ids'], line['commit']], ['vastudillo', [...ids, 'USR-admin'], commit]);
    assert.ok((await auditText(fresh)).includes('"user":"admin"'), 'las líneas de auditoría anteriores conservan el nombre viejo');

    const reopened = await openService(fresh);
    await assert.rejects(reopened.get(me, { id: 'USR-admin' }), { code: 'NOT_FOUND' });
    assert.deepEqual(await fresh.git.changedPaths(), []);
  } finally {
    await fresh.cleanup();
  }
});

test('reparar la identidad nunca reasigna a un usuario registrado, activo o revocado, y no escribe nada si el pedido no sirve', async () => {
  const jefa = actor('jefa', 'admin');
  const head = await fx.git.head();
  await assert.rejects(fx.service.repairIdentity(jefa, 'caro', 'jefa'), { code: 'FORBIDDEN' });
  await assert.rejects(fx.service.repairIdentity(jefa, 'ana', 'jefa'), { code: 'FORBIDDEN' }, 'ana está revocada pero sigue registrada');
  await assert.rejects(fx.service.repairIdentity(actor('rev1', 'revisor'), 'admin', 'jefa'), { code: 'FORBIDDEN' });
  await assert.rejects(fx.service.repairIdentity(jefa, 'jefa', 'jefa'), { code: 'INVALID_ARGUMENT' });
  await assert.rejects(fx.service.repairIdentity(jefa, 'Admin KB', 'jefa'), { code: 'INVALID_ARGUMENT' });
  await assert.rejects(fx.service.repairIdentity(jefa, 'admin', 'nadie'), { code: 'NOT_FOUND' });
  await assert.rejects(fx.service.repairIdentity(jefa, 'fantasma', 'jefa'), { code: 'NOT_FOUND' }, 'nada menciona a USR-fantasma');
  await assert.rejects(
    fx.service.repairIdentity(jefa, 'administrador', 'jefa'),
    { code: 'NOT_FOUND' },
    'un nombre reservado sirve como nombre a acreditar: solo que nada lo menciona',
  );
  assert.equal(await fx.git.head(), head);
  assert.equal((await lastAudit())['code'], 'NOT_FOUND');
});

test('un usuarios.json con registros ilegibles los conserva sin cargarlos, y uno roto a mitad de servicio no deja a nadie afuera', async () => {
  const file = path.join(fx.config.configDir, 'usuarios.json');
  const { token } = await fx.service.createUser(ADMIN, {
    user: 'dani',
    name: 'Dani',
    email: 'dani@test.local',
    role: 'lector',
    projects: ['*'],
    validDays: 30,
  });
  assert.ok(token);
  const original = await readFile(file, 'utf8');
  const records = JSON.parse(original) as Array<Record<string, unknown>>;

  // An expiry edited by hand into something unreadable would never expire: the record is kept aside and cannot authenticate.
  const eternal = { ...records[0], user: 'eterno', tokenSha256: 'a'.repeat(64), expires: 'ayer' };
  await writeFile(file, JSON.stringify([...records, eternal, { user: 'sin-rol' }], null, 2));
  await fx.users.refresh();
  assert.equal(fx.users.find('eterno'), undefined);
  assert.deepEqual(fx.users.problems(), []);
  assert.deepEqual(fx.users.warnings(), [`${file}: 2 registro(s) ilegible(s), conservados sin cargar`]);
  await assert.rejects(
    fx.service.createUser(ADMIN, { user: 'eterno', name: 'Eterno', email: 'e@test.local', role: 'lector', projects: ['*'], validDays: 1 }),
    /registro ilegible/,
  );
  await fx.service.createUser(ADMIN, { user: 'cata', name: 'Cata', email: 'cata@test.local', role: 'lector', projects: ['*'], validDays: 30 });
  const saved = JSON.parse(await readFile(file, 'utf8')) as Array<Record<string, unknown>>;
  assert.ok(
    saved.some((record) => record['user'] === 'eterno' && record['expires'] === 'ayer'),
    'guardar no borra el registro ilegible',
  );
  assert.ok(saved.some((record) => record['user'] === 'sin-rol'));
  assert.ok(saved.some((record) => record['user'] === 'cata'));

  // The file breaks while the server runs: the users known so far keep working until it changes again.
  await writeFile(file, '{ "no": "es una lista"');
  await fx.users.refresh();
  assert.equal(fx.users.verify(token)?.user, 'dani', 'dani sigue entrando');
  assert.match(fx.users.problems()[0] ?? '', /usuarios\.json no se puede leer/);
  await assert.rejects(new UserStore(fx.config.configDir).load(), /usuarios\.json no se puede leer/, 'un proceso que arranca con el archivo así se detiene');
  await writeFile(file, '{}');
  await fx.users.refresh();
  assert.match(fx.users.problems()[0] ?? '', /debe ser una lista de usuarios/);
  assert.equal(fx.users.verify(token)?.user, 'dani');

  await writeFile(file, JSON.stringify(saved, null, 2));
  await fx.users.refresh();
  assert.deepEqual(fx.users.problems(), []);
  assert.equal(fx.users.find('cata')?.name, 'Cata');
});

test('una lista de proyectos vacía que llega al store sin pasar por el servicio no abre ningún proyecto, y el store lo avisa', async () => {
  const before = fx.users.warnings();
  await fx.users.create({ user: 'nadie', name: 'Nadie Nunca', email: 'nadie@test.local', role: 'lector', projects: [], validDays: 1 });
  assert.deepEqual(fx.users.find('nadie')?.projects, [], 'el store guarda la lista tal cual: vacía no es «todos»');
  assert.equal(canAccessProject(UserStore.toActor(fx.users.find('nadie')!, true), 'ERP'), false);
  assert.ok(
    fx.users.warnings().some((warning) => warning.includes('1 usuario(s) activo(s) sin proyectos') && warning.endsWith(': nadie')),
    fx.users.warnings().join('\n'),
  );
  assert.deepEqual((await fx.users.update('nadie', { projects: [] })).projects, [], 'editar tampoco la convierte en «todos»');
  await fx.users.revoke('nadie');
  assert.deepEqual(fx.users.warnings(), before, 'un revocado sin proyectos no es un aviso');
});

test('los tokens que vencen en menos de 14 días se listan con nombre, y el estado del vault los avisa', async () => {
  await fx.service.createUser(ADMIN, { user: 'eli', name: 'Eli', email: 'eli@test.local', role: 'lector', projects: ['*'], validDays: 5 });
  const soon = fx.users.expiringSoon();
  assert.deepEqual(
    soon.map((user) => user.user),
    ['eli'],
    'los de 30 días no',
  );
  assert.equal('tokenSha256' in (soon[0] ?? {}), false);
  const { avisos } = fx.service.status();
  assert.ok(
    avisos.some((aviso) => /1 token\(s\) vencen en menos de 14 días: eli \(\d{4}-\d{2}-\d{2}\)/.test(aviso)),
    JSON.stringify(avisos),
  );
  assert.ok(fx.service.probe().avisos.includes('tokens_por_vencer'));
});

/** A database for `MysqlUserBackend` that answers every query with `answer`. */
function fakeDatabase(answer: (statement: string) => Promise<unknown[]>): Database {
  return {
    where: 'kb_usuarios en 10.0.0.1:3306',
    rows: async <T>(statement: string) => (await answer(statement)) as T[],
    run: async () => ({ insertId: 0, affectedRows: 0 }),
    transaction: () => Promise.reject(new Error('sin transacciones en esta prueba')),
    close: async () => undefined,
  };
}

const ANA = {
  user: 'ana',
  name: 'Ana Lectora',
  email: 'ana@viamatica.test',
  role: 'lector',
  allProjects: 1,
  active: 1,
  created: '2026-11-01 00:00:00.000',
  tokenSha256: 'a'.repeat(64),
  expires: '2099-01-01 00:00:00.000',
  tokenRevoked: null,
};

test('con la base caída los usuarios ya leídos siguen, y se le vuelve a preguntar pasado refreshMs, no en cada pedido', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 0 });
  let queries = 0;
  let down = false;
  const users = new UserStore(
    new MysqlUserBackend(
      fakeDatabase(async (statement) => {
        queries++;
        if (down) throw new DatabaseError('kb_usuarios en 10.0.0.1:3306: no responde (ETIMEDOUT)', 'ETIMEDOUT');
        return statement.includes('usuario_proyecto') ? [] : [ANA];
      }),
      5000,
    ),
  );
  await users.load();
  assert.equal(queries, 2, 'una lectura: los usuarios y sus proyectos');
  down = true;
  t.mock.timers.tick(5000);
  await users.refresh();
  assert.equal(queries, 3);
  assert.match(users.problems()[0] ?? '', /no responde \(ETIMEDOUT\)/);
  assert.equal(users.find('ana')?.name, 'Ana Lectora', 'los usuarios leídos antes siguen');
  await users.refresh();
  await users.refresh();
  assert.equal(queries, 3, 'recién fallada, no se le vuelve a preguntar en cada pedido');
  down = false;
  t.mock.timers.tick(5000);
  await users.refresh();
  assert.equal(queries, 5);
  assert.deepEqual(users.problems(), []);
});

test('los pedidos que llegan mientras se leen los usuarios esperan esa lectura: una, no una por pedido', async () => {
  let queries = 0;
  let open: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    open = resolve;
  });
  const users = new UserStore(
    new MysqlUserBackend(
      fakeDatabase(async (statement) => {
        queries++;
        await gate;
        return statement.includes('usuario_proyecto') ? [] : [ANA];
      }),
      0,
    ),
  );
  const pending = Promise.all([users.refresh(), users.refresh(), users.refresh(), users.refresh()]);
  await new Promise((resolve) => setImmediate(resolve));
  open();
  await pending;
  assert.equal(queries, 2, 'una lectura para los cuatro pedidos');
  assert.equal(users.find('ana')?.email, 'ana@viamatica.test');
  await users.refresh(true);
  assert.equal(queries, 4, 'una escritura lee siempre');
});

test('la marca de cuenta de servicio vale solo como true: un usuarios.json tocado a mano con otro valor deja el registro aparte', () => {
  const record = {
    user: 'prueba-humo',
    name: 'Prueba de humo',
    email: 'humo@test.local',
    role: 'lector',
    projects: ['*'],
    tokenSha256: 'a'.repeat(64),
    created: '2026-11-17T15:00:00.000Z',
    expires: '2027-02-15T15:00:00.000Z',
    active: true,
  };
  const { users, unreadable } = readRecords([{ ...record, service: true }, record, { ...record, user: 'otro', service: 'si' }]);
  assert.deepEqual(
    users.map((user) => [user.user, user.service]),
    [
      ['prueba-humo', true],
      ['prueba-humo', undefined],
    ],
  );
  assert.equal(unreadable.length, 1, 'nunca autentica');
});
