// @ts-check
import { applySections, ENTRY_ID, linkedId, MAX_SECTION } from './entries.js';
import { hasRole } from './roles.js';

/**
 * What the panel needs to review a proposal: what each kind of change does, whose it is, whether its
 * entry changed since, the content it proposes, and how that content differs from the current one.
 * The rules repeat the server's (src/service/proposals.ts): the server has the last word.
 */

const CHANGE_LABELS = {
  crear: 'Crear una entrada',
  eliminar: 'Eliminar la entrada',
  archivar: 'Archivar la entrada',
  reemplazar_cuerpo: 'Reemplazar el contenido',
  renombrar: 'Renombrar',
  mover: 'Mover a otro módulo',
  otro: 'Otro cambio',
};

/** @param {unknown} kind */
export function changeLabel(kind) {
  return CHANGE_LABELS[/** @type {keyof typeof CHANGE_LABELS} */ (String(kind))] ?? String(kind ?? '—');
}

/** The proposed body travels in a four-backtick fence, so it may hold ``` blocks of its own. */
const PROPOSED_BLOCK = /````markdown\n([\s\S]*?)\n````/;
/** The entry a `crear` proposal asks for travels as JSON in a four-backtick fence, as the server wrote it. */
const PROPOSED_ENTRY = /````json\n([\s\S]*?)\n````/;
export const MIN_COMMENT = 3;
export const MAX_COMMENT = 2000;
export const MIN_REASON = 5;
export const MAX_REASON_PROPOSAL = 2000;
export const MIN_TITLE = 5;
export const MAX_TITLE = 120;

/**
 * The content a `reemplazar_cuerpo` proposal puts in place of the entry's body, as approving it writes it.
 * @param {string} body The body of the proposal.
 */
export function proposedContent(body) {
  const block = PROPOSED_BLOCK.exec(body);
  return block ? `${(block[1] ?? '').trim()}\n` : undefined;
}

/**
 * @typedef {{
 *   tipo: string,
 *   titulo: string,
 *   campos?: Record<string, unknown>,
 *   secciones?: Record<string, string>,
 *   modulo?: string,
 *   afecta?: string[],
 *   relacionados?: string[],
 *   estado?: string,
 *   allow_similar?: boolean,
 * }} ProposedEntry The entry a `crear` proposal asks for: what create_entry takes, without the project.
 */

/**
 * The entry a `crear` proposal would create, as its body keeps it; undefined when the block is missing
 * or is not an entry (the server refuses to apply it then).
 * @param {string} body The body of the proposal.
 * @returns {ProposedEntry | undefined}
 */
export function proposedEntry(body) {
  const block = PROPOSED_ENTRY.exec(body);
  if (!block) return undefined;
  try {
    const parsed = JSON.parse(block[1] ?? '');
    return parsed && typeof parsed === 'object' && typeof parsed.tipo === 'string' && typeof parsed.titulo === 'string' ? parsed : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Whether `user` made the proposal: nobody reviews their own (ADR-007), the administrator neither.
 * @param {Record<string, unknown>} frontmatter
 * @param {string} user
 */
export function isOwnProposal(frontmatter, user) {
  return linkedId(frontmatter['solicitante']) === `USR-${user}`;
}

/**
 * Whether the entry changed since the proposal was made, so approving it would fail: the reviewer would
 * be approving a change on a version nobody saw. «Otro cambio» changes nothing on approval, and the
 * server does not check it; «Crear una entrada» has no entry yet.
 * @param {Record<string, unknown>} frontmatter
 * @param {string | undefined} currentVersion
 */
export function entryChangedSince(frontmatter, currentVersion) {
  if (frontmatter['tipo_cambio'] === 'otro' || frontmatter['tipo_cambio'] === 'crear') return false;
  return typeof frontmatter['version_base'] === 'string' && currentVersion !== undefined && frontmatter['version_base'] !== currentVersion;
}

/** What is wrong with the comment of a review, if anything. @param {string} text */
export function commentProblem(text) {
  const length = text.trim().length;
  return length >= MIN_COMMENT && length <= MAX_COMMENT
    ? undefined
    : `Explique la decisión en ${MIN_COMMENT} a ${MAX_COMMENT} caracteres: queda en la propuesta.`;
}

/** Beyond this many line pairs, the comparison shows everything as removed and added. */
const MAX_CELLS = 4_000_000;

/**
 * The lines that change from `before` to `after`, as a unified diff of one block (` ` kept, `-`
 * removed, `+` added), for `DiffView`. It follows the longest run of lines both texts share.
 * @param {string} before
 * @param {string} after
 */
export function lineDiff(before, after) {
  const a = before.replace(/\n$/, '').split('\n');
  const b = after.replace(/\n$/, '').split('\n');
  const header = '@@ contenido actual → contenido propuesto @@';
  if (a.length * b.length > MAX_CELLS) return [header, ...a.map((line) => `-${line}`), ...b.map((line) => `+${line}`)].join('\n');
  // common[i * width + j]: how many lines a[i..] and b[j..] share, in order.
  const width = b.length + 1;
  const common = new Uint32Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i * width + j] =
        a[i] === b[j] ? (common[(i + 1) * width + j + 1] ?? 0) + 1 : Math.max(common[(i + 1) * width + j] ?? 0, common[i * width + j + 1] ?? 0);
    }
  }
  const lines = [header];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      lines.push(` ${a[i++]}`);
      j++;
    } else if ((common[(i + 1) * width + j] ?? 0) >= (common[i * width + j + 1] ?? 0)) {
      lines.push(`-${a[i++]}`);
    } else {
      lines.push(`+${b[j++]}`);
    }
  }
  while (i < a.length) lines.push(`-${a[i++]}`);
  while (j < b.length) lines.push(`+${b[j++]}`);
  return lines.join('\n');
}

