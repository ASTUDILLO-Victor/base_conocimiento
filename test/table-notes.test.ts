import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isoDate } from '../src/knowledge/ids.ts';
import { extractLinks, getSection, parseNote, replaceSection, serializeNote } from '../src/knowledge/note.ts';
import { validateNote } from '../src/knowledge/validation.ts';
import { idCollisions, OMITTED_COMMENT, planTableNotes, tableId, type StoredTable, type TableNotesPlan } from '../src/schema-map/table-notes.ts';
import { sampleModel, sampleTables } from './schema-models.ts';

const BASE = { projectCode: 'MV3', projectSlug: 'murano-v3', today: '2026-11-18', author: '[[USR-admin]]' };
const EXTRACTED = isoDate(new Date(sampleModel().extraido_en));

/** The notes of a plan as the vault would keep them: written and read back. */
function stored(plan: TableNotesPlan, previous: ReadonlyMap<string, StoredTable> = new Map()): Map<string, StoredTable> {
  const notes = new Map(previous);
  for (const change of plan.changes) {
    notes.set(change.id, { path: change.path, note: parseNote(serializeNote(change.note.frontmatter, change.note.body)) });
  }
  return notes;
}

function noteOf(plan: TableNotesPlan, id: string) {
  const change = plan.changes.find((candidate) => candidate.id === id);
  assert.ok(change, `${id} en el plan`);
  return change;
}

test('el ID de una tabla es su nombre en mayúsculas ASCII, y dos nombres que darían la misma nota se informan', () => {
  assert.equal(tableId('MV3', 'con_asientos'), 'TBL-MV3-CON_ASIENTOS');
  assert.equal(tableId('MV3', 'Año-2024 x'), 'TBL-MV3-ANO_2024_X');
  const tables = sampleTables();
  const model = sampleModel([...tables, { ...tables[2]!, nombre: 'Empresas' }, { ...tables[2]!, nombre: 'a-b' }, { ...tables[2]!, nombre: 'a_b' }]);
  assert.deepEqual(idCollisions('MV3', model), [
    ['empresas', 'Empresas'],
    ['a-b', 'a_b'],
  ]);
  assert.deepEqual(idCollisions('MV3', sampleModel()), []);
});

