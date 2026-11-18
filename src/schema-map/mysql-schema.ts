import { openDatabase, type Sql } from '../access/db.ts';
import { SCHEMA_MODEL_VERSION, parseSchemaModel, type SchemaModel, type SchemaTable } from './model.ts';

/** The password of the user that reads the structure: not the one of the accounts database (`KB_DB_PASSWORD`). */
export const SCHEMA_PASSWORD_VARIABLE = 'KB_BD_PASSWORD';

/** Reading the structure of hundreds of tables in `information_schema` takes more than the 10 s of an accounts query. */
const EXTRACT_TIMEOUT_MS = 120_000;

export interface TableRow {
  tabla: string;
  tipo_tabla: string;
  motor: string | null;
  comentario: string | null;
}

export interface ColumnRow {
  tabla: string;
  columna: string;
  posicion: number | string;
  tipo: string;
  nulo: string;
  extra: string | null;
  comentario: string | null;
}

export interface IndexRow {
  tabla: string;
  indice: string;
  no_unico: number | string;
  secuencia: number | string;
  columna: string;
}

export interface ForeignKeyRow {
  tabla: string;
  restriccion: string;
  posicion: number | string;
  columna: string;
  esquema_destino: string;
  tabla_destino: string;
  columna_destino: string;
  al_borrar: string;
  al_actualizar: string;
}

export interface SchemaRows {
  tables: TableRow[];
  columns: ColumnRow[];
  indexes: IndexRow[];
  foreignKeys: ForeignKeyRow[];
}

/** Ordered by code units, not by the locale: the same structure always gives the same file (and the same notes). */
const byName = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

