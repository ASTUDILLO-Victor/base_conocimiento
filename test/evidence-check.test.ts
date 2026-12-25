import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { checkout, commitsOnBranch, historyDir } from '../src/builder/git.ts';
import { answerQuestion } from '../src/builder/preview.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/**
 * The evidence of a resolved change checked against GitLab's history (SC-2026-020), with a local repository standing
 * for GitLab (git's `url.insteadOf` sends the card's address to it) and the builder's own code answering in this
 * process. The builder's mirror has one commit (`--depth 1`): the answer comes from the history it keeps apart.
 */

const run = promisify(execFile);
const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
const SAVED = ['GIT_CONFIG_COUNT', 'GIT_CONFIG_KEY_0', 'GIT_CONFIG_VALUE_0', 'GIT_ALLOW_PROTOCOL'] as const;
const saved: Record<string, string | undefined> = {};

let fx: Fixture;
let dir: string;
let mirrors: string;
let service: KnowledgeService;
const sha: Record<string, string> = {};
const author = actor('autora', 'contribuidor');
const reviewer = actor('rita', 'revisor');

async function git(cwd: string, ...args: string[]): Promise<string> {
  return (await run('git', ['-c', 'user.name=Prueba', '-c', 'user.email=prueba@test.local', ...args], { cwd })).stdout.trim();
}

async function commit(cwd: string, file: string, message: string): Promise<string> {
  await writeFile(path.join(cwd, file), `${message}\n`);
  await git(cwd, 'add', file);
  await git(cwd, 'commit', '--quiet', '-m', message);
  return git(cwd, 'rev-parse', 'HEAD');
}

before(async () => {
  for (const name of SAVED) saved[name] = process.env[name];
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-evidencia-'));
  mirrors = path.join(dir, 'espejos');
  const remotes = path.join(dir, 'gitlab');
  // «GitLab»: the ERP repository, with history on main and a commit on another branch.
  const origin = path.join(remotes, 'murano1', 'murano-v2', 'erp', 'muranov2_erp.git');
  await mkdir(origin, { recursive: true });
  await git(origin, 'init', '--quiet', '-b', 'main');
  await git(origin, 'config', 'uploadpack.allowFilter', 'true');
  sha['viejo'] = await commit(origin, 'a.txt', 'el arreglo, hace tiempo');
  await commit(origin, 'b.txt', 'otro cambio');
  await git(origin, 'checkout', '--quiet', '-b', 'otra');
  sha['otra'] = await commit(origin, 'c.txt', 'un commit que nunca llegó a main');
  await git(origin, 'checkout', '--quiet', 'main');
  sha['cabeza'] = await commit(origin, 'd.txt', 'lo último de main');

  process.env['GIT_CONFIG_COUNT'] = '1';
  process.env['GIT_CONFIG_KEY_0'] = `url.${pathToFileURL(remotes).href}/.insteadOf`;
  process.env['GIT_CONFIG_VALUE_0'] = 'https://gitlab.viamatica.com/';
  process.env['GIT_ALLOW_PROTOCOL'] = 'https:file';

  fx = await createFixture();
  service = await openService(fx, { askBuilder: (question) => answerQuestion(mirrors, { ...question, pregunta: 1 }) });
  await service.configureProjectGraphs(ADMIN, 'ERP', { repos: { [ERP_REPO]: { activo: true, perfil: 'php' } } });
  await service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Caja', campos: { codigo_modulo: 'CAJ' } });
});

after(async () => {
  for (const name of SAVED) {
    if (saved[name] === undefined) delete process.env[name];
    else process.env[name] = saved[name];
  }
  await fx.cleanup();
  await rm(dir, { recursive: true, force: true, maxRetries: 3 });
});

