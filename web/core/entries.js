// @ts-check

/**
 * What the panel knows about the notes of the vault: the names of their types, which fields it edits
 * and with what control, the links between notes and the sections of a body. They repeat the server's
 * rules (the schema in policy/frontmatter.schema.json, src/knowledge/note.ts and the checks of
 * src/service/entries.ts): the server has the last word.
 *
 * @typedef {'choice' | 'text' | 'longtext' | 'date' | 'number' | 'boolean' | 'list' | 'links' | 'link'} FieldKind How a field is edited;
 *   `link` is a single link, such as the person responsible.
 * @typedef {{ name: string, label: string, kind: FieldKind, value: unknown, options?: string[] }} EditableField
 * @typedef {string | boolean | string[]} FieldDraft What a control holds: text, a check, or the links that stay (one at most for `link`).
 * @typedef {string | number | boolean | string[] | null} FieldValue
 * @typedef {{ op: 'set_field', campo: string, valor: FieldValue }
 *   | { op: 'replace_section', seccion: string, contenido: string }
 *   | { op: 'add_relation', campo: string, destino_id: string }} EntryOperation
 * @typedef {{ title: string, level: number, content: string }} BodySection A heading and the text under it, up to the next heading.
 */

/** An entry's ID as the vault writes it (`FIX-ERP-…`, `USR-ana.perez`): only these go into an address of the API. */
export const ENTRY_ID = /^[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/;

/** The longest text a field and a section take (src/mcp/schemas.ts). */
export const MAX_FIELD_TEXT = 2000;
export const MAX_LIST_ITEMS = 50;
export const MAX_LIST_ITEM = 500;
export const MAX_SECTION = 200_000;

const TYPE_LABELS = {
  proyecto: 'Proyecto',
  indice: 'Índice',
  modulo: 'Módulo',
  opcion: 'Opción',
  arquitectura: 'Arquitectura',
  decision: 'Decisión',
  conocimiento: 'Conocimiento',
  fix: 'Fix',
  funcionalidad: 'Funcionalidad',
  'opcion-nueva': 'Opción nueva',
  documento: 'Documento',
  usuario: 'Usuario',
  propuesta: 'Propuesta',
  solicitud: 'Solicitud',
  tabla: 'Tabla de la base de datos',
};

/** @param {string} type */
export function typeLabel(type) {
  return TYPE_LABELS[/** @type {keyof typeof TYPE_LABELS} */ (type)] ?? type;
}

/** The values the schema allows for each field that has a closed list. */
export const FIELD_OPTIONS = {
  estado: ['borrador', 'vigente', 'obsoleto', 'archivado'],
  verificacion: ['pendiente', 'verificado', 'devuelta', 'no-verificable'],
  confidencialidad: ['interna', 'restringida'],
  estado_proyecto: ['activo', 'mantenimiento', 'retirado'],
  // SC-2026-049: the criticality of a project and the class of a document.
  criticidad: ['alta', 'media', 'baja'],
  clase: ['manual', 'contrato', 'tecnico', 'acta', 'pruebas'],
  estado_decision: ['propuesta', 'aceptada', 'reemplazada', 'rechazada'],
  subtipo: ['patron', 'convencion', 'hallazgo', 'configuracion', 'guia', 'referencia'],
  estado_cambio: ['reportado', 'en-analisis', 'resuelto', 'descartado'],
  severidad: ['critica', 'alta', 'media', 'baja'],
};

const FIELD_LABELS = {
  titulo: 'Título',
  tipo: 'Tipo',
  proyecto: 'Proyecto',
  modulo: 'Módulo',
  estado: 'Estado',
  origen: 'Origen',
  verificacion: 'Verificación',
  verificado_por: 'Verificado por',
  fecha_verificacion: 'Fecha de verificación',
  confidencialidad: 'Confidencialidad',
  creado: 'Creado',
  creado_por: 'Creado por',
  actualizado: 'Actualizado',
  actualizado_por: 'Actualizado por',
  aliases: 'Alias',
  tags: 'Etiquetas',
  fuentes: 'Fuentes',
  afecta: 'Afecta a',
  relacionados: 'Relacionados',
  reemplaza: 'Reemplaza a',
  reemplazada_por: 'Reemplazada por',
  tablas: 'Tablas de la base de datos',
  codigo: 'Código',
  codigo_modulo: 'Código del módulo',
  descripcion: 'Descripción',
  familia: 'Familia',
  tecnologias: 'Tecnologías',
  repositorios: 'Repositorios',
  estado_proyecto: 'Estado del proyecto',
  responsables: 'Responsables',
  responsable: 'Responsable',
  rutas_codigo: 'Rutas del código',
  artefactos: 'Artefactos',
  dependencias: 'Dependencias',
  integraciones: 'Integraciones',
  roles: 'Roles',
  estado_decision: 'Estado de la decisión',
  ambito: 'Ámbito',
  decisores: 'Decisores',
  subtipo: 'Subtipo',
  estado_cambio: 'Estado del cambio',
  severidad: 'Severidad',
  incidencia: 'Incidencia',
  commits: 'Commits',
  commits_en_rama: 'Commits en la rama',
  repositorio: 'Repositorio',
  rama: 'Rama',
  fecha_resolucion: 'Fecha de resolución',
  referencias: 'Referencias',
  opcion: 'Opción',
  fecha_creacion: 'Fecha de creación',
  archivo: 'Archivo',
  formato: 'Formato',
  version: 'Versión',
  sha256: 'SHA-256',
  tamano_bytes: 'Tamaño',
  fecha_documento: 'Fecha del documento',
  // SC-2026-049.
  area: 'Área que lo usa',
  criticidad: 'Criticidad',
  en_uso_desde: 'En uso desde',
  clase: 'Clase',
  revisar_el: 'Revisar de nuevo el',
  // SC-2026-052.
  revisor_titular: 'Revisor titular',
  revisor_suplente: 'Revisor suplente',
};

/** @param {string} name */
export function fieldLabel(name) {
  const known = FIELD_LABELS[/** @type {keyof typeof FIELD_LABELS} */ (name)];
  if (known) return known;
  const words = name.replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** The server fills these or never lets them change; the title changes only through a proposal. */
const LOCKED = new Set([
  'id',
  'tipo',
  'proyecto',
  'origen',
  'creado',
  'creado_por',
  'actualizado',
  'actualizado_por',
  'verificado_por',
  'fecha_verificacion',
  'aliases',
  'titulo',
  'titulo_generado',
  // A retirement writes it and a reactivation takes it off (SC-2026-022).
  'reemplazada_por',
]);

/**
 * Fields another page or command owns: a document's file, a project's or module's code (it is part of the ID), and what
 * `kb bd importar` writes in a table of the database (the next import would overwrite it).
 */
const OWNED = {
  documento: ['archivo', 'formato', 'version', 'sha256', 'tamano_bytes'],
  modulo: ['codigo_modulo'],
  proyecto: ['codigo'],
  tabla: ['nombre', 'esquema', 'clase', 'motor', 'prefijo', 'comentario', 'columnas', 'claves_primarias', 'claves_foraneas', 'generado_en'],
};

/** Notes the panel does not edit here, and why: users have their page, proposals are reviewed and the project index is generated. */
const NOT_EDITED = {
  usuario: 'se edita desde Usuarios',
  propuesta: 'se resuelve al revisarla',
  indice: 'la genera el servidor con el proyecto',
};

/** What backs a change declared resolved (ADR-020), and when it was resolved. */
const EVIDENCE = ['repositorio', 'rama', 'commits', 'commits_en_rama', 'fecha_resolucion'];

/** Optional fields of each type, offered empty when the note does not have them yet. */
const OPTIONAL = {
  fix: ['severidad', 'incidencia', 'responsable', ...EVIDENCE],
  funcionalidad: ['referencias', 'responsable', ...EVIDENCE],
  decision: ['ambito', 'decisores'],
  proyecto: ['familia', 'rama_principal', 'responsables', 'area', 'criticidad', 'en_uso_desde', 'revisor_titular', 'revisor_suplente'],
  modulo: ['rutas_codigo', 'repositorio', 'rama_principal', 'responsables'],
  opcion: ['artefactos', 'dependencias', 'integraciones', 'roles', 'responsables'],
  'opcion-nueva': ['roles', 'responsable'],
  documento: ['fecha_documento', 'clase', 'responsable', 'revisar_el'],
};

/** Fields that link people (users of the base), not entries: the search for them looks among the users (SC-2026-027). */
export const PEOPLE_FIELDS = ['responsables', 'decisores', 'responsable', 'revisor_titular', 'revisor_suplente'];

/** How each known field is edited; a field that is not here is edited by the type of its value. */
const KINDS = /** @type {Record<string, FieldKind>} */ ({
  descripcion: 'longtext',
  tags: 'list',
  fuentes: 'list',
  tecnologias: 'list',
  repositorios: 'list',
  rutas_codigo: 'list',
  artefactos: 'list',
  dependencias: 'list',
  integraciones: 'list',
  roles: 'list',
  commits: 'list',
  referencias: 'list',
  afecta: 'links',
  relacionados: 'links',
  reemplaza: 'links',
  tablas: 'links',
  responsables: 'links',
  decisores: 'links',
  incidencia: 'text',
  responsable: 'link',
  revisor_titular: 'link',
  revisor_suplente: 'link',
  rama_principal: 'text',
  repositorio: 'text',
  rama: 'text',
  commits_en_rama: 'boolean',
  ambito: 'text',
  familia: 'text',
  // SC-2026-049: an area is chosen among the configuration's when the page knows them.
  area: 'text',
  en_uso_desde: 'date',
  revisar_el: 'date',
});

/** The relations an entry gains through `add_relation`. */
export const RELATIONS = ['afecta', 'relacionados', 'reemplaza', 'tablas'];

/**
 * The links a person adds from «Editar campos» (SC-2026-027): the relations, always, and the fields of people the note
 * has or may have. Each says whether it is filled with users and whether it holds one link only.
 * @param {EditableField[]} fields
 * @returns {Array<{ name: string, label: string, people: boolean, single: boolean }>}
 */
export function addableLinks(fields) {
  const people = fields.filter((field) => PEOPLE_FIELDS.includes(field.name) && (field.kind === 'links' || field.kind === 'link'));
  return [
    ...RELATIONS.map((name) => ({ name, label: fieldLabel(name), people: false, single: false })),
    ...people.map((field) => ({ name: field.name, label: fieldLabel(field.name), people: true, single: field.kind === 'link' })),
  ];
}

/** The link the vault writes to an entry or a user by its ID. @param {string} id */
export function wikilinkTo(id) {
  return `[[${id}]]`;
}

const WIKILINK = /^\[\[([^[\]|#]+)(?:#[^[\]|]*)?(?:\|([^[\]]*))?\]\]$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** @param {unknown} value */
export function isWikilink(value) {
  return typeof value === 'string' && WIKILINK.test(value.trim());
}

/**
 * The ID a link points to: notes are named after their ID, and records add a slug after a space
 * (`[[FIX-ERP-20261030-AB12 cobro-duplicado|Cobro duplicado]]` → `FIX-ERP-20261030-AB12`).
 * @param {unknown} value
 */
export function linkedId(value) {
  if (typeof value !== 'string') return undefined;
  const target = WIKILINK.exec(value.trim())?.[1]?.trim();
  return target?.split('/').pop()?.split(' ')[0] || undefined;
}

/** The text shown for a link, if it has one (`[[MOD-ERP-CXC|Cuentas por cobrar]]`). @param {unknown} value */
export function linkAlias(value) {
  return typeof value === 'string' ? WIKILINK.exec(value.trim())?.[2]?.trim() || undefined : undefined;
}

/**
 * The code of the project an entry belongs to, from its `proyecto` link (`[[PRY-ERP]]` → `ERP`).
 * @param {Record<string, unknown>} frontmatter
 */
export function projectCodeOf(frontmatter) {
  const id = linkedId(frontmatter['proyecto']);
  return id?.startsWith('PRY-') ? id.slice(4) : undefined;
}

const SHA = /^[0-9a-f]{7,40}$/i;
/** A remote as git writes it: `https://[user@]host[:port]/group/repo.git`, `ssh://[user@]host[:port]/group/repo.git` or `[user@]host:group/repo.git`. */
const HTTP_REMOTE = /^(https?):\/\/(?:[^@/\s]+@)?([^/\s]+)\/(\S+?)(?:\.git)?\/*$/i;
const SSH_REMOTE = /^ssh:\/\/(?:[^@/\s]+@)?([^/:\s]+)(?::\d+)?\/(\S+?)(?:\.git)?\/*$/i;
const SCP_REMOTE = /^(?:[^@/\s]+@)?([^/:\s]+):(?!\/)(\S+?)(?:\.git)?\/*$/;

/**
 * The page of a commit in GitLab, from the remote of its repository: an SSH remote opens by HTTPS on
 * the same host, without its port or its user. Undefined when the remote or the SHA cannot be read.
 * @param {unknown} repository
 * @param {string} sha
 */
export function commitUrl(repository, sha) {
  if (typeof repository !== 'string' || !SHA.test(sha)) return undefined;
  const remote = repository.trim();
  const http = HTTP_REMOTE.exec(remote);
  const other = http ? undefined : (SSH_REMOTE.exec(remote) ?? SCP_REMOTE.exec(remote));
  const [scheme, host, path] = http ? [http[1]?.toLowerCase(), http[2], http[3]] : ['https', other?.[1], other?.[2]];
  return host && path ? `${scheme}://${host}/${path}/-/commit/${sha.toLowerCase()}` : undefined;
}

/**
 * The repository the commits of a change are in: the one it names, or else the only one of its project
 * (the changes resolved before ADR-020 do not name it). Undefined when the project has several.
 * @param {Record<string, unknown>} frontmatter
 * @param {unknown} projectRepositories
 */
export function commitRepository(frontmatter, projectRepositories) {
  const own = frontmatter['repositorio'];
  if (typeof own === 'string' && own.trim()) return own;
  return Array.isArray(projectRepositories) && projectRepositories.length === 1 && typeof projectRepositories[0] === 'string'
    ? projectRepositories[0]
    : undefined;
}

/** Why the panel does not edit notes of `type`, or undefined when it does. @param {string} type */
export function notEditedBecause(type) {
  return NOT_EDITED[/** @type {keyof typeof NOT_EDITED} */ (type)];
}

/** Whether the panel edits the fields and sections of notes of `type`. @param {string} type */
export function isEditable(type) {
  return notEditedBecause(type) === undefined;
}

/** @param {string} type @param {string} name */
function isLocked(type, name) {
  return LOCKED.has(name) || name.startsWith('engram_') || (OWNED[/** @type {keyof typeof OWNED} */ (type)] ?? []).includes(name);
}

/**
 * @param {string} name
 * @param {unknown} value
 * @returns {FieldKind | undefined} Undefined when the panel only shows it, such as a single link.
 */
function kindOf(name, value) {
  const text = value === undefined || typeof value === 'string';
  if (name in FIELD_OPTIONS) return text ? 'choice' : undefined;
  if (name.startsWith('fecha_')) return text ? 'date' : undefined;
  const known = KINDS[name];
  if (known === 'links') return value === undefined || (Array.isArray(value) && value.every(isWikilink)) ? 'links' : undefined;
  // `desconocido` is what a migrated note says when nobody knew: choosing a person replaces it.
  if (known === 'link') return value === undefined || isWikilink(value) || value === 'desconocido' ? 'link' : undefined;
  if (known === 'list') return value === undefined || (Array.isArray(value) && value.every((item) => typeof item === 'string')) ? 'list' : undefined;
  if (known === 'boolean') return value === undefined || typeof value === 'boolean' ? 'boolean' : undefined;
  if (known) return text ? known : undefined;
  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'number') return 'number';
  if (Array.isArray(value)) {
    if (value.length && value.every(isWikilink)) return 'links';
    return value.every((item) => typeof item === 'string') ? 'list' : undefined;
  }
  if (typeof value === 'string') return isWikilink(value) ? undefined : value.length > 120 ? 'longtext' : 'text';
  return undefined;
}

/**
 * The fields the panel edits in a note of `type`: those it has, in their order, that the server lets
 * change and another page does not own, then the optional ones of the type it does not have yet. The
 * repository of a module is chosen among those of its project, when the page knows them (SC-2026-027), and the area of
 * a project among the configuration's (SC-2026-049).
 * @param {string} type
 * @param {Record<string, unknown>} frontmatter
 * @param {{ repositorios?: string[], areas?: string[] }} [project]
 * @returns {EditableField[]}
 */
export function editableFields(type, frontmatter, project = {}) {
  if (!isEditable(type)) return [];
  const names = [...new Set([...Object.keys(frontmatter), ...(OPTIONAL[/** @type {keyof typeof OPTIONAL} */ (type)] ?? []), 'tags'])];
  const repositories = type === 'modulo' ? (project.repositorios ?? []) : [];
  const areas = type === 'proyecto' ? (project.areas ?? []) : [];
  return names.flatMap((name) => {
    if (isLocked(type, name)) return [];
    const value = frontmatter[name];
    if (name === 'area' && areas.length && (value === undefined || typeof value === 'string')) {
      const current = typeof value === 'string' && !areas.includes(value) ? [value] : [];
      return [{ name, label: fieldLabel(name), kind: /** @type {FieldKind} */ ('choice'), value, options: ['', ...current, ...areas] }];
    }
    if (name === 'repositorio' && repositories.length && (value === undefined || typeof value === 'string')) {
      const current = typeof value === 'string' && !repositories.includes(value) ? [value] : [];
      return [{ name, label: fieldLabel(name), kind: /** @type {FieldKind} */ ('choice'), value, options: ['', ...current, ...repositories] }];
    }
    const kind = kindOf(name, value);
    if (!kind) return [];
    /** @type {EditableField} */
    const field = { name, label: fieldLabel(name), kind, value };
    if (kind === 'choice') {
      const allowed = FIELD_OPTIONS[/** @type {keyof typeof FIELD_OPTIONS} */ (name)];
      // A value outside the list stays selectable, so opening the form does not change it; an absent field may stay absent.
      const current = typeof value === 'string' && !allowed.includes(value) ? [value] : [];
      field.options = [...(value === undefined ? [''] : []), ...current, ...allowed];
    }
    return [field];
  });
}

/** What the control of `field` starts with. @param {EditableField} field @returns {FieldDraft} */
export function fieldDraft({ kind, value }) {
  if (kind === 'boolean') return value === true;
  if (kind === 'links') return Array.isArray(value) ? value.map(String) : [];
  if (kind === 'link') return isWikilink(value) ? [String(value)] : [];
  if (kind === 'list') return Array.isArray(value) ? value.join('\n') : '';
  return value === undefined || value === null ? '' : String(value);
}

/** The lines of a list, without blanks. @param {string} text */
function lines(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * What is wrong in the drafts, by field: what the API would reject before reaching the service.
 * @param {EditableField[]} fields
 * @param {Record<string, FieldDraft>} drafts
 * @returns {Record<string, string>}
 */
export function fieldProblems(fields, drafts) {
  /** @type {Record<string, string>} */
  const problems = {};
  for (const { name, kind } of fields) {
    const draft = drafts[name];
    if (typeof draft !== 'string') continue;
    const text = draft.trim();
    if (kind === 'number' && text && !Number.isFinite(Number(text))) problems[name] = 'Escriba un número.';
    else if (kind === 'date' && text && !DAY.test(text)) problems[name] = 'Escriba la fecha como AAAA-MM-DD.';
    else if (kind === 'list') {
      const items = lines(draft);
      if (items.length > MAX_LIST_ITEMS) problems[name] = `Escriba hasta ${MAX_LIST_ITEMS} elementos, uno por línea.`;
      else if (items.some((item) => item.length > MAX_LIST_ITEM)) problems[name] = `Cada elemento tiene hasta ${MAX_LIST_ITEM} caracteres.`;
    } else if (text.length > MAX_FIELD_TEXT) problems[name] = `Escriba hasta ${MAX_FIELD_TEXT} caracteres.`;
  }
  return problems;
}

/** @param {FieldKind} kind @param {FieldDraft} draft @returns {FieldValue} */
function draftValue(kind, draft) {
  if (typeof draft === 'boolean') return draft;
  // A single link with none left removes the field; `desconocido` read as none, so it stays unless a person is chosen.
  if (kind === 'link') return Array.isArray(draft) ? (draft[0] ?? null) : null;
  if (Array.isArray(draft)) return draft;
  if (kind === 'list') return lines(draft);
  const text = draft.trim();
  if (!text) return null; // An empty field is removed from the note.
  return kind === 'number' ? Number(text) : text;
}

/**
 * The `set_field` operations for the fields whose value changed: only those, so a field the
 * administrator did not touch is written as it was. Values are compared as they would be sent, so
 * spaces or blank lines alone are not a change, nor is an absent field left empty.
 * @param {EditableField[]} fields
 * @param {Record<string, FieldDraft>} initial
 * @param {Record<string, FieldDraft>} drafts
 * @returns {EntryOperation[]}
 */
export function fieldOperations(fields, initial, drafts) {
  return fields.flatMap(({ name, kind }) => {
    const draft = drafts[name];
    const before = initial[name];
    if (draft === undefined || before === undefined) return [];
    const valor = draftValue(kind, draft);
    if (JSON.stringify(valor) === JSON.stringify(draftValue(kind, before))) return [];
    return [{ op: /** @type {const} */ ('set_field'), campo: name, valor }];
  });
}

const HEADING = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const FENCE = /^(`{3,}|~{3,})/;

/**
 * The headings of a body, by line: those inside a code block do not count.
 * @param {string[]} lines
 * @returns {Array<{ title: string, level: number, line: number }>}
 */
function headingsOf(lines) {
  /** @type {Array<{ title: string, level: number, line: number }>} */
  const headings = [];
  /** @type {string | undefined} */
  let fence;
  lines.forEach((line, index) => {
    const marker = FENCE.exec(line.trim())?.[1];
    if (marker) {
      if (!fence) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = undefined;
      return;
    }
    if (fence) return;
    const heading = HEADING.exec(line);
    if (heading) headings.push({ title: heading[2] ?? '', level: heading[1]?.length ?? 1, line: index });
  });
  return headings;
}

/** @param {string} title */
function normalizeTitle(title) {
  return title
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();
}

/**
 * The sections of a body, as the server reads them: headings inside code blocks do not count, and the
 * text of a section stops at the next heading, as `replace_section` replaces it (its subsections stay).
 * @param {string} body
 * @returns {BodySection[]}
 */
export function bodySections(body) {
  const all = body.split('\n');
  const headings = headingsOf(all);
  return headings.map((heading, index) => ({
    title: heading.title,
    level: heading.level,
    content: all
      .slice(heading.line + 1, headings[index + 1]?.line ?? all.length)
      .join('\n')
      .trim(),
  }));
}

/**
 * The sections the panel edits: below the title (`##` and deeper), and only those the server finds
 * by their name: among the headings with that name, the shallowest one, first in the note. A nested
 * `### Pruebas` is not editable on its own while a `## Pruebas` exists.
 * @param {string} body
 */
export function editableSections(body) {
  const sections = bodySections(body).filter((section) => section.level >= 2);
  return sections.filter((section) => {
    const key = normalizeTitle(section.title);
    const found = sections.filter((other) => normalizeTitle(other.title) === key).sort((a, b) => a.level - b.level)[0];
    return found === section;
  });
}

/**
 * The `replace_section` operations for the sections whose text changed, from the last one in the note
 * to the first: the server finds each by name in the note as it goes, so a heading that a new text
 * adds (`### Solución` inside «Contexto») cannot catch the replacement meant for a later section.
 * @param {BodySection[]} sections As `editableSections` gives them, in the order of the note.
 * @param {Record<string, string>} drafts The text of each section, by title.
 * @returns {EntryOperation[]}
 */
export function sectionOperations(sections, drafts) {
  return sections
    .filter((section) => drafts[section.title] !== undefined && drafts[section.title] !== section.content)
    .reverse()
    .map((section) => ({ op: /** @type {const} */ ('replace_section'), seccion: section.title, contenido: drafts[section.title] ?? '' }));
}

/**
 * The section a name refers to, as the server finds it: never the title (level 1), the shallowest
 * heading with that name and the first in the note among those. `own` is the line where its own text
 * stops: its first subsection, or the next heading of the same level or higher.
 * @param {string[]} lines
 * @param {string} title
 */
function findSection(lines, title) {
  const headings = headingsOf(lines);
  const wanted = normalizeTitle(title);
  const found = headings.filter((heading) => heading.level > 1 && normalizeTitle(heading.title) === wanted).sort((a, b) => a.level - b.level)[0];
  if (!found) return undefined;
  const after = headings.filter((heading) => heading.line > found.line);
  const end = after.find((heading) => heading.level <= found.level)?.line ?? lines.length;
  const own = after.find((heading) => heading.line < end)?.line ?? end;
  return { line: found.line, own };
}

/**
 * The body with `content` as the whole own text of the section `title` (its subsections stay), as
 * `replace_section` leaves it on the server (src/knowledge/note.ts): only that section's lines change,
 * with a blank line on each side; a section that does not exist is added at the end.
 * @param {string} body
 * @param {string} title
 * @param {string} content
 */
export function replaceSection(body, title, content) {
  const lines = body.split('\n');
  const section = findSection(lines, title);
  const text = content.trim();
  if (!section) return `${[body.trim(), `## ${title.trim()}`, text].filter(Boolean).join('\n\n')}\n`;
  lines.splice(section.line + 1, section.own - section.line - 1, ...(text ? ['', text, ''] : ['']));
  return `${lines.join('\n').trim()}\n`;
}

/**
 * The body as the server would leave it after the `replace_section` operations, in their order: what a
 * proposal to replace the body carries when the change could not be saved directly.
 * @param {string} body
 * @param {EntryOperation[]} operations
 */
export function applySections(body, operations) {
  return operations.reduce(
    (current, operation) => (operation.op === 'replace_section' ? replaceSection(current, operation.seccion, operation.contenido) : current),
    body,
  );
}
