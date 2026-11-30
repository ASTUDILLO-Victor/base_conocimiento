import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { compactGraph } from '../src/graph/compact.ts';
import { projectGraphConfig } from '../src/graph/config.ts';
import { buildContracts, type ContractSources, type FileIndex, fileIndex, normPath } from '../src/graph/contracts/build.ts';
import { contractRules, resolveRules } from '../src/graph/contracts/rules.ts';
import { extractSources } from '../src/graph/contracts/sources.ts';

/**
 * The contracts between repositories (SC-2026-003). The fixtures were taken together on 2026-11-24 from
 * AmbienteErpIA: the sources read by generar_contratos.py's own parsers (names and lines only) and the layer
 * that script built from them.
 */

interface Fixture {
  fuentes: ContractSources;
  indice: FileIndex;
}

// biome-ignore lint/suspicious/noExplicitAny: the layer generar_contratos.py wrote, read as it is.
type PythonLayer = { nodes: any[]; links: any[] };

let mv3: Fixture;
let expected: PythonLayer;
let dir: string;

before(async () => {
  mv3 = JSON.parse(await readFile(new URL('./fixtures/contratos-mv3.json', import.meta.url), 'utf8')) as Fixture;
  expected = JSON.parse(await readFile(new URL('./fixtures/contratos-mv3-esperado.json', import.meta.url), 'utf8')) as PythonLayer;
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-contratos-'));
});

after(async () => {
  await rm(dir, { recursive: true, force: true });
});

const key = (edge: { source: string; target: string; relation: string }) => `${edge.source} -${edge.relation}-> ${edge.target}`;

test('con las fuentes de MV3, la capa es la de generar_contratos.py: las mismas 40 aristas en el mismo orden, los 4 absent::, los env_gap y los repo-fallback', () => {
  const { capa, informe } = buildContracts({}, mv3.fuentes, mv3.indice);
  assert.deepEqual(capa.links.map(key), expected.links.map(key));
  const facts = (edge: { source_file: unknown; source_location: unknown; anchor: unknown; env_gap?: unknown; confidence_score: unknown }) => [
    edge.source_file,
    edge.source_location,
    edge.anchor,
    edge.env_gap ?? false,
    edge.confidence_score,
  ];
  assert.deepEqual(capa.links.map(facts), expected.links.map(facts), 'de dónde sale cada arista, su ancla y su confianza');
  const called = (edges: Array<Record<string, unknown>>) => edges.filter((edge) => edge['relation'] !== 'DEV_PROXY').map((edge) => edge['context']);
  assert.deepEqual(called(capa.links as never), called(expected.links), 'la variable de cada llamada y la ruta del gateway');
  assert.deepEqual(
    capa.nodes.map((node) => [node.id, node.source_file, node.source_location]),
    expected.nodes.map((node) => [node.id, node.source_file, node.source_location]),
  );
  assert.deepEqual(informe, {
    aristas: 40,
    aristas_por_tipo: { HTTP_CALL: 29, GATEWAY_ROUTE: 9, DEV_PROXY: 2 },
    env_gap: 2,
    repo_fallback: 2,
    a_ausentes: 5,
    ausentes: ['academico', 'autorizacion-docs', 'importacion-bd', 'produccion'],
    anclas_faltantes: [],
  });
  assert.ok(
    capa.links.every((edge) => edge._origin === 'contract' && edge.confidence === 'DECLARED' && edge.weight === 1),
    'los nombres de graphify-cross',
  );

  // The server takes it as the `_contratos` layer: every end that is not an absent service is a node of another graph.
  const { graph } = compactGraph(capa, { overlay: true });
  assert.equal(graph.edges.source.length, 40);
  assert.equal(graph.nodes.id.length - graph.external.length, 4, 'los 4 absent:: son nodos propios de la capa');
});

