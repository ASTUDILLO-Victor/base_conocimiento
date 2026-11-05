import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { AuditLog } from '../src/access/audit.ts';
import { UserStore } from '../src/access/users.ts';
import { exists } from '../src/backup/archivos.ts';
import { BUNDLE_FILE, type BackupManifest, createBackup, MANIFEST_FILE } from '../src/backup/respaldo.ts';
import { RestoreError, restoreBackup } from '../src/backup/restaurar.ts';
import { type KbConfig, loadConfig } from '../src/config.ts';
import { KnowledgeService } from '../src/service/knowledge-service.ts';
import { LocalGit } from '../src/vault/git.ts';
import { VaultRepository } from '../src/vault/repository.ts';
import { KnowledgeIndex } from '../src/vault/search-index.ts';
import { ADMIN, createFixture, type Fixture } from './helpers.ts';

const run = promisify(execFile);
const PASSPHRASE = 'clave de la restauración';

async function git(cwd: string, ...args: string[]): Promise<string> {
  return (await run('git', args, { cwd, windowsHide: true })).stdout.trim();
}

/** A fixture with a module, a registered user, the configuration file the CLI writes, and one hand edit nobody committed. */
async function fixtureWithContent(): Promise<Fixture> {
  const fx = await createFixture();
  await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Cuentas por Cobrar', campos: { codigo_modulo: 'CXC' }, origen: 'humano' });
  await fx.service.createUser(ADMIN, { user: 'ana', name: 'Ana Pérez', email: 'ana@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 });
  await writeFile(
    path.join(fx.config.configDir, 'kb.config.json'),
    '{\n  "vaultDir": "../vault",\n  "port": 8787,\n  "allowedHosts": ["kb.test.local"]\n}\n',
    'utf8',
  );
  await writeFile(path.join(fx.config.vaultDir, 'README.md'), '# Editado a mano en Obsidian\n', 'utf8');
  return fx;
}

/** The server over a configuration folder, as the drill starts it after `kb restaurar`; it commits nothing. */
async function entriesServed(config: KbConfig): Promise<number> {
  const audit = new AuditLog(config.configDir);
  await audit.load();
  const users = new UserStore(config.configDir);
  await users.load();
  const service = new KnowledgeService({
    config,
    repo: new VaultRepository(config.vaultDir),
    git: new LocalGit(config.vaultDir),
    index: new KnowledgeIndex(),
    audit,
    users,
  });
  return (await service.start({ sync: false })).entries;
}

test('restaurar reproduce el vault commit a commit, deja la configuración apuntando a la copia y el servidor arranca sobre ella con las mismas entradas', async () => {
  const fx = await fixtureWithContent();
  try {
    const { folder, manifest } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos') });
    const vault = path.join(fx.root, 'copia', 'vault');
    const config = path.join(fx.root, 'copia', 'config');
    const result = await restoreBackup({ source: folder, vaultDir: vault, configDir: config });
    assert.equal(result.ok, true, JSON.stringify(result.comparaciones.filter((comparison) => !comparison.coincide)));
    assert.deepEqual(
      result.comparaciones.map((comparison) => comparison.campo),
      [
        'commit',
        'rama',
        'commits',
        'entradas PRY',
        'entradas IDX',
        'entradas MOD',
        'entradas USR',
        'auditoría: registros',
        'auditoría: cabeza',
        'auditoría: cadena',
      ],
    );
    assert.deepEqual([result.vaultDir, result.configDir, result.commit, result.commits], [vault, config, manifest.commit, manifest.commits]);
    assert.deepEqual(result.manifest, manifest);

    const restored = new LocalGit(vault);
    assert.equal(await restored.head(), await fx.git.head());
    assert.deepEqual(await restored.listTree(), await fx.git.listTree());
    assert.deepEqual(await restored.changedPaths(), [], 'la edición manual sin commit no viaja');
    assert.equal(await git(vault, 'remote'), '', 'sin remoto: el bundle no es un lugar adonde empujar');
    assert.equal(await git(vault, 'config', 'core.longpaths'), 'true');
    assert.equal(await git(vault, 'config', 'core.autocrlf'), 'false');
    assert.equal(await restored.branch(), 'main');

    const settings = JSON.parse(await readFile(path.join(config, 'kb.config.json'), 'utf8')) as Record<string, unknown>;
    assert.equal(settings['vaultDir'], vault);
    assert.deepEqual([settings['port'], settings['allowedHosts']], [8787, ['kb.test.local']], 'lo demás de la configuración se conserva');
    assert.equal(await readFile(path.join(config, 'usuarios.json'), 'utf8'), await readFile(path.join(fx.config.configDir, 'usuarios.json'), 'utf8'));
    assert.deepEqual(await readdir(path.join(config, 'auditoria')), manifest.auditoria.archivos);
    const audit = new AuditLog(config);
    assert.equal((await audit.verify()).ok, true);
    assert.equal(await audit.head(), manifest.auditoria.cabeza);

    const original = await entriesServed(fx.config);
    assert.equal(await entriesServed(await loadConfig(config)), original);
    assert.equal(
      original,
      Object.values(manifest.entradas).reduce((total, count) => total + count, 0),
      'el índice del servidor cuenta lo mismo que el manifiesto',
    );
  } finally {
    await fx.cleanup();
  }
});

test('un respaldo cifrado se restaura con la clave; sin ella, o con otra, no queda nada escrito', async () => {
  const fx = await fixtureWithContent();
  try {
    const tmpdir = path.join(fx.root, 'temporales');
    const { folder } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos'), passphrase: PASSPHRASE, tmpdir });
    const vault = path.join(fx.root, 'copia', 'vault');
    const config = path.join(fx.root, 'copia', 'config');
    await assert.rejects(
      restoreBackup({ source: folder, vaultDir: vault, configDir: config, tmpdir }),
      (error: unknown) => error instanceof RestoreError && /está cifrado: defina la variable KB_RESPALDO_CLAVE/.test(error.message),
    );
    assert.equal(await exists(vault), false, 'sin clave no se escribe nada');
    await assert.rejects(restoreBackup({ source: folder, vaultDir: vault, configDir: config, passphrase: 'otra clave', tmpdir }), /la clave no corresponde/);
    assert.deepEqual([await exists(vault), await exists(config)], [false, false], 'con la clave equivocada tampoco');
    assert.deepEqual(await readdir(tmpdir), [], 'la copia descifrada temporal se borró');

    const result = await restoreBackup({ source: folder, vaultDir: vault, configDir: config, passphrase: PASSPHRASE, tmpdir });
    assert.equal(result.ok, true);
    assert.equal(await new LocalGit(vault).head(), await fx.git.head());
    assert.equal(await readFile(path.join(config, 'usuarios.json'), 'utf8'), await readFile(path.join(fx.config.configDir, 'usuarios.json'), 'utf8'));
    assert.deepEqual(await readdir(tmpdir), []);
  } finally {
    await fx.cleanup();
  }
});

test('un byte cambiado en el bundle se detecta por el sha256 antes de clonar; un manifiesto que dice otra cosa termina con DIFERENCIAS y la copia queda para examinarla', async () => {
  const fx = await fixtureWithContent();
  try {
    const { folder } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos') });
    const damaged = path.join(fx.root, 'danado');
    await cp(folder, damaged, { recursive: true });
    const bundle = path.join(damaged, BUNDLE_FILE);
    const bytes = Buffer.from(await readFile(bundle));
    bytes[Math.floor(bytes.length / 2)]! ^= 0xff;
    await writeFile(bundle, bytes);
    const vault = path.join(fx.root, 'copia', 'vault');
    await assert.rejects(restoreBackup({ source: damaged, vaultDir: vault }), /vault\.bundle: el contenido no coincide con el manifiesto/);
    assert.equal(await exists(vault), false, 'no se clonó nada');

    const lying = path.join(fx.root, 'otro-commit');
    await cp(folder, lying, { recursive: true });
    const manifest = JSON.parse(await readFile(path.join(lying, MANIFEST_FILE), 'utf8')) as BackupManifest;
    const recorded = { registros: manifest.auditoria.registros, cabeza: manifest.auditoria.cabeza };
    manifest.commit = 'f'.repeat(40);
    manifest.entradas['MOD'] = 7;
    manifest.auditoria.registros = 999;
    manifest.auditoria.cabeza = 'e'.repeat(64);
    await writeFile(path.join(lying, MANIFEST_FILE), JSON.stringify(manifest, null, 2));
    const result = await restoreBackup({ source: lying, vaultDir: vault, configDir: path.join(fx.root, 'copia', 'config') });
    assert.equal(result.ok, false);
    assert.deepEqual(
      result.comparaciones.filter((comparison) => !comparison.coincide).map((comparison) => [comparison.campo, comparison.esperado, comparison.encontrado]),
      [
        ['commit', 'f'.repeat(40), await fx.git.head()],
        ['entradas MOD', '7', '1'],
        ['auditoría: registros', '999', String(recorded.registros)],
        ['auditoría: cabeza', 'e'.repeat(64), recorded.cabeza],
      ],
    );
    assert.equal(await new LocalGit(vault).head(), await fx.git.head(), 'la copia queda para que el administrador la examine');
  } finally {
    await fx.cleanup();
  }
});

test('se niega sobre una carpeta con contenido, dentro del respaldo, con la configuración dentro del vault, o sin manifiesto; y no deja carpetas a medias', async () => {
  const fx = await fixtureWithContent();
  try {
    const { folder } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos') });
    const occupied = path.join(fx.root, 'ocupada');
    await mkdir(occupied);
    await writeFile(path.join(occupied, 'notas.txt'), 'no es un vault\n');
    await assert.rejects(restoreBackup({ source: folder, vaultDir: occupied }), /no está vacía/);
    assert.deepEqual(await readdir(occupied), ['notas.txt']);
    await assert.rejects(restoreBackup({ source: folder, vaultDir: fx.config.vaultDir }), /no está vacía/, 'el vault en uso nunca se pisa');
    assert.equal(await fx.git.head(), (await fx.git.head()).trim());

    const vault = path.join(fx.root, 'copia', 'vault');
    await assert.rejects(restoreBackup({ source: folder, vaultDir: path.join(folder, 'vault') }), /dentro del respaldo/);
    await assert.rejects(restoreBackup({ source: folder, vaultDir: vault, configDir: path.join(vault, 'config') }), /ninguna dentro de la otra/);
    await assert.rejects(restoreBackup({ source: folder, vaultDir: vault, configDir: occupied }), /no está vacía/);
    assert.equal(await exists(vault), false, 'si la configuración falla, tampoco queda la carpeta del vault');
    const empty = path.join(fx.root, 'vacia');
    await mkdir(empty);
    await assert.rejects(restoreBackup({ source: folder, vaultDir: empty, configDir: occupied }), /no está vacía/);
    assert.deepEqual([await exists(empty), await readdir(empty)], [true, []], 'una carpeta vacía que ya existía sigue ahí, vacía');

    await assert.rejects(restoreBackup({ source: fx.root, vaultDir: vault }), /falta manifiesto\.json/);
    await assert.rejects(restoreBackup({ source: path.join(fx.root, 'nada'), vaultDir: vault }), /No existe/);
    await assert.rejects(restoreBackup({ source: path.join(folder, MANIFEST_FILE), vaultDir: vault }), /ni un archivo \.bundle/);
    const broken = path.join(fx.root, 'roto');
    await cp(folder, broken, { recursive: true });
    await writeFile(path.join(broken, MANIFEST_FILE), '{"version": 2}');
    await assert.rejects(restoreBackup({ source: broken, vaultDir: vault }), /no tiene la forma de un manifiesto/);
    assert.equal(await exists(vault), false);
  } finally {
    await fx.cleanup();
  }
});

test('un archivo .bundle suelto se restaura sin comparaciones, con una configuración mínima si se pide', async () => {
  const fx = await fixtureWithContent();
  try {
    const { folder } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos') });
    const loose = path.join(fx.root, 'suelto.bundle');
    await cp(path.join(folder, BUNDLE_FILE), loose);
    const vault = path.join(fx.root, 'copia', 'vault');
    const config = path.join(fx.root, 'copia', 'config');
    const result = await restoreBackup({ source: loose, vaultDir: vault, configDir: config });
    assert.deepEqual([result.ok, result.comparaciones, result.manifest], [true, [], undefined]);
    assert.equal(await new LocalGit(vault).head(), await fx.git.head());
    assert.deepEqual(JSON.parse(await readFile(path.join(config, 'kb.config.json'), 'utf8')), { vaultDir: vault });
    assert.deepEqual((await readdir(config)).sort(), ['auditoria', 'kb.config.json']);
    assert.equal(
      await entriesServed(await loadConfig(config)),
      Object.values(result.entradas).reduce((total, count) => total + count, 0),
    );
  } finally {
    await fx.cleanup();
  }
});
