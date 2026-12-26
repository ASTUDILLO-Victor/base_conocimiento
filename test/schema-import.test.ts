import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { isoDate } from '../src/knowledge/ids.ts';
import { getSection, serializeNote } from '../src/knowledge/note.ts';
import type { SchemaModel } from '../src/schema-map/model.ts';
import { toEntry } from '../src/vault/repository.ts';
import { KnowledgeIndex } from '../src/vault/search-index.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';
import { MemoryAccounts } from './memory-accounts.ts';
import { sampleModel, sampleTables } from './schema-models.ts';

const run = promisify(execFile);
const dev = actor('dev1', 'contribuidor', 'all', true);
const reviewer = actor('rev1', 'revisor');
const ASSETS = 'Proyectos/muranov2-erp/BaseDatos/con_/TBL-ERP-CON_ASIENTOS.md';

let fx: Fixture;

before(async () => {
  fx = await createFixture();
});

after(() => fx.cleanup());

async function filesOf(commit: string): Promise<string[]> {
  const { stdout } = await run('git', ['-c', 'core.quotepath=off', 'show', '--name-only', '--format=', commit], { cwd: fx.config.vaultDir, windowsHide: true });
  return stdout.split('\n').filter(Boolean).sort();
}

async function subjectOf(commit: string): Promise<string> {
  const { stdout } = await run('git', ['log', '-1', '--format=%s', commit], { cwd: fx.config.vaultDir, windowsHide: true });
  return stdout.trim();
}

async function lastAudit(): Promise<Record<string, unknown>> {
  const month = fx.service.now().toISOString().slice(0, 7);
  const text = await readFile(path.join(fx.config.configDir, 'auditoria', `${month}.jsonl`), 'utf8');
  return JSON.parse(text.trimEnd().split('\n').at(-1)!) as Record<string, unknown>;
}

const tableCount = async () => (await fx.service.list(ADMIN, { tipo: ['tabla'], incluir_inactivas: true, limit: 100 })).total;

test('la simulación dice qué haría y no escribe nada', async () => {
  const head = fx.service.servedCommit();
  const result = await fx.service.importSchema(ADMIN, { project: 'erp', model: sampleModel(), dryRun: true });
  assert.equal(result.simulacion, true);
  assert.equal(result.commit, undefined);
  assert.deepEqual(result.nuevas, ['TBL-ERP-CON_ASIENTOS', 'TBL-ERP-CON_CUENTAS', 'TBL-ERP-EMPRESAS', 'TBL-ERP-V_SALDOS']);
  assert.deepEqual(result.comentarios_omitidos, [{ tabla: 'con_asientos', columna: 'clave_banco' }]);
  assert.equal(result.rutinas, 2);
  assert.equal(fx.service.servedCommit(), head);
  assert.equal(await tableCount(), 0);
  assert.equal((await fx.service.project(dev, { project: 'ERP' })).mapa_bd, null, 'sin mapa todavía');
  const audit = await lastAudit();
  assert.equal(audit['tool'], 'importar_bd');
  assert.deepEqual(audit['counts'], { nuevas: 4, cambiadas: 0, obsoletas: 0, sin_cambios: 0 });
  assert.equal(audit['commit'], undefined);
});

