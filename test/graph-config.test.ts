import assert from 'node:assert/strict';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { DEFAULT_BUILDER, GraphConfigFile, PROFILES, parseGraphConfig, profileLines, suggestProfile } from '../src/graph/config.ts';
import { KbError } from '../src/service/errors.ts';
import { ADMIN, actor, createFixture, type Fixture } from './helpers.ts';

/** What the graph builder graphs (SC-2026-002): the file, its schema, and who reads and writes it. */

const R = 'https://gitlab.viamatica.com/murano1/muranov3-ia';
const GATEWAY = `${R}/backend/gateway.git`;
const FINANCIERO = `${R}/backend/financiero.git`;
const ARCHIVO = `${R}/backend/archivo.git`;
const FRONT = `${R}/frontend/front.git`;
const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';

let fx: Fixture;
let file: string;
const reviewer = actor('revisa', 'revisor');
const reviewerOfErp = actor('revisa-erp', 'revisor', ['ERP']);

async function rejection(promise: Promise<unknown>): Promise<KbError> {
  const error = await promise.then(
    () => assert.fail('debía rechazarse'),
    (failure: unknown) => failure,
  );
  assert.ok(error instanceof KbError, String(error));
  return error;
}

async function auditLines(): Promise<Array<Record<string, unknown>>> {
  const dir = path.join(fx.config.configDir, 'auditoria');
  const files = (await readdir(dir)).filter((name) => name.endsWith('.jsonl')).sort();
  return (await Promise.all(files.map((name) => readFile(path.join(dir, name), 'utf8'))))
    .join('')
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as Record<string, unknown>);
}

/** The file as written, or undefined. */
async function onDisk(): Promise<string | undefined> {
  return readFile(file, 'utf8').catch(() => undefined);
}

// biome-ignore lint/suspicious/noExplicitAny: each test reads a different part of the answer.
type View = any;

before(async () => {
  fx = await createFixture();
  file = path.join(fx.config.configDir, 'grafos', 'config.json');
  await fx.service.createProject(ADMIN, {
    codigo: 'MV3',
    nombre: 'Murano V3',
    descripcion: 'ERP Murano V3 en microservicios',
    tecnologias: ['Node.js', 'TypeScript'],
    repositorios: [GATEWAY, FINANCIERO, ARCHIVO, FRONT],
    rama_principal: 'development',
  });
  await fx.service.create(ADMIN, {
    project: 'MV3',
    tipo: 'modulo',
    titulo: 'Gateway',
    campos: { codigo_modulo: 'GW', repositorio: GATEWAY, rama_principal: 'master' },
    origen: 'humano',
  });
});

after(async () => {
  await fx.cleanup();
});

test('el esquema es estricto: acepta php y rechaza claves desconocidas, perfiles inventados, exclusiones con saltos de línea y un repositorio sin URL', () => {
  const valid = { version: 1, proyectos: { MV3: { repos: { [GATEWAY]: { activo: true, perfil: 'gateway' } } } } };
  const parsed = parseGraphConfig(valid, 'config.json');
  assert.deepEqual(parsed.constructor, DEFAULT_BUILDER, 'los valores del constructor que faltan toman los de omisión');
  const repo = (extra: Record<string, unknown>) => ({
    version: 1,
    proyectos: { MV3: { repos: { [GATEWAY]: { activo: true, perfil: 'gateway', ...extra } } } },
  });
  const php = parseGraphConfig(repo({ perfil: 'php' }), 'config.json');
  assert.equal(php.proyectos['MV3']?.repos[GATEWAY]?.perfil, 'php', 'php es un perfil válido (SC-2026-012)');
  for (const [raw, where] of [
    [{ ...valid, extra: 1 }, /extra/],
    [{ ...valid, constructor: { intervaloMinutos: 5, siempre: true } }, /siempre/],
    [repo({ separar: ['src/'] }), /separar/],
    [repo({ perfil: 'cobol' }), /perfil/],
    [repo({ excluir: ['src/\nlegacy/'] }), /saltos de línea/],
    [repo({ excluir: [''] }), /excluir/],
    [{ version: 1, proyectos: { MV3: { repos: { gateway: { activo: true, perfil: 'gateway' } } } } }, /URL del repositorio/],
    [{ version: 1, proyectos: { MV3: { repos: {}, contratos: { reglas: [] } } } }, /reglas/],
    [{ version: 1, proyectos: { mv3: { repos: {} } } }, /mv3/],
    [{ version: 2, proyectos: {} }, /version/],
    [{ ...valid, constructor: { paralelo: 0 } }, /paralelo/],
  ] as const) {
    assert.throws(() => parseGraphConfig(raw, 'config.json'), where, JSON.stringify(raw));
  }
});