test('el espejo del constructor tiene un solo commit; la historia sin archivos dice que un commit viejo está en la rama y uno de otra rama no (SC-2026-020)', async () => {
  const mirror = path.join(mirrors, 'ERP', 'muranov2_erp');
  assert.equal(await checkout(mirror, ERP_REPO, 'main'), sha['cabeza']);
  assert.equal(await git(mirror, 'rev-list', '--count', 'HEAD'), '1', 'el espejo es de un solo commit: no sirve para responder');

  const history = historyDir(mirrors, ERP_REPO);
  const found = await commitsOnBranch(history, ERP_REPO, 'main', [sha['viejo']!.slice(0, 7), sha['cabeza']!, sha['otra']!, 'no-es-un-hash']);
  assert.deepEqual(found, { estan: [sha['viejo']!.slice(0, 7), sha['cabeza']!], faltan: [sha['otra']!, 'no-es-un-hash'] });
  // The same history keeps every branch asked for: a commit git knows is still missing from a branch that does not contain it.
  assert.deepEqual(await commitsOnBranch(history, ERP_REPO, 'otra', [sha['otra']!]), { estan: [sha['otra']], faltan: [] });
  assert.deepEqual(await commitsOnBranch(history, ERP_REPO, 'main', [sha['otra']!]), { estan: [], faltan: [sha['otra']] }, 'conocido, pero no en main');
  assert.equal(historyDir(mirrors, `${ERP_REPO.toUpperCase().replace('.GIT', '')}/`), history, 'la misma dirección escrita de otra forma, la misma historia');
  await assert.rejects(commitsOnBranch(history, ERP_REPO, '--upload-pack=x', [sha['viejo']!]), /no es una rama/);
});

test('una entrada resuelta se comprueba sola al crearla y al cambiar sus commits: comprobada, no encontrada con lo que falta, y entonces no se verifica (SC-2026-020)', async () => {
  const head = async () => fx.git.head();
  const created = await service.create(author, {
    project: 'ERP',
    tipo: 'fix',
    titulo: 'La caja no cuadraba al cierre',
    estado: 'resuelto',
    repositorio: ERP_REPO,
    afecta: ['MOD-ERP-CAJ'],
    campos: { rama: 'main', commits: [sha['viejo']!.slice(0, 7)] },
    secciones: { Problema: 'La caja no cuadraba al cierre del día.' },
  });
  const before = await head();
  await service.idle();
  assert.equal(await head(), before, 'comprobar no escribe en el vault');
  let entry = await service.get(reviewer, { id: created.id });
  assert.deepEqual([entry.evidencia?.estado, entry.frontmatter['verificacion']], ['comprobada', 'pendiente'], 'tampoco toca la verificación');

  await service.update(author, {
    id: created.id,
    expected_version: entry.version,
    operaciones: [{ op: 'set_field', campo: 'commits', valor: [sha['otra']!] }],
  });
  await service.idle();
  entry = await service.get(reviewer, { id: created.id });
  assert.deepEqual([entry.evidencia?.estado, entry.evidencia?.faltan], ['no-encontrada', [sha['otra']]]);
  const listed = (await service.search(reviewer, { query: 'caja cuadraba', limit: 10 })) as { results: Array<{ id: string; evidencia?: { estado: string } }> };
  assert.equal(listed.results.find((row) => row.id === created.id)?.evidencia?.estado, 'no-encontrada', 'el agente lo ve en el resumen');
  assert.equal((await service.vaultStatus(ADMIN)).resueltos_fuera_de_rama, 1);

  await assert.rejects(
    service.update(reviewer, {
      id: created.id,
      expected_version: entry.version,
      operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Revisé el código y el arreglo está bien hecho.' }],
    }),
    (error: { code?: string; suggestion?: string }) => error.code === 'EVIDENCE_NOT_FOUND' && error.suggestion === 'devolver',
  );
  const returned = await service.update(reviewer, {
    id: created.id,
    expected_version: entry.version,
    operaciones: [{ op: 'set_verdict', veredicto: 'devuelta', nota: 'El commit no está en main: corrija la rama o los commits.' }],
  });
  assert.equal(returned.sin_cambios, false, 'devolverla sí se puede');

  // «Comprobar ahora» and the indicator of SC-2026-034.
  const again = await service.checkEntryEvidence(reviewer, created.id);
  assert.equal(again.estado, 'no-encontrada');
  const confianza = (await service.indicators(ADMIN, {})).actual.confianza.resueltos_con_evidencia_comprobada;
  assert.deepEqual(confianza, { comprobados: 0, resueltos: 1 });
});

