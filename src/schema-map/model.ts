import * as z from 'zod/v4';
import { TABLE_CLASSES } from '../knowledge/tables.ts';

/**
 * The structure of a database as `kb bd extraer` reads it and `kb bd importar` turns it into `tabla` notes
 * (ADR-024): tables, views, columns, keys, indexes and comments. Never rows and never default values (a
 * default can hold a real value). A JSON file the administrator can read before importing it.
 */

export const SCHEMA_MODEL_VERSION = 1;

/** MySQL names are up to 64 characters. */
const name = z.string().min(1).max(64);

const column = z.strictObject({
  nombre: name,
  /** As MySQL shows it: `varchar(64)`, `int(10) unsigned`, `enum('a','b')`. */
  tipo: z.string().min(1),
  nulo: z.boolean(),
  /** `auto_increment`, `on update CURRENT_TIMESTAMP`… */
  extra: z.string().min(1).optional(),
  comentario: z.string().min(1).optional(),
});

const index = z.strictObject({ nombre: name, unico: z.boolean(), columnas: z.array(name).min(1) });

const foreignKey = z
  .strictObject({
    nombre: name,
    columnas: z.array(name).min(1),
    esquema_destino: name,
    tabla_destino: name,
    columnas_destino: z.array(name).min(1),
    al_borrar: z.string().min(1),
    al_actualizar: z.string().min(1),
  })
  .refine((key) => key.columnas.length === key.columnas_destino.length, 'tantas columnas como columnas de destino');

const table = z.strictObject({
  nombre: name,
  clase: z.enum(TABLE_CLASSES),
  /** Only tables have one; a view does not. */
  motor: z.string().min(1).optional(),
  comentario: z.string().min(1).optional(),
  columnas: z.array(column),
  claves_primarias: z.array(name),
  /** Every index but the primary key, which is `claves_primarias`. */
  indices: z.array(index),
  claves_foraneas: z.array(foreignKey),
});

const schemaModel = z
  .strictObject({
    version: z.literal(SCHEMA_MODEL_VERSION),
    motor: z.literal('mysql'),
    version_motor: z.string().min(1),
    esquema: name,
    extraido_en: z.iso.datetime(),
    /** Procedures and functions: counted, not imported. */
    rutinas: z.number().int().min(0),
    tablas: z.array(table),
  })
  .superRefine((model, ctx) => {
    const seen = new Set<string>();
    model.tablas.forEach((item, position) => {
      if (seen.has(item.nombre)) ctx.addIssue({ code: 'custom', path: ['tablas', position, 'nombre'], message: `la tabla ${item.nombre} aparece dos veces` });
      seen.add(item.nombre);
    });
  });

export type SchemaModel = z.infer<typeof schemaModel>;
export type SchemaTable = SchemaModel['tablas'][number];

/** The model in `file`, checked: every problem in one error, with where it is. */
export function parseSchemaModel(raw: unknown, file: string): SchemaModel {
  const parsed = schemaModel.safeParse(raw);
  if (parsed.success) return parsed.data;
  const issues = parsed.error.issues.map((issue) => `${issue.path.map(String).join('.') || '(raíz)'}: ${issue.message}`);
  throw new Error(`${file} no es un modelo de base de datos de kb bd extraer (versión ${SCHEMA_MODEL_VERSION}): ${issues.slice(0, 10).join('; ')}`);
}