test('importar escribe una nota por tabla en un solo commit, auditado con los números, y el vault queda válido', async () => {
  const result = await fx.service.importSchema(ADMIN, { project: 'ERP', model: sampleModel() });
  assert.ok(result.commit);
  assert.equal(result.simulacion, false);
  assert.equal(await subjectOf(result.commit), 'kb(bd): ERP maestra_empresa — nuevas 4, cambiadas 0, obsoletas 0');
  assert.deepEqual(await filesOf(result.commit), [
    'Proyectos/muranov2-erp/BaseDatos/_otras/TBL-ERP-EMPRESAS.md',
    'Proyectos/muranov2-erp/BaseDatos/con_/TBL-ERP-CON_ASIENTOS.md',
    'Proyectos/muranov2-erp/BaseDatos/con_/TBL-ERP-CON_CUENTAS.md',
    'Proyectos/muranov2-erp/BaseDatos/v/TBL-ERP-V_SALDOS.md',
  ]);
  const audit = await lastAudit();
  assert.equal(audit['commit'], result.commit);
  assert.deepEqual(audit['counts'], { nuevas: 4, cambiadas: 0, obsoletas: 0, sin_cambios: 0 });
  assert.deepEqual(audit['ids'], result.nuevas);

  const report = await fx.service.auditVault(ADMIN);
  assert.deepEqual(report.metadatos, []);
  assert.deepEqual(report.enlaces_rotos, []);
  const assets = await fx.service.get(ADMIN, { id: 'TBL-ERP-CON_ASIENTOS' });
  assert.equal(assets.ruta, ASSETS);
  assert.ok(assets.links.out.includes('TBL-ERP-CON_CUENTAS'), 'la clave foránea es un enlace del grafo');
  assert.ok(!JSON.stringify(assets).includes('Sup3rS3creta'));
});

test('importar otra vez la misma estructura no hace commit', async () => {
  const head = fx.service.servedCommit();
  const result = await fx.service.importSchema(ADMIN, { project: 'ERP', model: sampleModel(undefined, '2026-11-30T12:00:00.000Z') });
  assert.equal(result.commit, undefined);
  assert.deepEqual([result.nuevas, result.cambiadas, result.obsoletas, result.sin_cambios], [[], [], [], 4]);
  assert.equal(fx.service.servedCommit(), head);
  assert.deepEqual((await lastAudit())['counts'], { nuevas: 0, cambiadas: 0, obsoletas: 0, sin_cambios: 4 });
});

test('una columna cambiada y una tabla quitada tocan solo esas dos notas; la descripción que escribió el agente queda', async () => {
  const version = (await fx.service.get(ADMIN, { id: 'TBL-ERP-CON_ASIENTOS' })).version;
  await fx.service.update(dev, {
    id: 'TBL-ERP-CON_ASIENTOS',
    expected_version: version,
    operaciones: [{ op: 'replace_section', seccion: 'Descripción', contenido: 'Cabecera de cada asiento; el detalle va en con_asientos_detalle.' }],
  });
  const tables = sampleTables().filter((table) => table.nombre !== 'empresas');
  tables[0]!.columnas[1] = { nombre: 'cuenta_id', tipo: 'bigint(20) unsigned', nulo: false };
  const result = await fx.service.importSchema(ADMIN, { project: 'ERP', model: sampleModel(tables, '2026-12-01T12:00:00.000Z') });
  assert.deepEqual([result.nuevas, result.cambiadas, result.obsoletas, result.sin_cambios], [[], ['TBL-ERP-CON_ASIENTOS'], ['TBL-ERP-EMPRESAS'], 2]);
  assert.deepEqual(await filesOf(result.commit!), [
    'Proyectos/muranov2-erp/BaseDatos/_otras/TBL-ERP-EMPRESAS.md',
    'Proyectos/muranov2-erp/BaseDatos/con_/TBL-ERP-CON_ASIENTOS.md',
  ]);
  const assets = await fx.service.get(ADMIN, { id: 'TBL-ERP-CON_ASIENTOS' });
  assert.equal(getSection(String(assets['body']), 'Descripción'), 'Cabecera de cada asiento; el detalle va en con_asientos_detalle.');
  assert.match(getSection(String(assets['body']), 'Columnas')!, /\| cuenta_id \| bigint\(20\) unsigned \|/);
  assert.equal(assets.frontmatter['verificacion'], 'no-verificable');
  const companies = await fx.service.get(ADMIN, { id: 'TBL-ERP-EMPRESAS' });
  assert.equal(companies.frontmatter['estado'], 'obsoleto');
  const current = await fx.service.list(ADMIN, { tipo: ['tabla'], limit: 100 });
  assert.ok(!current.entries.some((entry) => entry.id === 'TBL-ERP-EMPRESAS'), 'una obsoleta sale de lo vigente');
  assert.equal((await fx.service.project(dev, { project: 'ERP' })).mapa_bd?.tablas, 3, 'y de la cuenta del mapa');
});