test('sin archivo, nada está activo; el archivo se escribe entero y por renombre, sin dejar temporales, y una lectura inválida dice dónde', async () => {
  const dir = path.join(fx.root, 'otra-config');
  const config = new GraphConfigFile(path.join(dir, 'config.json'));
  assert.deepEqual(await config.read(), { version: 1, constructor: DEFAULT_BUILDER, proyectos: {} });
  const written = await config.update((current) => ({ next: { ...current, constructor: { ...current.constructor, paralelo: 2 } }, result: 'listo' }));
  assert.equal(written, 'listo');
  assert.deepEqual(await readdir(dir), ['config.json'], 'ningún .tmp queda al lado');
  assert.equal(JSON.parse(await readFile(path.join(dir, 'config.json'), 'utf8')).constructor.paralelo, 2);

  // What would break the file is never written: the one on disk stays.
  await assert.rejects(
    config.update((current) => ({ next: { ...current, proyectos: { MV3: { repos: { x: { activo: true, perfil: 'node-ts' } } } } }, result: undefined })),
    /URL del repositorio/,
  );
  assert.deepEqual(await readdir(dir), ['config.json']);
  assert.equal((await config.read()).constructor.paralelo, 2);

  await writeFile(path.join(dir, 'config.json'), '{ "version": 1, ', 'utf8');
  await assert.rejects(config.read(), /config\.json no es JSON válido/);
  await writeFile(path.join(dir, 'config.json'), '{ "version": 1, "proyectos": { "MV3": { "repos": 3 } } }', 'utf8');
  await assert.rejects(config.read(), /config\.json no es una configuración de grafos \(versión 1\): proyectos\.MV3\.repos/);
});

test('los perfiles predefinidos traen sus líneas sin comentarios; personalizado no trae ninguna; el sugerido sale del nombre y de las tecnologías', async () => {
  for (const profile of PROFILES) {
    const lines = await profileLines(profile);
    if (profile === 'personalizado') assert.deepEqual(lines, []);
    else {
      assert.ok(lines.includes('node_modules/'), `${profile}: excluye node_modules/`);
      assert.ok(!lines.some((line) => line.startsWith('#') || !line.trim()), `${profile}: sin comentarios ni líneas en blanco`);
    }
  }
  const node = ['Node.js', 'TypeScript'];
  assert.deepEqual(
    ['gateway', 'front', 'frontend', 'archivo', 'environments', 'financiero'].map((name) => suggestProfile(name, node)),
    ['gateway', 'angular', 'angular', 'node-ts-vendor', 'personalizado', 'node-ts'],
  );
  assert.equal(suggestProfile('muranov2_erp', ['PHP 5.5', 'Zend Framework 1']), 'php', 'un proyecto PHP toma el perfil php (SC-2026-012)');
  assert.equal(suggestProfile('front', ['PHP 5.5', 'Angular']), 'angular', 'PHP junto a Angular no es un proyecto PHP');
});

test('un repositorio de la ficha sin configurar queda inactivo, con el perfil sugerido y su rama efectiva: la del módulo, si no la del proyecto', async () => {
  const view: View = await fx.service.graphConfig(reviewer);
  assert.equal(await onDisk(), undefined, 'leer no escribe');
  assert.deepEqual(view.constructor, DEFAULT_BUILDER);
  assert.deepEqual(view.perfiles, [...PROFILES]);
  assert.deepEqual(view.huerfanos, []);
  assert.deepEqual(view.proyectos.MV3.repos, [
    { repositorio: GATEWAY, configurado: false, activo: false, rama_efectiva: 'master', perfil_sugerido: 'gateway' },
    { repositorio: FINANCIERO, configurado: false, activo: false, rama_efectiva: 'development', perfil_sugerido: 'node-ts' },
    { repositorio: ARCHIVO, configurado: false, activo: false, rama_efectiva: 'development', perfil_sugerido: 'node-ts-vendor' },
    { repositorio: FRONT, configurado: false, activo: false, rama_efectiva: 'development', perfil_sugerido: 'angular' },
  ]);
  assert.deepEqual(view.proyectos.ERP.repos, [{ repositorio: ERP_REPO, configurado: false, activo: false, rama_efectiva: null, perfil_sugerido: 'php' }]);
  assert.deepEqual(Object.keys((await fx.service.graphConfig(reviewerOfErp)).proyectos), ['ERP'], 'cada uno ve los proyectos a los que tiene acceso');
});