test('los contratos a mano (SC-2026-014): entran marcados MANUAL con su relación, se cuentan aparte, sobreviven a que las reglas se rearmen con otras fuentes, y uno con un nodo que no está queda afuera y se informa', () => {
  const [ventas] = Object.values(mv3.indice['ventas'] ?? {});
  const [inventario] = Object.values(mv3.indice['inventario'] ?? {});
  assert.ok(ventas && inventario, 'nodos de ventas e inventario en el índice de MV3');
  const manuales = [
    { desde: { repo: 'ventas', nodo: ventas }, hacia: { repo: 'inventario', nodo: inventario }, relacion: 'QUEUE' as const, nota: 'cola de pedidos' },
    { desde: { repo: 'ventas', nodo: 'no_existe' }, hacia: { repo: 'inventario', nodo: inventario }, relacion: 'EVENT' as const },
  ];
  const rules = contractRules.parse({ manuales });
  const nodes = { ventas: new Set(Object.values(mv3.indice['ventas']!)), inventario: new Set(Object.values(mv3.indice['inventario']!)) };
  const { capa, informe } = buildContracts(rules, mv3.fuentes, mv3.indice, nodes);
  const manual = capa.links.filter((edge) => edge.confidence === 'MANUAL');
  assert.deepEqual(manual.map(key), [`ventas::${ventas} -QUEUE-> inventario::${inventario}`]);
  assert.deepEqual([manual[0]!.context, manual[0]!.anchor, manual[0]!._origin], ['cola de pedidos', 'manual', 'contract']);
  assert.deepEqual(
    [informe.aristas, informe.aristas_por_tipo, informe.manuales],
    [41, { HTTP_CALL: 29, GATEWAY_ROUTE: 9, DEV_PROXY: 2 }, 1],
    'las de las reglas se cuentan como antes; las a mano, aparte',
  );
  assert.deepEqual(informe.manuales_sin_nodo, [manuales[1]], 'la de un nodo que no está queda afuera y se informa');

  // Other sources: the rules' edges change, the one declared by hand stays.
  const fewer = buildContracts(rules, { ...mv3.fuentes, gateway: [] }, mv3.indice, nodes);
  assert.equal(fewer.informe.aristas_por_tipo.GATEWAY_ROUTE, 0);
  assert.ok(fewer.capa.links.some((edge) => key(edge) === key(manual[0]!)));
  // Without the graphs' nodes (the server's preview), every one enters.
  assert.equal(buildContracts(rules, mv3.fuentes, mv3.indice).informe.manuales, 2);
  assert.equal(compactGraph(capa, { overlay: true }).graph.edges.source.length, 41, 'la capa se guarda como siempre');

  // The schema refuses a relation the panel does not offer and an end without a node.
  assert.equal(contractRules.safeParse({ manuales: [{ ...manuales[0], relacion: 'RPC' }] }).success, false);
  assert.equal(contractRules.safeParse({ manuales: [{ desde: { repo: 'ventas', nodo: ' ' }, hacia: manuales[0]!.hacia, relacion: 'EVENT' }] }).success, false);
  assert.equal(resolveRules({}).manuales.length, 0, 'sin contratos a mano, ninguno');
});

test('sin el grafo de nomina, nomina pasa a ser un absent::; con el ancla de inventario en un archivo que no está, solo caen sus aristas y quedan en anclas_faltantes', () => {
  const { nomina: _nomina, ...withoutNomina } = mv3.indice;
  const { capa, informe } = buildContracts({}, mv3.fuentes, withoutNomina);
  assert.ok(informe.ausentes.includes('nomina'));
  const toNomina = capa.links.filter((edge) => edge.target === 'absent::nomina');
  assert.ok(toNomina.some((edge) => edge.relation === 'GATEWAY_ROUTE') && toNomina.some((edge) => edge.relation === 'HTTP_CALL'));
  assert.ok(!capa.links.some((edge) => edge.source.startsWith('nomina::') || edge.target.startsWith('nomina::')), 'nada sale ni llega a un grafo que no está');
  const placeholder = capa.nodes.find((node) => node.id === 'absent::nomina')!;
  assert.deepEqual(
    [placeholder.source_file, placeholder.status],
    ['gateway/config/gateway.config.yml', 'not_cloned'],
    'el gateway lo rutea: apunta a su archivo',
  );
  assert.deepEqual(informe.anclas_faltantes, []);

  const inventario = 'inventario::src_modules_routes';
  const moved = buildContracts({ anclas: { inventario: 'src/no-existe.ts' } }, mv3.fuentes, mv3.indice);
  assert.deepEqual(moved.informe.anclas_faltantes, [{ repo: 'inventario', archivo: 'src/no-existe.ts', para: 'destino' }]);
  const kept = expected.links.filter((edge) => edge.target !== inventario && edge.source !== inventario).map(key);
  assert.deepEqual(moved.capa.links.map(key), kept, 'el resto de la capa sigue');
  assert.ok(kept.length < 40 && kept.length > 30);
});

