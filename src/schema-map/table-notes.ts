import { isoDate } from '../knowledge/ids.ts';
import { fileNameFor, folderFor } from '../knowledge/layout.ts';
import { replaceSection, serializeNote, wikilink, type ParsedNote } from '../knowledge/note.ts';
import { scanSecrets } from '../knowledge/secrets.ts';
import { TABLE_GENERATED_FIELDS, tableGroup } from '../knowledge/tables.ts';
import { buildBody } from '../knowledge/templates.ts';
import { stripAccents } from '../knowledge/text.ts';
import type { Frontmatter } from '../knowledge/types.ts';
import type { SchemaModel, SchemaTable } from './model.ts';

/**
 * The `tabla` notes of a project from the model `kb bd extraer` wrote (ADR-024). Pure: what is in the vault comes
 * in, the notes to write come out. What the import writes (the fields of `TABLE_GENERATED_FIELDS` and the sections
 * Columnas, Índices and Relaciones) is rewritten from the model; everything else of a note that exists is kept:
 * Descripción, Notas, tags, aliases, relations and who created it.
 */

/** What replaces a comment that looks like a secret: the import never copies it, and says where it was. */
export const OMITTED_COMMENT = '(comentario omitido: parecía un secreto)';

/** The ID of the note of a table: its name in uppercase ASCII, any other character as `_`. */
export function tableId(projectCode: string, name: string): string {
  return `TBL-${projectCode}-${stripAccents(name)
    .toUpperCase()
    .replace(/[^A-Z0-9_]/g, '_')}`;
}

/** The names of the model that would share a note: `Usuario` and `usuario` on a server that tells them apart. */
export function idCollisions(projectCode: string, model: SchemaModel): string[][] {
  const byId = new Map<string, string[]>();
  for (const table of model.tablas) {
    const id = tableId(projectCode, table.nombre);
    byId.set(id, [...(byId.get(id) ?? []), table.nombre]);
  }
  return [...byId.values()].filter((names) => names.length > 1);
}

/** A `tabla` note already in the vault. */
export interface StoredTable {
  path: string;
  note: ParsedNote;
}

export interface TableNotesInput {
  projectCode: string;
  projectSlug: string;
  model: SchemaModel;
  /** The `tabla` notes of the project in the vault, by ID, whatever their state. */
  existing: ReadonlyMap<string, StoredTable>;
  /** The date and the user link every note that changes is stamped with. */
  today: string;
  author: string;
}

export type TableChangeKind = 'nueva' | 'cambiada' | 'obsoleta';

export interface TableChange {
  id: string;
  kind: TableChangeKind;
  path: string;
  note: ParsedNote;
}

/** A comment the import left out: of the table when there is no column. */
export interface OmittedComment {
  tabla: string;
  columna?: string;
}

export interface TableNotesPlan {
  changes: TableChange[];
  /** Tables of the model whose note already says the same. */
  unchanged: number;
  omitted: OmittedComment[];
}

/** The notes to write: new tables, tables whose structure changed, and tables the database no longer has. */
export function planTableNotes(input: TableNotesInput): TableNotesPlan {
  const { projectCode, model, existing } = input;
  const omitted: OmittedComment[] = [];
  const tables = model.tablas.map((table) => withoutSecrets(table, omitted));
  const names = new Set(tables.map((table) => table.nombre));
  const generated = isoDate(new Date(model.extraido_en));
  const changes: TableChange[] = [];
  let unchanged = 0;
  for (const table of tables) {
    const id = tableId(projectCode, table.nombre);
    const stored = existing.get(id);
    const fields = generatedFields(table, model, projectCode, names, generated);
    const sections = generatedSections(table, model, projectCode, names);
    if (!stored) {
      changes.push({ id, kind: 'nueva', path: newPath(input, table.nombre, id), note: newNote(input, table, id, fields, sections) });
      continue;
    }
    const note = regenerated(stored.note, table, fields, sections);
    if (sameNote(note, stored.note)) {
      unchanged++;
      continue;
    }
    stamp(note.frontmatter, input, generated);
    changes.push({ id, kind: 'cambiada', path: stored.path, note });
  }
  const live = new Set(tables.map((table) => tableId(projectCode, table.nombre)));
  const gone = [...existing.entries()].filter(([id, stored]) => !live.has(id) && !RETIRED.has(String(stored.note.frontmatter['estado'])));
  for (const [id, stored] of gone.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const note: ParsedNote = { frontmatter: { ...structuredClone(stored.note.frontmatter), estado: 'obsoleto' }, body: stored.note.body };
    stamp(note.frontmatter, input, generated);
    changes.push({ id, kind: 'obsoleta', path: stored.path, note });
  }
  return { changes, unchanged, omitted };
}

