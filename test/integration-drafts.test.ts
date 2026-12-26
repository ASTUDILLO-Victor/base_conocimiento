import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { mergeTitleOf, sourceBranchOf } from '../src/builder/git.ts';
import { answerQuestion } from '../src/builder/preview.ts';
import { BuilderOffError } from '../src/builder/supervisor.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/**
 * SC-2026-060: the drafts from GitLab. «GitLab» is a repository on disk (git's `url.insteadOf` sends the card's address to
 * it) and the builder's own code answers the server's questions, as in the evidence's tests.
 */

const run = promisify(execFile);
const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
const SAVED = ['GIT_CONFIG_COUNT', 'GIT_CONFIG_KEY_0', 'GIT_CONFIG_VALUE_0', 'GIT_ALLOW_PROTOCOL'] as const;
const saved: Record<string, string | undefined> = {};

let fx: Fixture;
let dir: string;
let origin: string;
let mirrors: string;
let service: KnowledgeService;
let builderOn = true;
const ana = actor('ana', 'contribuidor', ['ERP']);
const beto = actor('beto', 'contribuidor', ['ERP']);
const reviewer = actor('rita', 'revisor', ['ERP']);
const drafts: Record<string, string> = {};

async function git(cwd: string, ...args: string[]): Promise<string> {
  return (await run('git', ['-c', 'user.name=Prueba', '-c', 'user.email=prueba@test.local', ...args], { cwd })).stdout.trim();
}

/** Integrates branch `branch` into main as GitLab does: a merge commit with the request's title, written by `email`. */
async function integrate(branch: string, files: Record<string, string>, email: string, title: string): Promise<{ merge: string; commits: string[] }> {
  await git(origin, 'checkout', '--quiet', '-b', branch, 'main');
  const commits: string[] = [];
  for (const [file, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(origin, file)), { recursive: true });
    await writeFile(path.join(origin, file), `${text}\n`);
    await git(origin, 'add', file);
    await run('git', ['-c', 'user.name=Autor', '-c', `user.email=${email}`, 'commit', '--quiet', '-m', `${title}: ${file}`], { cwd: origin });
    commits.push(await git(origin, 'rev-parse', 'HEAD'));
  }
  await git(origin, 'checkout', '--quiet', 'main');
  await git(origin, 'merge', '--quiet', '--no-ff', '-m', `Merge branch '${branch}' into 'main'\n\n${title}\n\nSee merge request murano1/erp!1`, branch);
  return { merge: await git(origin, 'rev-parse', 'HEAD'), commits };
}