test('de un .env salen solo nombres y líneas: ningún valor llega a las fuentes, la capa ni el informe', async () => {
  const root = path.join(dir, 'secretos');
  const write = async (file: string, text: string) => {
    await mkdir(path.dirname(path.join(root, file)), { recursive: true });
    await writeFile(path.join(root, file), text, 'utf8');
  };
  await write(
    'environments/ms-ventas.env',
    'PORT=3000\nURL_MS_X=http://10.0.0.1:9000\n  URL_MS_FINANCIERO = https://usuario:clave@10.0.0.2/api?token=abc123\nURL_MS_FINANCIERO=otra\nURL_MS_AUTORIZACION_DOCS=http://10.0.0.3\n',
  );
  await write('ventas/src/helpers/financieroHelper.ts', "import x from 'y';\nconst url = pedir(process.env['URL_MS_FINANCIERO'], '/cuentas');\n");
  await write('ventas/src/modules/routes.ts', 'export {};\n');
  await write('financiero/src/modules/routes.ts', 'export {};\n');
  const mirrors = Object.fromEntries(['environments', 'ventas', 'financiero'].map((repo) => [repo, path.join(root, repo)]));
  const sources = await extractSources(mirrors);
  assert.deepEqual(sources.declaraciones['ventas'], {
    x: { variable: 'URL_MS_X', linea: 2 },
    financiero: { variable: 'URL_MS_FINANCIERO', linea: 3 },
    'autorizacion-docs': { variable: 'URL_MS_AUTORIZACION_DOCS', linea: 5 },
  });
  const index: FileIndex = {
    ventas: { 'src/helpers/financierohelper.ts': 'src_helpers_financierohelper', 'src/modules/routes.ts': 'src_modules_routes' },
    financiero: { 'src/modules/routes.ts': 'src_modules_routes' },
  };
  const built = buildContracts({}, sources, index);
  assert.deepEqual(built.capa.links.map(key), [
    'ventas::src_modules_routes -HTTP_CALL-> absent::autorizacion-docs',
    'ventas::src_helpers_financierohelper -HTTP_CALL-> financiero::src_modules_routes',
    'ventas::src_modules_routes -HTTP_CALL-> absent::x',
  ]);
  assert.deepEqual(built.informe.anclas_faltantes, [], 'sin gateway ni proxy no falta ninguna de sus anclas');
  const everything = JSON.stringify([sources, built]);
  for (const value of ['10.0.0.1', '10.0.0.2', '10.0.0.3', 'http', 'token', 'abc123', 'clave', '9000', '3000', 'otra']) {
    assert.ok(!everything.includes(value), `no aparece ${value}`);
  }
});