test('solo el administrador importa, y un modelo vacío, de otro esquema o con nombres que chocan no escribe nada', async () => {
  const head = fx.service.servedCommit();
  await assert.rejects(fx.service.importSchema(reviewer, { project: 'ERP', model: sampleModel() }), { code: 'FORBIDDEN' });
  await assert.rejects(fx.service.importSchema(ADMIN, { project: 'ERP', model: sampleModel([]) }), {
    code: 'INVALID_ARGUMENT',
    message: /no tiene tablas/,
  });
  await assert.rejects(fx.service.importSchema(ADMIN, { project: 'ERP', model: { ...sampleModel(), esquema: 'otra_empresa' } }), {
    code: 'INVALID_ARGUMENT',
    message: /viene del esquema maestra_empresa y este modelo es de otra_empresa/,
  });
  const tables = sampleTables();
  await assert.rejects(fx.service.importSchema(ADMIN, { project: 'ERP', model: sampleModel([...tables, { ...tables[2]!, nombre: 'Empresas' }]) }), {
    code: 'INVALID_ARGUMENT',
    message: /empresas y Empresas/,
  });
  await assert.rejects(fx.service.importSchema(ADMIN, { project: 'NOEXISTE', model: sampleModel() }), { code: 'NOT_FOUND' });
  // A secret outside the comments (here, in a type) is not cleaned: the whole import stops and says which table.
  const leaking = sampleTables();
  leaking[1]!.columnas[2] = { nombre: 'codigo', tipo: "enum('token=abcdefghijklmnopqrstuvwxyz')", nulo: false };
  await assert.rejects(
    fx.service.importSchema(ADMIN, { project: 'ERP', model: sampleModel(leaking) }),
    (error: Error & { code?: string; details?: unknown }) => {
      assert.equal(error.code, 'VALIDATION_FAILED');
      assert.match(error.message, /no se escribió nada/);
      assert.deepEqual(error.details, {
        problemas: [{ id: 'TBL-ERP-CON_CUENTAS', field: 'contenido', message: 'posible secreto (asignacion_clave_o_token)' }],
      });
      return true;
    },
  );
  assert.equal(fx.service.servedCommit(), head);
  assert.equal((await lastAudit())['result'], 'error');
});

test('una tabla obsoleta que la base vuelve a tener vuelve a estar vigente, en la misma nota', async () => {
  const result = await fx.service.importSchema(ADMIN, { project: 'ERP', model: sampleModel(undefined, '2026-12-02T12:00:00.000Z') });
  assert.deepEqual([result.nuevas, result.cambiadas, result.obsoletas], [[], ['TBL-ERP-CON_ASIENTOS', 'TBL-ERP-EMPRESAS'], []]);
  const companies = await fx.service.get(ADMIN, { id: 'TBL-ERP-EMPRESAS' });
  assert.equal(companies.frontmatter['estado'], 'vigente');
  assert.equal(companies.ruta, 'Proyectos/muranov2-erp/BaseDatos/_otras/TBL-ERP-EMPRESAS.md');
});

test('get_project dice de qué esquema es el mapa, cuántas tablas vigentes tiene y de cuándo es la última extracción que lo cambió', async () => {
  const project = await fx.service.project(dev, { project: 'ERP' });
  assert.deepEqual(project.mapa_bd, { esquema: 'maestra_empresa', tablas: 4, generado_en: isoDate(new Date('2026-12-02T12:00:00.000Z')) });
});