test('cada tabla da una nota válida, con sus columnas, índices y relaciones, y sin el comentario que parece un secreto', () => {
  const plan = planTableNotes({ ...BASE, model: sampleModel(), existing: new Map() });
  assert.deepEqual(
    plan.changes.map((change) => [change.kind, change.path]),
    [
      ['nueva', 'Proyectos/murano-v3/BaseDatos/con_/TBL-MV3-CON_ASIENTOS.md'],
      ['nueva', 'Proyectos/murano-v3/BaseDatos/con_/TBL-MV3-CON_CUENTAS.md'],
      ['nueva', 'Proyectos/murano-v3/BaseDatos/_otras/TBL-MV3-EMPRESAS.md'],
      ['nueva', 'Proyectos/murano-v3/BaseDatos/v/TBL-MV3-V_SALDOS.md'],
    ],
  );
  assert.equal(plan.unchanged, 0);
  assert.deepEqual(plan.omitted, [{ tabla: 'con_asientos', columna: 'clave_banco' }]);
  for (const change of plan.changes) {
    assert.deepEqual(validateNote({ path: change.path, ...change.note, maxBodyBytes: 200 * 1024 }), [], change.id);
  }

  const { frontmatter, body } = noteOf(plan, 'TBL-MV3-CON_ASIENTOS').note;
  assert.deepEqual(frontmatter, {
    id: 'TBL-MV3-CON_ASIENTOS',
    tipo: 'tabla',
    titulo: 'Tabla con_asientos',
    aliases: ['con_asientos'],
    proyecto: '[[PRY-MV3]]',
    estado: 'vigente',
    origen: 'codigo',
    verificacion: 'no-verificable',
    confidencialidad: 'interna',
    creado: '2026-11-18',
    actualizado: '2026-11-18',
    creado_por: '[[USR-admin]]',
    actualizado_por: '[[USR-admin]]',
    nombre: 'con_asientos',
    esquema: 'maestra_empresa',
    clase: 'tabla',
    motor: 'InnoDB',
    prefijo: 'con',
    comentario: 'Cabecera de los asientos contables',
    columnas: ['id', 'cuenta_id', 'moneda', 'lote_id', 'glosa', 'clave_banco'],
    claves_primarias: ['id'],
    claves_foraneas: ['[[TBL-MV3-CON_CUENTAS]]'],
    generado_en: EXTRACTED,
  });
  assert.equal(
    getSection(body, 'Columnas'),
    [
      '| Columna | Tipo | Nulo | Clave | Extra | Comentario |',
      '|---|---|---|---|---|---|',
      '| id | int(10) unsigned | no | PK | auto_increment |  |',
      '| cuenta_id | int(10) unsigned | no | FK |  |  |',
      '| moneda | char(3) | no | FK |  |  |',
      '| lote_id | int(10) unsigned | sí | FK |  |  |',
      '| glosa | varchar(200) | sí |  |  | Texto libre \\| ver \\[\\[MOD-MV3-CON\\]\\] segunda línea |',
      `| clave_banco | varchar(64) | sí |  |  | ${OMITTED_COMMENT} |`,
    ].join('\n'),
  );
  assert.equal(getSection(body, 'Índices'), '- Clave primaria: `id`\n- `idx_cuenta`: `cuenta_id`');
  assert.equal(
    getSection(body, 'Relaciones'),
    [
      '- `fk_asiento_cuenta`: `cuenta_id` → [[TBL-MV3-CON_CUENTAS|con_cuentas]] (`id`); al borrar CASCADE, al actualizar RESTRICT',
      '- `fk_asiento_moneda`: `moneda` → `catalogos.monedas` (`codigo`), de otro esquema; al borrar RESTRICT, al actualizar RESTRICT',
      '- `fk_asiento_lote`: `lote_id` → `con_lotes` (`id`), que no está en el mapa; al borrar RESTRICT, al actualizar RESTRICT',
    ].join('\n'),
  );
  assert.equal(getSection(body, 'Descripción'), '_Pendiente._', 'la escriben las personas y los agentes');
  assert.deepEqual(extractLinks(body), ['TBL-MV3-CON_CUENTAS'], 'un [[…]] de un comentario no es un enlace');
  assert.ok(!serializeNote(frontmatter, body).includes('Sup3rS3creta'));

  const accounts = noteOf(plan, 'TBL-MV3-CON_CUENTAS').note;
  assert.deepEqual(accounts.frontmatter['claves_foraneas'], ['[[TBL-MV3-CON_CUENTAS]]'], 'la clave a la misma tabla también es una relación');
  assert.ok(!('comentario' in accounts.frontmatter));
  assert.equal(getSection(accounts.body, 'Índices'), '- Clave primaria: `id`\n- `uq_codigo` (único): `codigo`');
  assert.ok(!('prefijo' in noteOf(plan, 'TBL-MV3-EMPRESAS').note.frontmatter), 'sin prefijo');

  const view = noteOf(plan, 'TBL-MV3-V_SALDOS').note;
  assert.equal(view.frontmatter['titulo'], 'Vista v_saldos');
  assert.equal(view.frontmatter['clase'], 'vista');
  assert.ok(!('motor' in view.frontmatter));
  assert.equal(getSection(view.body, 'Índices'), 'Sin índices.');
  assert.equal(getSection(view.body, 'Relaciones'), 'Sin claves foráneas.');
});

test('un comentario de la tabla que parece un secreto también se omite y se informa sin columna', () => {
  const [first, ...rest] = sampleTables();
  const plan = planTableNotes({ ...BASE, model: sampleModel([{ ...first!, comentario: 'token: abcdefghijklmnopqrstuvwxyz' }, ...rest]), existing: new Map() });
  assert.deepEqual(plan.omitted, [{ tabla: 'con_asientos' }, { tabla: 'con_asientos', columna: 'clave_banco' }]);
  assert.equal(noteOf(plan, 'TBL-MV3-CON_ASIENTOS').note.frontmatter['comentario'], OMITTED_COMMENT);
});

test('reimportar la misma estructura no cambia nada, aunque la extracción y el día sean otros', () => {
  const first = stored(planTableNotes({ ...BASE, model: sampleModel(), existing: new Map() }));
  const again = planTableNotes({ ...BASE, today: '2026-12-01', model: sampleModel(undefined, '2026-11-30T12:00:00.000Z'), existing: first });
  assert.deepEqual(again.changes, []);
  assert.equal(again.unchanged, 4);
});

