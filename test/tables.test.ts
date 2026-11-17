import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { isValidId, typeFromId } from '../src/knowledge/ids.ts';
import { folderFor } from '../src/knowledge/layout.ts';
import { tableGroup } from '../src/knowledge/tables.ts';
import { serializeNote } from '../src/knowledge/note.ts';
import { buildBody } from '../src/knowledge/templates.ts';
import { AGENT_CREATABLE_TYPES, VERIFIABLE_TYPES } from '../src/knowledge/types.ts';
import { validateFrontmatter } from '../src/knowledge/validation.ts';
import { ADMIN, actor, createFixture, type Fixture } from './helpers.ts';

const dev = actor('dev1', 'contribuidor', 'all', true);

/** A table of the map of the database as `kb bd importar` writes it (ADR-024). */
function tableNote(name: string, extra: Record<string, unknown> = {}) {
  const id = `TBL-ERP-${name.toUpperCase()}`;
  return {
    id,
    tipo: 'tabla',
    titulo: `Tabla ${name}`,
    aliases: [name],
    proyecto: '[[PRY-ERP]]',
    estado: 'vigente',
    origen: 'codigo',
    verificacion: 'no-verificable',
    confidencialidad: 'interna',
    creado: '2026-11-17',
    actualizado: '2026-11-17',
    creado_por: '[[USR-admin]]',
    actualizado_por: '[[USR-admin]]',
    nombre: name,
    esquema: 'maestra_empresa',
    clase: 'tabla',
    motor: 'InnoDB',
    prefijo: name.split('_')[0],
    columnas: ['id', 'cuenta_id', 'valor'],
    claves_primarias: ['id'],
    claves_foraneas: ['[[TBL-ERP-CON_CUENTAS]]'],
    generado_en: '2026-11-17',
    ...extra,
  };
}

test('una tabla de la base de datos tiene su ID, su carpeta por prefijo y sus secciones', () => {
  assert.ok(isValidId('TBL-MV3-CON_ASIENTOS_DETALLE'));
  assert.ok(isValidId('TBL-MV3-X'), 'un nombre de una letra');
  assert.ok(!isValidId('TBL-MV3-con_asientos'), 'el nombre va en mayúsculas');
  assert.ok(!isValidId(`TBL-MV3-${'A'.repeat(65)}`), 'MySQL no admite nombres de más de 64');
  assert.ok(!isValidId('MOD-MV3-CON_X'), 'el guion bajo es solo de las tablas');
  assert.equal(typeFromId('TBL-MV3-CON_ASIENTOS'), 'tabla');
  assert.equal(folderFor({ type: 'tabla', projectSlug: 'murano-v3', tableGroup: tableGroup('seg_usuarios') }), 'Proyectos/murano-v3/BaseDatos/seg');
  assert.equal(folderFor({ type: 'tabla', projectSlug: 'murano-v3' }), 'Proyectos/murano-v3/BaseDatos/_otras');
  assert.equal(tableGroup('Inv_Bodegas'), 'inv');
  assert.equal(tableGroup('empresas'), '_otras', 'sin prefijo');
  assert.equal(tableGroup('_tmp'), '_otras', 'sin nada antes del guion bajo');
  assert.equal(tableGroup('ñ_x'), '_otras', 'sin letras ASCII');
  assert.equal(tableGroup('cta$x_saldos'), 'cta-x');
  // Windows cannot open a folder named after a device: `con_asientos` is a real table of the accounting prefix.
  for (const device of ['con', 'CON', 'prn', 'aux', 'nul', 'com1', 'lpt9']) assert.equal(tableGroup(`${device}_x`), `${device.toLowerCase()}_`, device);
  assert.equal(tableGroup('cont_x'), 'cont');
  assert.equal(tableGroup('com_x'), 'com', 'com sin número no está reservado');
  assert.deepEqual(
    [...buildBody('tabla', 'Tabla con_asientos').matchAll(/^## (.+)$/gm)].map((match) => match[1]),
    ['Descripción', 'Columnas', 'Índices', 'Relaciones', 'Notas'],
  );
});

test('las tablas no entran en la cola de verificación y el agente no las crea', () => {
  assert.ok(!VERIFIABLE_TYPES.includes('tabla'));
  assert.ok(VERIFIABLE_TYPES.includes('fix'), 'el resto sigue en la cola');
  assert.ok(!(AGENT_CREATABLE_TYPES as readonly string[]).includes('tabla'));
});

test('el esquema acepta una tabla como la escribe la importación y rechaza la que no tiene su forma', () => {
  const fields = (extra: Record<string, unknown>) => validateFrontmatter(tableNote('con_asientos', extra)).map((issue) => issue.field);
  assert.deepEqual(validateFrontmatter(tableNote('con_asientos')), []);
  assert.deepEqual(fields({ clase: 'vista', motor: undefined }), [], 'una vista no tiene motor');
  assert.deepEqual(fields({ clase: 'procedimiento' }), ['clase']);
  assert.deepEqual(fields({ claves_foraneas: ['TBL-ERP-CON_CUENTAS'] }), ['claves_foraneas.0'], 'las claves foráneas son enlaces');
  assert.deepEqual(fields({ generado_en: '17/11/2026' }), ['generado_en']);
  assert.deepEqual(fields({ id: 'TBL-ERP-con_asientos' }), ['id']);
  const { columnas: _columns, ...withoutColumns } = tableNote('con_asientos');
  assert.deepEqual(validateFrontmatter(withoutColumns), [{ field: 'columnas', message: 'campo obligatorio ausente' }]);
});

let fx: Fixture;
const ID = 'TBL-ERP-CON_ASIENTOS';

before(async () => {
  fx = await createFixture();
  const frontmatter = tableNote('con_asientos');
  const body = buildBody('tabla', 'Tabla con_asientos', {
    Columnas: '| Columna | Tipo |\n|---|---|\n| id | int |',
    Relaciones: '- `cuenta_id` → [[TBL-ERP-CON_CUENTAS]]',
  });
  const folder = path.join(fx.config.vaultDir, ...folderFor({ type: 'tabla', projectSlug: 'muranov2-erp', tableGroup: tableGroup('con_asientos') }).split('/'));
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, `${ID}.md`), serializeNote(frontmatter, body), 'utf8');
  const accounts = { ...tableNote('con_cuentas'), claves_foraneas: [] };
  await writeFile(path.join(folder, 'TBL-ERP-CON_CUENTAS.md'), serializeNote(accounts, buildBody('tabla', 'Tabla con_cuentas')), 'utf8');
  await fx.service.syncManualChanges();
});