test('una entrada enlaza las tablas que toca, solo del mapa de su proyecto, y el grafo llega a ellas', async () => {
  await fx.service.createProject(ADMIN, {
    codigo: 'MV3',
    nombre: 'murano_v3',
    slug: 'murano-v3',
    descripcion: 'Murano V3 en Node con TypeORM',
    tecnologias: ['Node', 'MySQL'],
    repositorios: ['https://gitlab.viamatica.com/murano3/murano-v3.git'],
  });
  await fx.service.importSchema(ADMIN, { project: 'MV3', model: sampleModel() });

  const created = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Los asientos se cuadran por cuenta contable',
    secciones: { Descripción: 'El debe y el haber de cada asiento suman cero por cuenta.' },
    tablas: ['TBL-ERP-CON_ASIENTOS'],
  });
  const read = () => fx.service.get(dev, { id: created.id });
  assert.deepEqual((await read()).frontmatter['tablas'], ['[[TBL-ERP-CON_ASIENTOS|Tabla con_asientos]]']);
  const relate = async (destino_id: string) =>
    fx.service.update(dev, { id: created.id, expected_version: (await read()).version, operaciones: [{ op: 'add_relation', campo: 'tablas', destino_id }] });
  await relate('TBL-ERP-CON_CUENTAS');
  assert.deepEqual((await read()).frontmatter['tablas'], ['[[TBL-ERP-CON_ASIENTOS|Tabla con_asientos]]', '[[TBL-ERP-CON_CUENTAS|Tabla con_cuentas]]']);
  const related = await fx.service.related(dev, { id: created.id, depth: 1 });
  assert.ok(related.nodes.some((node) => node.id === 'TBL-ERP-CON_CUENTAS'));
  assert.ok((await fx.service.get(dev, { id: 'TBL-ERP-CON_ASIENTOS' })).links.in.includes(created.id), 'la tabla sabe quién la nombra');

  const notMapped = { code: 'INVALID_ARGUMENT', message: /no es una tabla del mapa de la base de datos del proyecto ERP/ };
  await assert.rejects(relate('PRY-ERP'), notMapped);
  await assert.rejects(relate('TBL-MV3-CON_ASIENTOS'), notMapped, 'una tabla de otro proyecto');
  await assert.rejects(
    fx.service.update(dev, {
      id: created.id,
      expected_version: (await read()).version,
      operaciones: [{ op: 'set_field', campo: 'tablas', valor: ['[[TBL-MV3-EMPRESAS]]'] }],
    }),
    notMapped,
    'set_field comprueba lo mismo',
  );
  await assert.rejects(
    fx.service.create(dev, {
      project: 'ERP',
      tipo: 'decision',
      titulo: 'Todas las tablas nuevas en InnoDB',
      estado: 'propuesta',
      tablas: ['TBL-ERP-EMPRESAS'],
    }),
    { code: 'INVALID_ARGUMENT', message: /Las entradas de tipo decision no enlazan tablas/ },
  );
});

/** The same database under another name, as a newer copy of it: its own foreign keys point to the new name. */
function copyOf(model: SchemaModel, schema: string): SchemaModel {
  const tablas = model.tablas.map((table) => ({
    ...table,
    claves_foraneas: table.claves_foraneas.map((key) => (key.esquema_destino === model.esquema ? { ...key, esquema_destino: schema } : key)),
  }));
  return { ...model, esquema: schema, tablas };
}

