import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { codeRepository } from './code-fixtures.ts';
import { miniGraph } from './graph-fixtures.ts';
import { sampleModel } from './schema-models.ts';
import { STATE_FILES } from '../src/backup/respaldo.ts';

/**
 * The CLI as an administrator runs it: a separate process, configured only through its arguments and
 * KB_CONFIG_DIR. Nothing from the environment of whoever runs the tests (KB_USER, KB_VAULT, KB_TOKEN…)
 * reaches it, so the operator is always named here, with KB_USER or --usuario.
 */

const CLI = fileURLToPath(new URL('../src/cli/kb.ts', import.meta.url));
const REPO = fileURLToPath(new URL('../', import.meta.url));
const run = promisify(execFile);

/** The commit this code stands on, when its folder is a git repository of its own (not a copy without history). */
async function ownHead(): Promise<string | undefined> {
  try {
    const [prefix, head] = (await run('git', ['rev-parse', '--show-prefix', 'HEAD'], { cwd: REPO, windowsHide: true })).stdout.split('\n');
    return prefix === '' ? head : undefined;
  } catch {
    return undefined;
  }
}

let root: string;
let configDir: string;
let vaultDir: string;

interface Outcome {
  code: number;
  stdout: string;
  stderr: string;
}

function kb(args: string[], env: Record<string, string> = {}): Promise<Outcome> {
  const clean = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^KB_/i.test(name)));
  return new Promise((resolve) => {
    execFile(process.execPath, [CLI, ...args], { env: { ...clean, KB_CONFIG_DIR: configDir, ...env }, windowsHide: true }, (error, stdout, stderr) => {
      resolve({ code: error ? Number(error.code) : 0, stdout, stderr });
    });
  });
}

const JEFA = { KB_USER: 'jefa' };

async function git(...args: string[]): Promise<string> {
  return (await run('git', ['-c', 'core.quotepath=off', ...args], { cwd: vaultDir, windowsHide: true })).stdout.trim();
}

async function configFile(): Promise<Record<string, unknown>> {
  return JSON.parse(await readFile(path.join(configDir, 'kb.config.json'), 'utf8')) as Record<string, unknown>;
}

async function auditFiles(): Promise<string[]> {
  const dir = path.join(configDir, 'auditoria');
  return (await readdir(dir))
    .filter((name) => name.endsWith('.jsonl'))
    .sort()
    .map((name) => path.join(dir, name));
}

async function auditLines(): Promise<Array<Record<string, unknown>>> {
  const texts = await Promise.all((await auditFiles()).map((file) => readFile(file, 'utf8')));
  return texts
    .join('')
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as Record<string, unknown>);
}

/** The note a command reported as created ("… creado en <ruta>"), read from disk. */
async function createdNote(outcome: Outcome): Promise<string> {
  const relative = /creado en (.+)$/m.exec(outcome.stdout)?.[1];
  assert.ok(relative, outcome.stdout);
  return readFile(path.join(vaultDir, ...relative.trim().split('/')), 'utf8');
}

before(async () => {
  root = await mkdtemp(path.join(os.tmpdir(), 'kb-cli-'));
  configDir = path.join(root, 'config');
  vaultDir = path.join(root, 'vault');
});

after(async () => {
  await rm(root, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined);
});

test('init crea el vault y la configuración; en una carpeta que no está vacía falla sin tocar la configuración', async () => {
  const created = await kb(['init', '--vault', vaultDir]);
  assert.equal(created.code, 0, created.stderr);
  assert.match(created.stdout, /Vault creado en/);
  assert.equal((await configFile())['vaultDir'], vaultDir);
  assert.equal(await git('log', '--format=%s'), 'chore(kb): estructura inicial del vault');

  const occupied = path.join(root, 'ocupada');
  await mkdir(occupied);
  await writeFile(path.join(occupied, 'notas.txt'), 'no es un vault\n');
  const refused = await kb(['init', '--vault', occupied]);
  assert.equal(refused.code, 1);
  assert.match(refused.stderr, /no está vacía/);
  assert.equal((await configFile())['vaultDir'], vaultDir, 'la configuración sigue apuntando al vault que funciona');
  assert.deepEqual(await readdir(occupied), ['notas.txt']);
});

