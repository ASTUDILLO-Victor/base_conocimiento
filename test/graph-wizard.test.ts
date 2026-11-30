import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import type { Actor } from '../src/access/roles.ts';
import { KbError } from '../src/service/errors.ts';
import { ADMIN, actor, createFixture, type Fixture } from './helpers.ts';

/**
 * The graphs' wizard on the server's side (SC-2026-014): what it shows of a project; saving a step through the same
 * operations as the panel's screens (a repository joins the card as its editor adds it, the configuration in one
 * audited operation, «tonight» as a request for the builder's window); the contracts declared by hand checked against
 * the graphs; and what needs the builder, answered BUILDER_OFF while it does not run.
 */

const T = 'https://gitlab.test/tienda';
const API = `${T}/api.git`;
const WEB = `${T}/web.git`;
const PAGOS = `${T}/pagos.git`;
const CAJA_REPO = 'https://gitlab.test/caja/caja.git';

let fx: Fixture;
let dir: string;
const builder: Actor = { ...actor('constructor-grafos', 'contribuidor', ['TIENDA']), service: true };

async function rejection(promise: Promise<unknown>): Promise<KbError> {
  const error = await promise.then(
    () => assert.fail('debía rechazarse'),
    (failure: unknown) => failure,
  );
  assert.ok(error instanceof KbError, String(error));
  return error;
}

/** A graph whose nodes are `id → file`. */
function graphOf(nodes: Record<string, string>) {
  return {
    directed: false,
    multigraph: false,
    graph: {},
    nodes: Object.entries(nodes).map(([id, file]) => ({ id, label: id.replaceAll('_', ' '), source_file: file, source_location: 'L1', community: 0 })),
    links: [],
    hyperedges: [],
  };
}

async function upload(repositorio: string, nodes: Record<string, string>) {
  const file = path.join(dir, `${Math.random().toString(36).slice(2)}.json`);
  await writeFile(file, JSON.stringify(graphOf(nodes)));
  return fx.service.uploadGraph(ADMIN, { project: 'TIENDA', repositorio, rama: 'development', file, commit: 'a1b2c3d' });
}

/** Each audit line as `<tool> <result>`. */
async function audited(): Promise<string[]> {
  const folder = path.join(fx.config.configDir, 'auditoria');
  const names = (await readdir(folder)).filter((name) => name.endsWith('.jsonl')).sort();
  const texts = await Promise.all(names.map((name) => readFile(path.join(folder, name), 'utf8')));
  return texts
    .join('')
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as { tool: string; result: string })
    .map(({ tool, result }) => `${tool} ${result}`);
}

const SETTINGS = {
  [API]: { activo: true, rama: 'development', perfil: 'node-ts' as const },
  [WEB]: { activo: true, rama: 'development', perfil: 'angular' as const },
};

before(async () => {
  fx = await createFixture();
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-asistente-servidor-'));
  await fx.service.createProject(ADMIN, {
    codigo: 'TIENDA',
    nombre: 'Tienda',
    descripcion: 'Una tienda en microservicios',
    tecnologias: ['Node.js', 'Angular'],
    repositorios: [API, WEB],
    rama_principal: 'development',
  });
  await fx.service.createProject(ADMIN, { codigo: 'CAJA', nombre: 'Caja', descripcion: 'Otro proyecto', tecnologias: ['PHP'], repositorios: [CAJA_REPO] });
  await upload(API, { api_routes: 'src/routes.ts', api_cola_publicar: 'src/cola/publicar.ts', api_pedidos_controller: 'src/pedidos/controller.ts' });
  await upload(WEB, { web_cola_consumidor: 'src/app/cola/consumidor.ts', web_main: 'src/main.ts' });
});

after(async () => {
  await rm(dir, { recursive: true, force: true });
  await fx.cleanup();
});

test('lo que muestra de un proyecto sin configurar: cada repositorio de la ficha con su perfil sugerido, sin credencial y con su grafo; el paso 1 y el constructor apagado', async () => {
  const view = await fx.service.graphWizard(ADMIN, 'TIENDA');
  assert.deepEqual([view.proyecto, view.paso, view.constructor.corre, view.credenciales], ['TIENDA', 1, false, 0]);
  assert.deepEqual(
    view.repos.map((repo) => [repo.nombre, repo.configurado, repo.perfil, repo.rama_efectiva, repo.credencial, repo.grafo?.nodos]),
    [
      ['api', false, 'node-ts', 'development', null, 3],
      ['web', false, 'node-ts', 'development', null, 2],
    ],
  );
  assert.equal(view.tope_bytes, fx.config.graphs.maxGraphBytes);
  assert.equal((await rejection(fx.service.graphWizard(actor('revisa', 'revisor'), 'TIENDA'))).code, 'FORBIDDEN', 'solo el administrador');
});

