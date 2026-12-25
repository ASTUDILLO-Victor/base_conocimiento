import { type Database, DatabaseError } from './db.ts';

/** The version of `docs/sql/kb_usuarios-v<n>.sql` this server needs; the script records it in `esquema`. */
export const SCHEMA_VERSION = 2;

/** The tables of that script (`test/sql.test.ts` checks they are the same). */
export const TABLES = [
  'autorizacion',
  'cliente_oauth',
  'cliente_redireccion',
  'codigo_respaldo',
  'contrasena_historial',
  'credencial_contrasena',
  'esquema',
  'evento_cuenta',
  'intento_acceso',
  'restablecimiento',
  'rol',
  'segundo_factor',
  'token',
  'usuario',
  'usuario_datos',
  'usuario_proyecto',
] as const;

/**
 * Stops the start when the database is not the one this server was written for: a missing table or
 * another version would fail later, in the middle of a login, with an error nobody understands.
 */
export async function checkSchema(db: Database): Promise<void> {
  const script = `docs/sql/kb_usuarios-v${SCHEMA_VERSION}.sql`;
  const present = new Set(
    (await db.rows<{ name: string }>('SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE()')).map(({ name }) =>
      name.toLowerCase(),
    ),
  );
  const missing = TABLES.filter((table) => !present.has(table));
  if (missing.length) throw new DatabaseError(`${db.where}: faltan las tablas ${missing.join(', ')}; créelas con ${script}`, undefined);
  const [row] = await db.rows<{ version: number | null }>('SELECT MAX(version) AS version FROM esquema');
  if (row?.version !== SCHEMA_VERSION) {
    throw new DatabaseError(
      `${db.where}: el esquema es la versión ${row?.version ?? '(ninguna)'} y este servidor necesita la ${SCHEMA_VERSION} (${script})`,
      undefined,
    );
  }
}