before(async () => {
  for (const name of SAVED) saved[name] = process.env[name];
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-integraciones-'));
  mirrors = path.join(dir, 'espejos');
  const remotes = path.join(dir, 'gitlab');
  origin = path.join(remotes, 'murano1', 'murano-v2', 'erp', 'muranov2_erp.git');
  await mkdir(origin, { recursive: true });
  await git(origin, 'init', '--quiet', '-b', 'main');
  await git(origin, 'config', 'uploadpack.allowFilter', 'true');
  await writeFile(path.join(origin, 'leeme.txt'), 'inicio\n');
  await git(origin, 'add', 'leeme.txt');
  await git(origin, 'commit', '--quiet', '-m', 'inicio');

  process.env['GIT_CONFIG_COUNT'] = '1';
  process.env['GIT_CONFIG_KEY_0'] = `url.${pathToFileURL(remotes).href}/.insteadOf`;
  process.env['GIT_CONFIG_VALUE_0'] = 'https://gitlab.viamatica.com/';
  process.env['GIT_ALLOW_PROTOCOL'] = 'https:file';

  fx = await createFixture();
  service = await openService(fx, {
    askBuilder: (question) => (builderOn ? answerQuestion(mirrors, { ...question, pregunta: 1 }) : Promise.reject(new BuilderOffError('detenido'))),
  });
  await service.configureProjectGraphs(ADMIN, 'ERP', { repos: { [ERP_REPO]: { activo: true, perfil: 'php', rama: 'main' } } });
  await service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Caja', campos: { codigo_modulo: 'CAJ', rutas_codigo: ['caja/'] } });
  await fx.users.create({ user: 'ana', name: 'Ana', email: 'Ana@Test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 });
  await fx.users.create({ user: 'beto', name: 'Beto', email: 'beto@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 });
  // A merge before the server starts looking: it never becomes a draft.
  await integrate('fix/anterior', { 'caja/viejo.php': 'antes' }, 'ana@test.local', 'Un arreglo anterior a la puesta en marcha');
});

after(async () => {
  for (const name of SAVED) {
    if (saved[name] === undefined) delete process.env[name];
    else process.env[name] = saved[name];
  }
  await fx.cleanup();
  await rm(dir, { recursive: true, force: true, maxRetries: 3 });
});

test('el constructor lee la rama y el título de un merge como los escribe GitLab (SC-2026-060)', () => {
  assert.equal(sourceBranchOf("Merge branch 'fix/cierre-caja' into 'main'"), 'fix/cierre-caja');
  assert.equal(sourceBranchOf('Merge pull request #12 from equipo/feature/reporte'), 'feature/reporte');
  assert.equal(sourceBranchOf('Arreglo directo en main'), '');
  assert.equal(
    mergeTitleOf("Merge branch 'fix/x' into 'main'", '\nEl cierre de caja no cuadra\n\nSee merge request murano1/erp!7\n'),
    'El cierre de caja no cuadra',
  );
  assert.equal(mergeTitleOf("Merge branch 'fix/x' into 'main'", ''), "Merge branch 'fix/x' into 'main'");
  // A request without a title of its own leaves only GitLab's line: that is no title, the subject is.
  assert.equal(mergeTitleOf("Merge branch 'fix/x' into 'main'", '\nSee merge request murano1/erp!7\n'), "Merge branch 'fix/x' into 'main'");
});

test('con dos merges en main, la vuelta crea dos borradores con su rama, sus commits y su responsable; otra vuelta no crea más (SC-2026-060, criterio 1)', async () => {
  assert.deepEqual((await service.integrationRound()).borradores, [], 'la primera vuelta marca desde dónde empieza');
  const fix = await integrate('fix/cierre-caja', { 'caja/cierre.php': 'cuadra' }, 'ana@test.local', 'El cierre de caja no cuadra');
  const feature = await integrate('feature/reporte-ventas', { 'reportes/ventas.php': 'nuevo' }, 'beto@test.local', 'Reporte de ventas por día');
  const round = await service.integrationRound();
  assert.equal(round.borradores.length, 2);
  const [first, second] = await Promise.all(round.borradores.map((id) => service.get(reviewer, { id })));
  assert.equal(first!.frontmatter['tipo'], 'fix');
  assert.deepEqual(
    [
      first!.frontmatter['estado'],
      first!.frontmatter['estado_cambio'],
      first!.frontmatter['origen'],
      first!.frontmatter['rama'],
      first!.frontmatter['commits'],
      first!.frontmatter['repositorio'],
    ],
    ['borrador', 'en-analisis', 'integracion', 'fix/cierre-caja', fix.commits, ERP_REPO],
  );
  assert.equal(first!.frontmatter['responsable'], '[[USR-ana]]', 'el correo, sin mirar mayúsculas');
  assert.equal(first!.frontmatter['titulo'], 'El cierre de caja no cuadra');
  assert.match(String(first!.frontmatter['afecta']), /MOD-ERP-CAJ/, 'el módulo cuyas rutas tocó');
  assert.match(String((first as { body?: string }).body), /caja\/cierre\.php/);
  assert.equal(second!.frontmatter['tipo'], 'funcionalidad');
  assert.deepEqual(
    [second!.frontmatter['rama'], second!.frontmatter['commits'], second!.frontmatter['responsable']],
    ['feature/reporte-ventas', feature.commits, '[[USR-beto]]'],
  );
  drafts['ana'] = first!.id;
  drafts['beto'] = second!.id;
  assert.deepEqual((await service.integrationRound()).borradores, [], 'la segunda vuelta no crea ninguno más');
});

test('un merge cuyos commits ya declara una entrada no genera borrador, ni tampoco el de una rama que no es de cambio (SC-2026-060, criterio 2)', async () => {
  await git(origin, 'checkout', '--quiet', '-b', 'hotfix/redondeo', 'main');
  await writeFile(path.join(origin, 'redondeo.php'), 'redondea\n');
  await git(origin, 'add', 'redondeo.php');
  await run('git', ['-c', 'user.name=Autor', '-c', 'user.email=ana@test.local', 'commit', '--quiet', '-m', 'redondeo'], { cwd: origin });
  const commit = await git(origin, 'rev-parse', 'HEAD');
  await git(origin, 'checkout', '--quiet', 'main');
  await service.create(ana, {
    project: 'ERP',
    tipo: 'fix',
    titulo: 'El redondeo de los totales fallaba',
    estado: 'resuelto',
    repositorio: ERP_REPO,
    afecta: ['MOD-ERP-CAJ'],
    campos: { rama: 'hotfix/redondeo', commits: [commit.slice(0, 7)] },
    secciones: { Problema: 'El redondeo de los totales fallaba.' },
  });
  await git(origin, 'merge', '--quiet', '--no-ff', '-m', "Merge branch 'hotfix/redondeo' into 'main'", 'hotfix/redondeo');
  await integrate('release/1.2', { 'version.txt': '1.2' }, 'ana@test.local', 'Versión 1.2');
  assert.deepEqual((await service.integrationRound()).borradores, []);
});

test('un autor sin cuenta no genera entrada: aparece en Salud y se asigna o se descarta desde ahí (SC-2026-060, criterio 3)', async () => {
  const assigned = await integrate('fix/clave-vencida', { 'caja/clave.php': 'vence' }, 'externo@otra.com', 'La clave vencía antes de tiempo');
  const discarded = await integrate('fix/prueba-externa', { 'prueba.php': 'x' }, 'otro@otra.com', 'Una prueba del proveedor');
  const round = await service.integrationRound();
  assert.deepEqual([round.borradores, round.sin_entrada], [[], 2]);
  let health = await service.healthReport(ADMIN, { force: true });
  assert.deepEqual(
    health.integraciones_sin_entrada.map((one) => [one.merge, one.autor_correo]),
    [
      [assigned.merge, 'externo@otra.com'],
      [discarded.merge, 'otro@otra.com'],
    ],
  );
  await assert.rejects(service.assignIntegration(ana, assigned.merge, 'ana'), { code: 'FORBIDDEN' }, 'solo el administrador');
  const given = await service.assignIntegration(ADMIN, assigned.merge, 'ana');
  const draft = await service.get(reviewer, { id: given.id });
  assert.deepEqual(
    [draft.frontmatter['responsable'], draft.frontmatter['commits'], draft.frontmatter['estado']],
    ['[[USR-ana]]', assigned.commits, 'borrador'],
  );
  await service.discardIntegration(ADMIN, discarded.merge);
  health = await service.healthReport(ADMIN, { force: true });
  assert.deepEqual(health.integraciones_sin_entrada, []);
  assert.deepEqual((await service.integrationRound()).sin_entrada, 0, 'lo descartado no vuelve');
});

test('un borrador nunca nace resuelto, no sale en la búsqueda ni en las colas, y sí en Mi cuenta de su responsable (SC-2026-060, criterio 4)', async () => {
  const draft = await service.get(reviewer, { id: drafts['ana']! });
  assert.notEqual(draft.frontmatter['estado_cambio'], 'resuelto');
  const found = await service.search(reviewer, { query: 'cierre de caja no cuadra', limit: 20 });
  assert.equal(
    found.results.some((one) => one.id === drafts['ana']),
    false,
    'search_knowledge no lo trae',
  );
  const queue = await service.verificationQueue(reviewer, { clase: 'conocimiento', limit: 50 });
  assert.equal(
    queue.results.some((one) => one.id === drafts['ana']),
    false,
    'ni la cola de verificación',
  );
  assert.deepEqual((await service.myDrafts(ana)).borradores.map((one) => one.id).includes(drafts['ana']!), true, 'sí en Mi cuenta de Ana');
  assert.equal(
    (await service.myDrafts(beto)).borradores.some((one) => one.id === drafts['ana']),
    false,
    'no en la de Beto',
  );
  // list_entries shows the drafts only to their responsible and to the reviewers.
  const listed = async (who: typeof ana) => (await service.list(who, { project: 'ERP', estado: ['borrador'], limit: 50 })).entries.map((one) => one.id);
  assert.equal((await listed(beto)).includes(drafts['ana']!), false);
  assert.equal((await listed(ana)).includes(drafts['ana']!), true);
  assert.equal((await listed(reviewer)).includes(drafts['ana']!), true);
  // Nor the search with the state, nor get_project, show it to another person.
  const searched = async (who: typeof ana) =>
    (await service.search(who, { query: 'cierre caja', estado: ['borrador'], limit: 20 })).results.map((one) => one.id);
  assert.equal((await searched(beto)).includes(drafts['ana']!), false);
  assert.equal((await searched(ana)).includes(drafts['ana']!), true);
  const inProject = async (who: typeof ana) => (await service.project(who, { project: 'ERP' })).borradores.map((one) => one.id);
  assert.equal((await inProject(beto)).includes(drafts['ana']!), false);
  assert.equal((await inProject(ana)).includes(drafts['ana']!), true);
});

test('sin el constructor, o sin acceso a GitLab, la vuelta no falla: lo deja en Salud y retoma después (SC-2026-060, criterio 5)', async () => {
  builderOn = false;
  const later = await integrate('fix/turno-noche', { 'caja/turno.php': 'noche' }, 'ana@test.local', 'El turno de noche no cerraba');
  const off = await service.integrationRound();
  assert.deepEqual([off.borradores, off.sin_acceso], [[], 1]);
  const health = await service.healthReport(ADMIN, { force: true });
  assert.deepEqual(
    health.integraciones_sin_acceso.map((one) => [one.repositorio, one.motivo]),
    [[ERP_REPO, 'el constructor está detenido']],
  );
  builderOn = true;
  const back = await service.integrationRound();
  assert.equal(back.borradores.length, 1, 'retoma desde donde quedó');
  assert.deepEqual((await service.get(reviewer, { id: back.borradores[0]! })).frontmatter['commits'], later.commits);
  assert.deepEqual((await service.healthReport(ADMIN, { force: true })).integraciones_sin_acceso, []);
});