test('una copia más nueva de la base con otro nombre pasa el mapa a su esquema solo si se dice cuál reemplaza; la tabla que falta queda obsoleta con el suyo', async () => {
  const copy = copyOf(
    sampleModel(
      sampleTables().filter((table) => table.nombre !== 'empresas'),
      '2026-12-20T12:00:00.000Z',
    ),
    'maestra_empresa_20dic',
  );
  const head = fx.service.servedCommit();
  await assert.rejects(fx.service.importSchema(ADMIN, { project: 'MV3', model: copy }), {
    code: 'INVALID_ARGUMENT',
    message:
      /^El mapa de MV3 viene del esquema maestra_empresa y este modelo es de maestra_empresa_20dic: .*copia más nueva de la misma base, impórtelo con --reemplazar-esquema maestra_empresa$/,
  });
  await assert.rejects(fx.service.importSchema(ADMIN, { project: 'MV3', model: copy, replaces: 'otra_empresa' }), {
    code: 'INVALID_ARGUMENT',
    message: /viene del esquema maestra_empresa, no de otra_empresa: no se reemplazó nada/,
  });
  await assert.rejects(fx.service.importSchema(ADMIN, { project: 'MV3', model: copy, replaces: 'maestra_empresa_20dic' }), {
    code: 'INVALID_ARGUMENT',
    message: /El modelo ya es del esquema maestra_empresa_20dic/,
  });
  await assert.rejects(fx.service.importSchema(ADMIN, { project: 'ERP', model: sampleModel(), replaces: 'otra_empresa' }), {
    code: 'INVALID_ARGUMENT',
    message: /El mapa de ERP no viene del esquema otra_empresa: no hay nada que reemplazar/,
  });
  assert.equal(fx.service.servedCommit(), head);

  const simulated = await fx.service.importSchema(ADMIN, { project: 'MV3', model: copy, replaces: 'maestra_empresa', dryRun: true });
  assert.equal(simulated.reemplaza, 'maestra_empresa');
  assert.deepEqual([simulated.cambiadas, simulated.obsoletas], [['TBL-MV3-CON_ASIENTOS', 'TBL-MV3-CON_CUENTAS', 'TBL-MV3-V_SALDOS'], ['TBL-MV3-EMPRESAS']]);
  assert.equal(fx.service.servedCommit(), head, 'la simulación no escribe');

  const result = await fx.service.importSchema(ADMIN, { project: 'MV3', model: copy, replaces: 'maestra_empresa' });
  assert.equal(await subjectOf(result.commit!), 'kb(bd): MV3 maestra_empresa_20dic (reemplaza maestra_empresa) — nuevas 0, cambiadas 3, obsoletas 1');
  for (const id of result.cambiadas) assert.equal((await fx.service.get(ADMIN, { id })).frontmatter['esquema'], 'maestra_empresa_20dic', id);
  const assets = await fx.service.get(ADMIN, { id: 'TBL-MV3-CON_ASIENTOS' });
  assert.match(getSection(String(assets['body']), 'Relaciones')!, /[[TBL-MV3-CON_CUENTAS|con_cuentas]]/, 'sus claves siguen enlazando las tablas del mapa');
  const gone = await fx.service.get(ADMIN, { id: 'TBL-MV3-EMPRESAS' });
  assert.deepEqual([gone.frontmatter['estado'], gone.frontmatter['esquema']], ['obsoleto', 'maestra_empresa']);
  assert.equal((await fx.service.project(dev, { project: 'MV3' })).mapa_bd?.esquema, 'maestra_empresa_20dic');
  assert.equal(
    (await fx.service.importSchema(ADMIN, { project: 'MV3', model: copy })).commit,
    undefined,
    'la obsoleta con el esquema viejo no frena la siguiente',
  );

  const back = await fx.service.importSchema(ADMIN, {
    project: 'MV3',
    model: copyOf(sampleModel(undefined, '2026-12-21T12:00:00.000Z'), 'maestra_empresa_20dic'),
  });
  assert.deepEqual(back.cambiadas, ['TBL-MV3-EMPRESAS']);
  const revived = await fx.service.get(ADMIN, { id: 'TBL-MV3-EMPRESAS' });
  assert.deepEqual(
    [revived.frontmatter['estado'], revived.frontmatter['esquema']],
    ['vigente', 'maestra_empresa_20dic'],
    'si vuelve, vuelve con el esquema nuevo',
  );
});