test('sin administradores solo se crea el primero, que se registra a sí mismo; su token se imprime una vez y no se guarda', async () => {
  const notAdmin = await kb(['usuarios', 'crear', 'ana', '--rol', 'contribuidor']);
  assert.equal(notAdmin.code, 1);
  assert.match(notAdmin.stderr, /el primer usuario debe crearse con --rol admin/);
  const before = await kb(['proyecto', 'crear', '--codigo', 'ERP', '--nombre', 'muranov2_erp', '--descripcion', 'ERP Murano V2'], JEFA);
  assert.equal(before.code, 1);
  assert.match(before.stderr, /Todavía no hay ningún administrador/);

  const noProjects = await kb(['usuarios', 'crear', 'jefa', '--rol', 'admin', '--nombre', 'Jefa de Sistemas', '--email', 'jefa@test.local']);
  assert.equal(noProjects.code, 1);
  assert.match(noProjects.stderr, /Indique al menos un proyecto, o \* para todos/);

  const first = await kb(['usuarios', 'crear', 'jefa', '--rol', 'admin', '--nombre', 'Jefa de Sistemas', '--email', 'jefa@test.local', '--proyectos', '*']);
  assert.equal(first.code, 0, first.stderr);
  const token = /kb_[\w-]{43}/.exec(first.stdout)?.[0];
  assert.ok(token, first.stdout);

  const users = await readFile(path.join(configDir, 'usuarios.json'), 'utf8');
  assert.ok(!users.includes(token), 'usuarios.json guarda solo el hash');
  assert.ok(users.includes(createHash('sha256').update(token).digest('hex')));
  const audit = await auditLines();
  assert.ok(!JSON.stringify(audit).includes(token), 'el token nunca llega a la auditoría');
  const line = audit.at(-1)!;
  assert.deepEqual([line['tool'], line['user'], line['authenticated'], line['client']], ['crear_usuario', 'jefa', false, 'cli']);
  assert.match(await readFile(path.join(vaultDir, '_Usuarios', 'jefa', 'USR-jefa.md'), 'utf8'), /^creado_por: "\[\[USR-jefa\]\]"$/m);
});

test('proyecto crear y modulo crear firman como el administrador que ejecuta el comando', async () => {
  const repository = 'https://gitlab.test/erp/muranov2_erp.git';
  const project = await kb(
    ['proyecto', 'crear', '--codigo', 'ERP', '--nombre', 'muranov2_erp', '--descripcion', 'ERP Murano V2 en PHP', '--repos', repository, '--rama', 'master'],
    JEFA,
  );
  assert.equal(project.code, 0, project.stderr);
  const card = await createdNote(project);
  assert.match(card, /^creado_por: "\[\[USR-jefa\]\]"$/m);
  assert.match(card, /^rama_principal: master$/m);

  const module = await kb(
    [
      'modulo',
      'crear',
      '--proyecto',
      'ERP',
      '--codigo',
      'CXC',
      '--titulo',
      'Cuentas por Cobrar',
      '--descripcion',
      'Cartera de clientes',
      '--repositorio',
      repository,
      '--rama',
      'develop',
    ],
    JEFA,
  );
  assert.equal(module.code, 0, module.stderr);
  const note = await createdNote(module);
  assert.match(note, /^creado_por: "\[\[USR-jefa\]\]"$/m);
  assert.match(note, /^origen: humano$/m);
  assert.match(note, new RegExp(`^repositorio: ${repository}$`, 'm'));
  assert.match(note, /^rama_principal: develop$/m);
  assert.equal(
    await git('log', '-1', '--format=%an <%ae>|%(trailers:key=KB-Actor,valueonly,separator=)|%(trailers:key=KB-Client,valueonly,separator=)'),
    'Jefa de Sistemas <jefa@test.local>|jefa|cli',
  );
});

