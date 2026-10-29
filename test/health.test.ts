import assert from 'node:assert/strict';
import { appendFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { KnowledgeService } from '../src/service/knowledge-service.ts';
import { LocalGit } from '../src/vault/git.ts';
import { VaultRepository } from '../src/vault/repository.ts';
import { KnowledgeIndex } from '../src/vault/search-index.ts';
import { ADMIN, createFixture, type Fixture } from './helpers.ts';

let fx: Fixture;
let service: KnowledgeService;
let clock = new Date('2026-10-29T10:00:00.000Z');

const vault = (relative: string) => path.join(fx.config.vaultDir, ...relative.split('/'));

before(async () => {
  fx = await createFixture();
  // A service of its own over the fixture's vault, with a clock the tests move.
  service = new KnowledgeService({
    config: fx.config,
    repo: new VaultRepository(fx.config.vaultDir),
    git: new LocalGit(fx.config.vaultDir),
    index: new KnowledgeIndex(),
    audit: fx.audit,
    now: () => clock,
  });
  await service.start();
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