test('los usos en el código: sin pruebas, sin comentarios, sin el archivo que los lee del entorno; el helper del servicio y su primera línea que no es import', async () => {
  const root = path.join(dir, 'usos');
  const write = async (file: string, text: string) => {
    await mkdir(path.dirname(path.join(root, file)), { recursive: true });
    await writeFile(path.join(root, file), text, 'utf8');
  };
  await write('environments/ms-ventas.env', 'URL_MS_INVENTARIO=\n');
  await write('ventas/src/config/environment.ts', 'export const inventario = process.env.URL_MS_INVENTARIO;\n');
  await write(
    'ventas/src/helpers/inventarioHelper.ts',
    "import { URL_MS_INVENTARIO } from '../x';\r\n// URL_MS_INVENTARIO de ejemplo\r\n * URL_MS_INVENTARIO\r\nget(URL_MS_INVENTARIO);\r\n",
  );
  await write('ventas/src/a/otro.ts', 'pedir(URL_MS_INVENTARIO); pedir(URL_MS_COMPRAS);\n');
  await write('ventas/src/helpers/seguridadHelper.ts', "import { URL_MS_SEGURIDAD } from '../x';\nget(URL_MS_SEGURIDAD);\n");
  await write('ventas/src/helpers/inventarioHelper.spec.ts', 'URL_MS_INVENTARIO\n');
  await write('ventas/src/helpers/notas.md', 'URL_MS_INVENTARIO\n');
  await write('ventas/lib/fuera.ts', 'URL_MS_INVENTARIO\n');
  await write('environments/src/x.ts', 'pedir(URL_MS_INVENTARIO);\n');
  await write('gateway/config/gateway.config.yml', "rutas:\n  seguridad:\n    path: '/api/seguridad/*'\n");
  await write('front/proxy.conf.js', "module.exports = {\n  '/api': { target: 'a' },\n  \"/api\": {},\n  '/files': {},\n};\n");
  const mirrors = Object.fromEntries(['environments', 'ventas', 'gateway', 'front'].map((repo) => [repo, path.join(root, repo)]));
  const sources = await extractSources(mirrors);
  assert.deepEqual(Object.keys(sources.usos), ['ventas'], 'ni el gateway, ni el front, ni el repositorio de las variables');
  assert.deepEqual(sources.usos['ventas'], {
    inventario: {
      variable: 'URL_MS_INVENTARIO',
      archivos: {
        'src/a/otro.ts': [[1, false]],
        'src/helpers/inventarioHelper.ts': [
          [1, true],
          [4, false],
        ],
      },
    },
    compras: { variable: 'URL_MS_COMPRAS', archivos: { 'src/a/otro.ts': [[1, false]] } },
    seguridad: {
      variable: 'URL_MS_SEGURIDAD',
      archivos: {
        'src/helpers/seguridadHelper.ts': [
          [1, true],
          [2, false],
        ],
      },
    },
  });
  assert.deepEqual(sources.gateway, [['seguridad', 3]]);
  assert.deepEqual(sources.proxy, { '/api': 2, '/files': 4 }, 'la primera línea de cada clave');

  const index: FileIndex = {
    ventas: {
      'src/helpers/inventariohelper.ts': 'helper',
      'src/helpers/seguridadhelper.ts': 'seguridad_helper',
      'src/a/otro.ts': 'otro',
      'src/modules/routes.ts': 'rutas',
    },
    inventario: { 'src/routes/index.ts': 'indice' },
    archivo: { 'src/routes/index.ts': 'archivo_rutas' },
    gateway: { 'server.js': 'server' },
    front: { 'proxy.conf.js': 'proxy' },
  };
  const { capa, informe } = buildContracts({}, sources, index);
  // compras is used but nobody declares it nor routes it: noise, left out. seguridad is routed by the gateway: used without being declared, an env_gap.
  assert.deepEqual(
    capa.links.map((edge) => [key(edge), edge.source_file, edge.source_location, edge.anchor, edge.confidence_score]),
    [
      ['ventas::helper -HTTP_CALL-> inventario::indice', 'environments/ms-ventas.env', 'L1', 'service', 1],
      ['ventas::seguridad_helper -HTTP_CALL-> absent::seguridad', 'ventas/src/helpers/seguridadHelper.ts', 'L2', 'service', 0.5],
      ['gateway::server -GATEWAY_ROUTE-> absent::seguridad', 'gateway/config/gateway.config.yml', 'L3', 'service', 1],
      ['front::proxy -DEV_PROXY-> gateway::server', 'front/proxy.conf.js', 'L2', 'service', 1],
      ['front::proxy -DEV_PROXY-> archivo::archivo_rutas', 'front/proxy.conf.js', 'L4', 'service', 1],
    ],
    'el helper gana aunque otro archivo venga antes, en su línea de uso; el ancla detectada de inventario es src/routes/index.ts',
  );
  assert.deepEqual(informe.anclas_faltantes, []);
});