test('lo que necesita al constructor responde BUILDER_OFF mientras no corre; una dirección que no es de un repositorio o que ya es de otro proyecto se rechaza antes', async () => {
  assert.equal((await rejection(fx.service.probeWizardRepos(ADMIN, 'TIENDA', { repositorios: [API] }))).code, 'BUILDER_OFF');
  assert.equal((await rejection(fx.service.wizardBranches(ADMIN, 'TIENDA', { repositorio: API }))).code, 'BUILDER_OFF');
  const off = await rejection(fx.service.wizardPreview(ADMIN, 'TIENDA', { repositorio: API, rama: 'development', perfil: 'node-ts' }));
  assert.deepEqual(
    [off.code, off.message],
    ['BUILDER_OFF', 'El constructor no está encendido: enciéndalo en Sistema → Grafos para que el asistente consulte GitLab'],
  );
  const wrong = await rejection(fx.service.probeWizardRepos(ADMIN, 'TIENDA', { repositorios: ['git@gitlab.test:tienda/x.git'] }));
  assert.equal(wrong.code, 'INVALID_ARGUMENT');
  const taken = await rejection(fx.service.probeWizardRepos(ADMIN, 'TIENDA', { repositorios: [CAJA_REPO] }));
  assert.deepEqual(
    [taken.code, taken.message],
    ['POSSIBLE_DUPLICATE', `El repositorio ${CAJA_REPO} ya es del proyecto CAJA: un repositorio es de un solo proyecto`],
  );
  const branch = await rejection(fx.service.wizardPreview(ADMIN, 'TIENDA', { repositorio: API, rama: 'a..b', perfil: 'node-ts' }));
  assert.equal(branch.code, 'INVALID_ARGUMENT', 'una rama que git no acepta');
});

test('guardar el paso 4: el repositorio nuevo entra a la ficha como la edita su editor, la configuración se escribe en una sola operación auditada, «esta noche» queda pedido para la ventana y el paso se anota', async () => {
  const before = await audited();
  const saved = await fx.service.saveGraphWizard(ADMIN, 'TIENDA', {
    paso: 4,
    nuevos: [PAGOS, API],
    repos: { ...SETTINGS, [PAGOS]: { activo: true, perfil: 'node-ts' } },
    revision: { modo: 'a_pedido' },
    construir: 'esta_noche',
  });
  assert.deepEqual(saved.agregados, [PAGOS], 'el que ya estaba en la ficha no se repite');
  assert.deepEqual(saved.pedido?.repos, ['api', 'web', 'pagos']);
  const lines = (await audited()).slice(before.length);
  assert.deepEqual(lines, ['update_entry ok', 'configurar_grafos ok', 'reconstruir_grafos ok'], 'la ficha, la configuración una sola vez y el pedido');

  const card = await fx.service.project(ADMIN, { project: 'TIENDA' });
  assert.deepEqual(card.ficha.frontmatter['repositorios'], [API, WEB, PAGOS]);
  const config = await fx.service.graphConfig(ADMIN);
  assert.deepEqual((config.proyectos['TIENDA'] as { revision?: unknown }).revision, { modo: 'a_pedido' });
  const state = JSON.parse(await readFile(path.join(fx.config.configDir, 'grafos', 'estado.json'), 'utf8'));
  assert.deepEqual(
    state.pedidos.map((one: { repo: string; modo: string; en_ventana?: boolean }) => [one.repo, one.modo, one.en_ventana]),
    [
      ['api', 'actualizar', true],
      ['web', 'actualizar', true],
      ['pagos', 'actualizar', true],
    ],
  );
  const plan = await fx.service.graphPlan(builder);
  assert.ok(
    plan.proyectos.find((one) => one.proyecto === 'TIENDA')!.repos.every((repo) => repo.pedido === 'actualizar' && repo.pedido_en_ventana === true),
    'el constructor los recibe para la ventana',
  );
  assert.equal((await fx.service.graphWizard(ADMIN, 'TIENDA')).paso, 4, 'al volver, el asistente sigue en el paso 4');

  // One for now replaces the one for tonight; one for tonight never replaces one for now.
  await fx.service.requestRebuild(ADMIN, { project: 'TIENDA', repositorio: 'api', modo: 'actualizar' });
  const now = JSON.parse(await readFile(path.join(fx.config.configDir, 'grafos', 'estado.json'), 'utf8')).pedidos.find(
    (one: { repo: string }) => one.repo === 'api',
  );
  assert.equal(now.en_ventana, undefined);
  await fx.service.requestRebuild(ADMIN, { project: 'TIENDA', repositorio: 'api', modo: 'reconstruir', ventana: true });
  const kept = JSON.parse(await readFile(path.join(fx.config.configDir, 'grafos', 'estado.json'), 'utf8')).pedidos.find(
    (one: { repo: string }) => one.repo === 'api',
  );
  assert.deepEqual(kept, now, 'el de ahora queda');
});

