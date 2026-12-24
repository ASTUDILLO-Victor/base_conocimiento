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

/** One of eight hues, always the same for the same text (FNV-1a of its letters). @param {string} text */
function toneOf(text) {
  let sum = 2166136261;
  for (const letter of text) sum = Math.imul(sum ^ letter.charCodeAt(0), 16777619) >>> 0;
  return [255, 25, 300, 165, 75, 350, 215, 130][(sum >>> 5) % 8] ?? 255;
}

/** A person's initials in a circle of their hue. @param {{ name: string, user?: string, size?: MarkSize }} props */
export function Avatar({ name, user = '', size = 'md' }) {
  return html`<span class=${`kb-avatar kb-avatar--${size}`} style=${{ '--tono': toneOf(user || name) }} aria-hidden="true">${initials(name, user)}</span>`;
}

/** A project's code in a square of the hue of its family (of its code without one). @param {{ code: string, family?: string, size?: MarkSize }} props */
export function Monogram({ code, family = '', size = 'md' }) {
  return html`<span class=${`kb-avatar kb-avatar--cuadro kb-avatar--${size}`} style=${{ '--tono': toneOf(family || code) }} aria-hidden="true">${code.slice(0, 2)}</span>`;
}

/** The icon and the hue of each kind of record. @type {Record<string, [IconName, number]>} */
const TYPES = {
  fix: ['arreglo', 25],
  funcionalidad: ['brillo', 250],
  decision: ['decision', 300],
  conocimiento: ['idea', 80],
  documento: ['documentos', 40],
  modulo: ['caja', 200],
  opcion: ['opcion', 220],
  'opcion-nueva': ['brillo', 190],
  arquitectura: ['capas', 275],
  proyecto: ['proyectos', 255],
  tabla: ['tabla', 230],
  usuario: ['usuarios', 345],
  propuesta: ['propuestas', 65],
  indice: ['entradas', 270],
};

/** The icon of a kind of record (a fix, a decision, a document…) in a square of its hue. @param {{ type: string, size?: MarkSize }} props */
export function TypeMark({ type, size = 'md' }) {
  const [icon, tone] = TYPES[type] ?? ['entradas', 270];
  return html`<span class=${`kb-avatar kb-avatar--cuadro kb-avatar--${size}`} style=${{ '--tono': tone }} aria-hidden="true"><${Icon} name=${icon} size=${size === 'lg' ? 22 : 15} /></span>`;
}
