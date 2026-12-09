// @ts-check
import { bodySections, fieldLabel } from './entries.js';

/**
 * A change written over a version someone else changed meanwhile (SC-2026-027): what the other changed, what the change
 * of the person touches, and where both touched the same field or section. Without a clash, the change of the person
 * applies over the new version as it is; with one, the page shows both values and the person decides.
 *
 * @typedef {import('./entries.js').EntryOperation} EntryOperation
 * @typedef {{ frontmatter: Record<string, unknown>, body: string }} NoteVersion
 * @typedef {{ fields: string[], sections: string[] }} Parts
 * @typedef {{ part: string, label: string, mine: string, theirs: string }} ClashRow One field or section both changed.
 * @typedef {{ other: Parts, clashes: ClashRow[] }} Conflict
 */

/** Fields every write changes on its own: not a change of the other person. */
const BOOKKEEPING = new Set(['actualizado', 'actualizado_por']);

/** A section is found by its name as the server finds it: without accents nor case. @param {string} title */
function sectionKey(title) {
  return title
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();
}

/** @param {NoteVersion} note */
function sectionsOf(note) {
  return new Map(bodySections(note.body).map((section) => [sectionKey(section.title), section]));
}

/** A value as the page shows it: lists one per line, an absent one as «(sin valor)». @param {unknown} value */
function shown(value) {
  if (value === undefined || value === null || value === '') return '(sin valor)';
  if (Array.isArray(value)) return value.map(String).join('\n');
  return String(value);
}

/**
 * What changed from `base` to `current`: the fields whose value differs and the sections whose text differs.
 * @param {NoteVersion} base
 * @param {NoteVersion} current
 * @returns {Parts}
 */
export function changedParts(base, current) {
  const names = new Set([...Object.keys(base.frontmatter), ...Object.keys(current.frontmatter)]);
  const fields = [...names].filter((name) => !BOOKKEEPING.has(name) && JSON.stringify(base.frontmatter[name]) !== JSON.stringify(current.frontmatter[name]));
  const before = sectionsOf(base);
  const after = sectionsOf(current);
  const sections = [...new Set([...before.keys(), ...after.keys()])]
    .filter((key) => before.get(key)?.content !== after.get(key)?.content)
    .map((key) => after.get(key)?.title ?? before.get(key)?.title ?? key);
  return { fields, sections };
}

/**
 * What a change touches: the fields it sets or adds a relation to, and the sections it replaces.
 * @param {EntryOperation[]} operations
 * @returns {Parts}
 */
export function touchedParts(operations) {
  return {
    fields: [...new Set(operations.flatMap((operation) => (operation.op === 'replace_section' ? [] : [operation.campo])))],
    sections: [...new Set(operations.flatMap((operation) => (operation.op === 'replace_section' ? [operation.seccion] : [])))],
  };
}

/**
 * The conflict of `operations`, written over `base`, with the version on disk now.
 * @param {NoteVersion} base
 * @param {NoteVersion} current
 * @param {EntryOperation[]} operations
 * @returns {Conflict}
 */
export function conflictOf(base, current, operations) {
  const other = changedParts(base, current);
  const otherSections = new Set(other.sections.map(sectionKey));
  const now = sectionsOf(current);
  /** @type {ClashRow[]} */
  const clashes = [];
  for (const operation of operations) {
    if (operation.op === 'replace_section') {
      const key = sectionKey(operation.seccion);
      if (otherSections.has(key))
        clashes.push({ part: `seccion:${key}`, label: operation.seccion, mine: operation.contenido, theirs: now.get(key)?.content ?? '(sin valor)' });
    } else if (other.fields.includes(operation.campo) && !clashes.some((clash) => clash.part === `campo:${operation.campo}`)) {
      const mine = operation.op === 'set_field' ? shown(operation.valor) : `agregar ${operation.destino_id}`;
      clashes.push({ part: `campo:${operation.campo}`, label: fieldLabel(operation.campo), mine, theirs: shown(current.frontmatter[operation.campo]) });
    }
  }
  return { other, clashes };
}
