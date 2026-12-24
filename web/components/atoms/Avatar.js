// @ts-check
import { html } from '../../core/html.js';
import { initials } from '../../core/shell.js';
import { Icon } from './Icon.js';

/**
 * The marks that put a face to a row (SC-2026-042): a person's initials, a project's code, the kind of a record.
 * They are decoration, since the text next to them says who or what it is. Each one gets its hue from what it
 * marks, so the same person or project always has the same color.
 *
 * @typedef {'sm' | 'md' | 'lg'} MarkSize
 * @typedef {import('./Icon.js').IconName} IconName
 */

/** The eight hues of the people and the projects, as the utility that sets --tono (a class: the CSP admits no style). */
const HUES = ['[--tono:255]', '[--tono:25]', '[--tono:300]', '[--tono:165]', '[--tono:75]', '[--tono:350]', '[--tono:215]', '[--tono:130]'];

/** One of the eight hues, always the same for the same text (FNV-1a of its letters). @param {string} text */
function toneOf(text) {
  let sum = 2166136261;
  for (const letter of text) sum = Math.imul(sum ^ letter.charCodeAt(0), 16777619) >>> 0;
  return HUES[(sum >>> 5) % 8] ?? '[--tono:255]';
}

/** A round mark and a square one, by size. @type {Record<MarkSize, string>} */
const ROUND = {
  sm: 'inline-grid place-items-center w-6.5 h-6.5 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]',
  md: 'inline-grid place-items-center w-8 h-8 rounded-full [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]',
  lg: 'inline-grid place-items-center w-12 h-12 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]',
};
/** @type {Record<MarkSize, string>} */
const SQUARE = {
  sm: 'inline-grid place-items-center w-6.5 h-6.5 rounded-lg [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]',
  md: 'inline-grid place-items-center w-8 h-8 rounded-lg [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]',
  lg: 'inline-grid place-items-center w-12 h-12 rounded-xl [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]',
};

/** A person's initials in a circle of their hue. @param {{ name: string, user?: string, size?: MarkSize }} props */
export function Avatar({ name, user = '', size = 'md' }) {
  return html`<span class=${`${ROUND[size]} ${toneOf(user || name)}`} aria-hidden="true">${initials(name, user)}</span>`;
}

/** A project's code in a square of the hue of its family (of its code without one). @param {{ code: string, family?: string, size?: MarkSize }} props */
export function Monogram({ code, family = '', size = 'md' }) {
  return html`<span class=${`${SQUARE[size]} ${toneOf(family || code)}`} aria-hidden="true">${code.slice(0, 2)}</span>`;
}

/** The icon and the hue of each kind of record. @type {Record<string, [IconName, string]>} */
const TYPES = {
  fix: ['arreglo', '[--tono:25]'],
  funcionalidad: ['brillo', '[--tono:250]'],
  decision: ['decision', '[--tono:300]'],
  conocimiento: ['idea', '[--tono:80]'],
  documento: ['documentos', '[--tono:40]'],
  modulo: ['caja', '[--tono:200]'],
  opcion: ['opcion', '[--tono:220]'],
  'opcion-nueva': ['brillo', '[--tono:190]'],
  arquitectura: ['capas', '[--tono:275]'],
  proyecto: ['proyectos', '[--tono:255]'],
  tabla: ['tabla', '[--tono:230]'],
  usuario: ['usuarios', '[--tono:345]'],
  propuesta: ['propuestas', '[--tono:65]'],
  indice: ['entradas', '[--tono:270]'],
};

/** The icon of a kind of record (a fix, a decision, a document…) in a square of its hue. @param {{ type: string, size?: MarkSize }} props */
export function TypeMark({ type, size = 'md' }) {
  const [icon, tone] = TYPES[type] ?? ['entradas', '[--tono:270]'];
  return html`<span class=${`${SQUARE[size]} ${tone}`} aria-hidden="true"><${Icon} name=${icon} size=${size === 'lg' ? 22 : 15} /></span>`;
}
