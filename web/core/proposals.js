// @ts-check
import { linkedId } from './entries.js';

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