test('una columna nueva reescribe solo lo generado de su tabla; lo que escribieron las personas queda', () => {
  const first = stored(planTableNotes({ ...BASE, model: sampleModel(), existing: new Map() }));
  // What an agent and a person add to the note of con_cuentas.
  const id = 'TBL-MV3-CON_CUENTAS';
  const accounts = first.get(id)!;
  let body = replaceSection(accounts.note.body, 'Descripción', 'Plan de cuentas; `padre_id` arma el árbol.');
  body = replaceSection(body, 'Notas', 'La llena el asistente de apertura.');
  body = `${body.trim()}\n\n## Consultas útiles\n\nSELECT * FROM con_cuentas WHERE padre_id IS NULL;\n`;
  const edited = { ...accounts.note.frontmatter, aliases: ['con_cuentas', 'plan de cuentas'], tags: ['contabilidad'], relacionados: ['[[MOD-MV3-CON]]'] };
  first.set(id, { path: accounts.path, note: { frontmatter: edited, body } });

  const tables = sampleTables();
  tables[1]!.columnas.push({ nombre: 'nivel', tipo: 'tinyint(3) unsigned', nulo: false, comentario: 'Profundidad en el árbol' });
  // And the comment of another table was removed in the database: the note loses it too.
  delete tables[0]!.comentario;
  const plan = planTableNotes({ ...BASE, today: '2026-12-01', model: sampleModel(tables, '2026-11-30T12:00:00.000Z'), existing: first });
  assert.deepEqual(
    plan.changes.map((change) => [change.kind, change.id]),
    [
      ['cambiada', 'TBL-MV3-CON_ASIENTOS'],
      ['cambiada', id],
    ],
  );
  assert.equal(plan.unchanged, 2);
  assert.ok(!('comentario' in noteOf(plan, 'TBL-MV3-CON_ASIENTOS').note.frontmatter));
  const { frontmatter, body: regenerated } = noteOf(plan, id).note;
  assert.deepEqual(frontmatter['columnas'], ['id', 'padre_id', 'codigo', 'nivel']);
  assert.equal(frontmatter['generado_en'], isoDate(new Date('2026-11-30T12:00:00.000Z')));
  assert.equal(frontmatter['actualizado'], '2026-12-01');
  assert.equal(frontmatter['creado'], '2026-11-18');
  assert.deepEqual(frontmatter['aliases'], ['con_cuentas', 'plan de cuentas']);
  assert.deepEqual(frontmatter['tags'], ['contabilidad']);
  assert.deepEqual(frontmatter['relacionados'], ['[[MOD-MV3-CON]]']);
  assert.equal(getSection(regenerated, 'Descripción'), 'Plan de cuentas; `padre_id` arma el árbol.');
  assert.equal(getSection(regenerated, 'Notas'), 'La llena el asistente de apertura.');
  assert.equal(getSection(regenerated, 'Consultas útiles'), 'SELECT * FROM con_cuentas WHERE padre_id IS NULL;');
  assert.equal(getSection(regenerated, 'Columnas')!.split('\n').at(-1), '| nivel | tinyint(3) unsigned | no |  |  | Profundidad en el árbol |');
  assert.deepEqual(
    [...regenerated.matchAll(/^## (.+)$/gm)].map((match) => match[1]),
    ['Descripción', 'Columnas', 'Índices', 'Relaciones', 'Notas', 'Consultas útiles'],
  );
});

test('una tabla que ya no está queda obsoleta, nunca se borra; si vuelve, vuelve a estar vigente', () => {
  const first = stored(planTableNotes({ ...BASE, model: sampleModel(), existing: new Map() }));
  const withoutCompanies = sampleTables().filter((table) => table.nombre !== 'empresas');
  const gone = planTableNotes({ ...BASE, today: '2026-12-01', model: sampleModel(withoutCompanies), existing: first });
  assert.deepEqual(
    gone.changes.map((change) => [change.kind, change.id]),
    [['obsoleta', 'TBL-MV3-EMPRESAS']],
  );
  const retired = gone.changes[0]!.note;
  assert.equal(retired.frontmatter['estado'], 'obsoleto');
  assert.equal(retired.frontmatter['actualizado'], '2026-12-01');
  assert.equal(retired.body, first.get('TBL-MV3-EMPRESAS')!.note.body, 'lo demás queda como estaba');

  const afterGone = stored(gone, first);
  assert.deepEqual(planTableNotes({ ...BASE, model: sampleModel(withoutCompanies), existing: afterGone }).changes, [], 'una obsoleta no se vuelve a tocar');
  const back = planTableNotes({ ...BASE, today: '2026-12-02', model: sampleModel(), existing: afterGone });
  assert.deepEqual(
    back.changes.map((change) => [change.kind, change.id, change.note.frontmatter['estado']]),
    [['cambiada', 'TBL-MV3-EMPRESAS', 'vigente']],
  );

  // A table the administrator archived stays archived, whether the database still has it or not.
  const archived = new Map(first);
  const companies = first.get('TBL-MV3-EMPRESAS')!;
  archived.set('TBL-MV3-EMPRESAS', { ...companies, note: { ...companies.note, frontmatter: { ...companies.note.frontmatter, estado: 'archivado' } } });
  assert.deepEqual(planTableNotes({ ...BASE, model: sampleModel(withoutCompanies), existing: archived }).changes, []);
  assert.deepEqual(planTableNotes({ ...BASE, model: sampleModel(), existing: archived }).changes, []);
});