test('bd importar valida el archivo antes de abrir el vault, simula con --dry-run y después importa en un commit', async () => {
  const model = path.join(root, 'maestra_empresa.json');
  await writeFile(model, JSON.stringify(sampleModel()), 'utf8');
  const head = await git('rev-parse', 'HEAD');

  const usage = await kb(['bd', 'importar', model], JEFA);
  assert.equal(usage.code, 1);
  assert.match(usage.stderr, /Uso: kb bd importar <modelo\.json> --proyecto <código>/);
  const notJson = path.join(root, 'no-es-json.json');
  await writeFile(notJson, '{ esto no es JSON', 'utf8');
  const broken = await kb(['bd', 'importar', notJson, '--proyecto', 'ERP'], JEFA);
  assert.equal(broken.code, 1);
  assert.match(broken.stderr, /no se puede leer como JSON/);
  const notModel = path.join(root, 'otro.json');
  await writeFile(notModel, JSON.stringify({ tablas: [] }), 'utf8');
  const wrong = await kb(['bd', 'importar', notModel, '--proyecto', 'ERP'], JEFA);
  assert.equal(wrong.code, 1);
  assert.match(wrong.stderr, /no es un modelo de base de datos de kb bd extraer/);

  const dryRun = await kb(['bd', 'importar', model, '--proyecto', 'ERP', '--dry-run'], JEFA);
  assert.equal(dryRun.code, 0, dryRun.stderr);
  assert.match(dryRun.stdout, /nuevas 4, cambiadas 0, obsoletas 0, sin cambios 0/);
  assert.match(dryRun.stdout, /comentarios omitidos porque parecían secretos: con_asientos\.clave_banco/);
  assert.match(dryRun.stdout, /Simulación: no se escribió nada/);
  assert.equal(await git('rev-parse', 'HEAD'), head);

  const imported = await kb(['bd', 'importar', model, '--proyecto', 'ERP'], JEFA);
  assert.equal(imported.code, 0, imported.stderr);
  assert.match(imported.stdout, /Importado en el commit [0-9a-f]{8}\./);
  assert.equal(
    await git('log', '-1', '--format=%s|%(trailers:key=KB-Actor,valueonly,separator=)'),
    'kb(bd): ERP maestra_empresa — nuevas 4, cambiadas 0, obsoletas 0|jefa',
  );
  const again = await kb(['bd', 'importar', model, '--proyecto', 'ERP'], JEFA);
  assert.match(again.stdout, /Nada cambió: no hizo falta un commit\./);

  // A newer copy of the same database under another name: refused until the command says which one it replaces.
  const copy = path.join(root, 'maestra_empresa_20dic.json');
  await writeFile(copy, JSON.stringify({ ...sampleModel(), esquema: 'maestra_empresa_20dic' }), 'utf8');
  const refused = await kb(['bd', 'importar', copy, '--proyecto', 'ERP'], JEFA);
  assert.equal(refused.code, 1);
  assert.match(refused.stderr, /impórtelo con --reemplazar-esquema maestra_empresa/);
  const moved = await kb(['bd', 'importar', copy, '--proyecto', 'ERP', '--reemplazar-esquema', 'maestra_empresa'], JEFA);
  assert.equal(moved.code, 0, moved.stderr);
  assert.match(moved.stdout, /el mapa pasa del esquema maestra_empresa al maestra_empresa_20dic/);
  assert.equal(await git('log', '-1', '--format=%s'), 'kb(bd): ERP maestra_empresa_20dic (reemplaza maestra_empresa) — nuevas 0, cambiadas 4, obsoletas 0');
});