test('sin espejo o con el constructor detenido, la evidencia queda sin acceso y dice por qué; el veredicto no se bloquea (SC-2026-020)', async () => {
  const created = await service.create(author, {
    project: 'ERP',
    tipo: 'fix',
    titulo: 'El reporte de ventas se cortaba',
    estado: 'resuelto',
    repositorio: ERP_REPO,
    afecta: ['MOD-ERP-CAJ'],
    campos: { rama: 'main', commits: [sha['cabeza']!] },
    secciones: { Problema: 'El reporte de ventas se cortaba en la página dos.' },
  });
  await service.idle();
  const stopped = await openService(fx);
  const off = await stopped.checkEntryEvidence(reviewer, created.id);
  assert.deepEqual([off.estado, off.motivo], ['sin-acceso', 'el constructor está detenido']);

  await service.configureProjectGraphs(ADMIN, 'ERP', { repos: { [ERP_REPO]: { activo: false, perfil: 'php' } } });
  const unmirrored = await service.checkEntryEvidence(reviewer, created.id);
  assert.equal(unmirrored.estado, 'sin-acceso');
  assert.match(unmirrored.motivo ?? '', /muranov2_erp no tiene espejo: actívelo en Proyecto → Grafos de ERP/);
  const entry = await service.get(reviewer, { id: created.id });
  const verified = await service.update(reviewer, {
    id: created.id,
    expected_version: entry.version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Probado en el ambiente de pruebas con datos reales.' }],
  });
  assert.equal(verified.sin_cambios, false, 'sin acceso no es no encontrada: el revisor decide');
  await assert.rejects(service.checkEntryEvidence(author, created.id), { code: 'FORBIDDEN' });
});

test('lo no encontrado o sin acceso se comprueba otra vez al pasar un día, no antes; y el indicador cuenta los resueltos comprobados (SC-2026-020)', async () => {
  await service.configureProjectGraphs(ADMIN, 'ERP', { repos: { [ERP_REPO]: { activo: true, perfil: 'php' } } });
  let clock = new Date();
  const later = await openService(fx, { askBuilder: (question) => answerQuestion(mirrors, { ...question, pregunta: 1 }), now: () => clock });
  assert.equal(await later.recheckEvidence(), 0, 'lo comprobado hoy espera un día');
  clock = new Date(clock.getTime() + 25 * 3_600_000);
  assert.equal(await later.recheckEvidence(), 2, 'la no encontrada y la que no tenía espejo');
  const listed = (await later.list(reviewer, { project: 'ERP', tipo: ['fix'], limit: 50 })) as { entries: Array<{ evidencia?: { estado: string } }> };
  assert.deepEqual(listed.entries.map((entry) => entry.evidencia?.estado).sort(), ['comprobada', 'no-encontrada']);
  assert.deepEqual((await later.indicators(ADMIN, {})).actual.confianza.resueltos_con_evidencia_comprobada, { comprobados: 1, resueltos: 2 });
});

test('la alerta de Inicio «commits que no están en su rama» abre exactamente lo que cuenta: la cola filtrada por esa evidencia, solo lo que espera su primer veredicto (SC-2026-050)', async () => {
  const OTHER_CASE = { distinta_porque: 'Otro caso de la prueba, distinto de los parecidos' };
  const counted = async () => (await service.vaultStatus(ADMIN)).resueltos_fuera_de_rama;
  const listed = async () =>
    (
      (await service.verificationQueue(reviewer, { clase: 'conocimiento', estado: ['resuelto'], evidencia: 'no-encontrada', limit: 200 })) as {
        results: Array<{ id: string }>;
      }
    ).results.map((row) => row.id);
  const before = await listed();
  assert.equal(await counted(), before.length);
  const fix = (titulo: string, commits: string[]) =>
    service.create(author, {
      project: 'ERP',
      tipo: 'fix',
      titulo,
      estado: 'resuelto',
      repositorio: ERP_REPO,
      afecta: ['MOD-ERP-CAJ'],
      campos: { rama: 'main', commits },
      secciones: { Problema: `${titulo}.` },
      allow_similar: OTHER_CASE,
    });
  const outside = await fix('El arqueo sumaba dos veces el efectivo', [sha['otra']!]);
  await fix('El arqueo no cerraba el turno de la noche', [sha['cabeza']!]);
  await service.idle();
  const now = await listed();
  assert.deepEqual(
    now.filter((id) => !before.includes(id)),
    [outside.id],
    'solo la que tiene commits fuera de su rama',
  );
  assert.equal(await counted(), now.length, 'Inicio cuenta exactamente esa lista');

  // Sent back to its author, it no longer waits for a first verdict: it leaves the count and the list together.
  const entry = await service.get(reviewer, { id: outside.id });
  await service.update(reviewer, {
    id: outside.id,
    expected_version: entry.version,
    operaciones: [{ op: 'set_verdict', veredicto: 'devuelta', nota: 'El commit no está en main: corrija la rama o los commits.' }],
  });
  const after = await listed();
  assert.ok(!after.includes(outside.id));
  assert.equal(await counted(), after.length);
});