function text(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function groupBy<T>(rows: T[], key: (row: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) groups.set(key(row), [...(groups.get(key(row)) ?? []), row]);
  return groups;
}

/** MySQL 8 marks a column with an expression default as `DEFAULT_GENERATED`: that says something about the default, which the model leaves out. */
function columnExtra(extra: string | null): string | undefined {
  return text(extra?.replace(/\bDEFAULT_GENERATED\b/g, ''));
}

/** The rows of `information_schema` as one model, in a fixed order whatever order they came in. */
export function assembleModel(rows: SchemaRows, about: { schema: string; version: string; routines: number; now: Date }): SchemaModel {
  const columns = groupBy(rows.columns, (row) => row.tabla);
  const indexes = groupBy(rows.indexes, (row) => row.tabla);
  const foreignKeys = groupBy(rows.foreignKeys, (row) => row.tabla);
  const tables = [...rows.tables]
    .sort((a, b) => byName(a.tabla, b.tabla))
    .map((row): SchemaTable => {
      const view = row.tipo_tabla === 'VIEW';
      const ownIndexes = groupBy(
        [...(indexes.get(row.tabla) ?? [])].sort((a, b) => Number(a.secuencia) - Number(b.secuencia)),
        (index) => index.indice,
      );
      const primary = ownIndexes.get('PRIMARY') ?? [];
      ownIndexes.delete('PRIMARY');
      const keys = groupBy(
        [...(foreignKeys.get(row.tabla) ?? [])].sort((a, b) => Number(a.posicion) - Number(b.posicion)),
        (key) => key.restriccion,
      );
      const motor = view ? undefined : text(row.motor);
      // A view's comment is always the word VIEW.
      const comentario = view ? undefined : text(row.comentario);
      return {
        nombre: row.tabla,
        clase: view ? 'vista' : 'tabla',
        ...(motor ? { motor } : {}),
        ...(comentario ? { comentario } : {}),
        columnas: [...(columns.get(row.tabla) ?? [])]
          .sort((a, b) => Number(a.posicion) - Number(b.posicion))
          .map((column) => {
            const extra = columnExtra(column.extra);
            const comment = text(column.comentario);
            return {
              nombre: column.columna,
              tipo: column.tipo,
              nulo: column.nulo === 'YES',
              ...(extra ? { extra } : {}),
              ...(comment ? { comentario: comment } : {}),
            };
          }),
        claves_primarias: primary.map((index) => index.columna),
        indices: [...ownIndexes.entries()]
          .sort(([a], [b]) => byName(a, b))
          .map(([nombre, parts]) => ({ nombre, unico: Number(parts[0]!.no_unico) === 0, columnas: parts.map((part) => part.columna) })),
        claves_foraneas: [...keys.entries()]
          .sort(([a], [b]) => byName(a, b))
          .map(([nombre, parts]) => ({
            nombre,
            columnas: parts.map((part) => part.columna),
            esquema_destino: parts[0]!.esquema_destino,
            tabla_destino: parts[0]!.tabla_destino,
            columnas_destino: parts.map((part) => part.columna_destino),
            al_borrar: parts[0]!.al_borrar,
            al_actualizar: parts[0]!.al_actualizar,
          })),
      };
    });
  return parseSchemaModel(
    {
      version: SCHEMA_MODEL_VERSION,
      motor: 'mysql',
      version_motor: about.version,
      esquema: about.schema,
      extraido_en: about.now.toISOString(),
      rutinas: about.routines,
      tablas: tables,
    },
    'la base leída',
  );
}

/** Reads the structure of `schema` from `information_schema`: never a row of its tables. */
export async function extractSchema(sql: Sql, schema: string, now: Date): Promise<SchemaModel> {
  const [about] = await sql.rows<{ version: string; existe: number | string }>(
    'SELECT VERSION() AS version, (SELECT COUNT(*) FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = ?) AS existe',
    [schema],
  );
  if (!about || Number(about.existe) === 0) throw new Error(`el esquema ${schema} no existe, o el usuario no tiene permiso para verlo`);
  const tables = await sql.rows<TableRow>(
    'SELECT TABLE_NAME AS tabla, TABLE_TYPE AS tipo_tabla, ENGINE AS motor, TABLE_COMMENT AS comentario FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?',
    [schema],
  );
  const columns = await sql.rows<ColumnRow>(
    `SELECT TABLE_NAME AS tabla, COLUMN_NAME AS columna, ORDINAL_POSITION AS posicion, COLUMN_TYPE AS tipo, IS_NULLABLE AS nulo,
            EXTRA AS extra, COLUMN_COMMENT AS comentario
       FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ?`,
    [schema],
  );
  const indexes = await sql.rows<IndexRow>(
    `SELECT TABLE_NAME AS tabla, INDEX_NAME AS indice, NON_UNIQUE AS no_unico, SEQ_IN_INDEX AS secuencia, COLUMN_NAME AS columna
       FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = ?`,
    [schema],
  );
  // Two queries joined here: in MySQL 5.7 a JOIN of two `information_schema` tables reads every schema of the
  // server for one of them (20 s on a server with a few other databases), while each filtered by schema reads one.
  const keyColumns = await sql.rows<Omit<ForeignKeyRow, 'al_borrar' | 'al_actualizar'>>(
    `SELECT TABLE_NAME AS tabla, CONSTRAINT_NAME AS restriccion, ORDINAL_POSITION AS posicion, COLUMN_NAME AS columna,
            REFERENCED_TABLE_SCHEMA AS esquema_destino, REFERENCED_TABLE_NAME AS tabla_destino, REFERENCED_COLUMN_NAME AS columna_destino
       FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = ? AND REFERENCED_TABLE_NAME IS NOT NULL`,
    [schema],
  );
  const rules = await sql.rows<{ tabla: string; restriccion: string; al_borrar: string; al_actualizar: string }>(
    `SELECT TABLE_NAME AS tabla, CONSTRAINT_NAME AS restriccion, DELETE_RULE AS al_borrar, UPDATE_RULE AS al_actualizar
       FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = ?`,
    [schema],
  );
  const ruleOf = new Map(rules.map((rule) => [JSON.stringify([rule.tabla, rule.restriccion]), rule]));
  const foreignKeys = keyColumns.map((column): ForeignKeyRow => {
    const rule = ruleOf.get(JSON.stringify([column.tabla, column.restriccion]));
    if (!rule) throw new Error(`la clave foránea ${column.restriccion} de ${column.tabla} no aparece en REFERENTIAL_CONSTRAINTS`);
    return { ...column, al_borrar: rule.al_borrar, al_actualizar: rule.al_actualizar };
  });
  const [routines] = await sql.rows<{ total: number | string }>('SELECT COUNT(*) AS total FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA = ?', [schema]);
  return assembleModel({ tables, columns, indexes, foreignKeys }, { schema, version: about.version, routines: Number(routines?.total ?? 0), now });
}

export interface Privilege {
  privilegio: string;
  /** `*.*`, `base.*`, `base.tabla` or `base.tabla.columna`. */
  ambito: string;
}

/** What only reads: anything else (INSERT, ALTER, EXECUTE, ALL PRIVILEGES…) could change a database. */
const READ_ONLY = new Set(['USAGE', 'SELECT', 'SHOW VIEW', 'SHOW DATABASES']);

/** The privileges of `privileges` that are not read-only, as `INSERT en base.*`; empty for a read-only user. */
export function writePrivileges(privileges: Privilege[]): string[] {
  const offending = privileges.filter((item) => !READ_ONLY.has(item.privilegio.toUpperCase())).map((item) => `${item.privilegio} en ${item.ambito}`);
  return [...new Set(offending)].sort(byName);
}

/** The privileges of the connected user, from `information_schema` (MySQL shows each user only its own). */
export async function readPrivileges(sql: Sql): Promise<Privilege[]> {
  const [me] = await sql.rows<{ yo: string }>('SELECT CURRENT_USER() AS yo');
  const current = me?.yo ?? '';
  const at = current.lastIndexOf('@');
  const grantee = `'${current.slice(0, at)}'@'${current.slice(at + 1)}'`;
  return sql.rows<Privilege>(
    `SELECT PRIVILEGE_TYPE AS privilegio, '*.*' AS ambito FROM information_schema.USER_PRIVILEGES WHERE GRANTEE = ?
     UNION ALL SELECT PRIVILEGE_TYPE, CONCAT(TABLE_SCHEMA, '.*') FROM information_schema.SCHEMA_PRIVILEGES WHERE GRANTEE = ?
     UNION ALL SELECT PRIVILEGE_TYPE, CONCAT(TABLE_SCHEMA, '.', TABLE_NAME) FROM information_schema.TABLE_PRIVILEGES WHERE GRANTEE = ?
     UNION ALL SELECT PRIVILEGE_TYPE, CONCAT(TABLE_SCHEMA, '.', TABLE_NAME, '.', COLUMN_NAME) FROM information_schema.COLUMN_PRIVILEGES WHERE GRANTEE = ?`,
    [grantee, grantee, grantee, grantee],
  );
}

export interface ExtractOptions {
  host: string;
  port: number;
  user: string;
  schema: string;
  tls: boolean;
  password: string | undefined;
  now?: Date;
}

/**
 * The structure of `schema`, read with a user that can only read (ADR-024): a user that could write is
 * refused before anything is read, naming what it could do. That it is a development database, never
 * production, is the administrator's and the DBA's to see to: nothing in the database says so.
 */
export async function extractFromServer(options: ExtractOptions): Promise<SchemaModel> {
  const database = openDatabase(
    { host: options.host, port: options.port, database: 'information_schema', user: options.user, tls: options.tls },
    options.password,
    { statementTimeoutMs: EXTRACT_TIMEOUT_MS, passwordVariable: SCHEMA_PASSWORD_VARIABLE },
  );
  try {
    const writes = writePrivileges(await readPrivileges(database));
    if (writes.length) {
      throw new Error(
        `el usuario ${options.user} puede cambiar la base (${writes.join(', ')}): el mapa se lee con un usuario de solo lectura (SELECT y SHOW VIEW) de una base de desarrollo; pídaselo al DBA`,
      );
    }
    return await extractSchema(database, options.schema, options.now ?? new Date());
  } finally {
    await database.close();
  }
}
