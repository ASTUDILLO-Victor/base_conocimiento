import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { setCredentials } from '../src/builder/git.ts';
import { answerQuestion, BYTES_PER_FILE, detectProfile, type Preview, type Probe } from '../src/builder/preview.ts';
import { profileLines } from '../src/graph/config.ts';

/**
 * What the builder answers the graphs' wizard (SC-2026-014): the branches of a repository and its default one,
 * whether GitLab answers and why not, and what a profile leaves in its graph, counted over the branch's files with
 * the same rules as git check-ignore, with the profile its files suggest and its own .graphifyignore. Local bare
 * repositories stand for GitLab.
 */

const run = promisify(execFile);
const R = 'https://gitlab.test/grupo/';
const ENV = ['GIT_CONFIG_COUNT', 'GIT_CONFIG_KEY_0', 'GIT_CONFIG_VALUE_0', 'GIT_ALLOW_PROTOCOL'];
const saved = Object.fromEntries(ENV.map((name) => [name, process.env[name]]));

let dir: string;
let remotes: string;
let root: string;

const TIENDA = {
  'package.json': '{ "name": "tienda" }\n',
  'tsconfig.json': '{}\n',
  'src/index.ts': 'export {};\n',
  'src/modules/ventas/ventas.ts': 'export const v = 1;\n',
  'src/modules/ventas/ventas.spec.ts': 'export {};\n',
  'node_modules/lodash/index.js': 'module.exports = {};\n',
  'dist/bundle.js': 'console.log(1);\n',
  'docs/manual.md': '# manual\n',
  '.graphifyignore': '# propio\ndocs/\n\nscripts/\n',
  'README.md': '# tienda\n',
};

async function git(cwd: string, ...args: string[]): Promise<string> {
  return (await run('git', args, { cwd, windowsHide: true })).stdout.trim();
}

/** A bare repository with `files` on each of `branches`; HEAD names the first. */
async function repositoryOf(name: string, branches: string[], files: Record<string, string>): Promise<void> {
  const bare = path.join(remotes, `${name}.git`);
  const work = path.join(dir, 'trabajo', name);
  await mkdir(bare, { recursive: true });
  await git(bare, 'init', '--bare', '--quiet', '-b', branches[0]!);
  await mkdir(work, { recursive: true });
  await git(work, 'init', '--quiet', '-b', branches[0]!);
  await git(work, 'config', 'user.email', 'prueba@test.local');
  await git(work, 'config', 'user.name', 'Prueba');
  for (const [file, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(work, file)), { recursive: true });
    await writeFile(path.join(work, file), text, 'utf8');
  }
  await git(work, 'add', '--all', '--force');
  await git(work, 'commit', '--quiet', '-m', 'inicio');
  for (const branch of branches) await git(work, 'push', '--quiet', bare, `HEAD:refs/heads/${branch}`);
}

before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-asistente-'));
  remotes = path.join(dir, 'gitlab');
  root = path.join(dir, 'espejos');
  process.env['GIT_CONFIG_COUNT'] = '1';
  process.env['GIT_CONFIG_KEY_0'] = `url.${pathToFileURL(remotes).href}/.insteadOf`;
  process.env['GIT_CONFIG_VALUE_0'] = R;
  // The local repositories standing for GitLab are reached by `file`, which this environment allows (SC-2026-015).
  process.env['GIT_ALLOW_PROTOCOL'] = 'https:file';
  setCredentials([]);
  await repositoryOf('tienda', ['master', 'development', 'feature/pagos'], TIENDA);
  await repositoryOf('panel', ['main'], { 'angular.json': '{}\n', 'package.json': '{}\n', 'src/app/app.component.ts': 'export class App {}\n' });
});

after(async () => {
  for (const [name, value] of Object.entries(saved)) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
  await rm(dir, { recursive: true, force: true, maxRetries: 3 });
});

const ask = <T>(question: Record<string, unknown>) => answerQuestion(root, { pregunta: 1, ...question } as never) as Promise<T>;

test('las ramas de un repositorio, ordenadas, y la por omisión', async () => {
  assert.deepEqual(await ask({ tipo: 'ramas', url: `${R}tienda.git` }), { ramas: ['development', 'feature/pagos', 'master'], por_omision: 'master' });
});

test('GitLab responde en la rama pedida o en la por omisión; si la rama no está, lo dice; un repositorio que no existe, sin respuesta', async () => {
  const development = await ask<Probe>({ tipo: 'probar', url: `${R}tienda.git`, rama: 'development' });
  assert.deepEqual([development.estado, development.rama], ['responde', 'development']);
  assert.match(development.commit ?? '', /^[0-9a-f]{40}$/);
  assert.deepEqual((await ask<Probe>({ tipo: 'probar', url: `${R}tienda.git`, rama: null })).rama, 'master', 'sin rama, la por omisión');
  const missing = await ask<Probe>({ tipo: 'probar', url: `${R}tienda.git`, rama: 'qa' });
  assert.deepEqual([missing.estado, missing.mensaje], ['sin_rama', 'La rama qa no existe en el repositorio']);
  assert.equal((await ask<Probe>({ tipo: 'probar', url: `${R}no-existe.git`, rama: null })).estado, 'sin_respuesta');
});

