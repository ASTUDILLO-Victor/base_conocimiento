import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { parse } from 'yaml';
import { rootIndexBody } from '../src/knowledge/views.ts';
import { initVault, VaultInitError } from '../src/service/vault-init.ts';
import { LocalGit } from '../src/vault/git.ts';
import { VaultRepository } from '../src/vault/repository.ts';

const AUTHOR = { name: 'Administrador KB', email: 'admin-kb@test.local' };

function deps(dir: string) {
  return { repo: new VaultRepository(dir), git: new LocalGit(dir) };
}

test('el vault se crea en una carpeta nueva, con su estructura y un primer commit limpio', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-init-'));
  try {
    const vault = path.join(root, 'vault');
    const commit = await initVault(deps(vault), AUTHOR);
    const git = new LocalGit(vault);
    assert.equal(await git.head(), commit);
    assert.deepEqual(await git.changedPaths(), []);
    assert.equal(await readFile(path.join(vault, 'INDEX.md'), 'utf8'), rootIndexBody());
    const [first] = await git.log({ limit: 1 });
    assert.deepEqual([first?.author, first?.operation], ['Administrador KB', 'init']);

    const system = path.join(vault, '_Sistema');
    assert.deepEqual((await readdir(path.join(system, 'Politicas'))).sort(), ['Confidencialidad.md', 'Contribucion.md', 'Nomenclatura.md', 'Seguridad.md']);
    assert.deepEqual(parse(await readFile(path.join(system, 'Configuracion', 'kb.yaml'), 'utf8')), { version_esquema: 1, vocabularios: { tags: [] } });
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('el vault no se crea sobre una carpeta que ya tiene archivos', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-init-'));
  try {
    await writeFile(path.join(root, 'notas.md'), 'algo que ya estaba\n', 'utf8');
    await assert.rejects(initVault(deps(root), AUTHOR), VaultInitError);
    assert.equal(await new LocalGit(root).isRepository(), false);
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('las plantillas de Obsidian hacen nacer cada nota como el servidor: lo que nadie verifica, no-verificable (SC-2026-018)', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-init-'));
  try {
    const vault = path.join(root, 'vault');
    await initVault(deps(vault), AUTHOR);
    const verdictOf = async (type: string) =>
      /^verificacion: (.+)$/m.exec(await readFile(path.join(vault, '_Sistema', 'Plantillas', `${type}.md`), 'utf8'))?.[1];
    for (const type of ['usuario', 'indice', 'propuesta', 'tabla']) assert.equal(await verdictOf(type), 'no-verificable', type);
    for (const type of ['fix', 'conocimiento', 'opcion', 'proyecto']) assert.equal(await verdictOf(type), 'pendiente', type);
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});
