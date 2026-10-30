// @ts-check
import { fieldLabel, isWikilink, linkAlias, linkedId, typeLabel } from '../../core/entries.js';
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { KeyValueList } from '../molecules/KeyValueList.js';
import { VerificationBadge } from '../molecules/VerificationBadge.js';

/** Shown elsewhere on the page: the ID and the title head it. */
const NOT_LISTED = new Set(['id', 'titulo']);

/** A link as the ID of the note it points to, with its text when it has one. @param {unknown} value */
function linkValue(value) {
  const id = linkedId(value);
  if (!id) return String(value);
  const alias = linkAlias(value);
  return html`<${EntryRef} id=${id} />${alias && alias !== id ? html` <span class="kb-muted">${alias}</span>` : null}`;
}

/**
 * A field of the frontmatter as text: links to their entries, days in local format, lists separated by
 * commas.
 * @param {string} name
 * @param {unknown} value
 * @returns {import('preact').ComponentChildren}
 */
export function fieldValue(name, value) {
  if (value === undefined || value === null || value === '') return '—';
  if (name === 'tipo') return typeLabel(String(value));
  if (name === 'verificacion') return html`<${VerificationBadge} value=${value} />`;
  if (isWikilink(value)) return linkValue(value);
  if (Array.isArray(value)) {
    if (!value.length) return '—';
    if (value.every(isWikilink)) return html`<span class="kb-refs">${value.map((item) => html`<span key=${String(item)}>${linkValue(item)}</span>`)}</span>`;
    return value.map(String).join(', ');
  }
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (name === 'creado' || name === 'actualizado' || name.startsWith('fecha_')) return formatDay(value);
  if (typeof value === 'object') return html`<code>${JSON.stringify(value)}</code>`;
  return String(value);
}

/**
 * Every field of a note, in the order of its frontmatter, and where the note lives in the vault.
 * @param {{ frontmatter: Record<string, unknown>, path: string }} props
 */
export function EntryFacts({ frontmatter, path }) {
  const items = Object.entries(frontmatter)
    .filter(([name]) => !NOT_LISTED.has(name))
    .map(([name, value]) => ({ label: fieldLabel(name), value: fieldValue(name, value) }));
  return html`<div class="kb-card">
    <${KeyValueList} items=${[...items, { label: 'Archivo', value: html`<code class="kb-path">${path}</code>` }]} />
  </div>`;
}
