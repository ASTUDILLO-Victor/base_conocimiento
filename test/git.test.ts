import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, utimes, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { LocalGit } from '../src/vault/git.ts';

test('un commit con rutas de más de 260 caracteres funciona aunque el vault esté en una carpeta profunda', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-git-largo-'));
  try {
    const git = new LocalGit(root);
    await git.init();
    const file = `Proyectos/${'p'.repeat(100)}/Modulos/${'m'.repeat(100)}/doc/DOC-ERP-20261028-ABCD casos-de-prueba.md`;
    assert.ok(path.join(root, file).length > 260);
    await mkdir(path.dirname(path.join(root, ...file.split('/'))), { recursive: true });
    await writeFile(path.join(root, ...file.split('/')), '# caso\n', 'utf8');
    assert.match(await git.commitPaths([file], 'kb(documento): prueba', { name: 'Admin', email: 'admin@test.local' }), /^[0-9a-f]{40}$/);
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('un commit con cientos de rutas no depende del límite de la línea de comandos', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-git-'));
  try {
    const git = new LocalGit(root);
    await git.init();
    const folder = 'Proyectos/muranov2-erp/Modulos/contabilidad/Opciones';
    await mkdir(path.join(root, ...folder.split('/')), { recursive: true });
    const paths = Array.from({ length: 300 }, (_, i) => `${folder}/OPC-ERP-CON-OPCION-CON-NOMBRE-LARGO-${String(i).padStart(3, '0')}.md`);
    assert.ok(paths.join(' ').length > 20_000);
    for (const file of paths) await writeFile(path.join(root, ...file.split('/')), `# ${file}\n`, 'utf8');
    await writeFile(path.join(root, 'fuera-del-commit.md'), 'pendiente\n', 'utf8');

    const sha = await git.commitPaths(paths, 'kb(migrar): prueba', { name: 'Admin', email: 'admin@test.local' }, { 'KB-Operation': 'migrar-engram' });
    assert.match(sha, /^[0-9a-f]{40}$/);
    assert.deepEqual(await git.changedPaths(), ['fuera-del-commit.md']);
    const [last] = await git.log({ limit: 1 });
    assert.equal(last?.operation, 'migrar-engram');
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('check() distingue una carpeta sin git de un repositorio que no admite commits: merge a medias, lock viejo o carpeta de otro usuario', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-git-estado-'));
  try {
    const git = new LocalGit(root);
    assert.equal((await git.check())?.kind, 'no-repo');
    assert.equal(await git.isRepository(), false);
    assert.equal((await new LocalGit(path.join(root, 'no-existe')).check())?.kind, 'no-repo');

    await git.init();
    assert.equal(await git.check(), undefined);
    assert.equal(await git.isRepository(), true);

    const mergeHead = path.join(root, '.git', 'MERGE_HEAD');
    await writeFile(mergeHead, `${'a'.repeat(40)}\n`);
    assert.deepEqual([(await git.check())?.kind, (await git.check())?.code], ['blocked', 'merge']);
    assert.match((await git.check())?.detail ?? '', /merge pendiente/);
    assert.equal(await git.isRepository(), true, 'bloqueado sigue siendo un repositorio');
    await rm(mergeHead);

    const lock = path.join(root, '.git', 'index.lock');
    await writeFile(lock, '');
    assert.equal(await git.check(), undefined, 'un lock reciente es otro git trabajando');
    const old = new Date(Date.now() - 5 * 60_000);
    await utimes(lock, old, old);
    assert.equal((await git.check())?.code, 'lock');
    assert.match((await git.check())?.detail ?? '', /index\.lock lleva 5 min/);
    await rm(lock);

    // git treats a folder owned by another account as unsafe; the test asks git to pretend, with no global config that could allow it.
    const foreign = new LocalGit(root, {
      GIT_TEST_ASSUME_DIFFERENT_OWNER: '1',
      GIT_CONFIG_GLOBAL: path.join(root, 'sin-config-global'),
      GIT_CONFIG_SYSTEM: path.join(root, 'sin-config-de-sistema'),
    });
    const ownership = await foreign.check();
    assert.deepEqual([ownership?.kind, ownership?.code], ['blocked', 'propiedad']);
    assert.match(ownership?.detail ?? '', /safe\.directory/, 'con el comando que git sugiere');
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});