test('el administrador configura un proyecto: queda con la URL de la ficha, la rama propia gana, y la auditoría lo cuenta como configurar_grafos', async () => {
  const before = (await auditLines()).length;
  const saved: View = await fx.service.configureProjectGraphs(ADMIN, 'mv3', {
    repos: {
      // Written as git prints it: by ssh and without .git, it is the same repository of the card.
      'git@gitlab.viamatica.com:murano1/muranov3-ia/backend/financiero': { activo: true, rama: 'qa', perfil: 'node-ts', excluir: ['src/legacy/'] },
      [GATEWAY]: { activo: true, perfil: 'gateway' },
    },
  });
  assert.deepEqual(saved, {
    proyecto: 'MV3',
    repos: { [FINANCIERO]: { activo: true, rama: 'qa', perfil: 'node-ts', excluir: ['src/legacy/'] }, [GATEWAY]: { activo: true, perfil: 'gateway' } },
  });
  const stored = JSON.parse((await onDisk())!);
  assert.deepEqual(stored, { version: 1, constructor: DEFAULT_BUILDER, proyectos: { MV3: { repos: saved.repos } } });

  const view: View = await fx.service.graphConfig(reviewer);
  assert.deepEqual(view.proyectos.MV3.repos.slice(0, 2), [
    { repositorio: GATEWAY, configurado: true, activo: true, perfil: 'gateway', rama_efectiva: 'master' },
    { repositorio: FINANCIERO, configurado: true, activo: true, rama: 'qa', perfil: 'node-ts', excluir: ['src/legacy/'], rama_efectiva: 'qa' },
  ]);
  assert.equal(view.proyectos.MV3.repos[2].configurado, false, 'los demás siguen inactivos');

  const lines = (await auditLines()).slice(before);
  assert.equal(lines.length, 1);
  assert.equal(lines[0]!['tool'], 'configurar_grafos');
  assert.equal(lines[0]!['result'], 'ok');
  assert.deepEqual(lines[0]!['ids'], ['PRY-MV3']);
  assert.deepEqual(lines[0]!['counts'], { repos: 2, activos: 2, agregados: 2, quitados: 0, cambiados: 0 });

  // Again with one changed, one removed and one added.
  await fx.service.configureProjectGraphs(ADMIN, 'MV3', {
    repos: { [GATEWAY]: { activo: false, perfil: 'gateway' }, [FRONT]: { activo: true, perfil: 'angular' } },
  });
  assert.deepEqual((await auditLines()).at(-1)!['counts'], { repos: 2, activos: 1, agregados: 1, quitados: 1, cambiados: 1 });
});

test('un repositorio ajeno, uno que nadie declara, los contratos como repositorio, una rama inválida o uno repetido se rechazan sin tocar el archivo', async () => {
  const kept = await onDisk();
  const configure = (repos: Record<string, unknown>, who = ADMIN, project = 'MV3') =>
    rejection(fx.service.configureProjectGraphs(who, project, { repos: repos as never }));
  const ok = { activo: true, perfil: 'node-ts' };

  const foreign = await configure({ [ERP_REPO]: ok });
  assert.deepEqual([foreign.code, foreign.details], ['WRONG_PROJECT', { proyectos: ['ERP'] }]);
  assert.equal((await configure({ [`${R}/backend/inexistente.git`]: ok })).code, 'NOT_FOUND');
  assert.match((await configure({ _contratos: ok })).message, /«contratos»/);
  const branch = await configure({ [FINANCIERO]: { ...ok, rama: 'feature..x' } });
  assert.deepEqual([branch.code, branch.message], ['INVALID_ARGUMENT', 'Rama inválida: feature..x']);
  const twice = await configure({ [FINANCIERO]: ok, [FINANCIERO.replace(/\.git$/, '')]: ok });
  assert.match(twice.message, /aparece dos veces/);
  assert.equal((await configure({}, ADMIN, 'NOEXISTE')).code, 'NOT_FOUND');

  assert.equal(await onDisk(), kept);
  assert.equal((await auditLines()).at(-1)!['result'], 'error', 'cada rechazo queda en la auditoría');
});

test('el revisor lee y no escribe; el contribuidor ni lee', async () => {
  const kept = await onDisk();
  assert.equal((await rejection(fx.service.configureProjectGraphs(reviewer, 'MV3', { repos: {} }))).code, 'FORBIDDEN');
  assert.equal((await rejection(fx.service.configureGraphBuilder(reviewer, { paralelo: 2 }))).code, 'FORBIDDEN');
  assert.equal((await rejection(fx.service.graphConfig(actor('dev', 'contribuidor')))).code, 'FORBIDDEN');
  assert.equal(await onDisk(), kept);
});