/**
 * @typedef {import('./entries.js').EntryOperation} EntryOperation
 * @typedef {{ tipo: string, nuevo_titulo: string, destino_modulo: string, contenido_propuesto: string, motivo: string }} ProposalValues
 *   What the form to propose a change holds.
 * @typedef {{ id: string, version: string, title: string, module?: string, body: string }} ProposalTarget The entry the proposal is about.
 */

/** What a person proposes from an entry, in the order the form offers it; `crear` starts from a new entry. */
export const PROPOSABLE_KINDS = ['renombrar', 'mover', 'archivar', 'eliminar', 'reemplazar_cuerpo', 'otro'];
/** Only the administrator proposes changes on these notes (`NOT_PROPOSABLE` in src/service/proposals.ts). */
const ADMIN_ONLY = ['proyecto', 'indice', 'usuario', 'propuesta'];

/**
 * The kinds of change a person with `role` may propose on an entry, as the server takes them: none on
 * the notes only the administrator manages, no «archivar» on what is already archived, no «mover» for
 * a module (it is not moved to another module) and no «reemplazar_cuerpo»
 * while the body arrived cut, since the proposal would start from part of it.
 * @param {Record<string, unknown>} frontmatter
 * @param {string} role
 * @param {boolean} [truncated]
 * @returns {string[]}
 */
export function allowedKinds(frontmatter, role, truncated = false) {
  const type = String(frontmatter['tipo'] ?? '');
  if (ADMIN_ONLY.includes(type) && !hasRole(role, 'admin')) return [];
  return PROPOSABLE_KINDS.filter((kind) => {
    if (kind === 'archivar') return frontmatter['estado'] !== 'archivado';
    if (kind === 'mover') return type !== 'modulo' && !ADMIN_ONLY.includes(type);
    if (kind === 'reemplazar_cuerpo') return !truncated;
    return true;
  });
}

/**
 * The proposal that takes the place of a change the server refused as sensitive, from what it
 * suggested (`sugerencia`): renaming, moving and archiving have their own; any other sensitive change
 * replaces the body if it touched the sections, and otherwise is described for the reviewer.
 * @param {string | undefined} suggestion
 * @param {EntryOperation[]} operations
 * @returns {string | undefined}
 */
export function kindFor(suggestion, operations) {
  if (suggestion === 'proponer_renombrar') return 'renombrar';
  if (suggestion === 'proponer_mover') return 'mover';
  if (suggestion === 'proponer_archivar') return 'archivar';
  if (suggestion === 'proponer') return operations.some((operation) => operation.op === 'replace_section') ? 'reemplazar_cuerpo' : 'otro';
  return undefined;
}

/** @type {ProposalValues} */
export const NO_PROPOSAL = { tipo: '', nuevo_titulo: '', destino_modulo: '', contenido_propuesto: '', motivo: '' };

/** A value of a field, as the reviewer reads it in the reason. @param {unknown} value */
function shown(value) {
  if (value === null || value === '') return '(sin valor)';
  return Array.isArray(value) ? value.join(', ') : String(value);
}

