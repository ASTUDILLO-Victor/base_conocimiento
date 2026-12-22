import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { appendFile, copyFile, cp, mkdir, readdir, readFile, rm, utimes, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { ANCHORS_FILE, AuditLog } from '../src/access/audit.ts';
import { SecretBox } from '../src/access/crypto-box.ts';
import { BackupCipher, ENCRYPTED_SUFFIX, PASSPHRASE_VARIABLE, signatureSalt } from '../src/backup/cifrado.ts';
import { codeVersion } from '../src/backup/codigo.ts';
import {
  BUNDLE_FILE,
  type BackupManifest,
  CODE_BUNDLE_FILE,
  countEntries,
  createBackup,
  DECRYPTOR_FILE,
  leftoverNotice,
  MANIFEST_FILE,
  MAX_CHECKED_FOLDERS,
  manifestText,
  NO_PASSPHRASE,
  SHORT_PASSPHRASE,
  sweepStaging,
  uncheckedNotice,
} from '../src/backup/respaldo.ts';
import { RestoreError, restoreBackup } from '../src/backup/restaurar.ts';
import type { KbConfig } from '../src/config.ts';
import type { KbError } from '../src/service/errors.ts';
import { codeRepository } from './code-fixtures.ts';
import { ADMIN, createFixture, type Fixture, openService } from './helpers.ts';

const run = promisify(execFile);

async function git(cwd: string, ...args: string[]): Promise<string> {
  return (await run('git', args, { cwd, windowsHide: true })).stdout.trim();
}

async function lastAuditHash(configDir: string): Promise<string> {
  const dir = path.join(configDir, 'auditoria');
  const [newest] = (await readdir(dir))
    .filter((name) => name.endsWith('.jsonl'))
    .sort()
    .reverse();
  const lines = (await readFile(path.join(dir, newest!), 'utf8')).trimEnd().split('\n');
  return (JSON.parse(lines.at(-1)!) as { hash: string }).hash;
}

/** The passphrase of the backups of these tests: since SC-2026-025 there is no backup without one. */
const KEY = 'la clave del respaldo de la prueba';

/** Decrypts every file of a backup into `into`, with the same layout, to look at it as it was before encrypting. */
async function openBackup(folder: string, manifest: BackupManifest, into: string): Promise<string> {
  const cipher = new BackupCipher(KEY);
  for (const file of manifest.archivos) {
    const target = path.join(into, ...file.ruta.split('/'));
    await mkdir(path.dirname(target), { recursive: true });
    await cipher.decrypt(path.join(folder, `${file.ruta}${ENCRYPTED_SUFFIX}`), target);
  }
  return into;
}

/** A fixture with a module, the configuration file the CLI writes, and one edit made by hand that nobody committed. */
async function fixtureWithContent(): Promise<Fixture> {
  const fx = await createFixture();
  await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Cuentas por Cobrar', campos: { codigo_modulo: 'CXC' }, origen: 'humano' });
  await writeFile(path.join(fx.config.configDir, 'kb.config.json'), '{\n  "vaultDir": "../vault"\n}\n', 'utf8');
  await writeFile(path.join(fx.config.vaultDir, 'README.md'), '# Editado a mano en Obsidian\n', 'utf8');
  return fx;
}

test('countEntries cuenta una entrada por archivo <PREFIJO>-….md y deja fuera plantillas, índices del vault y prefijos desconocidos', () => {
  const counts = countEntries([
    'README.md',
    'INDEX.md',
    '_Sistema/Plantillas/fix.md',
    '_Usuarios/ana/USR-ana.md',
    '_Propuestas/PRP-ERP-20261104-AB12.md',
    'Proyectos/muranov2-erp/PRY-ERP.md',
    'Proyectos/muranov2-erp/IDX-ERP.md',
    'Proyectos/muranov2-erp/Modulos/cuentas-por-cobrar/MOD-ERP-CXC.md',
    'Proyectos/muranov2-erp/Modulos/cuentas-por-cobrar/doc/DOC-ERP-20261028-H6DY manual-de-usuario.md',
    'Proyectos/muranov2-erp/Modulos/cuentas-por-cobrar/doc/DOC-ERP-20261028-H6DY manual-de-usuario.pdf',
    'Proyectos/muranov2-erp/Cambios/Fixes/FIX-ERP-20261104-2619 rol-de-pagos.md',
    'Proyectos/otro/XYZ-ERP-RARO.md',
  ]);
  assert.deepEqual(
    Object.entries(counts).filter(([, count]) => count > 0),
    [
      ['PRY', 1],
      ['IDX', 1],
      ['MOD', 1],
      ['FIX', 1],
      ['DOC', 1],
      ['USR', 1],
      ['PRP', 1],
    ],
  );
  assert.equal(counts['ONV'], 0, 'todo prefijo conocido aparece, aunque sea con cero');
});

test('el respaldo deja el bundle, la configuración, la auditoría y un manifiesto cuyos hashes, conteos y cabeza coinciden con lo copiado', async () => {
  const fx = await fixtureWithContent();
  try {
    const destination = path.join(fx.root, 'respaldos');
    const result = await createBackup({
      config: fx.config,
      destination,
      passphrase: KEY,
      tmpdir: path.join(fx.root, 'tmp'),
      now: new Date(2026, 10, 5, 13, 0),
    });
    assert.equal(path.basename(result.folder), 'kb-respaldo-20261105-1300');
    assert.deepEqual((await readdir(result.folder)).sort(), ['auditoria', 'config', DECRYPTOR_FILE, MANIFEST_FILE, `${BUNDLE_FILE}${ENCRYPTED_SUFFIX}`]);
    const manifest = JSON.parse(await readFile(path.join(result.folder, MANIFEST_FILE), 'utf8')) as BackupManifest;
    assert.deepEqual(manifest, result.manifest);
    assert.deepEqual(result.removed, []);
    const opened = await openBackup(result.folder, manifest, path.join(fx.root, 'abierto'));

    // The bundle is complete and holds the same history as the vault.
    await run('git', ['bundle', 'verify', path.join(opened, BUNDLE_FILE)], { cwd: fx.config.vaultDir, windowsHide: true });
    assert.equal(manifest.commit, await fx.git.head());
    assert.equal(manifest.rama, 'main');
    assert.equal(manifest.commits, Number(await git(fx.config.vaultDir, 'rev-list', '--count', 'HEAD')));
    assert.equal(manifest.pendientes_sin_confirmar, 1, 'el README editado a mano no tiene commit');
    assert.equal(manifest.version, 2);
    assert.equal(manifest.cifrado, true);
    assert.match(manifest.kb_mcp, /^\d+\.\d+\.\d+$/);
    assert.deepEqual(manifest.problemas, []);
    assert.equal(manifest.origen.vaultDir, fx.config.vaultDir);

    // Entries by type, at the commit: the project, its index, the module and the profile of the administrator who wrote them.
    assert.deepEqual(
      Object.entries(manifest.entradas).filter(([, count]) => count > 0),
      [
        ['PRY', 1],
        ['IDX', 1],
        ['MOD', 1],
        ['USR', 1],
      ],
    );

    // The configuration files that exist travel; usuarios.json was never written in this fixture.
    assert.deepEqual(await readdir(path.join(opened, 'config')), ['kb.config.json']);
    assert.equal(await readFile(path.join(opened, 'config', 'kb.config.json'), 'utf8'), '{\n  "vaultDir": "../vault"\n}\n');

    // The audit log travels whole, verified on the copy, with the head of its chain.
    const months = (await readdir(path.join(fx.config.configDir, 'auditoria'))).filter((name) => name.endsWith('.jsonl')).sort();
    assert.ok(months.length >= 1);
    assert.deepEqual(manifest.auditoria.archivos, months);
    assert.deepEqual(await readdir(path.join(opened, 'auditoria')), months);
    assert.equal(manifest.auditoria.registros, (await fx.audit.verify()).records);
    assert.deepEqual(manifest.auditoria.saltadas, []);
    assert.equal(manifest.auditoria.cabeza, await lastAuditHash(fx.config.configDir));
    assert.equal(manifest.auditoria.cabeza, await lastAuditHash(opened));

    // Every file is listed with its real size and hash; nothing else is in the folder.
    assert.deepEqual(
      manifest.archivos.map((file) => file.ruta),
      [BUNDLE_FILE, 'config/kb.config.json', ...months.map((name) => `auditoria/${name}`)],
    );
    for (const file of manifest.archivos) {
      const bytes = await readFile(path.join(opened, file.ruta));
      assert.equal(bytes.length, file.bytes, file.ruta);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), file.sha256, file.ruta);
    }
    assert.equal(
      result.bytes,
      manifest.archivos.reduce((total, file) => total + file.bytes, 0),
    );
    assert.equal(await fx.git.head(), manifest.commit, 'respaldar no escribe en el vault');
    assert.deepEqual(await fx.git.changedPaths(), ['README.md'], 'ni confirma lo editado a mano');
  } finally {
    await fx.cleanup();
  }
});