test('un repositorio que sale de la ficha conserva su configuración y aparece como huérfano', async () => {
  await fx.service.configureProjectGraphs(ADMIN, 'MV3', {
    repos: { [ARCHIVO]: { activo: true, perfil: 'node-ts-vendor' }, [GATEWAY]: { activo: true, perfil: 'gateway' } },
  });
  const card = await fx.service.get(ADMIN, { id: 'PRY-MV3' });
  await fx.service.update(ADMIN, {
    id: 'PRY-MV3',
    expected_version: card.version,
    operaciones: [{ op: 'set_field', campo: 'repositorios', valor: [GATEWAY, FINANCIERO, FRONT] }],
  });
  const view: View = await fx.service.graphConfig(reviewer);
  assert.deepEqual(view.huerfanos, [{ proyecto: 'MV3', repositorio: ARCHIVO, activo: true, perfil: 'node-ts-vendor' }]);
  assert.deepEqual(
    view.proyectos.MV3.repos.map((repo: { repositorio: string }) => repo.repositorio),
    [GATEWAY, FINANCIERO, FRONT],
  );
  assert.ok(JSON.parse((await onDisk())!).proyectos.MV3.repos[ARCHIVO], 'no se borra solo');
  assert.deepEqual((await fx.service.graphConfig(reviewerOfErp)).huerfanos, [], 'los huérfanos de un proyecto que no ve, tampoco');

  // Without repositories nor contracts, the project leaves the file.
  await fx.service.configureProjectGraphs(ADMIN, 'MV3', { repos: {} });
  assert.deepEqual(JSON.parse((await onDisk())!).proyectos, {});
});

test('el constructor cambia solo los valores dados; sin ninguno se rechaza; dos cambios a la vez no se pisan', async () => {
  const builder = await fx.service.configureGraphBuilder(ADMIN, { intervaloMinutos: 10, paralelo: DEFAULT_BUILDER.paralelo });
  assert.deepEqual(builder, { ...DEFAULT_BUILDER, intervaloMinutos: 10 });
  assert.deepEqual((await auditLines()).at(-1)!['counts'], { cambiados: 1 });
  assert.equal((await rejection(fx.service.configureGraphBuilder(ADMIN, {}))).code, 'INVALID_ARGUMENT');

  await Promise.all([
    fx.service.configureGraphBuilder(ADMIN, { horaReconstruccion: 4 }),
    fx.service.configureProjectGraphs(ADMIN, 'ERP', { repos: { [ERP_REPO]: { activo: true, perfil: 'personalizado', excluir: ['vendor/'] } } }),
    fx.service.configureProjectGraphs(ADMIN, 'MV3', { repos: { [FRONT]: { activo: true, perfil: 'angular' } } }),
  ]);
  const stored = JSON.parse((await onDisk())!);
  assert.deepEqual(stored.constructor, { ...DEFAULT_BUILDER, intervaloMinutos: 10, horaReconstruccion: 4 });
  assert.deepEqual(Object.keys(stored.proyectos).sort(), ['ERP', 'MV3']);
});

test('la carpeta de espejos y el graphify del constructor no cambian por pedido: los fija la instalación, y el archivo queda igual (SC-2026-015)', async () => {
  const before = await onDisk();
  for (const input of [{ graphify: 'C:\\otro\\graphify.js' }, { espejos: 'C:\\kb-grafos\\otros' }, { paralelo: 2, graphify: 'graphify' }]) {
    const refused = await rejection(fx.service.configureGraphBuilder(ADMIN, input));
    assert.equal(refused.code, 'INVALID_ARGUMENT', JSON.stringify(input));
    assert.match(refused.message, /los fija la instalación del servidor/);
  }
  assert.equal(await onDisk(), before, 'el archivo no cambió');
});

test('una dirección que no nombra un repositorio de la ficha y no tiene la forma https://<servidor>/<ruta> se rechaza antes que nada; lo que se guarda es la URL de la ficha (SC-2026-015)', async () => {
  const before = await onDisk();
  for (const url of [
    '--upload-pack=touch x',
    'ext::sh -c touch% x',
    'file:///c:/x',
    'http://127.0.0.1/x',
    'https://oauth2:glpat-1@gitlab.viamatica.com/x.git',
  ]) {
    const refused = await rejection(fx.service.configureProjectGraphs(ADMIN, 'ERP', { repos: { [url]: { activo: true, perfil: 'php' } } }));
    assert.equal(refused.code, 'INVALID_ARGUMENT', url);
    assert.doesNotMatch(refused.message, /glpat-1/, 'sin mostrar la contraseña');
  }
  assert.equal(await onDisk(), before);
});
