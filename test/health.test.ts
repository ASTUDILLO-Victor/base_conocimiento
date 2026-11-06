import assert from 'node:assert/strict';
import { appendFile, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { VERIFIABLE_TYPES } from '../src/knowledge/types.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, createFixture, openService, type Fixture } from './helpers.ts';

let fx: Fixture;
let service: KnowledgeService;
let clock = new Date('2026-10-29T10:00:00.000Z');

const vault = (relative: string) => path.join(fx.config.vaultDir, ...relative.split('/'));

before(async () => {
  fx = await createFixture();
  // A service of its own over the fixture's vault, with a clock the tests move.
  service = await openService(fx, { now: () => clock });
});

after(async () => {
  await fx.cleanup();
});

test('el estado informa el commit servido, las entradas y cuándo terminó la última sincronización', async () => {
  const status = service.status();
  assert.equal(status.served_commit, await fx.git.head());
  assert.equal(status.entradas, (await service.list(ADMIN, { limit: 1000 })).total);
  assert.deepEqual(status.problemas_de_carga, []);
  assert.equal(status.ultima_sincronizacion, '2026-10-29T10:00:00.000Z');

  // A run without changes still counts: it shows the loop is alive.
  clock = new Date('2026-10-29T10:00:30.000Z');
  assert.deepEqual(await service.syncManualChanges(), []);
  assert.equal(service.status().ultima_sincronizacion, '2026-10-29T10:00:30.000Z');
  assert.equal(service.status().served_commit, status.served_commit);
});

test('una edición manual en el servidor cambia el commit servido', async () => {
  const previous = service.status().served_commit;
  const project = await service.get(ADMIN, { id: 'PRY-ERP' });
  await appendFile(vault(project.ruta), '\nEditado en Obsidian.\n', 'utf8');
  clock = new Date('2026-10-29T10:01:00.000Z');
  await service.syncManualChanges();
  const status = service.status();
  assert.notEqual(status.served_commit, previous);
  assert.equal(status.served_commit, await fx.git.head());
  assert.equal(status.ultima_sincronizacion, '2026-10-29T10:01:00.000Z');
});

test('una nota rota figura en el estado hasta que se borra, sin repetirse si se vuelve a editar', async () => {
  const broken = 'Proyectos/muranov2-erp/Nota rota.md';
  await writeFile(vault(broken), '---\ntipo: conocimiento\ntitulo: Sin id\n---\n\nTexto.\n', 'utf8');
  await service.syncManualChanges();
  assert.deepEqual(service.status().problemas_de_carga, [{ path: broken, message: 'falta el campo "id"' }]);

  await appendFile(vault(broken), '\nOtra línea, todavía sin id.\n', 'utf8');
  await service.syncManualChanges();
  assert.equal(service.status().problemas_de_carga.length, 1);

  await rm(vault(broken));
  await service.syncManualChanges();
  assert.deepEqual(service.status().problemas_de_carga, []);
});

test('una nota sin frontmatter en Proyectos/ es un problema tanto al sincronizar como al arrancar', async () => {
  const loose = 'Proyectos/muranov2-erp/Apunte suelto.md';
  await writeFile(vault(loose), 'Texto pegado sin frontmatter.\n', 'utf8');
  await service.syncManualChanges();
  const expected = [{ path: loose, message: 'nota sin frontmatter' }];
  assert.deepEqual(service.status().problemas_de_carga, expected);
  assert.deepEqual((await openService(fx)).status().problemas_de_carga, expected, 'un servidor recién iniciado ve lo mismo');

  await rm(vault(loose));
  await service.syncManualChanges();
  assert.deepEqual(service.status().problemas_de_carga, []);
});

test('los pendientes de verificación cuentan solo lo que un revisor verifica, y el estado lista los tokens por vencer y los archivos sin confirmar', async () => {
  // The users' expiry is measured from the real clock: the service's must agree with it here.
  clock = new Date();
  const pending = (await service.list(ADMIN, { verificacion: 'pendiente', incluir_inactivas: true, limit: 1000 })).entries;
  assert.ok(
    pending.some((entry) => entry.tipo === 'indice'),
    'el índice del proyecto nace pendiente',
  );
  const knowledge = pending.filter((entry) => VERIFIABLE_TYPES.includes(entry.tipo));
  assert.ok(knowledge.length > 0 && knowledge.length < pending.length);
  const report = await service.vaultStatus(ADMIN);
  assert.equal(report.pendientes_de_verificacion, knowledge.length);
  assert.equal((await service.auditVault(ADMIN)).pendientes_de_verificacion, knowledge.length, 'kb validar dice lo mismo');
  const erp = knowledge.filter((entry) => entry.proyecto === 'ERP').length;
  assert.equal((await service.project(ADMIN, { project: 'ERP' })).pendientes_de_verificacion, erp, 'get_project también');
  assert.equal((await service.listProjects(ADMIN)).find((project) => project.codigo === 'ERP')?.pendientes_de_verificacion, erp, 'y la lista de proyectos');

  await fx.users.create({ user: 'pronto', name: 'Vence Pronto', email: 'pronto@test.local', role: 'lector', projects: ['*'], validDays: 5 });
  await fx.users.create({ user: 'holgado', name: 'Vence Después', email: 'holgado@test.local', role: 'lector', projects: ['*'], validDays: 30 });
  const expiring = (await service.vaultStatus(ADMIN)).tokens_por_vencer;
  assert.deepEqual(
    expiring.map((token) => [token.user, token.name, Object.keys(token).sort().join()]),
    [['pronto', 'Vence Pronto', 'expires,name,user']],
    'solo el que vence en 14 días o menos, sin nada más del usuario',
  );

  const project = await service.get(ADMIN, { id: 'PRY-ERP' });
  await appendFile(vault(project.ruta), '\nEditado en Obsidian, sin confirmar.\n', 'utf8');
  const edited = await service.vaultStatus(ADMIN);
  assert.deepEqual(edited.archivos_sin_commit, [project.ruta]);
  assert.equal(edited.cambios_sin_commit, 1);
  await service.sync(ADMIN);
  assert.deepEqual((await service.vaultStatus(ADMIN)).archivos_sin_commit, []);
});

test('una nota que se rompe a mano deja de servirse hasta que se corrige, como tras un reinicio', async () => {
  const note = await service.create(ADMIN, { project: 'ERP', tipo: 'conocimiento', titulo: 'Conciliación bancaria semanal' });
  const file = vault(note.ruta);
  const original = await readFile(file, 'utf8');
  await writeFile(file, original.replace(/^id: .*\n/m, ''), 'utf8');
  await service.syncManualChanges();
  await assert.rejects(service.get(ADMIN, { id: note.id }), { code: 'NOT_FOUND' });
  assert.deepEqual(service.status().problemas_de_carga, [{ path: note.ruta, message: 'falta el campo "id"' }]);

  await writeFile(file, original, 'utf8');
  await service.syncManualChanges();
  assert.equal((await service.get(ADMIN, { id: note.id })).version, note.version);
  assert.deepEqual(service.status().problemas_de_carga, []);
});