test('la cadena con clave viaja con sus anclas, y el respaldo la comprueba con la clave que lleva en config/ (SC-2026-032)', async () => {
  const fx = await fixtureWithContent();
  try {
    await SecretBox.open(fx.config.configDir);
    const audit = new AuditLog(fx.config.configDir);
    await audit.record({ user: 'jefa', role: 'admin', authenticated: true, tool: 'create_entry', ids: [], result: 'ok' });
    assert.ok(await audit.anchor(), 'el ancla de hoy');
    const result = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos'), passphrase: KEY, tmpdir: path.join(fx.root, 'tmp') });
    assert.ok(
      result.manifest.archivos.some((file) => file.ruta === `auditoria/${ANCHORS_FILE}`),
      'las anclas viajan',
    );
    assert.equal(result.manifest.auditoria.rota_en, undefined, 'la cadena con clave pasa con la clave del respaldo');
    assert.equal(result.manifest.auditoria.cabeza, await audit.head());
  } finally {
    await fx.cleanup();
  }
});

test('una línea cortada en la auditoría no impide el respaldo: se salta, la cabeza es la del último registro legible y, por ser la última, el manifiesto da la cadena por rota (SC-2026-032)', async () => {
  const fx = await fixtureWithContent();
  try {
    const months = (await readdir(path.join(fx.config.configDir, 'auditoria'))).filter((name) => name.endsWith('.jsonl')).sort();
    const newest = path.join(fx.config.configDir, 'auditoria', months.at(-1)!);
    const expectedHead = await lastAuditHash(fx.config.configDir);
    const lines = (await readFile(newest, 'utf8')).trimEnd().split('\n').length;
    await appendFile(newest, '{"ts":"2026-11-05T02:00:00.000Z","user":"vastudillo","tool":"crear', 'utf8');

    const { manifest } = await createBackup({
      config: fx.config,
      destination: path.join(fx.root, 'respaldos'),
      passphrase: KEY,
      tmpdir: path.join(fx.root, 'tmp'),
    });
    assert.deepEqual(manifest.auditoria.saltadas, [`${months.at(-1)}:${lines + 1}`]);
    assert.equal(manifest.auditoria.cabeza, expectedHead);
    assert.equal(manifest.auditoria.registros, lines);
    // Nothing after it says what it was: it may be an end cut on purpose. The next record leaves it in the middle.
    const cut = `${months.at(-1)}:${lines + 1}`;
    assert.equal(manifest.auditoria.rota_en, cut);
    assert.deepEqual(manifest.problemas, [`la cadena de auditoría está rota en ${cut}`]);
  } finally {
    await fx.cleanup();
  }
});

test('el respaldo se niega dentro del vault o de la configuración sin crear nada, y sin vault no hay respaldo', async () => {
  const fx = await fixtureWithContent();
  try {
    for (const inside of [fx.config.vaultDir, path.join(fx.config.vaultDir, 'respaldos'), fx.config.configDir, path.join(fx.config.configDir, 'auditoria')]) {
      await assert.rejects(createBackup({ config: fx.config, destination: inside, passphrase: KEY }), /no puede estar dentro de/);
    }
    assert.deepEqual(await fx.git.changedPaths(), ['README.md'], 'ninguna carpeta nueva dentro del vault');
    await assert.rejects(createBackup({ config: fx.config, destination: path.join(fx.root, 'r'), keep: 0, passphrase: KEY }), /entero mayor que cero/);
    await assert.rejects(createBackup({ config: fx.config, destination: path.join(fx.root, 'r'), keep: 1.5, passphrase: KEY }), /entero mayor que cero/);
    assert.deepEqual(await readdir(fx.root).then((names) => names.filter((name) => name === 'r')), [], 'nada se creó');

    const noVault = { ...fx.config, vaultDir: path.join(fx.root, 'no-existe') };
    await assert.rejects(createBackup({ config: noVault, destination: path.join(fx.root, 'r'), passphrase: KEY }), /No hay vault que respaldar/);

    // A copy that fails halfway leaves nothing behind: a half backup would pass for a whole one.
    await mkdir(path.join(fx.config.configDir, 'usuarios.json'));
    await assert.rejects(
      createBackup({ config: fx.config, destination: path.join(fx.root, 'r'), passphrase: KEY, tmpdir: path.join(fx.root, 'tmp') }),
      /EISDIR|usuarios\.json/,
    );
    assert.deepEqual(await readdir(path.join(fx.root, 'r')), [], 'la carpeta del respaldo a medias se borró');
  } finally {
    await fx.cleanup();
  }
});

test('un vault bloqueado por un merge a medias se respalda igual y el manifiesto lo dice', async () => {
  const fx = await fixtureWithContent();
  try {
    await writeFile(path.join(fx.config.vaultDir, '.git', 'MERGE_HEAD'), `${'a'.repeat(40)}\n`);
    const { manifest, folder } = await createBackup({
      config: fx.config,
      destination: path.join(fx.root, 'respaldos'),
      passphrase: KEY,
      tmpdir: path.join(fx.root, 'tmp'),
    });
    assert.equal(manifest.problemas.length, 1);
    assert.match(manifest.problemas[0]!, /merge pendiente/);
    assert.equal(manifest.commit, await fx.git.head());
    const opened = await openBackup(folder, manifest, path.join(fx.root, 'abierto'));
    await run('git', ['bundle', 'verify', path.join(opened, BUNDLE_FILE)], { cwd: fx.config.vaultDir, windowsHide: true });
  } finally {
    await fx.cleanup();
  }
});

test('--conservar deja los más nuevos y no toca otras carpetas; dos respaldos en el mismo minuto no se mezclan', async () => {
  const fx = await fixtureWithContent();
  try {
    const destination = path.join(fx.root, 'respaldos');
    await mkdir(path.join(destination, 'otra-cosa'), { recursive: true });
    await writeFile(path.join(destination, 'notas.txt'), 'no es un respaldo\n');
    const at = (minute: number) => new Date(2026, 10, 5, 13, minute);
    const first = await createBackup({ config: fx.config, destination, now: at(0), passphrase: KEY, tmpdir: path.join(fx.root, 'tmp') });
    const again = await createBackup({ config: fx.config, destination, now: at(0), passphrase: KEY, tmpdir: path.join(fx.root, 'tmp') });
    assert.equal(path.basename(first.folder), 'kb-respaldo-20261105-1300');
    assert.equal(path.basename(again.folder), 'kb-respaldo-20261105-1300-2');
    const second = await createBackup({ config: fx.config, destination, now: at(1), keep: 5, passphrase: KEY, tmpdir: path.join(fx.root, 'tmp') });
    assert.deepEqual(second.removed, [], 'con lugar de sobra no se borra nada');

    const third = await createBackup({ config: fx.config, destination, now: at(2), keep: 2, passphrase: KEY, tmpdir: path.join(fx.root, 'tmp') });
    assert.deepEqual(third.removed, ['kb-respaldo-20261105-1300-2', 'kb-respaldo-20261105-1300']);
    assert.deepEqual((await readdir(destination)).sort(), ['kb-respaldo-20261105-1301', 'kb-respaldo-20261105-1302', 'notas.txt', 'otra-cosa']);

    const alone = await createBackup({ config: fx.config, destination, now: at(3), keep: 1, passphrase: KEY, tmpdir: path.join(fx.root, 'tmp') });
    assert.deepEqual(alone.removed, ['kb-respaldo-20261105-1302', 'kb-respaldo-20261105-1301']);
    assert.deepEqual((await readdir(destination)).sort(), ['kb-respaldo-20261105-1303', 'notas.txt', 'otra-cosa']);
  } finally {
    await fx.cleanup();
  }
});

/** Every file under `dir`, as posix paths relative to it. */
async function filesUnder(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .sort();
}

