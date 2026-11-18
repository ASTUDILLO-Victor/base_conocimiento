import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseSchemaModel } from '../src/schema-map/model.ts';
import { assembleModel, writePrivileges, type SchemaRows } from '../src/schema-map/mysql-schema.ts';

const NOW = new Date('2026-11-17T15:00:00.000Z');
const ABOUT = { schema: 'maestra_empresa', version: '5.7.27-log', routines: 3, now: NOW };

/** Rows as `information_schema` gives them: in no particular order, numbers sometimes as text. */
const rows: SchemaRows = {
  tables: [
    { tabla: 'v_saldos', tipo_tabla: 'VIEW', motor: null, comentario: 'VIEW' },
    { tabla: 'con_asientos_detalle', tipo_tabla: 'BASE TABLE', motor: 'InnoDB', comentario: 'Líneas de cada asiento' },
    { tabla: 'con_asientos', tipo_tabla: 'BASE TABLE', motor: 'InnoDB', comentario: '' },
  ],
  columns: [
    { tabla: 'con_asientos_detalle', columna: 'valor', posicion: 4, tipo: 'decimal(14,2)', nulo: 'NO', extra: '', comentario: 'Debe positivo, haber negativo' },
    { tabla: 'con_asientos_detalle', columna: 'linea', posicion: '2', tipo: 'int(10) unsigned', nulo: 'NO', extra: '', comentario: '' },
    { tabla: 'con_asientos_detalle', columna: 'empresa_id', posicion: 1, tipo: 'int(10) unsigned', nulo: 'NO', extra: '', comentario: null },
    { tabla: 'con_asientos_detalle', columna: 'asiento_id', posicion: 3, tipo: 'int(10) unsigned', nulo: 'NO', extra: '', comentario: null },
    { tabla: 'con_asientos', columna: 'id', posicion: 1, tipo: 'int(10) unsigned', nulo: 'NO', extra: 'auto_increment', comentario: '' },
    { tabla: 'con_asientos', columna: 'empresa_id', posicion: 2, tipo: 'int(10) unsigned', nulo: 'NO', extra: '', comentario: '' },
    {
      tabla: 'con_asientos',
      columna: 'modificado',
      posicion: 3,
      tipo: 'datetime',
      nulo: 'YES',
      extra: 'DEFAULT_GENERATED on update CURRENT_TIMESTAMP',
      comentario: '',
    },
    { tabla: 'con_asientos', columna: 'creado', posicion: 4, tipo: 'datetime', nulo: 'NO', extra: 'DEFAULT_GENERATED', comentario: '' },
    { tabla: 'v_saldos', columna: 'saldo', posicion: 1, tipo: 'decimal(36,2)', nulo: 'YES', extra: '', comentario: '' },
  ],
  indexes: [
    { tabla: 'con_asientos_detalle', indice: 'PRIMARY', no_unico: 0, secuencia: 2, columna: 'linea' },
    { tabla: 'con_asientos_detalle', indice: 'PRIMARY', no_unico: 0, secuencia: '1', columna: 'empresa_id' },
    { tabla: 'con_asientos_detalle', indice: 'ix_asiento', no_unico: '1', secuencia: 2, columna: 'asiento_id' },
    { tabla: 'con_asientos_detalle', indice: 'ix_asiento', no_unico: '1', secuencia: 1, columna: 'empresa_id' },
    { tabla: 'con_asientos', indice: 'uq_empresa', no_unico: 0, secuencia: 1, columna: 'empresa_id' },
    { tabla: 'con_asientos', indice: 'PRIMARY', no_unico: 0, secuencia: 1, columna: 'id' },
    { tabla: 'con_asientos', indice: 'ix_creado', no_unico: 1, secuencia: 1, columna: 'creado' },
  ],
  foreignKeys: [
    {
      tabla: 'con_asientos_detalle',
      restriccion: 'fk_det_asiento',
      posicion: 2,
      columna: 'asiento_id',
      esquema_destino: 'maestra_empresa',
      tabla_destino: 'con_asientos',
      columna_destino: 'id',
      al_borrar: 'CASCADE',
      al_actualizar: 'RESTRICT',
    },
    {
      tabla: 'con_asientos_detalle',
      restriccion: 'fk_det_asiento',
      posicion: 1,
      columna: 'empresa_id',
      esquema_destino: 'maestra_empresa',
      tabla_destino: 'con_asientos',
      columna_destino: 'empresa_id',
      al_borrar: 'CASCADE',
      al_actualizar: 'RESTRICT',
    },
    {
      tabla: 'con_asientos',
      restriccion: 'fk_asiento_empresa',
      posicion: 1,
      columna: 'empresa_id',
      esquema_destino: 'seguridad',
      tabla_destino: 'seg_empresas',
      columna_destino: 'id',
      al_borrar: 'NO ACTION',
      al_actualizar: 'NO ACTION',
    },
  ],
};

