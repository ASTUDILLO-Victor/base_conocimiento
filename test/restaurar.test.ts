import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { AuditLog } from '../src/access/audit.ts';
import { SecretBox } from '../src/access/crypto-box.ts';
import { exportUsers, migrateUsers, openUserStore } from '../src/access/open-users.ts';
import { UserStore } from '../src/access/users.ts';
import { exists } from '../src/backup/archivos.ts';
import { BackupCipher, ENCRYPTED_SUFFIX } from '../src/backup/cifrado.ts';
import { BUNDLE_FILE, type BackupManifest, createBackup, MANIFEST_FILE, STATE_FILES } from '../src/backup/respaldo.ts';
import { RestoreError, restoreBackup } from '../src/backup/restaurar.ts';
import { type DatabaseConfig, type KbConfig, loadConfig } from '../src/config.ts';
import { KnowledgeService } from '../src/service/knowledge-service.ts';
import { LocalGit } from '../src/vault/git.ts';
import { VaultRepository } from '../src/vault/repository.ts';
import { KnowledgeIndex } from '../src/vault/search-index.ts';
import { ADMIN, createFixture, type Fixture } from './helpers.ts';
import { holdTestDatabase, resetTestDatabase, TEST_MYSQL, testDatabase, WITHOUT_MYSQL } from './mysql-helpers.ts';

const run = promisify(execFile);
const PASSPHRASE = 'clave de la restauración';
/** Where the backups of these tests are assembled and decrypted. */
const tmp = (fx: Fixture) => path.join(fx.root, 'temporales');

/** An accounts database nobody answers at: what the backup does when the database is down. */
const UNREACHABLE: DatabaseConfig = { host: '127.0.0.1', port: 1, database: 'kb_usuarios', user: 'kb_app', tls: false };

let release: (() => Promise<void>) | undefined;

before(async () => {
  if (TEST_MYSQL) release = await holdTestDatabase();
});

after(async () => {
  await release?.();
});

/** The fixture's kb.config.json, and the configuration the server reads from it, with the accounts in `database`. */
async function accountsIn(fx: Fixture, database: DatabaseConfig): Promise<KbConfig> {
  const file = path.join(fx.config.configDir, 'kb.config.json');
  const settings = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>;
  await writeFile(file, JSON.stringify({ ...settings, auth: { database } }, null, 2));
  return { ...fx.config, auth: { database } };
}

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
    const { folder, manifest } = await createBackup({
      config: fx.config,
      destination: path.join(fx.root, 'respaldos'),
      passphrase: PASSPHRASE,
      tmpdir: tmp(fx),
    });
    const vault = path.join(fx.root, 'copia', 'vault');
    const config = path.join(fx.root, 'copia', 'config');
    const result = await restoreBackup({ source: folder, vaultDir: vault, configDir: config, passphrase: PASSPHRASE, tmpdir: tmp(fx) });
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
    assert.equal(result.usersSetAside, undefined, 'sin auth.database los usuarios vuelven a usuarios.json');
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
    await SecretBox.open(fx.config.configDir);
    const { folder, manifest } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos'), passphrase: PASSPHRASE, tmpdir });
    assert.ok(
      manifest.archivos.some((file) => file.ruta === 'config/clave.key'),
      'la clave de los segundos factores viaja, cifrada',
    );
    assert.ok(!(await readdir(folder, { recursive: true })).some((name) => String(name).endsWith('clave.key')), 'nunca en claro');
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
    assert.deepEqual(
      await readFile(path.join(config, 'clave.key')),
      await readFile(path.join(fx.config.configDir, 'clave.key')),
      'la misma clave: los mismos códigos',
    );
    assert.deepEqual(await readdir(tmpdir), []);
  } finally {
    await fx.cleanup();
  }
});