/** A table the database no longer has stays as `obsoleto` (or as the administrator archived it): never deleted. */
export const RETIRED: ReadonlySet<string> = new Set(['obsoleto', 'archivado']);

function withoutSecrets(table: SchemaTable, omitted: OmittedComment[]): SchemaTable {
  const clean = (text: string | undefined, where: OmittedComment): string | undefined => {
    if (text === undefined || !scanSecrets(text).length) return text;
    omitted.push(where);
    return OMITTED_COMMENT;
  };
  const comentario = clean(table.comentario, { tabla: table.nombre });
  return {
    ...table,
    ...(comentario !== undefined ? { comentario } : {}),
    columnas: table.columnas.map((column) => {
      const text = clean(column.comentario, { tabla: table.nombre, columna: column.nombre });
      return text !== undefined ? { ...column, comentario: text } : column;
    }),
  };
}

function titleOf(table: SchemaTable): string {
  return `${table.clase === 'vista' ? 'Vista' : 'Tabla'} ${table.nombre}`;
}

/** What comes before the first `_` of the name, as written; a name without one has no prefix. */
function prefixOf(name: string): string | undefined {
  const cut = name.indexOf('_');
  return cut > 0 ? name.slice(0, cut).toLowerCase() : undefined;
}

/** The foreign key reaches a note of this map: same schema, and the table is in the model. */
function mapped(key: SchemaTable['claves_foraneas'][number], model: SchemaModel, names: ReadonlySet<string>): boolean {
  return key.esquema_destino === model.esquema && names.has(key.tabla_destino);
}

/** The generated fields, in the order of `TABLE_GENERATED_FIELDS`; undefined means the note does not carry it. */
function generatedFields(
  table: SchemaTable,
  model: SchemaModel,
  projectCode: string,
  names: ReadonlySet<string>,
  generated: string,
): Record<string, Frontmatter[string] | undefined> {
  const targets = table.claves_foraneas.filter((key) => mapped(key, model, names)).map((key) => wikilink(tableId(projectCode, key.tabla_destino)));
  const values: Record<string, Frontmatter[string] | undefined> = {
    nombre: table.nombre,
    esquema: model.esquema,
    clase: table.clase,
    motor: table.motor,
    prefijo: prefixOf(table.nombre),
    comentario: table.comentario,
    columnas: table.columnas.map((column) => column.nombre),
    claves_primarias: table.claves_primarias,
    claves_foraneas: [...new Set(targets)],
    generado_en: generated,
  };
  return Object.fromEntries([...TABLE_GENERATED_FIELDS].map((field) => [field, values[field]]));
}

function generatedSections(table: SchemaTable, model: SchemaModel, projectCode: string, names: ReadonlySet<string>): Record<string, string> {
  return {
    Columnas: columnsSection(table),
    Índices: indexesSection(table),
    Relaciones: relationsSection(table, model, projectCode, names),
  };
}

function newPath(input: TableNotesInput, name: string, id: string): string {
  return `${folderFor({ type: 'tabla', projectSlug: input.projectSlug, tableGroup: tableGroup(name) })}/${fileNameFor('tabla', id, '')}`;
}

function newNote(
  input: TableNotesInput,
  table: SchemaTable,
  id: string,
  fields: Record<string, Frontmatter[string] | undefined>,
  sections: Record<string, string>,
): ParsedNote {
  const title = titleOf(table);
  const frontmatter: Frontmatter = {
    id,
    tipo: 'tabla',
    titulo: title,
    aliases: [table.nombre],
    proyecto: wikilink(`PRY-${input.projectCode}`),
    estado: 'vigente',
    origen: 'codigo',
    verificacion: 'no-verificable',
    confidencialidad: 'interna',
    creado: input.today,
    actualizado: input.today,
    creado_por: input.author,
    actualizado_por: input.author,
  };
  setGenerated(frontmatter, fields);
  return { frontmatter, body: buildBody('tabla', title, sections) };
}

/**
 * The stored note with what the import writes taken from the model, everything else as it was. `generado_en`
 * stays as stored: a new extraction of the same structure does not change the note.
 */
