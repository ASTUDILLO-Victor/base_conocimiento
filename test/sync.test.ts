import assert from 'node:assert/strict';
import { access, mkdir, readFile, rename, rm, utimes, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { actor, ADMIN, createFixture, openService } from './helpers.ts';

/** Manual edits on the server that change which file holds an ID: a copy of a note, or a note moved to another folder. */

const dev = actor('dev1', 'contribuidor');

test('una copia hecha a mano en el servidor deja el ID ambiguo al instante, como tras un reinicio; borrarla lo resuelve', async () => {
  const fresh = await createFixture();
  try {
    const created = await fresh.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Tesorería', campos: { codigo_modulo: 'TES' } });
    const original = path.join(fresh.config.vaultDir, ...created.ruta.split('/'));
    // Obsidian's "Make a copy" keeps the frontmatter, ID included, in a file with another name.
    const copy = original.replace(/\.md$/, ' 1.md');
    await writeFile(copy, await readFile(original, 'utf8'));
    await fresh.service.syncManualChanges();

    await assert.rejects(fresh.service.get(dev, { id: created.id }), { code: 'AMBIGUOUS_ID' });
    const duplicates = (await fresh.service.auditVault(ADMIN)).ids_duplicados.map((duplicate) => [duplicate.id, duplicate.paths.length]);
    assert.deepEqual(duplicates, [[created.id, 2]]);
    const restarted = await openService(fresh);
    assert.deepEqual(
      (await restarted.auditVault(ADMIN)).ids_duplicados.map((duplicate) => [duplicate.id, duplicate.paths.length]),
      duplicates,
    );

    await rm(copy);
    await fresh.service.syncManualChanges();
    assert.equal((await fresh.service.get(dev, { id: created.id })).ruta, created.ruta);
    assert.deepEqual((await fresh.service.auditVault(ADMIN)).ids_duplicados, []);
  } finally {
    await fresh.cleanup();
  }
});

test('mover una nota a mano a otra carpeta la sigue sirviendo desde su ruta nueva, sin duplicado', async () => {
  const fresh = await createFixture();
  try {
    const created = await fresh.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Tesorería', campos: { codigo_modulo: 'TES' } });
    const moved = path.join(fresh.config.vaultDir, 'Proyectos', 'muranov2-erp', 'Modulos', 'tesoreria-nueva', `${created.id}.md`);
    await mkdir(path.dirname(moved), { recursive: true });
    await rename(path.join(fresh.config.vaultDir, ...created.ruta.split('/')), moved);
    await fresh.service.syncManualChanges();

    assert.equal((await fresh.service.get(dev, { id: created.id })).ruta, `Proyectos/muranov2-erp/Modulos/tesoreria-nueva/${created.id}.md`);
    assert.deepEqual((await fresh.service.auditVault(ADMIN)).ids_duplicados, []);
  } finally {
    await fresh.cleanup();
  }
});

test('al arrancar se borran los temporales viejos de escrituras cortadas; uno reciente puede ser de una escritura en curso', async () => {
  const fresh = await createFixture();
  try {
    const folder = path.join(fresh.config.vaultDir, 'Proyectos', 'muranov2-erp');
    const stale = path.join(folder, 'PRY-ERP.md.0123456789ab.tmp');
    const young = path.join(folder, 'IDX-ERP.md.0123456789ab.tmp');
    const other = path.join(folder, 'notas.tmp');
    for (const file of [stale, young, other]) await writeFile(file, 'a medias');
    const old = new Date(Date.now() - 5 * 60_000);
    await utimes(stale, old, old);
    await utimes(other, old, old);

    await openService(fresh);
    await assert.rejects(access(stale), 'el temporal viejo del servidor se fue');
    await access(young);
    await access(other);
    assert.deepEqual(await fresh.git.changedPaths(), [], 'ningún temporal se confirma');
  } finally {
    await fresh.cleanup();
  }
});