after(() => fx.cleanup());

const versionOf = async (id: string) => (await fx.service.get(ADMIN, { id })).version;

test('kb validar da por buena una tabla, la relación por clave foránea llega a la otra tabla y no suma pendientes', async () => {
  const report = await fx.service.auditVault(ADMIN);
  assert.deepEqual(report.metadatos, []);
  assert.deepEqual(report.enlaces_rotos, []);
  assert.deepEqual(report.problemas_de_carga, []);
  const pending = (await fx.service.list(ADMIN, { verificacion: 'pendiente', incluir_inactivas: true, limit: 1000 })).entries;
  assert.equal(report.pendientes_de_verificacion, pending.filter((entry) => VERIFIABLE_TYPES.includes(entry.tipo)).length);
  const entry = await fx.service.get(ADMIN, { id: ID });
  assert.ok(entry.links.out.includes('TBL-ERP-CON_CUENTAS'), 'la clave foránea es un enlace del grafo');
  assert.deepEqual((await fx.service.get(ADMIN, { id: 'TBL-ERP-CON_CUENTAS' })).links.in, [ID]);
  assert.ok((await fx.service.list(ADMIN, { tipo: ['tabla'], limit: 10 })).entries.length === 2);
});

test('el agente completa la descripción y las notas de una tabla, pero no lo que escribe la importación', async () => {
  const update = async (operation: object) => fx.service.update(dev, { id: ID, expected_version: await versionOf(ID), operaciones: [operation] as never });
  await update({ op: 'replace_section', seccion: 'Descripción', contenido: 'Cabecera de los asientos contables.' });
  await update({ op: 'append_section', seccion: 'Notas', contenido: 'La escribe el cierre de caja.' });
  await update({ op: 'set_field', campo: 'tags', valor: ['contabilidad'] });
  const refused = { code: 'INVALID_ARGUMENT', message: /kb bd importar/ };
  await assert.rejects(update({ op: 'replace_section', seccion: 'Columnas', contenido: '| x |' }), refused);
  await assert.rejects(update({ op: 'append_section', seccion: 'indices', contenido: 'otro' }), refused, 'sin importar tildes ni mayúsculas');
  await assert.rejects(update({ op: 'set_field', campo: 'columnas', valor: ['otra'] }), refused);
  await assert.rejects(update({ op: 'set_field', campo: 'claves_foraneas', valor: null }), refused);
  await assert.rejects(update({ op: 'replace_section', seccion: 'Relaciones', contenido: 'nada' }), refused);

  const entry = await fx.service.get(ADMIN, { id: ID });
  assert.match(String(entry['body']), /Cabecera de los asientos contables\./);
  assert.match(String(entry['body']), /\| id \| int \|/, 'las columnas siguen como las escribió la importación');
  assert.equal(entry.frontmatter['verificacion'], 'no-verificable', 'lo que completa el agente no la manda a la cola');
});