function regenerated(
  stored: ParsedNote,
  table: SchemaTable,
  fields: Record<string, Frontmatter[string] | undefined>,
  sections: Record<string, string>,
): ParsedNote {
  const frontmatter = structuredClone(stored.frontmatter);
  const title = titleOf(table);
  frontmatter['titulo'] = title;
  const aliases = Array.isArray(frontmatter['aliases']) ? (frontmatter['aliases'] as string[]) : [];
  if (!aliases.includes(table.nombre)) frontmatter['aliases'] = [table.nombre, ...aliases];
  // A table that comes back is current again.
  if (frontmatter['estado'] === 'obsoleto') frontmatter['estado'] = 'vigente';
  setGenerated(frontmatter, { ...fields, generado_en: stored.frontmatter['generado_en'] ?? fields['generado_en'] });
  let body = stored.body.startsWith('# ') ? stored.body.replace(/^# [^\n]*/, `# ${title}`) : stored.body;
  for (const [section, content] of Object.entries(sections)) body = replaceSection(body, section, content);
  return { frontmatter, body };
}

/** Sets each generated field where the note has it (a new one goes last), and removes the ones the model no longer gives. */
function setGenerated(frontmatter: Frontmatter, fields: Record<string, Frontmatter[string] | undefined>): void {
  for (const [field, value] of Object.entries(fields)) {
    if (value === undefined) delete frontmatter[field];
    else frontmatter[field] = value;
  }
}

function sameNote(a: ParsedNote, b: ParsedNote): boolean {
  return serializeNote(a.frontmatter, a.body) === serializeNote(b.frontmatter, b.body);
}

function stamp(frontmatter: Frontmatter, input: TableNotesInput, generated: string): void {
  frontmatter['generado_en'] = generated;
  frontmatter['actualizado'] = input.today;
  frontmatter['actualizado_por'] = input.author;
}

// ---------------------------------------------------------------- the generated sections

/** Text of the database inside a Markdown table: one line, no cell break, and a `[[…]]` that is never a link. */
function cell(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[\\|[\]]/g, (character) => `\\${character}`);
}

/** A name as code: a name with a backtick needs a longer fence. */
function code(name: string): string {
  return name.includes('`') ? `\`\` ${name} \`\`` : `\`${name}\``;
}

function codes(names: readonly string[]): string {
  return names.map(code).join(', ');
}

function columnsSection(table: SchemaTable): string {
  if (!table.columnas.length) return 'Sin columnas.';
  const primary = new Set(table.claves_primarias);
  const foreign = new Set(table.claves_foraneas.flatMap((key) => key.columnas));
  const rows = table.columnas.map((column) => {
    const key = [primary.has(column.nombre) ? 'PK' : '', foreign.has(column.nombre) ? 'FK' : ''].filter(Boolean).join(', ');
    const cells = [cell(column.nombre), cell(column.tipo), column.nulo ? 'sí' : 'no', key, cell(column.extra ?? ''), cell(column.comentario ?? '')];
    return `| ${cells.join(' | ')} |`;
  });
  return ['| Columna | Tipo | Nulo | Clave | Extra | Comentario |', '|---|---|---|---|---|---|', ...rows].join('\n');
}

function indexesSection(table: SchemaTable): string {
  const lines = [
    ...(table.claves_primarias.length ? [`- Clave primaria: ${codes(table.claves_primarias)}`] : []),
    ...table.indices.map((index) => `- ${code(index.nombre)}${index.unico ? ' (único)' : ''}: ${codes(index.columnas)}`),
  ];
  return lines.length ? lines.join('\n') : 'Sin índices.';
}

function relationsSection(table: SchemaTable, model: SchemaModel, projectCode: string, names: ReadonlySet<string>): string {
  if (!table.claves_foraneas.length) return 'Sin claves foráneas.';
  return table.claves_foraneas
    .map((key) => {
      // Only a table of this map is a link; any other target is named as text, so no link is left broken.
      let target = wikilink(tableId(projectCode, key.tabla_destino), key.tabla_destino);
      let note = '';
      if (key.esquema_destino !== model.esquema) {
        target = code(`${key.esquema_destino}.${key.tabla_destino}`);
        note = ', de otro esquema';
      } else if (!names.has(key.tabla_destino)) {
        target = code(key.tabla_destino);
        note = ', que no está en el mapa';
      }
      const columns = `${codes(key.columnas)} → ${target} (${codes(key.columnas_destino)})${note}`;
      return `- ${code(key.nombre)}: ${columns}; al borrar ${key.al_borrar}, al actualizar ${key.al_actualizar}`;
    })
    .join('\n');
}
