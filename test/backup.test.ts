import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFile, copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { BackupCipher, ENCRYPTED_SUFFIX, PASSPHRASE_VARIABLE } from '../src/backup/cifrado.ts';
import { codeVersion } from '../src/backup/codigo.ts';
import { BUNDLE_FILE, type BackupManifest, CODE_BUNDLE_FILE, countEntries, createBackup, DECRYPTOR_FILE, MANIFEST_FILE } from '../src/backup/respaldo.ts';
import { restoreBackup } from '../src/backup/restaurar.ts';
import { codeRepository } from './code-fixtures.ts';
import { ADMIN, createFixture, type Fixture } from './helpers.ts';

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
    const result = await createBackup({ config: fx.config, destination, now: new Date(2026, 10, 5, 13, 0) });
    assert.equal(path.basename(result.folder), 'kb-respaldo-20261105-1300');
    assert.deepEqual((await readdir(result.folder)).sort(), ['auditoria', 'config', MANIFEST_FILE, BUNDLE_FILE]);
    const manifest = JSON.parse(await readFile(path.join(result.folder, MANIFEST_FILE), 'utf8')) as BackupManifest;
    assert.deepEqual(manifest, result.manifest);
    assert.deepEqual(result.removed, []);

    // The bundle is complete and holds the same history as the vault.
    await run('git', ['bundle', 'verify', path.join(result.folder, BUNDLE_FILE)], { cwd: fx.config.vaultDir, windowsHide: true });
    assert.equal(manifest.commit, await fx.git.head());
    assert.equal(manifest.rama, 'main');
    assert.equal(manifest.commits, Number(await git(fx.config.vaultDir, 'rev-list', '--count', 'HEAD')));
    assert.equal(manifest.pendientes_sin_confirmar, 1, 'el README editado a mano no tiene commit');
    assert.equal(manifest.version, 1);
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
    assert.deepEqual(await readdir(path.join(result.folder, 'config')), ['kb.config.json']);
    assert.equal(await readFile(path.join(result.folder, 'config', 'kb.config.json'), 'utf8'), '{\n  "vaultDir": "../vault"\n}\n');

    // The audit log travels whole, verified on the copy, with the head of its chain.
    const months = (await readdir(path.join(fx.config.configDir, 'auditoria'))).filter((name) => name.endsWith('.jsonl')).sort();
    assert.ok(months.length >= 1);
    assert.deepEqual(manifest.auditoria.archivos, months);
    assert.deepEqual(await readdir(path.join(result.folder, 'auditoria')), months);
    assert.equal(manifest.auditoria.registros, (await fx.audit.verify()).records);
    assert.deepEqual(manifest.auditoria.saltadas, []);
    assert.equal(manifest.auditoria.cabeza, await lastAuditHash(fx.config.configDir));
    assert.equal(manifest.auditoria.cabeza, await lastAuditHash(result.folder));

    // Every file is listed with its real size and hash; nothing else is in the folder.
    assert.deepEqual(
      manifest.archivos.map((file) => file.ruta),
      [BUNDLE_FILE, 'config/kb.config.json', ...months.map((name) => `auditoria/${name}`)],
    );
    for (const file of manifest.archivos) {
      const bytes = await readFile(path.join(result.folder, file.ruta));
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

test('una línea cortada en la auditoría no impide el respaldo: se salta, se informa y la cabeza es la del último registro legible', async () => {
  const fx = await fixtureWithContent();
  try {
    const months = (await readdir(path.join(fx.config.configDir, 'auditoria'))).filter((name) => name.endsWith('.jsonl')).sort();
    const newest = path.join(fx.config.configDir, 'auditoria', months.at(-1)!);
    const expectedHead = await lastAuditHash(fx.config.configDir);
    const lines = (await readFile(newest, 'utf8')).trimEnd().split('\n').length;
    await appendFile(newest, '{"ts":"2026-11-05T02:00:00.000Z","user":"vastudillo","tool":"crear', 'utf8');

    const { manifest } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos') });
    assert.deepEqual(manifest.auditoria.saltadas, [`${months.at(-1)}:${lines + 1}`]);
    assert.equal(manifest.auditoria.cabeza, expectedHead);
    assert.equal(manifest.auditoria.registros, lines);
    assert.deepEqual(manifest.problemas, []);
  } finally {
    await fx.cleanup();
  }
});

test('el respaldo se niega dentro del vault o de la configuración sin crear nada, y sin vault no hay respaldo', async () => {
  const fx = await fixtureWithContent();
  try {
    for (const inside of [fx.config.vaultDir, path.join(fx.config.vaultDir, 'respaldos'), fx.config.configDir, path.join(fx.config.configDir, 'auditoria')]) {
      await assert.rejects(createBackup({ config: fx.config, destination: inside }), /no puede estar dentro de/);
    }
    assert.deepEqual(await fx.git.changedPaths(), ['README.md'], 'ninguna carpeta nueva dentro del vault');
    await assert.rejects(createBackup({ config: fx.config, destination: path.join(fx.root, 'r'), keep: 0 }), /entero mayor que cero/);
    await assert.rejects(createBackup({ config: fx.config, destination: path.join(fx.root, 'r'), keep: 1.5 }), /entero mayor que cero/);
    assert.deepEqual(await readdir(fx.root).then((names) => names.filter((name) => name === 'r')), [], 'nada se creó');

    const noVault = { ...fx.config, vaultDir: path.join(fx.root, 'no-existe') };
    await assert.rejects(createBackup({ config: noVault, destination: path.join(fx.root, 'r') }), /No hay vault que respaldar/);

    // A copy that fails halfway leaves nothing behind: a half backup would pass for a whole one.
    await mkdir(path.join(fx.config.configDir, 'usuarios.json'));
    await assert.rejects(createBackup({ config: fx.config, destination: path.join(fx.root, 'r') }), /EISDIR|usuarios\.json/);
    assert.deepEqual(await readdir(path.join(fx.root, 'r')), [], 'la carpeta del respaldo a medias se borró');
  } finally {
    await fx.cleanup();
  }
});

test('un vault bloqueado por un merge a medias se respalda igual y el manifiesto lo dice', async () => {
  const fx = await fixtureWithContent();
  try {
    await writeFile(path.join(fx.config.vaultDir, '.git', 'MERGE_HEAD'), `${'a'.repeat(40)}\n`);
    const { manifest, folder } = await createBackup({ config: fx.config, destination: path.join(fx.root, 'respaldos') });
    assert.equal(manifest.problemas.length, 1);
    assert.match(manifest.problemas[0]!, /merge pendiente/);
    assert.equal(manifest.commit, await fx.git.head());
    await run('git', ['bundle', 'verify', path.join(folder, BUNDLE_FILE)], { cwd: fx.config.vaultDir, windowsHide: true });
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
    const first = await createBackup({ config: fx.config, destination, now: at(0) });
    const again = await createBackup({ config: fx.config, destination, now: at(0) });
    assert.equal(path.basename(first.folder), 'kb-respaldo-20261105-1300');
    assert.equal(path.basename(again.folder), 'kb-respaldo-20261105-1300-2');
    const second = await createBackup({ config: fx.config, destination, now: at(1), keep: 5 });
    assert.deepEqual(second.removed, [], 'con lugar de sobra no se borra nada');

    const third = await createBackup({ config: fx.config, destination, now: at(2), keep: 2 });
    assert.deepEqual(third.removed, ['kb-respaldo-20261105-1300-2', 'kb-respaldo-20261105-1300']);
    assert.deepEqual((await readdir(destination)).sort(), ['kb-respaldo-20261105-1301', 'kb-respaldo-20261105-1302', 'notas.txt', 'otra-cosa']);

    const alone = await createBackup({ config: fx.config, destination, now: at(3), keep: 1 });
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
    const passphrase = 'clave de la prueba';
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
      passphrase: 'clave del respaldo',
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

test('el código solo viaja cifrado: sin clave el respaldo no lo lleva y lo dice; una carpeta que no es un repositorio lo deja fuera, y el respaldo se hace igual', async () => {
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

    // In clear, the code would sit in a folder that may be synced: it stays out, and the manifest says why.
    const clear = await createBackup({ config: fx.config, destination, codeDir });
    assert.equal(clear.manifest.codigo, undefined);
    assert.deepEqual(clear.manifest.problemas, [
      'el código del servidor no se respaldó: un respaldo sin cifrar no lo lleva (defina la variable KB_RESPALDO_CLAVE)',
    ]);
    assert.deepEqual((await readdir(clear.folder)).sort(), ['auditoria', 'config', MANIFEST_FILE, BUNDLE_FILE].sort(), 'ni el código ni el descifrador');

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