test('las reglas: una corrección de servicio a repositorio, otra ruta del gateway y otras claves del proxy; y el esquema rechaza lo que podría leer fuera del espejo', () => {
  const sources: ContractSources = {
    declaraciones: {
      ventas: { 'autorizacion-docs': { variable: 'URL_MS_AUTORIZACION_DOCS', linea: 4 }, puerta: { variable: 'URL_MS_PUERTA', linea: 5 } },
    },
    usos: {},
    // The same route twice is one edge.
    gateway: [
      ['autorizacion-docs', 2],
      ['autorizacion-docs', 9],
    ],
    proxy: { '/v2': 12 },
  };
  const index: FileIndex = {
    ventas: { 'src/modules/routes.ts': 'rutas' },
    autorizacion: { 'app/rutas.ts': 'app_rutas' },
    puerta: { 'main.js': 'main' },
    web: { 'proxy.conf.js': 'proxy' },
  };
  const rules = contractRules.parse({
    servicios: { 'autorizacion-docs': 'autorizacion' },
    anclas: { autorizacion: 'app/rutas.ts' },
    gateway: { repo: 'puerta', entrada: 'main.js' },
    proxy: { repo: 'web', claves: { '/v2': 'autorizacion' } },
  });
  const { capa, informe } = buildContracts(rules, sources, index);
  assert.deepEqual(capa.links.map(key), [
    'ventas::rutas -HTTP_CALL-> autorizacion::app_rutas',
    'ventas::rutas -HTTP_CALL-> absent::puerta',
    'puerta::main -GATEWAY_ROUTE-> autorizacion::app_rutas',
    'web::proxy -DEV_PROXY-> autorizacion::app_rutas',
  ]);
  assert.deepEqual(informe.ausentes, ['puerta'], 'el repositorio del gateway no es un servicio');
  assert.equal(resolveRules(rules).gateway.archivo, 'config/gateway.config.yml', 'lo que no se da toma el valor por omisión');
  assert.ok(projectGraphConfig.safeParse({ repos: {}, contratos: rules }).success, 'las reglas se guardan en la configuración de los grafos');
  assert.ok(!projectGraphConfig.safeParse({ repos: {}, contratos: { anclas: { ventas: '../x.ts' } } }).success);

  for (const [bad, where] of [
    [{ anclas: { ventas: '../environments/ms-ventas.env' } }, /sin «\.\.»/],
    [{ anclas: { ventas: '/etc/passwd' } }, /ruta relativa/],
    [{ anclas: { ventas: 'C:\\otra\\cosa.ts' } }, /ruta relativa/],
    [{ variables: { archivo: 'ms.env' } }, /<repo>/],
    [{ variables: { patron: 'URL_MS_([A-Z]+)' } }, /servicio/],
    [{ variables: { patron: 'URL_(?<servicio>' } }, /servicio/],
    [{ gateway: { ruta: '/api/*' } }, /<servicio>/],
    [{ proxy: { claves: { api: 'gateway' } } }, /\/api/],
    [{ reglas: [] }, /reglas/],
  ] as const) {
    const parsed = contractRules.safeParse(bad);
    assert.ok(!parsed.success, JSON.stringify(bad));
    assert.match(JSON.stringify(parsed.error.issues), where, JSON.stringify(bad));
  }
});

test('el índice de archivos de un grafo: el primer nodo L1 de cada archivo, con la ruta normalizada', () => {
  assert.equal(normPath('.\\src\\Modules\\Routes.ts'), 'src/modules/routes.ts');
  assert.deepEqual(
    fileIndex([
      { id: 'server', source_file: 'server.js', source_location: 'L1' },
      { id: 'server_path', source_file: 'server.js', source_location: 'L1' },
      { id: 'server_listen', source_file: 'server.js', source_location: 'L12' },
      { id: 'ayuda_fn', source_file: 'src/ayuda.ts', source_location: 'L5' },
      { id: 'ayuda', source_file: 'src/ayuda.ts', source_location: 'L1' },
      { id: 'rutas', source_file: 'src\\modules\\routes.ts', source_location: 'L1' },
      { id: 7, source_file: 'otro.ts', source_location: 'L1' },
      null,
    ]),
    { 'server.js': 'server', 'src/ayuda.ts': 'ayuda', 'src/modules/routes.ts': 'rutas' },
  );
});
