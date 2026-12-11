import { getSection, PLACEHOLDER } from './note.ts';

/**
 * The map of the database (ADR-024): one `tabla` note per table or view, written by `kb bd importar` from the
 * structure of a development database. What the import writes is rewritten on every run, so nobody else edits it;
 * «Descripción» and «Notas» are written by people and agents and the import keeps them.
 */

export const TABLE_CLASSES = ['tabla', 'vista'] as const;

/**
 * Whether someone wrote what a table is for: its «Descripción» is no longer empty nor «_Pendiente._». The one rule of the
 * search, the database tab, the import and the indicators (SC-2026-030).
 */
export function isDescribed(body: string): boolean {
  const text = getSection(body, 'Descripción')?.trim() ?? '';
  return text !== '' && text !== PLACEHOLDER;
}

/** The frontmatter keys the import writes. */
export const TABLE_GENERATED_FIELDS: ReadonlySet<string> = new Set([
  'nombre',
  'esquema',
  'clase',
  'motor',
  'prefijo',
  'comentario',
  'columnas',
  'claves_primarias',
  'claves_foraneas',
  'generado_en',
]);

/** The sections the import writes; the other sections of a `tabla` note are kept as they are. */
export const TABLE_GENERATED_SECTIONS = ['Columnas', 'Índices', 'Relaciones'] as const;

/** The folder of the tables whose name has no prefix. */
export const TABLES_WITHOUT_GROUP = '_otras';

/** Names Windows keeps for devices: a folder called `con` cannot be opened there, and `con_` is a common prefix. */
const WINDOWS_DEVICE = /^(con|prn|aux|nul|com\d|lpt\d)$/;

/**
 * The folder of a table under `BaseDatos/`: the prefix of its name (`con` for `con_asientos`), in lowercase ASCII.
 * A prefix Windows reserves gets a trailing `_` (`con_`), so the vault opens on a Windows server too.
 */
export function tableGroup(name: string): string {
  const cut = name.indexOf('_');
  if (cut <= 0) return TABLES_WITHOUT_GROUP;
  const group = name
    .slice(0, cut)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!group) return TABLES_WITHOUT_GROUP;
  return WINDOWS_DEVICE.test(group) ? `${group}_` : group;
}