test('grafo subir guarda el grafo de un repositorio del proyecto, listar lo muestra y borrar lo quita', async () => {
  const repository = 'https://gitlab.test/erp/muranov2_erp.git';
  const graph = path.join(root, 'graph.json');
  await writeFile(graph, JSON.stringify(miniGraph()), 'utf8');
  const bigger = miniGraph();
  for (const index of [1, 2, 3]) bigger.nodes.push({ ...bigger.nodes[8]!, id: `extra_${index}`, label: `Extra${index}` });
  const biggerFile = path.join(root, 'graph-mas-grande.json');
  await writeFile(biggerFile, JSON.stringify(bigger), 'utf8');
  const upload = (file: string, ...extra: string[]) =>
    kb(['grafo', 'subir', file, '--proyecto', 'ERP', '--repositorio', repository, '--rama', 'develop', ...extra], JEFA);

  const usage = await kb(['grafo', 'subir', graph, '--proyecto', 'ERP'], JEFA);
  assert.equal(usage.code, 1);
  assert.match(usage.stderr, /Uso: kb grafo subir <graph\.json> --proyecto <código> --repositorio <url> --rama <rama>/);
  const first = await upload(biggerFile, '--graphify', '0.9.57');
  assert.equal(first.code, 0, first.stderr);
  assert.match(first.stdout, /^ERP muranov2_erp \(develop\) commit a1b2c3d4e5f6: 12 nodos, 11 aristas: guardado\.$/m);
  assert.match(first.stdout, /1 arista\(s\) hacia nodos que no están en el grafo: se descartaron/);
  assert.match((await upload(biggerFile)).stdout, /es el mismo archivo que ya estaba; nada cambió/);

  const shrunk = await upload(graph);
  assert.equal(shrunk.code, 1);
  assert.match(shrunk.stderr, /\[GRAPH_SHRUNK\] El grafo nuevo tiene 9 nodos y el actual 12/);
  assert.match(shrunk.stderr, /repita la subida con --forzar/);
  const forced = await upload(graph, '--forzar');
  assert.equal(forced.code, 0, forced.stderr);
  assert.match(forced.stdout, /antes tenía 12 nodos/);
  const line = (await auditLines()).findLast((record) => record['tool'] === 'subir_grafo' && record['result'] === 'ok')!;
  assert.deepEqual([line['user'], line['client']], ['jefa', 'cli']);

  const listed = await kb(['grafo', 'listar'], JEFA);
  assert.match(listed.stdout, /^ERP muranov2_erp \(develop\) commit a1b2c3d4e5f6: 9 nodos, 11 aristas; subido el \S+ por jefa$/m);
  const removed = await kb(['grafo', 'borrar', '--proyecto', 'ERP', '--repositorio', 'muranov2_erp', '--rama', 'develop'], JEFA);
  assert.equal(removed.code, 0, removed.stderr);
  assert.match(removed.stdout, /: borrado\.$/m);
  assert.match((await kb(['grafo', 'listar', '--proyecto', 'ERP'], JEFA)).stdout, /No hay grafos guardados\./);
  const again = await kb(['grafo', 'borrar', '--proyecto', 'ERP', '--repositorio', 'muranov2_erp', '--rama', 'develop'], JEFA);
  assert.equal(again.code, 1);
  assert.match(again.stderr, /\[NOT_FOUND\] No hay grafo de muranov2_erp en la rama develop del proyecto ERP/);
});

test('la CLI nunca adivina quién la usa: un nombre desconocido, revocado o sin rol de administrador sale con 1 y no escribe', async () => {
  const contributor = await kb(
    ['usuarios', 'crear', 'ana', '--rol', 'contribuidor', '--nombre', 'Ana Pérez', '--email', 'ana@test.local', '--proyectos', 'ERP'],
    JEFA,
  );
  assert.equal(contributor.code, 0, contributor.stderr);
  const head = await git('rev-parse', 'HEAD');

  const unknown = await kb(['usuarios', 'listar', '--usuario', 'nadie'], JEFA);
  assert.equal(unknown.code, 1);
  assert.match(unknown.stderr, /"nadie", tomado de la opción --usuario, no está registrado/);
  const notAdmin = await kb(['modulo', 'crear', '--proyecto', 'ERP', '--codigo', 'AFI', '--titulo', 'Activos Fijos'], { KB_USER: 'ana' });
  assert.equal(notAdmin.code, 1);
  assert.match(notAdmin.stderr, /"ana", tomado de la variable KB_USER, tiene el rol "contribuidor"/);

  const listed = await kb(['usuarios', 'listar', '--usuario', 'jefa'], { KB_USER: 'nadie' });
  assert.equal(listed.code, 0, listed.stderr);
  assert.match(listed.stdout, /ana/);
  assert.match(listed.stdout, /jefa/);

  assert.equal(await git('rev-parse', 'HEAD'), head, 'ningún comando rechazado escribió en el vault');

  const revocation = await kb(['usuarios', 'revocar', 'ana'], JEFA);
  assert.equal(revocation.code, 0, revocation.stderr);
  assert.match(revocation.stdout, /Usuario ana revocado; su ficha USR-ana queda archivada/);
  assert.match(await readFile(path.join(vaultDir, '_Usuarios', 'ana', 'USR-ana.md'), 'utf8'), /^estado: archivado$/m);
  const archived = await git('rev-parse', 'HEAD');
  assert.notEqual(archived, head, 'revocar archiva la ficha en un commit');
  const revoked = await kb(['usuarios', 'listar'], { KB_USER: 'ana' });
  assert.equal(revoked.code, 1);
  assert.match(revoked.stderr, /"ana", tomado de la variable KB_USER, está revocado/);
  const self = await kb(['usuarios', 'revocar', 'jefa'], JEFA);
  assert.equal(self.code, 1);
  assert.match(self.stderr, /^\[FORBIDDEN\] Un administrador no puede revocar su propio usuario/m);

  assert.equal(await git('rev-parse', 'HEAD'), archived, 'un comando rechazado después tampoco escribió');
});