test('las filas de information_schema forman un modelo en orden fijo, sin comentarios vacíos ni lo que dice del valor por omisión', () => {
  const model = assembleModel(rows, ABOUT);
  assert.deepEqual(
    { ...model, tablas: model.tablas.map((table) => table.nombre) },
    {
      version: 1,
      motor: 'mysql',
      version_motor: '5.7.27-log',
      esquema: 'maestra_empresa',
      extraido_en: '2026-11-17T15:00:00.000Z',
      rutinas: 3,
      tablas: ['con_asientos', 'con_asientos_detalle', 'v_saldos'],
    },
  );
  const [header, detail, view] = model.tablas;
  assert.deepEqual(header, {
    nombre: 'con_asientos',
    clase: 'tabla',
    motor: 'InnoDB',
    columnas: [
      { nombre: 'id', tipo: 'int(10) unsigned', nulo: false, extra: 'auto_increment' },
      { nombre: 'empresa_id', tipo: 'int(10) unsigned', nulo: false },
      { nombre: 'modificado', tipo: 'datetime', nulo: true, extra: 'on update CURRENT_TIMESTAMP' },
      { nombre: 'creado', tipo: 'datetime', nulo: false },
    ],
    claves_primarias: ['id'],
    indices: [
      { nombre: 'ix_creado', unico: false, columnas: ['creado'] },
      { nombre: 'uq_empresa', unico: true, columnas: ['empresa_id'] },
    ],
    claves_foraneas: [
      {
        nombre: 'fk_asiento_empresa',
        columnas: ['empresa_id'],
        esquema_destino: 'seguridad',
        tabla_destino: 'seg_empresas',
        columnas_destino: ['id'],
        al_borrar: 'NO ACTION',
        al_actualizar: 'NO ACTION',
      },
    ],
  });
  assert.equal(detail?.comentario, 'Líneas de cada asiento');
  assert.deepEqual(
    detail?.columnas.map((column) => column.nombre),
    ['empresa_id', 'linea', 'asiento_id', 'valor'],
    'en el orden de la tabla',
  );
  assert.equal(detail?.columnas[3]?.comentario, 'Debe positivo, haber negativo');
  assert.deepEqual(detail?.claves_primarias, ['empresa_id', 'linea'], 'una clave compuesta, en su orden');
  assert.deepEqual(detail?.indices, [{ nombre: 'ix_asiento', unico: false, columnas: ['empresa_id', 'asiento_id'] }]);
  assert.deepEqual(detail?.claves_foraneas[0]?.columnas, ['empresa_id', 'asiento_id']);
  assert.deepEqual(detail?.claves_foraneas[0]?.columnas_destino, ['empresa_id', 'id']);
  assert.deepEqual(view, {
    nombre: 'v_saldos',
    clase: 'vista',
    columnas: [{ nombre: 'saldo', tipo: 'decimal(36,2)', nulo: true }],
    claves_primarias: [],
    indices: [],
    claves_foraneas: [],
  });

  const reversed: SchemaRows = {
    tables: [...rows.tables].reverse(),
    columns: [...rows.columns].reverse(),
    indexes: [...rows.indexes].reverse(),
    foreignKeys: [...rows.foreignKeys].reverse(),
  };
  assert.equal(JSON.stringify(assembleModel(reversed, ABOUT)), JSON.stringify(model), 'la misma estructura da el mismo archivo');
});