test('con clave, al destino llega cada archivo cifrado y nada en claro; el manifiesto queda legible con los hashes del contenido original', async () => {
  const fx = await fixtureWithContent();
  try {
    const destination = path.join(fx.root, 'respaldos');
    const tmpdir = path.join(fx.root, 'temporales');
    const passphrase = 'clave larga de la prueba';
    const { folder, manifest, bytes } = await createBackup({ config: fx.config, destination, passphrase, tmpdir });
    assert.equal(manifest.cifrado, true);
    assert.deepEqual(await filesUnder(folder), [DECRYPTOR_FILE, MANIFEST_FILE, ...manifest.archivos.map((file) => `${file.ruta}${ENCRYPTED_SUFFIX}`)].sort());
    assert.equal(
      await readFile(path.join(folder, DECRYPTOR_FILE), 'utf8'),
      await readFile(new URL('../scripts/descifrar-respaldo.mjs', import.meta.url), 'utf8'),
      'lo único en claro además del manifiesto es la herramienta que descifra, tal como está en el repositorio (SC-2026-037)',
    );
    assert.deepEqual(await readdir(tmpdir), [], 'la copia temporal en claro se borró');
    assert.deepEqual(JSON.parse(await readFile(path.join(folder, MANIFEST_FILE), 'utf8')), manifest, 'el manifiesto no se cifra: no tiene secretos');

    const cipher = new BackupCipher(passphrase);
    const opened = path.join(fx.root, 'abierto');
    for (const file of manifest.archivos) {
      const back = path.join(opened, ...file.ruta.split('/'));
      await mkdir(path.dirname(back), { recursive: true });
      await cipher.decrypt(path.join(folder, `${file.ruta}${ENCRYPTED_SUFFIX}`), back);
      const content = await readFile(back);
      assert.equal(content.length, file.bytes, file.ruta);
      assert.equal(createHash('sha256').update(content).digest('hex'), file.sha256, file.ruta);
    }
    assert.equal(
      bytes,
      manifest.archivos.reduce((total, file) => total + file.bytes, 0),
      'el tamaño informado es el del contenido en claro',
    );
    await run('git', ['bundle', 'verify', path.join(opened, BUNDLE_FILE)], { cwd: fx.config.vaultDir, windowsHide: true });
    await assert.rejects(
      new BackupCipher('otra clave').decrypt(path.join(folder, `${BUNDLE_FILE}${ENCRYPTED_SUFFIX}`), path.join(fx.root, 'x.bundle')),
      /la clave no corresponde/,
    );

    // A failure halfway removes the backup folder and the clear copy alike.
    await mkdir(path.join(fx.config.configDir, 'usuarios.json'));
    await assert.rejects(createBackup({ config: fx.config, destination, passphrase, tmpdir }), /EISDIR|usuarios\.json/);
    assert.deepEqual(await readdir(tmpdir), []);
    assert.deepEqual(await readdir(destination), [path.basename(folder)]);
  } finally {
    await fx.cleanup();
  }
});

test('la configuración de los grafos viaja en el respaldo, cifrada, y vuelve al restaurar; los grafos mismos no viajan', async () => {
  const fx = await fixtureWithContent();
  try {
    const erp = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
    await fx.service.configureProjectGraphs(ADMIN, 'ERP', { repos: { [erp]: { activo: true, perfil: 'personalizado', excluir: ['vendor/'] } } });
    const graphs = path.join(fx.config.configDir, 'grafos');
    const original = await readFile(path.join(graphs, 'config.json'), 'utf8');
    // A graph in the store: the builder makes it again, so it stays out of the backup.
    await mkdir(path.join(graphs, 'ERP', 'muranov2_erp', 'master'), { recursive: true });
    await writeFile(path.join(graphs, 'ERP', 'muranov2_erp', 'master', 'manifest.json'), '{}', 'utf8');

    const passphrase = 'clave del respaldo de grafos';
    const tmpdir = path.join(fx.root, 'temporal');
    const { folder, manifest } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos'), passphrase, tmpdir });
    assert.deepEqual(
      manifest.archivos.map((file) => file.ruta).filter((ruta) => ruta.startsWith('config/')),
      ['config/kb.config.json', 'config/grafos/config.json'],
    );
    assert.deepEqual(await readdir(path.join(folder, 'config', 'grafos')), [`config.json${ENCRYPTED_SUFFIX}`], 'cifrada, y sin los grafos');

    const restored = path.join(fx.root, 'copia');
    const result = await restoreBackup({
      source: folder,
      vaultDir: path.join(restored, 'vault'),
      configDir: path.join(restored, 'config'),
      passphrase,
      tmpdir,
    });
    assert.ok(result.ok, JSON.stringify(result.comparaciones));
    assert.deepEqual(await readdir(path.join(restored, 'config', 'grafos')), ['config.json']);
    assert.equal(await readFile(path.join(restored, 'config', 'grafos', 'config.json'), 'utf8'), original);
  } finally {
    await fx.cleanup();
  }
});

test('las credenciales de GitLab del constructor no viajan en el respaldo: tras restaurar, se cargan otra vez (SC-2026-011)', async () => {
  const fx = await fixtureWithContent();
  try {
    await fx.service.addGitlabCredential(ADMIN, { alcance: 'https://gitlab.viamatica.com/murano1/murano-v2/', token: 'glpat-respaldo-no-lo-lleva' });
    const graphs = path.join(fx.config.configDir, 'grafos');
    assert.ok((await readdir(graphs)).includes('credenciales.json'));

    const { folder, manifest } = await createBackup({
      config: fx.config,
      destination: path.join(fx.root, 'respaldos'),
      passphrase: 'clave larga del respaldo',
      tmpdir: path.join(fx.root, 'temporal'),
    });
    assert.ok(!manifest.archivos.some((file) => file.ruta.includes('credenciales')), 'el manifiesto no las nombra');
    assert.deepEqual(await readdir(path.join(folder, 'config', 'grafos')).catch(() => []), [], 'sin configuración de grafos ni credenciales');
  } finally {
    await fx.cleanup();
  }
});

test('el código del servidor viaja en el respaldo como un segundo bundle, cifrado y con todas sus ramas; el descifrador que va al lado lo abre solo con Node, y al restaurarlo queda en el mismo commit (SC-2026-037)', async () => {
  const fx = await fixtureWithContent();
  try {
    const codeDir = path.join(fx.root, 'codigo');
    const head = await codeRepository(codeDir);
    const passphrase = 'clave del respaldo del código';
    const tmpdir = path.join(fx.root, 'temporal');
    const { folder, manifest } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos'), passphrase, tmpdir, codeDir });
    assert.deepEqual(manifest.codigo, { commit: head, rama: 'etapa', commits: 2, sin_confirmar: 0 });
    assert.deepEqual(manifest.problemas, []);
    const sealedCode = `${CODE_BUNDLE_FILE}${ENCRYPTED_SUFFIX}`;
    assert.deepEqual(
      (await readdir(folder)).sort(),
      ['auditoria', 'config', sealedCode, DECRYPTOR_FILE, MANIFEST_FILE, `${BUNDLE_FILE}${ENCRYPTED_SUFFIX}`].sort(),
      'el código no queda sin cifrar; en claro, solo el manifiesto y la herramienta que descifra',
    );
    assert.equal((await readFile(path.join(folder, sealedCode))).subarray(0, 4).toString('ascii'), 'KBR1');
    assert.deepEqual(await readdir(tmpdir), [], 'la copia en claro se borró');

    // The machine is gone, and kb-mcp with it: the tool next to the backup opens the code with Node alone.
    const elsewhere = path.join(fx.root, 'otra-maquina');
    await mkdir(elsewhere);
    for (const name of [DECRYPTOR_FILE, sealedCode]) await copyFile(path.join(folder, name), path.join(elsewhere, name));
    const { [PASSPHRASE_VARIABLE]: _unset, ...environment } = process.env;
    const decrypt = (key: string | undefined, ...args: string[]) =>
      run(process.execPath, [DECRYPTOR_FILE, ...args], {
        cwd: elsewhere,
        env: { ...environment, ...(key === undefined ? {} : { [PASSPHRASE_VARIABLE]: key }) },
        windowsHide: true,
      }).then(
        ({ stdout }) => ({ code: 0, stdout, stderr: '' }),
        (error: { code: number; stderr: string }) => ({ code: error.code, stdout: '', stderr: error.stderr }),
      );
    const withoutKey = await decrypt(undefined, sealedCode);
    assert.deepEqual([withoutKey.code, /Defina la variable KB_RESPALDO_CLAVE/.test(withoutKey.stderr)], [2, true]);
    const wrongKey = await decrypt('otra clave', sealedCode);
    assert.deepEqual([wrongKey.code, /la clave no corresponde o el archivo fue alterado/.test(wrongKey.stderr)], [1, true]);
    assert.deepEqual((await readdir(elsewhere)).sort(), [sealedCode, DECRYPTOR_FILE].sort(), 'una clave equivocada no deja nada a medias');

    const opened = await decrypt(passphrase, sealedCode);
    assert.equal(opened.code, 0, opened.stderr);
    assert.match(opened.stdout, /codigo\.bundle: \d+ bytes/);
    const recorded = manifest.archivos.find((file) => file.ruta === CODE_BUNDLE_FILE)!;
    const bytes = await readFile(path.join(elsewhere, CODE_BUNDLE_FILE));
    assert.deepEqual(
      [bytes.length, createHash('sha256').update(bytes).digest('hex')],
      [recorded.bytes, recorded.sha256],
      'lo descifrado es lo que anotó el manifiesto',
    );
    await run('git', ['clone', '--quiet', CODE_BUNDLE_FILE, 'kb-mcp'], { cwd: elsewhere, windowsHide: true });
    assert.equal(await git(path.join(elsewhere, 'kb-mcp'), 'rev-parse', 'HEAD'), head, 'clonarlo da el mismo commit');
    const again = await decrypt(passphrase, sealedCode);
    assert.deepEqual([again.code, /Ya existe .*codigo\.bundle/.test(again.stderr)], [1, true], 'no pisa lo que ya descifró');

    // With kb-mcp back, `kb restaurar` brings the code too: every branch, compared by its commit.
    const restored = path.join(fx.root, 'copia');
    const result = await restoreBackup({
      source: folder,
      vaultDir: path.join(restored, 'vault'),
      configDir: path.join(restored, 'config'),
      codeDir: path.join(restored, 'kb-mcp'),
      passphrase,
      tmpdir,
    });
    assert.ok(result.ok, JSON.stringify(result.comparaciones));
    assert.equal(result.codeDir, path.join(restored, 'kb-mcp'));
    assert.deepEqual(
      result.comparaciones.filter((one) => one.campo.startsWith('código')).map((one) => [one.campo, one.esperado, one.encontrado]),
      [
        ['código: commit', head, head],
        ['código: commits', '2', '2'],
      ],
    );
    const copy = path.join(restored, 'kb-mcp');
    assert.deepEqual((await git(copy, 'branch', '--format=%(refname:short)')).split('\n').sort(), ['etapa', 'main'], 'con todas sus ramas');
    assert.equal(await git(copy, 'remote'), '', 'sin remoto: un bundle no es un lugar adonde subir');
    assert.equal(await readFile(path.join(copy, 'servidor.txt'), 'utf8'), 'dos\n');
    assert.deepEqual(await readdir(tmpdir), []);
  } finally {
    await fx.cleanup();
  }
});

