import type { SchemaModel, SchemaTable } from '../src/schema-map/model.ts';

/**
 * A small database as `kb bd extraer` describes it: accounting tables with a prefix Windows reserves (`con`),
 * a foreign key to the same table, one to another schema and one to a table that is not there, a table
 * without prefix, a view, and a column comment that looks like a secret.
 */
export function sampleTables(): SchemaTable[] {
  return [
    {
      nombre: 'con_asientos',
      clase: 'tabla',
      motor: 'InnoDB',
      comentario: 'Cabecera de los asientos contables',
      columnas: [
        { nombre: 'id', tipo: 'int(10) unsigned', nulo: false, extra: 'auto_increment' },
        { nombre: 'cuenta_id', tipo: 'int(10) unsigned', nulo: false },
        { nombre: 'moneda', tipo: 'char(3)', nulo: false },
        { nombre: 'lote_id', tipo: 'int(10) unsigned', nulo: true },
        { nombre: 'glosa', tipo: 'varchar(200)', nulo: true, comentario: 'Texto libre | ver [[MOD-MV3-CON]]\nsegunda línea' },
        { nombre: 'clave_banco', tipo: 'varchar(64)', nulo: true, comentario: 'password=Sup3rS3creta' },
      ],
      claves_primarias: ['id'],
      indices: [{ nombre: 'idx_cuenta', unico: false, columnas: ['cuenta_id'] }],
      claves_foraneas: [
        {
          nombre: 'fk_asiento_cuenta',
          columnas: ['cuenta_id'],
          esquema_destino: 'maestra_empresa',
          tabla_destino: 'con_cuentas',
          columnas_destino: ['id'],
          al_borrar: 'CASCADE',
          al_actualizar: 'RESTRICT',
        },
        {
          nombre: 'fk_asiento_moneda',
          columnas: ['moneda'],
          esquema_destino: 'catalogos',
          tabla_destino: 'monedas',
          columnas_destino: ['codigo'],
          al_borrar: 'RESTRICT',
          al_actualizar: 'RESTRICT',
        },
        {
          nombre: 'fk_asiento_lote',
          columnas: ['lote_id'],
          esquema_destino: 'maestra_empresa',
          tabla_destino: 'con_lotes',
          columnas_destino: ['id'],
          al_borrar: 'RESTRICT',
          al_actualizar: 'RESTRICT',
        },
      ],
    },
    {
      nombre: 'con_cuentas',
      clase: 'tabla',
      motor: 'InnoDB',
      columnas: [
        { nombre: 'id', tipo: 'int(10) unsigned', nulo: false, extra: 'auto_increment' },
        { nombre: 'padre_id', tipo: 'int(10) unsigned', nulo: true },
        { nombre: 'codigo', tipo: 'varchar(20)', nulo: false },
      ],
      claves_primarias: ['id'],
      indices: [{ nombre: 'uq_codigo', unico: true, columnas: ['codigo'] }],
      claves_foraneas: [
        {
          nombre: 'fk_cuenta_padre',
          columnas: ['padre_id'],
          esquema_destino: 'maestra_empresa',
          tabla_destino: 'con_cuentas',
          columnas_destino: ['id'],
          al_borrar: 'SET NULL',
          al_actualizar: 'RESTRICT',
        },
      ],
    },
    {
      nombre: 'empresas',
      clase: 'tabla',
      motor: 'InnoDB',
      columnas: [
        { nombre: 'id', tipo: 'int(10) unsigned', nulo: false },
        { nombre: 'nombre', tipo: 'varchar(120)', nulo: false },
      ],
      claves_primarias: ['id'],
      indices: [],
      claves_foraneas: [],
    },
    {
      nombre: 'v_saldos',
      clase: 'vista',
      columnas: [
        { nombre: 'cuenta_id', tipo: 'int(10) unsigned', nulo: false },
        { nombre: 'saldo', tipo: 'decimal(14,2)', nulo: true },
      ],
      claves_primarias: [],
      indices: [],
      claves_foraneas: [],
    },
  ];
}

export function sampleModel(tables: SchemaTable[] = sampleTables(), extractedAt = '2026-11-17T15:00:00.000Z'): SchemaModel {
  return { version: 1, motor: 'mysql', version_motor: '5.7.27', esquema: 'maestra_empresa', extraido_en: extractedAt, rutinas: 2, tablas: tables };
}