test('un archivo que no es un modelo de kb bd extraer se rechaza diciendo dónde está el problema', () => {
  const model = assembleModel(rows, ABOUT);
  const fails = (raw: unknown, expected: RegExp) => assert.throws(() => parseSchemaModel(raw, 'modelo.json'), expected);
  assert.deepEqual(parseSchemaModel(JSON.parse(JSON.stringify(model)), 'modelo.json'), model);
  fails({ ...model, version: 2 }, /modelo\.json no es un modelo .*version/);
  fails({ ...model, extraido_en: '17/11/2026' }, /extraido_en/);
  fails({ ...model, tablas: [...model.tablas, model.tablas[0]] }, /tablas\.3\.nombre: la tabla con_asientos aparece dos veces/);
  fails({ ...model, tablas: [{ ...model.tablas[0], filas: [] }] }, /tablas\.0/);
  const [header] = model.tablas;
  const key = { ...header!.claves_foraneas[0]!, columnas_destino: ['id', 'otra'] };
  fails({ ...model, tablas: [{ ...header, claves_foraneas: [key] }] }, /tantas columnas como columnas de destino/);
  fails({ ...model, tablas: [{ ...header, columnas: [{ nombre: 'id', tipo: 'int', nulo: false, por_omision: '0' }] }] }, /tablas\.0\.columnas\.0/);
});

test('solo lectura es SELECT, SHOW VIEW, SHOW DATABASES o nada: cualquier otro permiso se nombra con su alcance', () => {
  assert.deepEqual(
    writePrivileges([
      { privilegio: 'USAGE', ambito: '*.*' },
      { privilegio: 'SELECT', ambito: 'maestra_empresa.*' },
      { privilegio: 'SHOW VIEW', ambito: 'maestra_empresa.*' },
      { privilegio: 'show databases', ambito: '*.*' },
    ]),
    [],
  );
  assert.deepEqual(
    writePrivileges([
      { privilegio: 'SELECT', ambito: 'maestra_empresa.*' },
      { privilegio: 'UPDATE', ambito: 'maestra_empresa.con_asientos.valor' },
      { privilegio: 'INSERT', ambito: 'maestra_empresa.*' },
      { privilegio: 'EXECUTE', ambito: '*.*' },
      { privilegio: 'INSERT', ambito: 'maestra_empresa.*' },
    ]),
    ['EXECUTE en *.*', 'INSERT en maestra_empresa.*', 'UPDATE en maestra_empresa.con_asientos.valor'],
  );
});

const CLI = fileURLToPath(new URL('../src/cli/kb.ts', import.meta.url));

function kb(args: string[], env: Record<string, string> = {}): Promise<{ code: number; stdout: string; stderr: string }> {
  const clean = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^KB_/i.test(name)));
  return new Promise((resolve) => {
    execFile(process.execPath, [CLI, ...args], { env: { ...clean, ...env }, windowsHide: true, timeout: 60_000 }, (error, stdout, stderr) =>
      resolve({ code: error ? Number(error.code ?? 1) : 0, stdout, stderr }),
    );
  });
}

test('kb bd extraer explica su uso y pide la contraseña en su variable, sin leer la configuración de la kb', async () => {
  const usage = await kb(['bd', 'extraer', '--host', 'bd.test', '--esquema', 'maestra_empresa', '--salida', 'modelo.json'], { KB_CONFIG_DIR: 'no-existe' });
  assert.equal(usage.code, 1);
  assert.match(usage.stderr, /Uso: kb bd extraer .*--usuario-bd .*KB_BD_PASSWORD/);
  const badPort = await kb(['bd', 'extraer', '--host', 'bd.test', '--usuario-bd', 'lector', '--esquema', 'e', '--salida', 'm.json', '--puerto', '0']);
  assert.match(badPort.stderr, /Uso: kb bd extraer/);
  const withoutPassword = await kb(['bd', 'extraer', '--host', 'bd.test', '--usuario-bd', 'lector', '--esquema', 'e', '--salida', 'm.json'], {
    KB_DB_PASSWORD: 'la-de-las-cuentas',
  });
  assert.equal(withoutPassword.code, 1);
  assert.match(withoutPassword.stderr, /falta la variable KB_BD_PASSWORD con la contraseña del usuario lector/, 'no toma la de la base de cuentas');
});