test('un byte cambiado en el bundle cifrado se detecta antes de clonar; un manifiesto sin firma que dice otra cosa, restaurado con --sin-firma, termina con DIFERENCIAS y la copia queda para examinarla', async () => {
  const fx = await fixtureWithContent();
  try {
    const { folder } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos'), passphrase: PASSPHRASE, tmpdir: tmp(fx) });
    const damaged = path.join(fx.root, 'danado');
    await cp(folder, damaged, { recursive: true });
    const bundle = path.join(damaged, `${BUNDLE_FILE}${ENCRYPTED_SUFFIX}`);
    const bytes = Buffer.from(await readFile(bundle));
    bytes[Math.floor(bytes.length / 2)]! ^= 0xff;
    await writeFile(bundle, bytes);
    const vault = path.join(fx.root, 'copia', 'vault');
    await assert.rejects(
      restoreBackup({ source: damaged, vaultDir: vault, passphrase: PASSPHRASE, tmpdir: tmp(fx) }),
      /vault\.bundle\.enc: la clave no corresponde o el archivo fue alterado/,
    );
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
    const target = { vaultDir: vault, configDir: path.join(fx.root, 'copia', 'config'), passphrase: PASSPHRASE, tmpdir: tmp(fx) };
    // Signed (SC-2026-025), the lie never gets past the signature.
    await assert.rejects(restoreBackup({ source: lying, ...target }), /La firma de manifiesto\.json no es válida/);
    assert.equal(await exists(vault), false);
    // The same lie in a manifest without signature, as the ones before SC-2026-025, restored because it was asked for.
    const { firma: _signature, ...unsigned } = manifest;
    await writeFile(path.join(lying, MANIFEST_FILE), JSON.stringify({ ...unsigned, version: 1 }, null, 2));
    const result = await restoreBackup({ source: lying, ...target, acceptUnsigned: true });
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
    const { folder } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos'), passphrase: PASSPHRASE, tmpdir: tmp(fx) });
    const key = { passphrase: PASSPHRASE, tmpdir: tmp(fx) };
    const occupied = path.join(fx.root, 'ocupada');
    await mkdir(occupied);
    await writeFile(path.join(occupied, 'notas.txt'), 'no es un vault\n');
    await assert.rejects(restoreBackup({ source: folder, vaultDir: occupied, ...key }), /no está vacía/);
    assert.deepEqual(await readdir(occupied), ['notas.txt']);
    await assert.rejects(restoreBackup({ source: folder, vaultDir: fx.config.vaultDir, ...key }), /no está vacía/, 'el vault en uso nunca se pisa');
    assert.equal(await fx.git.head(), (await fx.git.head()).trim());

    const vault = path.join(fx.root, 'copia', 'vault');
    await assert.rejects(restoreBackup({ source: folder, vaultDir: path.join(folder, 'vault'), ...key }), /dentro del respaldo/);
    await assert.rejects(restoreBackup({ source: folder, vaultDir: vault, configDir: path.join(vault, 'config'), ...key }), /ninguna dentro de la otra/);
    await assert.rejects(restoreBackup({ source: folder, vaultDir: vault, configDir: occupied, ...key }), /no está vacía/);
    assert.equal(await exists(vault), false, 'si la configuración falla, tampoco queda la carpeta del vault');
    const empty = path.join(fx.root, 'vacia');
    await mkdir(empty);
    await assert.rejects(restoreBackup({ source: folder, vaultDir: empty, configDir: occupied, ...key }), /no está vacía/);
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
    const { folder } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos'), passphrase: PASSPHRASE, tmpdir: tmp(fx) });
    const loose = path.join(fx.root, 'suelto.bundle');
    await new BackupCipher(PASSPHRASE).decrypt(path.join(folder, `${BUNDLE_FILE}${ENCRYPTED_SUFFIX}`), loose);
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

test('con las cuentas en una base que no responde, el respaldo se hace igual, sin usuarios, y lo dice; un usuarios.json sin migrar viaja tal cual', async () => {
  const fx = await fixtureWithContent();
  try {
    const config = await accountsIn(fx, UNREACHABLE);
    const destination = path.join(fx.root, 'respaldos');
    const env = { KB_DB_PASSWORD: 'x' };
    const pending = await createBackup({ config, destination, env, passphrase: PASSPHRASE, tmpdir: tmp(fx) });
    assert.deepEqual(pending.manifest.problemas, [], 'con un usuarios.json sin migrar no se consulta la base');
    assert.ok(pending.manifest.archivos.some((file) => file.ruta === 'config/usuarios.json'));

    const users = path.join(fx.config.configDir, 'usuarios.json');
    await rename(users, `${users}.migrado-20261113`);
    const { manifest } = await createBackup({ config, destination, env, passphrase: PASSPHRASE, tmpdir: tmp(fx) });
    assert.equal(manifest.problemas.length, 1);
    assert.match(manifest.problemas[0]!, /^los usuarios de la base no se respaldaron: kb_usuarios en 127\.0\.0\.1:1: no responde \(ECONNREFUSED\)$/);
    assert.deepEqual(
      manifest.archivos.map((file) => file.ruta).filter((ruta) => !ruta.startsWith('auditoria/')),
      [BUNDLE_FILE, 'config/kb.config.json'],
      'el vault y la configuración se respaldaron igual',
    );

    const { manifest: withoutPassword } = await createBackup({ config, destination, env: {}, passphrase: PASSPHRASE, tmpdir: tmp(fx) });
    assert.match(withoutPassword.problemas.join('\n'), /los usuarios de la base no se respaldaron: .*falta la variable KB_DB_PASSWORD/);
  } finally {
    await fx.cleanup();
  }
});

test('si la configuración restaurada guarda las cuentas en la base, la copia de los usuarios queda aparte y no traba el arranque', async () => {
  const fx = await fixtureWithContent();
  try {
    const config = await accountsIn(fx, UNREACHABLE);
    const { folder } = await createBackup({
      config,
      destination: path.join(fx.root, 'respaldos'),
      env: { KB_DB_PASSWORD: 'x' },
      passphrase: PASSPHRASE,
      tmpdir: tmp(fx),
    });
    const restored = path.join(fx.root, 'copia', 'config');
    const result = await restoreBackup({
      source: folder,
      vaultDir: path.join(fx.root, 'copia', 'vault'),
      configDir: restored,
      passphrase: PASSPHRASE,
      tmpdir: tmp(fx),
      keepInstallation: true,
    });
    assert.equal(result.ok, true);
    assert.equal(result.usersSetAside, path.join(restored, 'usuarios.json.respaldo'));
    assert.equal(await readFile(result.usersSetAside!, 'utf8'), await readFile(path.join(fx.config.configDir, 'usuarios.json'), 'utf8'));
    assert.equal(await exists(path.join(restored, 'usuarios.json')), false, 'con auth.database, un usuarios.json sin migrar no deja arrancar');
    assert.deepEqual((await loadConfig(restored)).auth.database, { ...UNREACHABLE });
  } finally {
    await fx.cleanup();
  }
});

test('con las cuentas en la base, el respaldo cifrado las lleva y, si la base se pierde, vuelven con kb usuarios migrar y los tokens siguen entrando', {
  skip: WITHOUT_MYSQL,
}, async () => {
  const fx = await fixtureWithContent();
  try {
    await resetTestDatabase();
    const token = await fx.users.create(
      { user: 'jperez', name: 'Juan Pérez', email: 'jperez@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 },
      new Date(),
    );
    const { config: database, password } = testDatabase();
    const env = { KB_DB_PASSWORD: password };
    const config = await accountsIn(fx, database);
    await migrateUsers(config, env);
    const stored = (await exportUsers(database, env)) as Array<{ user: string }>;
    assert.deepEqual(stored.map((record) => record.user).sort(), ['ana', 'jperez']);

    const tmpdir = path.join(fx.root, 'temporales');
    const { folder, manifest } = await createBackup({ config, destination: path.join(fx.root, 'respaldos'), passphrase: PASSPHRASE, tmpdir, env });
    assert.deepEqual(manifest.problemas, []);
    assert.ok(manifest.archivos.some((file) => file.ruta === 'config/usuarios.json'));
    assert.deepEqual(await readdir(tmpdir), [], 'la exportación en claro no queda en la carpeta temporal');

    const restored = path.join(fx.root, 'copia', 'config');
    const result = await restoreBackup({
      source: folder,
      vaultDir: path.join(fx.root, 'copia', 'vault'),
      configDir: restored,
      passphrase: PASSPHRASE,
      tmpdir,
      keepInstallation: true,
    });
    assert.equal(result.ok, true);
    assert.deepEqual(JSON.parse(await readFile(result.usersSetAside!, 'utf8')), stored);

    // The database is lost: the DBA creates it again, empty, and the copy of the backup brings the users back.
    await resetTestDatabase();
    await rename(result.usersSetAside!, path.join(restored, 'usuarios.json'));
    const restoredConfig = await loadConfig(restored);
    assert.deepEqual((await migrateUsers(restoredConfig, env)).migrated.sort(), ['ana', 'jperez']);
    const users = await openUserStore(restoredConfig, env);
    try {
      assert.equal(users.verify(token)?.user, 'jperez', 'el token de antes de perder la base sigue entrando');
    } finally {
      await users.close();
    }
  } finally {
    await fx.cleanup();
  }
});

test('una ruta del manifiesto que sale de la carpeta rechaza el respaldo antes de escribir nada, también uno viejo sin firma restaurado con --sin-firma (SC-2026-040, criterio 2)', async () => {
  const fx = await fixtureWithContent();
  try {
    const made = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos'), passphrase: PASSPHRASE, tmpdir: tmp(fx) });
    // The same backup as one made before SC-2026-025 would be: in clear, unsigned, with one more file whose path climbs
    // out of the folder, to be copied next to the restored configuration.
    const old = path.join(fx.root, 'viejos', 'respaldo');
    const cipher = new BackupCipher(PASSPHRASE);
    for (const file of made.manifest.archivos) {
      const target = path.join(old, ...file.ruta.split('/'));
      await mkdir(path.dirname(target), { recursive: true });
      await cipher.decrypt(path.join(made.folder, `${file.ruta}${ENCRYPTED_SUFFIX}`), target);
    }
    const planted = Buffer.from('{"plantado":true}\n');
    await writeFile(path.join(fx.root, 'viejos', 'plantado.jsonl'), planted);
    const { firma: _signature, id: _id, ...unsigned } = made.manifest;
    const climbing = { ruta: 'auditoria/../../plantado.jsonl', bytes: planted.length, sha256: createHash('sha256').update(planted).digest('hex') };
    await writeFile(
      path.join(old, MANIFEST_FILE),
      JSON.stringify({ ...unsigned, version: 1, cifrado: false, archivos: [...unsigned.archivos, climbing] }),
      'utf8',
    );
    const into = path.join(fx.root, 'destino');
    await assert.rejects(
      restoreBackup({
        source: old,
        vaultDir: path.join(into, 'vault'),
        configDir: path.join(into, 'config'),
        tmpdir: tmp(fx),
        acceptUnsigned: true,
        keepInstallation: true,
      }),
      (error: Error) =>
        error instanceof RestoreError && /nombra un archivo fuera de la carpeta del respaldo \("auditoria\/\.\.\/\.\.\/plantado\.jsonl"\)/.test(error.message),
    );
    assert.deepEqual(await readdir(into).catch(() => []), [], 'nada escrito, ni al lado de la configuración');

    // Every way out, rejected the same, before the signature is even looked at.
    const fake = path.join(fx.root, 'falso');
    await mkdir(fake, { recursive: true });
    for (const ruta of [
      '/raiz.txt',
      'C:/kb/raiz.txt',
      'config\\usuarios.json',
      'config/./usuarios.json',
      'config//usuarios.json',
      'config/usu\u0000arios.json',
      '..',
      '',
      7,
    ]) {
      await writeFile(path.join(fake, MANIFEST_FILE), JSON.stringify({ ...made.manifest, archivos: [{ ruta, bytes: 1, sha256: 'x' }] }), 'utf8');
      await assert.rejects(
        restoreBackup({ source: fake, vaultDir: path.join(into, 'v'), passphrase: PASSPHRASE, tmpdir: tmp(fx) }),
        /fuera de la carpeta del respaldo/,
        JSON.stringify(ruta),
      );
    }
    assert.equal((await restoreBackup({ source: made.folder, vaultDir: path.join(into, 'bueno'), passphrase: PASSPHRASE, tmpdir: tmp(fx) })).ok, true);
  } finally {
    await fx.cleanup();
  }
});

test('el respaldo lleva el estado de la etapa 8 (avisos, asignaciones, alertas, vistas, mapas, integraciones…) y restaurar lo devuelve igual', async () => {
  const fx = await fixtureWithContent();
  try {
    const written: Record<string, string> = {};
    for (const name of STATE_FILES) {
      written[name] = JSON.stringify({ version: 1, de: name, al: '2026-12-25' });
      await writeFile(path.join(fx.config.configDir, name), written[name]!);
    }
    const { folder, manifest } = await createBackup({
      config: fx.config,
      destination: path.join(fx.root, 'respaldos'),
      passphrase: PASSPHRASE,
      tmpdir: tmp(fx),
    });
    for (const name of STATE_FILES)
      assert.ok(
        manifest.archivos.some((file) => file.ruta === `config/${name}`),
        `${name} viaja en el respaldo`,
      );
    const config = path.join(fx.root, 'copia', 'config');
    const result = await restoreBackup({
      source: folder,
      vaultDir: path.join(fx.root, 'copia', 'vault'),
      configDir: config,
      passphrase: PASSPHRASE,
      tmpdir: tmp(fx),
    });
    assert.equal(result.ok, true);
    for (const name of STATE_FILES) assert.equal(await readFile(path.join(config, name), 'utf8'), written[name], `${name} vuelve igual`);
  } finally {
    await fx.cleanup();
  }
});