test('un contrato a mano con un nodo que no existe se rechaza con INVALID_ARGUMENT y los parecidos; uno válido se guarda, la pestaña Contratos no lo borra y una lista vacía sí', async () => {
  const contract = (nodo: string) => ({
    desde: { repo: 'api', nodo },
    hacia: { repo: 'web', nodo: 'web_cola_consumidor' },
    relacion: 'QUEUE' as const,
    nota: 'pedidos',
  });
  const refused = await rejection(fx.service.saveGraphWizard(ADMIN, 'TIENDA', { paso: 5, contratos: { manuales: [contract('api_cola_publica')] } }));
  assert.equal(refused.code, 'INVALID_ARGUMENT');
  const problems = (refused.details as { problemas: Array<{ campo: string; parecidos?: string[] }> }).problemas;
  assert.deepEqual(problems[0]?.campo, 'contratos.manuales.0.desde');
  assert.equal(problems[0]?.parecidos?.[0], 'api_cola_publicar', 'el más parecido, primero');
  const absent = await rejection(
    fx.service.saveGraphWizard(ADMIN, 'TIENDA', { paso: 5, contratos: { manuales: [{ ...contract('api_routes'), hacia: { repo: 'pagos', nodo: 'x' } }] } }),
  );
  assert.match(absent.message, /pagos todavía no tiene grafo en el proyecto TIENDA/);

  await fx.service.saveGraphWizard(ADMIN, 'TIENDA', { paso: 5, contratos: { anclas: { api: 'src/routes.ts' }, manuales: [contract('api_cola_publicar')] } });
  const manualsOf = async () => (await fx.service.graphConfig(ADMIN)).proyectos['TIENDA'] as { contratos?: { manuales?: unknown[]; anclas?: unknown } };
  assert.equal((await manualsOf()).contratos?.manuales?.length, 1);
  const repos = { ...SETTINGS, [PAGOS]: { activo: true, perfil: 'node-ts' as const } };
  await fx.service.configureProjectGraphs(ADMIN, 'TIENDA', { repos, contratos: { anclas: { api: 'src/routes.ts', web: 'src/main.ts' } } });
  assert.equal((await manualsOf()).contratos?.manuales?.length, 1, 'las reglas guardadas sin manuales los conservan');
  await fx.service.configureProjectGraphs(ADMIN, 'TIENDA', { repos, contratos: { anclas: { api: 'src/routes.ts' }, manuales: [] } });
  assert.deepEqual((await manualsOf()).contratos?.manuales, [], 'una lista vacía los quita');
});

test('la búsqueda de nodos para elegir los extremos de un contrato: por palabras, el id exacto primero; un repositorio sin grafo es NOT_FOUND', async () => {
  const found = await fx.service.graphNodes(ADMIN, { project: 'TIENDA', repo: 'api', q: 'cola publicar' });
  assert.equal(found.nodos[0]?.id, 'api_cola_publicar');
  assert.deepEqual(found.nodos[0], { id: 'api_cola_publicar', label: 'api cola publicar', archivo: 'src/cola/publicar.ts', linea: 'L1' });
  assert.equal((await fx.service.graphNodes(ADMIN, { project: 'TIENDA', repo: 'web', q: 'web_main' })).nodos[0]?.id, 'web_main');
  assert.equal((await rejection(fx.service.graphNodes(ADMIN, { project: 'TIENDA', repo: 'pagos', q: 'x' }))).code, 'NOT_FOUND');
});