test('validar sale con 0 si el vault está sano y con 1 si una edición manual deja un enlace roto', async () => {
  const healthy = await kb(['validar'], JEFA);
  assert.equal(healthy.code, 0, healthy.stderr);
  assert.deepEqual(JSON.parse(healthy.stdout).enlaces_rotos, []);

  const projectPath = (await git('ls-files', '*/PRY-ERP.md')).split('\n')[0]!;
  const file = path.join(vaultDir, ...projectPath.split('/'));
  await writeFile(file, `${await readFile(file, 'utf8')}\nVer [[OPC-ERP-NO-EXISTE]].\n`);
  const broken = await kb(['validar'], JEFA);
  assert.equal(broken.code, 1);
  assert.deepEqual(JSON.parse(broken.stdout).enlaces_rotos, [{ id: 'PRY-ERP', enlaces: ['OPC-ERP-NO-EXISTE'] }]);
});

test('version dice de qué commit corre el código y si su carpeta tiene cambios sin confirmar, sin leer la configuración (SC-2026-037)', async () => {
  const shown = await kb(['version'], { KB_CONFIG_DIR: path.join(root, 'no-existe') });
  assert.equal(shown.code, 0, shown.stderr);
  const head = await ownHead();
  if (head === undefined) {
    assert.match(shown.stdout, /^kb-mcp \d+\.\d+\.\d+ en .*: sin commit que mostrar \(/);
    return;
  }
  assert.match(shown.stdout, new RegExp(`^kb-mcp \\d+\\.\\d+\\.\\d+, commit ${head} \\((rama \\S+|sin rama), \\d+ commits\\) en `));
  const dirty = (await run('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: REPO, windowsHide: true })).stdout.trim();
  assert.match(
    shown.stdout.trim(),
    dirty ? /; \d+ archivo\(s\) sin confirmar: lo que corre no es exactamente ese commit$/ : /; sin cambios sin confirmar$/,
    'lo mismo que dice git status',
  );
});

test('respaldo copia el vault, el código del servidor, la configuración y la auditoría a una carpeta con fecha, siempre cifrado; --conservar borra los más viejos', async () => {
  const destination = path.join(root, 'respaldos');
  const KEY = { KB_RESPALDO_CLAVE: 'una clave larga de prueba' };
  // Without the passphrase there is no backup (SC-2026-025): nothing is written, not even the folder.
  const none = await kb(['respaldo', destination]);
  assert.equal(none.code, 2);
  assert.match(none.stderr, /El respaldo va siempre cifrado: sin la clave del respaldo .* no se respalda\. Defina la variable KB_RESPALDO_CLAVE/);
  await assert.rejects(readdir(destination), { code: 'ENOENT' });
  // Nor with one under 20 characters (SC-2026-040).
  const short = await kb(['respaldo', destination], { KB_RESPALDO_CLAVE: 'diecinueve-letras-x' });
  assert.equal(short.code, 2);
  assert.match(short.stderr, /La clave del respaldo tiene menos de 20 caracteres: con ella no se respalda/);
  await assert.rejects(readdir(destination), { code: 'ENOENT' });

  // With it, every file is `.enc`, the manifest stays readable and signed, and the code travels with the tool that
  // decrypts next to it. With --fuentes the code is the one of another folder (the one it is developed in); its files
  // not committed do not travel, and it warns.
  const codeDir = path.join(root, 'codigo');
  const codeHead = await codeRepository(codeDir);
  await writeFile(path.join(codeDir, 'nuevo.txt'), 'sin commit\n');
  const made = await kb(['respaldo', destination, '--fuentes', codeDir], KEY);
  assert.equal(made.code, 0, made.stderr);
  assert.match(
    made.stdout,
    /^Respaldo en .*kb-respaldo-\d{8}-\d{4}: \d+ commits \([0-9a-f]{8}\), \d+ entradas, auditoría \d+ registros \(cabeza [0-9a-f]{8}\), código 2 commits \([0-9a-f]{8}\), \d+,\d MB, cifrado$/m,
  );
  assert.ok(made.stdout.includes(`, código 2 commits (${codeHead.slice(0, 8)}), `), made.stdout);
  // The fingerprint of the decryptor, to keep apart from the backups (SC-2026-040).
  const decryptor = await readFile(new URL('../scripts/descifrar-respaldo.mjs', import.meta.url));
  assert.match(made.stdout, new RegExp(`^Huella de descifrar\\.mjs \\(sha256\\): ${createHash('sha256').update(decryptor).digest('hex')}$`, 'm'));
  assert.doesNotMatch(made.stderr, /sin cifrar|no se respaldó/);
  assert.match(made.stderr, /AVISO: 1 archivo\(s\) del código sin confirmar: el respaldo lleva solo sus commits/);
  const folder = /^Respaldo en (.+?): \d+ commits/m.exec(made.stdout)![1]!;
  const manifest = JSON.parse(await readFile(path.join(folder, 'manifiesto.json'), 'utf8')) as Record<string, unknown>;
  assert.deepEqual([manifest['version'], manifest['cifrado'], typeof manifest['firma']], [2, true, 'object']);
  assert.deepEqual((await readdir(folder)).sort(), ['auditoria', 'codigo.bundle.enc', 'config', 'descifrar.mjs', 'manifiesto.json', 'vault.bundle.enc']);
  // The configuration, the users and the state of stage 8 that exists (the notices, the weeks of Salud…).
  const state = (await readdir(configDir)).filter((name) => (STATE_FILES as readonly string[]).includes(name)).map((name) => `${name}.enc`);
  assert.deepEqual((await readdir(path.join(folder, 'config'))).sort(), ['kb.config.json.enc', 'usuarios.json.enc', ...state].sort());
  assert.equal(manifest['commit'], await git('rev-parse', 'HEAD'));
  assert.equal(manifest['pendientes_sin_confirmar'], 1, 'la edición manual de PRY-ERP.md de la prueba anterior sigue sin commit');
  assert.match(made.stderr, /1 archivo\(s\) editados a mano sin confirmar/);
  assert.equal((manifest['auditoria'] as { registros: number }).registros, (await auditLines()).length, 'respaldar no audita');

  const inside = await kb(['respaldo', path.join(vaultDir, 'respaldos')], KEY);
  assert.equal(inside.code, 1);
  assert.match(inside.stderr, /no puede estar dentro de el vault/);
  const bad = await kb(['respaldo', destination, '--conservar', 'muchos'], KEY);
  assert.equal(bad.code, 1);
  assert.match(bad.stderr, /entero mayor que cero/);

  // A folder named like a backup, not signed with this passphrase: never counted nor removed, and named (SC-2026-040).
  await mkdir(path.join(destination, 'kb-respaldo-99991231-2359'));
  const kept = await kb(['respaldo', destination, '--conservar', '1', '--fuentes', codeDir], KEY);
  assert.equal(kept.code, 0, kept.stderr);
  assert.match(kept.stderr, /respaldos anteriores eliminados: kb-respaldo-\d{8}-\d{4}/);
  assert.match(
    kept.stderr,
    /AVISO: 1 carpeta\(s\) del destino con nombre de respaldo no son respaldos de esta clave \(sin su firma, con otro nombre que el de su manifiesto o copia de otro\) y no se tocan: kb-respaldo-99991231-2359/,
  );
  assert.equal((await readdir(destination)).length, 2, 'quedan el más nuevo y la carpeta ajena');

  // Without --fuentes, the code that travels is the one this CLI runs from: what `kb version` says.
  const ownCode = await kb(['respaldo', path.join(root, 'respaldos-del-codigo-propio')], { KB_RESPALDO_CLAVE: 'una clave larga de prueba' });
  assert.equal(ownCode.code, 0, ownCode.stderr);
  const ownFolder = /^Respaldo en (.+?): \d+ commits/m.exec(ownCode.stdout)![1]!;
  const ownManifest = JSON.parse(await readFile(path.join(ownFolder, 'manifiesto.json'), 'utf8')) as { codigo?: { commit: string } };
  const own = await ownHead();
  assert.equal(ownManifest.codigo?.commit, own, 'el commit del código que corre, o nada si su carpeta no es un repositorio');
  if (own === undefined) assert.match(ownCode.stderr, /PROBLEMA: el código del servidor no se respaldó \(/);
});

test('restaurar reconstruye el vault y la configuración en carpetas nuevas, comprueba la firma, compara con el manifiesto y no necesita la configuración del servidor', async () => {
  const destination = path.join(root, 'respaldos');
  const KEY = { KB_RESPALDO_CLAVE: 'una clave larga de prueba' };
  const [only] = await readdir(destination);
  assert.ok(only, 'el respaldo de la prueba anterior');
  const sealed = path.join(destination, only);
  const copy = path.join(root, 'restaurado');

  const restored = await kb(['restaurar', sealed, '--vault', path.join(copy, 'vault'), '--config', path.join(copy, 'config')], {
    ...KEY,
    KB_CONFIG_DIR: path.join(root, 'no-existe'),
  });
  assert.equal(restored.code, 0, restored.stderr);
  assert.match(restored.stdout, /^Restauración completa: \d+ commits \([0-9a-f]{8}\), \d+ entradas en .*; configuración en /m);
  assert.match(restored.stdout, /auditoría: cabeza/);
  assert.match(restored.stdout, /kb validar --config/);
  assert.equal((await run('git', ['rev-parse', 'HEAD'], { cwd: path.join(copy, 'vault'), windowsHide: true })).stdout.trim(), await git('rev-parse', 'HEAD'));
  const validated = await kb(['validar', '--config', path.join(copy, 'config')], JEFA);
  assert.equal(validated.code, 0, validated.stderr);
  assert.deepEqual(JSON.parse(validated.stdout).enlaces_rotos, [], 'la edición manual con el enlace roto no viajó: el respaldo lleva solo lo confirmado');

  const occupied = await kb(['restaurar', sealed, '--vault', path.join(copy, 'vault')], KEY);
  assert.equal(occupied.code, 1);
  assert.match(occupied.stderr, /no está vacía/);

  const locked = await kb(['restaurar', sealed, '--vault', path.join(root, 'r2')]);
  assert.equal(locked.code, 1);
  assert.match(locked.stderr, /está cifrado: defina la variable KB_RESPALDO_CLAVE/);
  const opened = await kb(['restaurar', sealed, '--vault', path.join(root, 'r2')], KEY);
  assert.equal(opened.code, 0, opened.stderr);
  assert.match(opened.stdout, /^Restauración completa: /m);

  // With --fuentes the code comes back too, compared by its commit (SC-2026-037).
  const code = path.join(root, 'r4', 'kb-mcp');
  const withCode = await kb(['restaurar', sealed, '--vault', path.join(root, 'r4', 'vault'), '--fuentes', code], {
    KB_RESPALDO_CLAVE: 'una clave larga de prueba',
  });
  assert.equal(withCode.code, 0, withCode.stderr);
  assert.match(withCode.stdout, /código: commit/);
  assert.match(withCode.stdout, /^Restauración completa: .*; código en .*kb-mcp$/m);
  const inCode = async (...args: string[]) => (await run('git', args, { cwd: code, windowsHide: true })).stdout.trim();
  assert.equal(
    await inCode('rev-parse', 'HEAD'),
    (await run('git', ['rev-parse', 'HEAD'], { cwd: path.join(root, 'codigo'), windowsHide: true })).stdout.trim(),
  );
  assert.deepEqual((await inCode('branch', '--format=%(refname:short)')).split('\n').sort(), ['etapa', 'main']);

  // A manifest that lies: its signature gives it away (SC-2026-025).
  const lying = path.join(root, 'otro-commit');
  await cp(sealed, lying, { recursive: true });
  const manifestFile = path.join(lying, 'manifiesto.json');
  const lie = (await readFile(manifestFile, 'utf8')).replace(/"commits": \d+/, '"commits": 999');
  await writeFile(manifestFile, lie);
  const refused = await kb(['restaurar', lying, '--vault', path.join(root, 'r3')], KEY);
  assert.equal(refused.code, 1);
  assert.match(refused.stderr, /La firma de manifiesto\.json no es válida/);
  // The same lie in a manifest of before the signature: only with --sin-firma, and the comparison tells it.
  const { firma: _signature, ...unsigned } = JSON.parse(lie) as Record<string, unknown>;
  await writeFile(manifestFile, JSON.stringify({ ...unsigned, version: 1 }, null, 2));
  const old = await kb(['restaurar', lying, '--vault', path.join(root, 'r3')], KEY);
  assert.equal(old.code, 1);
  assert.match(old.stderr, /anterior a la firma del manifiesto \(versión 1\).*--sin-firma/);
  const differs = await kb(['restaurar', lying, '--vault', path.join(root, 'r3'), '--sin-firma'], KEY);
  assert.equal(differs.code, 1);
  assert.match(differs.stderr, /AVISO: respaldo sin firma/);
  assert.match(differs.stdout, /^Restauración con DIFERENCIAS en commits: /m);
  assert.match(differs.stdout, /999/);
});

test('auditoria verificar sale con 0 si la cadena está íntegra y con 1 si alguien altera una línea', async () => {
  const intact = await kb(['auditoria', 'verificar']);
  assert.equal(intact.code, 0, intact.stderr);
  assert.match(intact.stdout, /^Cadena íntegra: \d+ registros/);

  const [file] = await auditFiles();
  const text = await readFile(file!, 'utf8');
  assert.ok(text.includes('"user":"jefa"'));
  await writeFile(file!, text.replace('"user":"jefa"', '"user":"otra"'));
  const tampered = await kb(['auditoria', 'verificar']);
  assert.equal(tampered.code, 1);
  assert.match(tampered.stdout, /^Cadena ROTA en /);
});

test('la ayuda sale con 0; un comando desconocido la muestra y sale con 2; a un comando le faltan datos, con 1', async () => {
  const help = await kb(['--help']);
  assert.equal(help.code, 0);
  assert.match(help.stdout, /^kb — base de conocimiento/);
  const unknown = await kb(['proyecto', 'borrar']);
  assert.equal(unknown.code, 2);
  assert.match(unknown.stderr, /Uso:/);
  const incomplete = await kb(['reparar', 'identidad', '--de', 'administrador'], JEFA);
  assert.equal(incomplete.code, 1);
  assert.match(incomplete.stderr, /Uso: kb reparar identidad --de <nombre> --a <usuario>/);
});

test('serve no arranca con el panel fuera de loopback y sin TLS, y no confirma ediciones pendientes', async () => {
  const exposed = path.join(root, 'config-expuesta');
  await mkdir(exposed);
  await writeFile(path.join(exposed, 'kb.config.json'), JSON.stringify({ vaultDir, admin: { enabled: true, host: '0.0.0.0' } }));
  const pending = path.join(vaultDir, '_Sistema', 'Politicas', 'Borrador.md');
  await writeFile(pending, '# Borrador\n');
  const head = await git('rev-parse', 'HEAD');
  try {
    const refused = await kb(['serve', '--config', exposed], JEFA);
    assert.equal(refused.code, 1);
    assert.match(refused.stderr, /fuera de loopback, sin "tls"/);
    assert.equal(await git('rev-parse', 'HEAD'), head);
    assert.match(await git('status', '--porcelain'), /Borrador\.md/, 'la edición sigue pendiente');
  } finally {
    await rm(pending);
  }
});

test('un comando de la CLI no confirma las ediciones pendientes de Obsidian: las avisa y se las deja al servidor', async () => {
  const pending = path.join(vaultDir, '_Sistema', 'Politicas', 'Borrador.md');
  await writeFile(pending, '# Borrador\n');
  const head = await git('rev-parse', 'HEAD');
  try {
    // Earlier tests may have left other edits pending: those stay pending too.
    const listed = await kb(['usuarios', 'listar'], JEFA);
    assert.equal(listed.code, 0, listed.stderr);
    assert.match(listed.stderr, /\d+ archivo\(s\) editados a mano sin confirmar/);
    assert.match((await kb(['validar'], JEFA)).stderr, /\d+ archivo\(s\) editados a mano sin confirmar/);
    assert.equal(await git('rev-parse', 'HEAD'), head, 'ningún commit');
    assert.match(await git('status', '--porcelain'), /Borrador\.md/);
  } finally {
    await rm(pending);
  }
});