test('la búsqueda encuentra una tabla por su esquema, su prefijo o una de sus columnas', () => {
  const frontmatter = {
    id: 'TBL-ERP-T1',
    tipo: 'tabla',
    titulo: 'Saldos por cliente',
    aliases: ['t1'],
    proyecto: '[[PRY-ERP]]',
    nombre: 't1',
    esquema: 'maestra_empresa',
    prefijo: 'cxc',
    // Nothing the title, the ID or the alias say: only the frontmatter can find it.
    columnas: ['fecha_vencimiento'],
  };
  const index = new KnowledgeIndex();
  index.rebuild([toEntry('Proyectos/muranov2-erp/BaseDatos/_otras/TBL-ERP-T1.md', serializeNote(frontmatter, '# Saldos por cliente'))]);
  for (const query of ['maestra_empresa', 'cxc', 'fecha_vencimiento']) {
    assert.deepEqual(
      index.query(query, {}).map((hit) => hit.entry.id),
      ['TBL-ERP-T1'],
      query,
    );
  }
});

const mapa = (id: string) => `TBL-MAPA-${id}`;

test('Proyecto → Base de datos (SC-2026-030): el resumen, las tablas nombradas primero con sus filtros, la simulación igual a la importación con las descripciones que conserva, y el indicador', async () => {
  await fx.service.createProject(ADMIN, {
    codigo: 'MAPA',
    nombre: 'mapa_bd',
    slug: 'mapa-bd',
    descripcion: 'Proyecto de prueba del mapa de la base de datos',
    tecnologias: ['MySQL'],
    repositorios: ['https://gitlab.viamatica.com/pruebas/mapa-bd.git'],
  });
  assert.deepEqual(await fx.service.databaseSummary(reviewer, { project: 'MAPA' }), {
    proyecto: 'MAPA',
    esquema: null,
    generado_en: null,
    importado_en: null,
    tablas: 0,
    con_descripcion: 0,
    nombradas: 0,
  });
  await fx.service.importSchema(ADMIN, { project: 'MAPA', model: sampleModel() });

  // A reviewer describes one table; an entry names another. The foreign key between two tables does not count.
  const describe = async (id: string, text: string) =>
    fx.service.update(reviewer, {
      id,
      expected_version: (await fx.service.get(ADMIN, { id })).version,
      operaciones: [{ op: 'replace_section', seccion: 'Descripción', contenido: text }],
    });
  await describe(mapa('CON_CUENTAS'), 'El plan de cuentas de la empresa.');
  await fx.service.create(dev, {
    project: 'MAPA',
    tipo: 'conocimiento',
    titulo: 'Cada empresa se da de alta una sola vez',
    secciones: { Descripción: 'El alta de una empresa crea su plan de cuentas.' },
    tablas: [mapa('EMPRESAS')],
  });
  assert.deepEqual(await fx.service.databaseSummary(reviewer, { project: 'MAPA' }), {
    proyecto: 'MAPA',
    esquema: 'maestra_empresa',
    generado_en: isoDate(new Date('2026-11-17T15:00:00.000Z')),
    // The day of the import itself (SC-2026-067), as the server's clock says.
    importado_en: isoDate(fx.service.now()),
    tablas: 4,
    con_descripcion: 1,
    nombradas: 1,
  });

  const list = (input: { q?: string; prefijo?: string; sin_descripcion?: boolean; limit?: number }) =>
    fx.service.listDatabaseTables(reviewer, { project: 'MAPA', limit: 50, ...input });
  const all = await list({});
  assert.deepEqual(
    all.tablas.map((table) => [table.nombre, table.nombrada_por, table.descripcion]),
    [
      ['empresas', 1, false],
      ['con_asientos', 0, false],
      ['con_cuentas', 0, true],
      ['v_saldos', 0, false],
    ],
    'primero la que una entrada nombra, aunque por nombre fuera después; la clave foránea entre dos tablas no cuenta',
  );
  assert.deepEqual(all.tablas[0], {
    id: mapa('EMPRESAS'),
    nombre: 'empresas',
    clase: 'tabla',
    prefijo: '',
    columnas: 2,
    descripcion: false,
    nombrada_por: 1,
  });
  assert.deepEqual(all.prefijos, [
    { prefijo: 'con', tablas: 2 },
    { prefijo: 'v', tablas: 1 },
  ]);
  assert.deepEqual(
    (await list({ prefijo: 'con' })).tablas.map((table) => table.nombre),
    ['con_asientos', 'con_cuentas'],
  );
  assert.deepEqual(
    (await list({ sin_descripcion: true })).tablas.map((table) => table.nombre),
    ['empresas', 'con_asientos', 'v_saldos'],
  );
  assert.deepEqual(
    (await list({ q: 'CUENTAS' })).tablas.map((table) => table.nombre),
    ['con_cuentas'],
  );
  assert.deepEqual([(await list({ limit: 2 })).next_cursor, (await list({ limit: 2 })).total], ['2', 4]);

  // Two tables change and the view leaves the database: the described one keeps its description, and the simulation
  // said so before; the obsolete one leaves the counts.
  const tables = sampleTables().filter((table) => table.nombre !== 'v_saldos');
  tables.find((table) => table.nombre === 'con_asientos')!.columnas.push({ nombre: 'observacion', tipo: 'varchar(100)', nulo: true });
  tables.find((table) => table.nombre === 'con_cuentas')!.columnas.push({ nombre: 'nivel', tipo: 'int(10)', nulo: true });
  const model = sampleModel(tables, '2026-12-05T12:00:00.000Z');
  const head = fx.service.servedCommit();
  const { simulacion: simulated, commit: none, ...seen } = await fx.service.importSchema(ADMIN, { project: 'MAPA', model, dryRun: true });
  assert.deepEqual([simulated, none, fx.service.servedCommit()], [true, undefined, head], 'la simulación no escribe');
  const { simulacion, commit, ...done } = await fx.service.importSchema(ADMIN, { project: 'MAPA', model });
  assert.deepEqual(done, seen, 'lo que se importó es lo que mostró la simulación');
  assert.deepEqual([simulacion, Boolean(commit)], [false, true]);
  assert.deepEqual([done.cambiadas, done.obsoletas, done.descripciones_conservadas], [[mapa('CON_ASIENTOS'), mapa('CON_CUENTAS')], [mapa('V_SALDOS')], 1]);
  assert.deepEqual([(await fx.service.databaseSummary(reviewer, { project: 'MAPA' })).tablas, (await list({})).total], [3, 3]);
  assert.equal(getSection(String((await fx.service.get(ADMIN, { id: mapa('CON_CUENTAS') }))['body']), 'Descripción'), 'El plan de cuentas de la empresa.');

  const coverage = (await fx.service.indicators(ADMIN, { project: 'MAPA' })).actual.cobertura;
  assert.deepEqual(coverage.tablas_con_descripcion, { descritas: 1, tablas: 3 });
});

test('importar el mapa desde el panel pide la sesión confirmada con el segundo factor; simular no (SC-2026-030)', async () => {
  const service = await openService(fx, { accounts: new MemoryAccounts(() => true) });
  const fromPanel = { ...ADMIN, client: 'panel', session: 'sin-confirmar' };
  const tables = sampleTables();
  tables.find((table) => table.nombre === 'empresas')!.columnas.push({ nombre: 'ruc', tipo: 'varchar(13)', nulo: true });
  const model = sampleModel(tables, '2026-12-06T12:00:00.000Z');
  const head = fx.service.servedCommit();
  assert.ok((await service.importSchema(fromPanel, { project: 'MAPA', model, dryRun: true })).cambiadas.includes(mapa('EMPRESAS')));
  await assert.rejects(service.importSchema(fromPanel, { project: 'MAPA', model }), { code: 'CONFIRMATION_REQUIRED' });
  assert.equal(fx.service.servedCommit(), head);
});