test('con credenciales del panel, un repositorio que ninguna cubre se responde «sin credencial», sin probar con otra', async () => {
  setCredentials([{ alcance: 'https://gitlab.test/otro-grupo/', usuario: 'oauth2', token: 'tok-otro-1234' }]);
  try {
    const probe = await ask<Probe>({ tipo: 'probar', url: `${R}tienda.git`, rama: null });
    assert.equal(probe.estado, 'sin_credencial');
    assert.doesNotMatch(JSON.stringify(probe), /tok-otro/);
  } finally {
    setCredentials([]);
  }
});

test('la vista previa con el perfil node-ts: node_modules/ y dist/ quedan afuera, src/ adentro, igual que git check-ignore; el perfil sugerido y el .graphifyignore propio llegan', async () => {
  const lines = await profileLines('node-ts');
  const preview = await ask<Preview>({ tipo: 'vista_previa', proyecto: 'TIENDA', repo: 'tienda', url: `${R}tienda.git`, rama: 'development', lineas: lines });
  const folder = (ruta: string) => preview.carpetas.find((one) => one.ruta === ruta);
  assert.deepEqual([folder('node_modules/lodash')?.entran, folder('node_modules/lodash')?.salen], [0, 1]);
  assert.deepEqual([folder('dist')?.entran, folder('dist')?.salen], [0, 1]);
  assert.deepEqual([folder('src')?.entran, folder('src/modules')?.entran], [1, 2]);
  assert.deepEqual(folder('src/modules')?.ejemplos.entran.sort(), ['src/modules/ventas/ventas.spec.ts', 'src/modules/ventas/ventas.ts']);
  // The same answer as git itself, over the same files and lines.
  const check = await mkdtemp(path.join(dir, 'check-'));
  await git(check, 'init', '--quiet');
  await writeFile(path.join(check, '.gitignore'), `${lines.join('\n')}\n`, 'utf8');
  const code = [
    'package.json',
    'tsconfig.json',
    'src/index.ts',
    'src/modules/ventas/ventas.ts',
    'src/modules/ventas/ventas.spec.ts',
    'node_modules/lodash/index.js',
    'dist/bundle.js',
  ];
  const ignored = (
    await run('git', ['-c', 'core.excludesFile=', '-C', check, 'check-ignore', '--no-index', ...code], { windowsHide: true }).catch(
      (error: { stdout?: string }) => ({ stdout: error.stdout ?? '' }),
    )
  ).stdout
    .split(/\r?\n/)
    .filter(Boolean);
  assert.deepEqual([preview.codigo, preview.salen, preview.entran], [code.length, ignored.length, code.length - ignored.length]);
  assert.equal(preview.archivos, Object.keys(TIENDA).length, 'todos los archivos de la rama, también los que no son código');
  assert.equal(preview.perfil_detectado, 'node-ts');
  assert.deepEqual(preview.ignore_propio, ['docs/', 'scripts/'], 'las líneas del .graphifyignore propio, sin comentarios ni blancos');
  assert.deepEqual(preview.terceros, [], 'el perfil deja afuera lo de terceros');
  assert.equal(preview.bytes_estimados, preview.entran * BYTES_PER_FILE);
  assert.match(preview.commit, /^[0-9a-f]{40}$/);
});

test('sin exclusiones, la vista previa avisa del código de terceros que entraría; con angular.json el perfil sugerido es angular', async () => {
  const bare = await ask<Preview>({ tipo: 'vista_previa', proyecto: 'TIENDA', repo: 'tienda', url: `${R}tienda.git`, rama: 'master', lineas: [] });
  assert.deepEqual(
    bare.terceros.map((one) => one.patron),
    ['node_modules/', 'dist/'],
  );
  assert.equal(bare.salen, 0);
  const panel = await ask<Preview>({
    tipo: 'vista_previa',
    proyecto: 'PANEL',
    repo: 'panel',
    url: `${R}panel.git`,
    rama: 'main',
    lineas: await profileLines('angular'),
  });
  assert.equal(panel.perfil_detectado, 'angular');
  assert.equal(panel.ignore_propio, undefined, 'sin .graphifyignore propio');
  // The profile by the files alone.
  assert.equal(detectProfile(['murano/library/Zend/Db.php', 'murano/application/index.php']), 'php');
  assert.equal(detectProfile(['config/gateway.config.yml', 'server.js']), 'gateway');
  assert.equal(detectProfile(['package.json', 'src/a.ts', 'lib/vendor.js']), 'node-ts-vendor');
  assert.equal(detectProfile(['README.md']), 'personalizado');
});

test('dos vistas previas a la vez del mismo repositorio, como las pide el panel al cambiar las exclusiones, se turnan: cada una responde con sus líneas', async () => {
  const lines = await profileLines('node-ts');
  const question = (extra: string[]) => ({
    tipo: 'vista_previa',
    proyecto: 'DOBLE',
    repo: 'tienda',
    url: `${R}tienda.git`,
    rama: 'development',
    lineas: [...lines, ...extra],
  });
  const [plain, withoutSpecs] = await Promise.all([ask<Preview>(question([])), ask<Preview>(question(['*.spec.ts']))]);
  assert.equal(plain.entran, 4);
  assert.equal(withoutSpecs.entran, 3, 'la segunda, con su exclusión');
  assert.equal(plain.commit, withoutSpecs.commit);
});

test('una rama que no existe en la vista previa falla con el motivo de git, sin secretos', async () => {
  await assert.rejects(ask({ tipo: 'vista_previa', proyecto: 'TIENDA', repo: 'tienda', url: `${R}tienda.git`, rama: 'no-existe', lineas: [] }), /no-existe/);
});