test('el código viaja cifrado como lo demás; una carpeta que no es un repositorio lo deja fuera, y el respaldo se hace igual', async () => {
  const fx = await fixtureWithContent();
  try {
    const codeDir = path.join(fx.root, 'codigo');
    const head = await codeRepository(codeDir);
    const destination = path.join(fx.root, 'respaldos');
    const passphrase = 'clave del respaldo del código';
    const tmpdir = path.join(fx.root, 'temporal');

    // What the server runs, as `kb version` says it: clean, then with a new file and a changed one.
    const clean = await codeVersion(codeDir);
    assert.match(clean.kb_mcp, /^\d+\.\d+\.\d+$/);
    assert.deepEqual(clean, { kb_mcp: clean.kb_mcp, carpeta: codeDir, commit: head, rama: 'etapa', commits: 2, sin_confirmar: 0 });
    await writeFile(path.join(codeDir, 'nuevo.txt'), 'sin commit\n', 'utf8');
    await writeFile(path.join(codeDir, 'servidor.txt'), 'tres\n', 'utf8');
    assert.equal((await codeVersion(codeDir)).sin_confirmar, 2);

    // Without the passphrase there is no backup at all (SC-2026-025): the code never leaves in clear.
    await assert.rejects(createBackup({ config: fx.config, destination, codeDir }), (error: Error) => error.message === NO_PASSPHRASE);

    // Encrypted, it travels right after the vault, and the manifest counts what a bundle does not carry.
    const sealed = await createBackup({ config: fx.config, destination, passphrase, tmpdir, codeDir });
    assert.deepEqual(sealed.manifest.codigo, { commit: head, rama: 'etapa', commits: 2, sin_confirmar: 2 }, 'el bundle lleva commits: lo demás se cuenta');
    assert.deepEqual(
      sealed.manifest.archivos.slice(0, 2).map((file) => file.ruta),
      [BUNDLE_FILE, CODE_BUNDLE_FILE],
    );

    // Without a folder for the code, the backup is the one of always.
    const plain = await createBackup({ config: fx.config, destination, passphrase, tmpdir });
    assert.equal(plain.manifest.codigo, undefined);
    assert.deepEqual(plain.manifest.problemas, []);
    assert.ok(plain.manifest.archivos.every((file) => file.ruta !== CODE_BUNDLE_FILE));

    // Code copied without its history, and a folder inside another repository: git would answer for something else.
    const copied = path.join(fx.root, 'copiado');
    const inner = path.join(codeDir, 'src');
    for (const dir of [copied, inner]) await mkdir(dir);
    for (const [dir, why] of [
      [copied, /not a git repository/i],
      [inner, /no es la carpeta de un repositorio git/],
    ] as const) {
      assert.match((await codeVersion(dir)).problema ?? '', why);
      const made = await createBackup({ config: fx.config, destination, passphrase, tmpdir, codeDir: dir });
      assert.equal(made.manifest.codigo, undefined);
      assert.equal(made.manifest.problemas.length, 1, JSON.stringify(made.manifest.problemas));
      assert.match(made.manifest.problemas[0]!, /^el código del servidor no se respaldó \(/);
      assert.match(made.manifest.problemas[0]!, why);
      assert.ok(!(await readdir(made.folder)).includes(`${CODE_BUNDLE_FILE}${ENCRYPTED_SUFFIX}`));
      assert.equal(made.manifest.archivos[0]!.ruta, BUNDLE_FILE, 'el vault viaja igual');
      assert.ok(made.manifest.archivos.every((file) => file.ruta !== CODE_BUNDLE_FILE));
    }
    assert.deepEqual(await readdir(tmpdir), [], 'ninguna copia en claro quedó atrás');

    // A backup without the code cannot restore it, and says so before writing anything.
    const target = path.join(fx.root, 'copia');
    await assert.rejects(
      restoreBackup({ source: plain.folder, vaultDir: path.join(target, 'vault'), codeDir: path.join(target, 'kb-mcp'), passphrase, tmpdir }),
      /no lleva el código del servidor/,
    );
    assert.deepEqual(await readdir(target).catch(() => []), []);
    await assert.rejects(
      restoreBackup({ source: sealed.folder, vaultDir: path.join(target, 'vault'), codeDir: path.join(target, 'vault', 'kb-mcp'), passphrase, tmpdir }),
      /van en carpetas distintas/,
    );

    // A head that is on no branch (a clone left at a known commit) is told as such.
    await git(codeDir, 'checkout', '--quiet', '--detach');
    assert.equal((await codeVersion(codeDir)).rama, '');
  } finally {
    await fx.cleanup();
  }
});

// ---------------------------------------------------------------- SC-2026-025: always encrypted, signed, tested from the panel

/** A service over the fixture that backs up into its own folder, with the passphrase given (or none). */
async function backupService(fx: Fixture, passphrase: string | undefined) {
  const config: KbConfig = { ...fx.config, backup: { dir: path.join(fx.root, 'respaldos-del-servidor'), keep: 30 } };
  const tmpdir = path.join(fx.root, 'temporales-del-servidor');
  const service = await openService(fx, { config, backups: { ...(passphrase ? { passphrase } : {}), tmpdir } });
  return { service, config, tmpdir };
}

const testFolders = async (tmpdir: string) => (await readdir(tmpdir).catch(() => [] as string[])).filter((name) => name.startsWith('kb-prueba-respaldo-'));

test('sin clave no hay respaldo: no se escribe ningún archivo y el servicio responde 409 NO_BACKUP_KEY (SC-2026-025, criterio 1)', async () => {
  const fx = await fixtureWithContent();
  try {
    const destination = path.join(fx.root, 'respaldos');
    await assert.rejects(
      createBackup({ config: fx.config, destination, tmpdir: path.join(fx.root, 'tmp') }),
      (error: Error) => error.message === NO_PASSPHRASE,
    );
    await assert.rejects(readdir(destination), { code: 'ENOENT' }, 'ni la carpeta de destino');
    const { service, config } = await backupService(fx, undefined);
    await assert.rejects(service.startBackup(ADMIN), (error: KbError) => error.code === 'NO_BACKUP_KEY' && /Secretos de arranque/.test(error.message));
    await assert.rejects(readdir(config.backup.dir), { code: 'ENOENT' });
    assert.equal((await service.backupStatus(ADMIN)).clave_cargada, false);
  } finally {
    await fx.cleanup();
  }
});

test('con clave, ningún archivo del respaldo tiene texto del vault, de la configuración ni de la auditoría en claro (SC-2026-025, criterio 1)', async () => {
  const fx = await fixtureWithContent();
  try {
    const { folder } = await createBackup({
      config: fx.config,
      destination: path.join(fx.root, 'respaldos'),
      passphrase: KEY,
      tmpdir: path.join(fx.root, 'tmp'),
    });
    // In the vault (the project's description), in the audit log (ids and users) and in the configuration.
    const marks = ['Zend Framework', 'PRY-ERP', 'MOD-ERP-CXC', '"user":"admin"', '../vault'];
    for (const file of await filesUnder(folder)) {
      if (file === DECRYPTOR_FILE) continue;
      const content = (await readFile(path.join(folder, file))).toString('latin1');
      for (const mark of marks) assert.ok(!content.includes(mark), `${file} lleva «${mark}» en claro`);
    }
  } finally {
    await fx.cleanup();
  }
});

test('el manifiesto va firmado: uno alterado, uno sin firma o un archivo de otro respaldo se rechazan al restaurar sin escribir nada (SC-2026-025, criterio 1)', async () => {
  const fx = await fixtureWithContent();
  try {
    const tmpdir = path.join(fx.root, 'tmp');
    const destination = path.join(fx.root, 'respaldos');
    const first = await createBackup({ config: fx.config, destination, passphrase: KEY, tmpdir });
    await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Inventario', campos: { codigo_modulo: 'INV' }, origen: 'humano' });
    const second = await createBackup({ config: fx.config, destination, passphrase: KEY, tmpdir, now: new Date(Date.now() + 120_000) });
    assert.equal(first.manifest.version, 2);
    assert.match(first.manifest.id ?? '', /^[0-9a-f]{16}$/);
    assert.notEqual(first.manifest.id, second.manifest.id);
    const target = (name: string) => path.join(fx.root, 'restaurados', name);
    const restore = (source: string, name: string, extra: { passphrase?: string; acceptUnsigned?: boolean } = {}) =>
      restoreBackup({ source, vaultDir: path.join(target(name), 'vault'), configDir: path.join(target(name), 'config'), passphrase: KEY, tmpdir, ...extra });
    const nothingIn = async (name: string) => assert.deepEqual(await readdir(target(name)).catch(() => []), [], `${name}: nada escrito`);

    // A fact of the manifest changed: the signature no longer matches.
    const manifestFile = path.join(first.folder, MANIFEST_FILE);
    const original = await readFile(manifestFile, 'utf8');
    const altered = JSON.parse(original) as BackupManifest;
    altered.commits += 1;
    await writeFile(manifestFile, JSON.stringify(altered, null, 2), 'utf8');
    await assert.rejects(
      restore(first.folder, 'alterado'),
      (error: Error) => error instanceof RestoreError && /firma de manifiesto\.json no es válida/.test(error.message),
    );
    await nothingIn('alterado');
    // The right manifest with another passphrase: neither.
    await writeFile(manifestFile, original, 'utf8');
    await assert.rejects(restore(first.folder, 'otra-clave', { passphrase: 'otra clave' }), /la clave no corresponde a este respaldo/);

    // The vault of the second backup in the folder of the first: decrypted with the same passphrase, its hash is not the signed one.
    const sealed = `${BUNDLE_FILE}${ENCRYPTED_SUFFIX}`;
    await copyFile(path.join(first.folder, sealed), path.join(fx.root, 'bundle-original'));
    await copyFile(path.join(second.folder, sealed), path.join(first.folder, sealed));
    await assert.rejects(restore(first.folder, 'ajeno'), /vault\.bundle: el contenido no coincide con el manifiesto/);
    await nothingIn('ajeno');
    await copyFile(path.join(fx.root, 'bundle-original'), path.join(first.folder, sealed));

    // A manifest without signature (version 1, made before SC-2026-025): only when asked for expressly.
    const { firma: _signature, id: _id, ...older } = JSON.parse(original) as BackupManifest;
    await writeFile(manifestFile, JSON.stringify({ ...older, version: 1 }, null, 2), 'utf8');
    await assert.rejects(restore(first.folder, 'viejo'), /anterior a la firma del manifiesto \(versión 1\).*--sin-firma/);
    await nothingIn('viejo');
    assert.equal((await restore(first.folder, 'viejo-aceptado', { acceptUnsigned: true })).ok, true);
    await writeFile(manifestFile, original, 'utf8');
    assert.equal((await restore(first.folder, 'bueno')).ok, true, 'el bueno se restaura');
  } finally {
    await fx.cleanup();
  }
});

test('restaurar deja afuera las claves de la instalación de origen salvo que se pida, y valida la configuración (SC-2026-025)', async () => {
  const fx = await fixtureWithContent();
  try {
    const settings = {
      vaultDir: '../vault',
      trustProxy: 'loopback',
      admin: { enabled: true },
      tls: { certFile: 'tls/c.pem', keyFile: 'tls/k.pem' },
      limits: { requestsPerMinute: 60 },
    };
    await writeFile(path.join(fx.config.configDir, 'kb.config.json'), `${JSON.stringify(settings)}\n`, 'utf8');
    const tmpdir = path.join(fx.root, 'tmp');
    const { folder } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos'), passphrase: KEY, tmpdir });
    const into = (name: string) => ({ vaultDir: path.join(fx.root, name, 'vault'), configDir: path.join(fx.root, name, 'config') });
    const plain = await restoreBackup({ source: folder, ...into('a'), passphrase: KEY, tmpdir });
    assert.deepEqual(plain.instalacionOmitida?.sort(), ['admin.enabled', 'tls', 'trustProxy']);
    assert.deepEqual(JSON.parse(await readFile(path.join(fx.root, 'a', 'config', 'kb.config.json'), 'utf8')), {
      vaultDir: path.join(fx.root, 'a', 'vault'),
      limits: { requestsPerMinute: 60 },
    });
    const kept = await restoreBackup({ source: folder, ...into('b'), passphrase: KEY, tmpdir, keepInstallation: true });
    assert.equal(kept.instalacionOmitida, undefined);
    assert.equal(JSON.parse(await readFile(path.join(fx.root, 'b', 'config', 'kb.config.json'), 'utf8')).trustProxy, 'loopback');

    // A configuration the server would not start with is never written: the restore stops, and leaves nothing.
    await writeFile(
      path.join(fx.config.configDir, 'kb.config.json'),
      `${JSON.stringify({ vaultDir: '../vault', limits: { requestsPerMinute: 0 } })}\n`,
      'utf8',
    );
    const broken = await createBackup({
      config: fx.config,
      destination: path.join(fx.root, 'respaldos'),
      passphrase: KEY,
      tmpdir,
      now: new Date(Date.now() + 120_000),
    });
    await assert.rejects(
      restoreBackup({ source: broken.folder, ...into('c'), passphrase: KEY, tmpdir }),
      /config\/kb\.config\.json del respaldo no pasa las reglas: limits\.requestsPerMinute/,
    );
    assert.deepEqual(await readdir(path.join(fx.root, 'c')).catch(() => []), []);
  } finally {
    await fx.cleanup();
  }
});

test('«probar» restaura en una carpeta temporal, informa las notas y la borra al terminar, también si falla (SC-2026-025, criterio 2)', async () => {
  const fx = await fixtureWithContent();
  try {
    const { service, tmpdir } = await backupService(fx, KEY);
    await service.startBackup(ADMIN);
    await assert.rejects(service.startBackup(ADMIN), (error: KbError) => error.code === 'BACKUP_RUNNING', 'uno a la vez');
    await service.backupsIdle();
    const [made] = (await service.backupStatus(ADMIN)).respaldos;
    assert.ok(made?.resultado === 'ok' && made.carpeta, JSON.stringify(made));
    await service.testBackup(ADMIN, made.id);
    await service.backupsIdle();
    const tested = (await service.backupStatus(ADMIN)).respaldos[0]?.prueba;
    assert.equal(tested?.resultado, 'ok', JSON.stringify(tested));
    assert.ok((tested?.notas ?? 0) >= 2, 'el proyecto y el módulo');
    assert.ok((tested?.commits ?? 0) >= 2);
    assert.deepEqual(await testFolders(tmpdir), [], 'la carpeta de la prueba se borró');

    // A manifest that says another number, signed again with the right passphrase: the copy does not match it.
    const manifestFile = path.join(made.carpeta, MANIFEST_FILE);
    const original = await readFile(manifestFile, 'utf8');
    const signed = JSON.parse(original) as BackupManifest;
    const lying: BackupManifest = { ...signed, commits: signed.commits + 1 };
    const salt = Buffer.from(signed.firma!.sal, 'base64');
    lying.firma = { sal: signed.firma!.sal, hmac: await new BackupCipher(KEY).sign(manifestText(lying), salt) };
    await writeFile(manifestFile, JSON.stringify(lying, null, 2), 'utf8');
    await service.testBackup(ADMIN, made.id);
    await service.backupsIdle();
    const mismatch = (await service.backupStatus(ADMIN)).respaldos[0]?.prueba;
    assert.equal(mismatch?.resultado, 'fallo', JSON.stringify(mismatch));
    assert.deepEqual(mismatch?.problemas, [`commits: el respaldo dice ${signed.commits + 1} y la copia tiene ${signed.commits}`]);
    await writeFile(manifestFile, original, 'utf8');

    // The same backup with its vault damaged: the test fails, says why, and still leaves nothing behind.
    const sealed = path.join(made.carpeta, `${BUNDLE_FILE}${ENCRYPTED_SUFFIX}`);
    const bytes = await readFile(sealed);
    bytes[bytes.length - 20] = (bytes[bytes.length - 20]! + 1) % 256;
    await writeFile(sealed, bytes);
    await service.testBackup(ADMIN, made.id);
    await service.backupsIdle();
    const failed = (await service.backupStatus(ADMIN)).respaldos[0]?.prueba;
    assert.equal(failed?.resultado, 'fallo');
    assert.match(failed?.problemas.join(' ') ?? '', /vault\.bundle\.enc/);
    assert.deepEqual(await testFolders(tmpdir), [], 'también al fallar');
    const months = await fx.audit.months();
    const { records } = await fx.audit.read(months.at(-1)!, { tool: 'probar_respaldo' });
    assert.deepEqual(records.map((record) => record.result).sort(), ['error', 'error', 'ok']);
    await assert.rejects(service.testBackup(ADMIN, 'kb-respaldo-que-no-existe'), (error: KbError) => error.code === 'NOT_FOUND');
  } finally {
    await fx.cleanup();
  }
});

test('Inicio avisa del respaldo: sin programar, atrasado más de 26 horas, sin una prueba correcta en 35 días; un intento fallido o la falta de clave, como problema (SC-2026-025)', async () => {
  const fx = await fixtureWithContent();
  try {
    let clock = new Date(2026, 11, 7, 13, 0);
    const config: KbConfig = { ...fx.config, backup: { dir: path.join(fx.root, 'respaldos-del-servidor'), keep: 30 } };
    const options = { config, now: () => clock, backups: { passphrase: KEY, tmpdir: path.join(fx.root, 'tmp') } };
    const service = await openService(fx, options);
    const notices = () => {
      const { problemas, avisos } = service.status();
      return { problemas: problemas.filter((text) => /respaldo/.test(text)), avisos: avisos.filter((text) => /respaldo/.test(text)) };
    };
    assert.deepEqual(notices(), { problemas: [], avisos: [] }, 'un servidor que nunca respaldó, sin hora ni supervisor: nada que decir');

    await service.startBackup(ADMIN);
    await service.backupsIdle();
    assert.deepEqual(notices(), {
      problemas: [],
      avisos: [
        'el respaldo diario no está programado: Sistema → Servidor → Respaldo',
        'ningún respaldo se probó todavía: Sistema → Servidor → Respaldo → «Probar la restauración»',
      ],
    });
    const [made] = (await service.backupStatus(ADMIN)).respaldos;
    await service.testBackup(ADMIN, made!.id);
    await service.backupsIdle();
    clock = new Date(2026, 11, 8, 14, 0);
    assert.deepEqual(
      notices().avisos,
      ['el respaldo diario no está programado: Sistema → Servidor → Respaldo'],
      'probado, y con 25 horas todavía no está atrasado',
    );
    clock = new Date(2026, 11, 8, 16, 0);
    assert.match(notices().avisos.join('\n'), /el último respaldo correcto es del 2026-12-07, hace 27 horas/);
    clock = new Date(2027, 0, 13, 14, 0);
    assert.match(notices().avisos.join('\n'), /pasaron más de 35 días sin probar la restauración de un respaldo/);

    // A failed attempt, and a server without the passphrase: problems.
    const keyless = await openService(fx, { ...options, backups: { tmpdir: path.join(fx.root, 'tmp') } });
    await keyless.startBackup(ADMIN).catch(() => undefined);
    const { problemas } = keyless.status();
    assert.ok(
      problemas.includes('no hay clave de respaldo: el servidor no respalda; cárguela en Sistema → Servidor → Secretos de arranque'),
      problemas.join('\n'),
    );
    config.backup = { ...config.backup, time: '13:00' };
    const failed = await keyless.tickBackups();
    assert.equal(failed?.resultado, 'fallo');
    await assert.rejects(keyless.testBackup(ADMIN, failed.id), (error: KbError) => error.code === 'NOT_FOUND', 'un respaldo que falló no se prueba');
    assert.match(keyless.status().problemas.join('\n'), /el último respaldo falló \(2027-01-13\): El respaldo va siempre cifrado/);
    assert.ok(!keyless.status().avisos.some((text) => /no está programado/.test(text)), 'con hora, ya está programado');
  } finally {
    await fx.cleanup();
  }
});

// ---------------------------------------------------------------- SC-2026-040: the backup, hardened after its security review

/** 19 characters: one short of the minimum. */
const SHORT_KEY = 'diecinueve-letras-x';

/** The same backup, encrypted and signed again with `passphrase`: one made before SC-2026-040 with a short passphrase. */
async function reKey(folder: string, passphrase: string, scratch: string): Promise<void> {
  const file = path.join(folder, MANIFEST_FILE);
  const manifest = JSON.parse(await readFile(file, 'utf8')) as BackupManifest;
  const clear = await openBackup(folder, manifest, scratch);
  const cipher = new BackupCipher(passphrase);
  for (const one of manifest.archivos) await cipher.encrypt(path.join(clear, ...one.ruta.split('/')), path.join(folder, `${one.ruta}${ENCRYPTED_SUFFIX}`));
  const salt = Buffer.from(manifest.firma!.sal, 'base64');
  manifest.firma = { sal: manifest.firma!.sal, hmac: await cipher.sign(manifestText(manifest), salt) };
  await writeFile(file, JSON.stringify(manifest, null, 2), 'utf8');
}

/** Changes one record of `respaldos.json` the way `edit` says; a service opened afterwards reads it so. */
async function editRecord(fx: Fixture, id: string, edit: (record: Record<string, unknown>) => void): Promise<void> {
  const file = path.join(fx.config.configDir, 'respaldos.json');
  const history = JSON.parse(await readFile(file, 'utf8')) as { respaldos: Array<Record<string, unknown>> };
  const record = history.respaldos.find((one) => one.id === id);
  assert.ok(record, id);
  edit(record);
  await writeFile(file, JSON.stringify(history, null, 2), 'utf8');
}

test('con una clave de menos de 20 caracteres no se respalda ni se escribe nada, pero los respaldos hechos con ella se restauran y se prueban (SC-2026-040, criterio 1)', async () => {
  const fx = await fixtureWithContent();
  try {
    const tmpdir = path.join(fx.root, 'tmp');
    const destination = path.join(fx.root, 'respaldos');
    // 19 as typed: the ñ is one character in either Unicode form.
    for (const passphrase of [SHORT_KEY, `${'a'.repeat(18)}n\u0303`]) {
      await assert.rejects(createBackup({ config: fx.config, destination, passphrase, tmpdir }), (error: Error) => error.message === SHORT_PASSPHRASE);
    }
    await assert.rejects(readdir(destination), { code: 'ENOENT' }, 'ni la carpeta de destino');
    assert.ok((await createBackup({ config: fx.config, destination, passphrase: `${SHORT_KEY}y`, tmpdir })).folder, 'con 20, sí');

    // The server with it: no backup, from the panel nor scheduled, without writing anything; Inicio says why.
    const early = await backupService(fx, SHORT_KEY);
    await assert.rejects(early.service.startBackup(ADMIN), (error: KbError) => error.code === 'NO_BACKUP_KEY' && /menos de 20 caracteres/.test(error.message));
    const status = await early.service.backupStatus(ADMIN);
    assert.deepEqual([status.clave_cargada, status.clave_corta], [true, true]);
    early.config.backup = { ...early.config.backup, time: '00:00' };
    const failed = await early.service.tickBackups();
    assert.deepEqual([failed?.resultado, failed?.motivo], ['fallo', SHORT_PASSPHRASE]);
    await assert.rejects(readdir(early.config.backup.dir), { code: 'ENOENT' }, 'ni la carpeta de destino');
    assert.ok(
      early.service
        .status()
        .problemas.includes(
          'la clave del respaldo tiene menos de 20 caracteres: el servidor no respalda; cámbiela en Sistema → Servidor → Secretos de arranque y conserve la anterior para los respaldos ya hechos',
        ),
      early.service.status().problemas.join('\n'),
    );

    // A backup the server made before, with the short passphrase: it still tests and restores.
    const keyed = await backupService(fx, KEY);
    await keyed.service.startBackup(ADMIN);
    await keyed.service.backupsIdle();
    const [made] = (await keyed.service.backupStatus(ADMIN)).respaldos;
    assert.ok(made?.carpeta);
    assert.equal((await keyed.service.backupStatus(ADMIN)).clave_corta, false);
    await reKey(made.carpeta, SHORT_KEY, path.join(fx.root, 'en-claro'));
    const { service } = await backupService(fx, SHORT_KEY);
    await service.testBackup(ADMIN, made.id);
    await service.backupsIdle();
    assert.equal((await service.backupStatus(ADMIN)).respaldos[0]?.prueba?.resultado, 'ok', 'se prueba con su clave');
    const restored = await restoreBackup({
      source: made.carpeta,
      vaultDir: path.join(fx.root, 'restaurado', 'vault'),
      configDir: path.join(fx.root, 'restaurado', 'config'),
      passphrase: SHORT_KEY,
      tmpdir,
    });
    assert.equal(restored.ok, true, 'y se restaura');
  } finally {
    await fx.cleanup();
  }
});

test('la poda cuenta y borra solo los respaldos firmados con la clave: una carpeta con nombre de respaldo, una de otra clave o una alterada no se tocan y se nombran (SC-2026-040, criterio 1)', async () => {
  const fx = await fixtureWithContent();
  try {
    const tmpdir = path.join(fx.root, 'tmp');
    const destination = path.join(fx.root, 'respaldos');
    const at = (day: number) => new Date(2026, 11, day, 13, 0);
    await createBackup({ config: fx.config, destination, passphrase: 'otra clave de respaldo, también larga', tmpdir, now: at(1) });
    const altered = await createBackup({ config: fx.config, destination, passphrase: KEY, tmpdir, now: at(2) });
    await writeFile(path.join(altered.folder, MANIFEST_FILE), JSON.stringify({ ...altered.manifest, commits: altered.manifest.commits + 1 }), 'utf8');
    await mkdir(path.join(destination, 'kb-respaldo-99991231-2359'));
    const results = [];
    for (const day of [3, 4, 5]) results.push(await createBackup({ config: fx.config, destination, passphrase: KEY, tmpdir, now: at(day), keep: 2 }));
    assert.deepEqual(results[1]?.removed, [], 'con dos propios, nada que borrar');
    assert.deepEqual(results[2]?.removed, ['kb-respaldo-20261203-1300']);
    assert.deepEqual(results[2]?.foreign, ['kb-respaldo-99991231-2359', 'kb-respaldo-20261202-1300', 'kb-respaldo-20261201-1300']);
    assert.deepEqual((await readdir(destination)).sort(), [
      'kb-respaldo-20261201-1300',
      'kb-respaldo-20261202-1300',
      'kb-respaldo-20261204-1300',
      'kb-respaldo-20261205-1300',
      'kb-respaldo-99991231-2359',
    ]);

    // The server says so in the record of the backup.
    const { service, config } = await backupService(fx, KEY);
    await mkdir(path.join(config.backup.dir, 'kb-respaldo-99991231-2359'), { recursive: true });
    await service.startBackup(ADMIN);
    await service.backupsIdle();
    const [made] = (await service.backupStatus(ADMIN)).respaldos;
    assert.deepEqual(made?.avisos, [
      '1 carpeta(s) del destino con nombre de respaldo no son respaldos de esta clave (sin su firma, con otro nombre que el de su manifiesto o copia de otro) y no se tocan: kb-respaldo-99991231-2359',
    ]);
  } finally {
    await fx.cleanup();
  }
});

test('la prueba falla si la carpeta trae otro respaldo que el registrado, aunque sea bueno y de la misma clave; un registro de antes se prueba igual y lo avisa (SC-2026-040, criterio 1)', async () => {
  const fx = await fixtureWithContent();
  try {
    const { service } = await backupService(fx, KEY);
    // Two backups of the same vault: the same commit, each with its own id.
    for (let run = 0; run < 2; run++) {
      await service.startBackup(ADMIN);
      await service.backupsIdle();
    }
    const [second, first] = (await service.backupStatus(ADMIN)).respaldos;
    assert.ok(first?.carpeta && second?.carpeta && first.manifiesto && second.manifiesto);
    assert.equal(first.manifiesto.commit, second.manifiesto.commit);
    assert.notEqual(first.manifiesto.id, second.manifiesto.id);
    assert.equal(second.avisos, undefined, 'sin carpetas ajenas ni problemas, sin avisos');
    const testOf = async (one: Awaited<ReturnType<typeof openService>>, id: string) => {
      await one.testBackup(ADMIN, id);
      await one.backupsIdle();
      return (await one.backupStatus(ADMIN)).respaldos.find((record) => record.id === id)?.prueba;
    };

    // The folder of the first holds the second now: a good backup, signed with the same passphrase.
    await rm(first.carpeta, { recursive: true });
    await cp(second.carpeta, first.carpeta, { recursive: true });
    const swapped = await testOf(service, first.id);
    assert.equal(swapped?.resultado, 'fallo');
    assert.deepEqual(swapped?.problemas, [
      `la carpeta no tiene el respaldo que se registró: el registro dice ${first.manifiesto.id} (commit ${first.manifiesto.commit.slice(0, 8)}) y la carpeta trae ${second.manifiesto.id} (commit ${second.manifiesto.commit.slice(0, 8)})`,
    ]);
    const good = await testOf(service, second.id);
    assert.deepEqual([good?.resultado, good?.avisos], ['ok', undefined]);

    // The record says another commit: also caught.
    await editRecord(fx, second.id, (record) => {
      record['manifiesto'] = { id: second.manifiesto!.id, commit: '0'.repeat(40) };
    });
    assert.equal((await testOf((await backupService(fx, KEY)).service, second.id))?.resultado, 'fallo');

    // A record made before SC-2026-040 does not say which backup it got: tested as before, and it says what it could not check.
    await editRecord(fx, second.id, (record) => {
      delete record['manifiesto'];
    });
    const older = await testOf((await backupService(fx, KEY)).service, second.id);
    assert.equal(older?.resultado, 'ok');
    assert.deepEqual(older?.avisos, ['no se comprobó que la carpeta tenga el respaldo registrado: el registro es de antes de que se guardara cuál es']);
  } finally {
    await fx.cleanup();
  }
});

test('un respaldo que no puede anotar su resultado lo dice en la consola del servidor (SC-2026-040)', async (t) => {
  const fx = await fixtureWithContent();
  try {
    // The history cannot be written: its file is a folder.
    await mkdir(path.join(fx.config.configDir, 'respaldos.json'));
    const { service } = await backupService(fx, KEY);
    const said: unknown[][] = [];
    t.mock.method(console, 'error', (...args: unknown[]) => void said.push(args));
    await service.startBackup(ADMIN);
    await service.backupsIdle();
    assert.ok(
      said.some(([first]) => first === '[kb] el respaldo no pudo anotar su resultado:'),
      JSON.stringify(said.map(([first]) => first)),
    );
  } finally {
    await fx.cleanup();
  }
});

test('la poda no cae con copias de un respaldo genuino: con nombres futuros, pasados o con otro número del mismo minuto son ajenas, no cuentan y se nombran (SC-2026-048, criterio 1)', async () => {
  const fx = await fixtureWithContent();
  try {
    const tmpdir = path.join(fx.root, 'tmp');
    const destination = path.join(fx.root, 'respaldos');
    const at = (day: number) => new Date(2026, 11, day, 13, 0);
    const made = [];
    for (const day of [1, 2, 3]) made.push(await createBackup({ config: fx.config, destination, passphrase: KEY, tmpdir, now: at(day) }));
    const newest = made.at(-1);
    assert.ok(newest);
    // Someone who can write in the destination copies the newest real one under names that sort first, under one that
    // sorts before the original (it would pass for the original), and once more within its own minute: each copy is
    // still signed with the passphrase.
    const copies = [
      'kb-respaldo-29991231-2359',
      'kb-respaldo-29991231-2359-2',
      'kb-respaldo-29991230-0000',
      'kb-respaldo-20000101-0000',
      'kb-respaldo-20261203-1300-2',
    ];
    for (const name of copies) await cp(newest.folder, path.join(destination, name), { recursive: true });
    const next = await createBackup({ config: fx.config, destination, passphrase: KEY, tmpdir, now: at(4), keep: 3 });
    assert.deepEqual(next.removed, ['kb-respaldo-20261201-1300'], 'sale el más viejo de los reales, y ninguno más');
    assert.deepEqual(next.foreign, [...copies].sort().reverse(), 'las copias son ajenas: ni cuentan ni se borran');
    assert.deepEqual(
      (await readdir(destination)).sort(),
      [...copies, 'kb-respaldo-20261202-1300', 'kb-respaldo-20261203-1300', 'kb-respaldo-20261204-1300'].sort(),
    );
  } finally {
    await fx.cleanup();
  }
});

test('la copia en claro que no se pudo borrar sale en el registro del respaldo y en el de la prueba, y en la consola; el respaldo diario barre las viejas y deja las que no son suyas (SC-2026-048, criterio 3)', async (t) => {
  const fx = await fixtureWithContent();
  try {
    const config: KbConfig = { ...fx.config, backup: { dir: path.join(fx.root, 'respaldos-del-servidor'), keep: 30, time: '00:00' } };
    const tmpdir = path.join(fx.root, 'temporales-del-servidor');
    const busy = Object.assign(new Error('un antivirus retiene un archivo'), { code: 'EBUSY' });
    const held = async () => {
      throw busy;
    };
    const stuck = await openService(fx, { config, backups: { passphrase: KEY, tmpdir, removeFolder: held } });
    const said: string[] = [];
    t.mock.method(console, 'error', (...args: unknown[]) => void said.push(String(args[0])));
    await stuck.startBackup(ADMIN);
    await stuck.backupsIdle();
    const [made] = (await stuck.backupStatus(ADMIN)).respaldos;
    assert.equal(made?.resultado, 'ok', 'el respaldo se hizo igual');
    const [left] = (await readdir(tmpdir)).filter((name) => name.startsWith('kb-respaldo-'));
    assert.ok(left, 'la copia en claro quedó');
    assert.deepEqual(made?.avisos, [leftoverNotice(path.join(tmpdir, left))], 'y el registro dice dónde');
    assert.ok(
      said.some((line) => line.includes(path.join(tmpdir, left))),
      'y la consola también',
    );
    await stuck.testBackup(ADMIN, made.id);
    await stuck.backupsIdle();
    const tested = (await stuck.backupStatus(ADMIN)).respaldos[0]?.prueba;
    const [testLeft] = (await readdir(tmpdir)).filter((name) => name.startsWith('kb-prueba-respaldo-'));
    assert.ok(testLeft);
    assert.deepEqual([tested?.resultado, tested?.avisos], ['ok', [leftoverNotice(path.join(tmpdir, testLeft))]], 'la prueba también lo dice');

    // The next daily backup sweeps the copies older than an hour; a folder someone named like them (six letters after
    // the prefix, as `mkdtemp` would) is not one of them: it lacks the mark.
    const hoursAgo = new Date(Date.now() - 2 * 3_600_000);
    await mkdir(path.join(tmpdir, 'kb-respaldo-manual'));
    await writeFile(path.join(tmpdir, 'kb-respaldo-manual', 'notas.txt'), 'algo de alguien');
    for (const name of [left, testLeft, 'kb-respaldo-manual']) await utimes(path.join(tmpdir, name), hoursAgo, hoursAgo);
    const service = await openService(fx, { config, backups: { passphrase: KEY, tmpdir } });
    assert.equal((await service.tickBackups())?.resultado, 'ok');
    assert.deepEqual(await readdir(tmpdir), ['kb-respaldo-manual'], 'barrió las dos copias viejas y dejó la que no es suya');

    // One that cannot be removed does not stop the sweep.
    const other = path.join(fx.root, 'otro-temporal');
    for (const name of ['kb-respaldo-aaaaaa', 'kb-respaldo-bbbbbb']) {
      await mkdir(path.join(other, name), { recursive: true });
      await writeFile(path.join(other, name, '.kb-copia-en-claro'), '');
      await utimes(path.join(other, name), hoursAgo, hoursAgo);
    }
    const firstHeld = async (folder: string) => {
      if (folder.endsWith('aaaaaa')) throw busy;
      await rm(folder, { recursive: true });
    };
    assert.deepEqual(await sweepStaging(other, Date.now(), firstHeld), ['kb-respaldo-bbbbbb']);
    assert.ok(
      said.some((line) => line.includes(path.join(other, 'kb-respaldo-aaaaaa'))),
      'y dice cuál quedó',
    );
  } finally {
    await fx.cleanup();
  }
});

test('mirar el destino tiene tope: un manifiesto de más de 1 MiB es ajeno, la poda revisa a lo sumo 200 carpetas y avisa del resto, y verificar no guarda claves de sales ajenas (SC-2026-048, criterio 4)', async () => {
  const fx = await fixtureWithContent();
  try {
    const tmpdir = path.join(fx.root, 'tmp');
    const destination = path.join(fx.root, 'respaldos');
    const at = (day: number) => new Date(2026, 11, day, 13, 0);
    const heavy = await createBackup({ config: fx.config, destination, passphrase: KEY, tmpdir, now: at(1) });
    // Still a good manifest, signed: only blank space after it, which JSON ignores.
    await appendFile(path.join(heavy.folder, MANIFEST_FILE), ' '.repeat(2 * 1_048_576));
    const next = await createBackup({ config: fx.config, destination, passphrase: KEY, tmpdir, now: at(2), keep: 1 });
    assert.deepEqual([next.removed, next.foreign], [[], ['kb-respaldo-20261201-1300']], 'el pesado es ajeno: ni cuenta ni se borra');

    // 250 folders with the name of a backup, newer than the real ones.
    for (let index = 0; index < 250; index++) await mkdir(path.join(destination, `kb-respaldo-20270101-${String(index).padStart(4, '0')}`));
    const crowded = await createBackup({ config: fx.config, destination, passphrase: KEY, tmpdir, now: at(3), keep: 1 });
    assert.equal(MAX_CHECKED_FOLDERS, 200);
    assert.equal(crowded.foreign.length, 200, 'revisa las 200 de nombre más nuevo');
    assert.equal(crowded.unchecked.length, 52, 'y deja sin revisar las otras 50 y los dos reales');
    assert.ok(crowded.unchecked.includes('kb-respaldo-20261202-1300'));
    assert.deepEqual(crowded.removed, [], 'lo que no revisó no se borra');
    assert.equal(
      uncheckedNotice(crowded.unchecked),
      '52 carpeta(s) del destino con nombre de respaldo no se revisaron: la poda mira a lo sumo 200 por respaldo, las más nuevas; revise el destino',
    );
    // The server says so in the record of the backup: the 52, and the one just made.
    const service = await openService(fx, { config: { ...fx.config, backup: { dir: destination, keep: 1 } }, backups: { passphrase: KEY, tmpdir } });
    await service.startBackup(ADMIN);
    await service.backupsIdle();
    const [recorded] = (await service.backupStatus(ADMIN)).respaldos;
    assert.ok(
      recorded?.avisos?.some((notice) => notice.startsWith('53 carpeta(s) del destino con nombre de respaldo no se revisaron')),
      JSON.stringify(recorded?.avisos?.map((notice) => notice.slice(0, 80))),
    );

    const cipher = new BackupCipher(KEY);
    for (let attempt = 0; attempt < 3; attempt++) assert.equal(await cipher.verify('un manifiesto', randomBytes(16), '00'.repeat(32)), false);
    assert.equal(cipher.keptKeys, 0, 'tres sales ajenas, ninguna clave guardada');
    const salt = signatureSalt();
    const signature = await cipher.sign('un manifiesto', salt);
    assert.equal(await cipher.verify('un manifiesto', salt, signature), true);
    assert.equal(cipher.keptKeys, 1, 'la de su propia firma, sí');
  } finally {
    await fx.cleanup();
  }
});