/**
 * What the form starts with when a change could not be saved because it needs a proposal: the kind and
 * what was being changed, so nothing is typed twice. A body replacement carries the body as the server
 * would have left it; «otro» lists the changes in the reason, since approving it changes no note.
 * @param {string} kind
 * @param {{ operaciones: EntryOperation[], motivo: string }} change
 * @param {string} body The entry's body.
 * @returns {ProposalValues}
 */
export function proposalFromChange(kind, change, body) {
  /** @type {ProposalValues} */
  const values = { ...NO_PROPOSAL, tipo: kind, motivo: change.motivo };
  for (const operation of change.operaciones) {
    if (operation.op !== 'set_field') continue;
    if (operation.campo === 'titulo' && typeof operation.valor === 'string') values.nuevo_titulo = operation.valor;
    if (operation.campo === 'modulo' && typeof operation.valor === 'string') {
      const destination = linkedId(operation.valor) ?? operation.valor;
      if (ENTRY_ID.test(destination)) values.destino_modulo = destination;
    }
  }
  if (kind === 'reemplazar_cuerpo') values.contenido_propuesto = applySections(body, change.operaciones);
  if (kind === 'otro') {
    const asked = change.operaciones.map((operation) => {
      if (operation.op === 'set_field') return `${operation.campo}: ${shown(operation.valor)}`;
      if (operation.op === 'add_relation') return `${operation.campo}: agregar ${operation.destino_id}`;
      return `sección «${operation.seccion}»: reemplazar su contenido`;
    });
    values.motivo = [asked.length ? `Cambios pedidos: ${asked.join('; ')}.` : '', change.motivo].filter(Boolean).join(' ').slice(0, MAX_REASON_PROPOSAL);
  }
  return values;
}

/**
 * What is wrong with a proposal before it is sent, by field: the same limits the API checks, and a
 * change that would leave the entry as it is.
 * @param {ProposalValues} values
 * @param {ProposalTarget} target
 * @returns {Partial<Record<keyof ProposalValues, string>>}
 */
export function validateProposal(values, target) {
  /** @type {Partial<Record<keyof ProposalValues, string>>} */
  const problems = {};
  const reason = values.motivo.trim();
  if (reason.length < MIN_REASON || reason.length > MAX_REASON_PROPOSAL) {
    problems.motivo = `Explique el motivo en ${MIN_REASON} a ${MAX_REASON_PROPOSAL} caracteres: lo lee quien revisa la propuesta.`;
  }
  if (!PROPOSABLE_KINDS.includes(values.tipo)) problems.tipo = 'Elija el tipo de cambio.';
  if (values.tipo === 'renombrar') {
    const title = values.nuevo_titulo.trim();
    if (title.length < MIN_TITLE || title.length > MAX_TITLE) problems.nuevo_titulo = `Escriba el título nuevo, de ${MIN_TITLE} a ${MAX_TITLE} caracteres.`;
    else if (title === target.title) problems.nuevo_titulo = 'Es el título actual: escriba el nuevo.';
  }
  if (values.tipo === 'mover') {
    if (!values.destino_modulo) problems.destino_modulo = 'Elija el módulo de destino.';
    else if (values.destino_modulo === target.module) problems.destino_modulo = 'La entrada ya está en ese módulo.';
  }
  if (values.tipo === 'reemplazar_cuerpo') {
    const content = values.contenido_propuesto.trim();
    if (!content) problems.contenido_propuesto = 'Escriba el contenido que propone.';
    else if (values.contenido_propuesto.length > MAX_SECTION) problems.contenido_propuesto = `Supera ${MAX_SECTION.toLocaleString('es')} caracteres.`;
    else if (content === target.body.trim()) problems.contenido_propuesto = 'Es el contenido actual: cámbielo antes de proponerlo.';
  }
  return problems;
}

/**
 * The body of `POST /proposals` for a change on `target`, with only what its kind takes, against the
 * version that was read: approving it fails if the entry changed in between.
 * @param {ProposalValues} values
 * @param {ProposalTarget} target
 */
export function proposalBody(values, target) {
  return {
    id: target.id,
    tipo_cambio: values.tipo,
    expected_version: target.version,
    motivo: values.motivo.trim(),
    ...(values.tipo === 'renombrar' ? { nuevo_titulo: values.nuevo_titulo.trim() } : {}),
    ...(values.tipo === 'mover' ? { destino_modulo: values.destino_modulo } : {}),
    ...(values.tipo === 'reemplazar_cuerpo' ? { contenido_propuesto: values.contenido_propuesto } : {}),
  };
}
