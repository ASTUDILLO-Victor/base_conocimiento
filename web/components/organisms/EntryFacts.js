// @ts-check
import { commitUrl, fieldLabel, isWikilink, linkAlias, linkedId, typeLabel } from '../../core/entries.js';
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { StatusBadge } from '../atoms/StatusBadge.js';
import { KeyValueList } from '../molecules/KeyValueList.js';
import { VerificationBadge } from '../molecules/VerificationBadge.js';

/** The fields that hold a state: each shows as a badge with its name (SC-2026-039). */
const STATE_FIELDS = new Set(['estado', 'estado_cambio', 'estado_decision', 'estado_proyecto']);

/** Shown elsewhere on the page: the ID and the title head it. */
const NOT_LISTED = new Set(['id', 'titulo']);

/** A link as the ID of the note it points to, with its text when it has one. @param {unknown} value */
function linkValue(value) {
  const id = linkedId(value);
  if (!id) return String(value);
  const alias = linkAlias(value);
  return html`<${EntryRef} id=${id} />${alias && alias !== id ? html` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${alias}</span>` : null}`;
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
  if (STATE_FIELDS.has(name) && typeof value === 'string') return html`<${StatusBadge} value=${value} />`;
  if (isWikilink(value)) return linkValue(value);
  if (Array.isArray(value)) {
    if (!value.length) return '—';
    if (value.every(isWikilink))
      return html`<span class="flex flex-wrap gap-x-2 gap-y-1">${value.map((item) => html`<span key=${String(item)}>${linkValue(item)}</span>`)}</span>`;
    return value.map(String).join(', ');
  }
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (name === 'creado' || name === 'actualizado' || name.startsWith('fecha_')) return formatDay(value);
  if (typeof value === 'object') return html`<code>${JSON.stringify(value)}</code>`;
  return String(value);
}

/**
 * The commits of a change, each one a link to its page in GitLab when the repository is known.
 * @param {unknown} value
 * @param {string | undefined} repository
 */
function commitsValue(value, repository) {
  if (!Array.isArray(value) || !value.length) return fieldValue('commits', value);
  return html`<span class="flex flex-wrap gap-x-2 gap-y-1">${value.map((sha) => {
    const url = commitUrl(repository, String(sha));
    const code = html`<code>${String(sha)}</code>`;
    return html`<span key=${String(sha)}>${url ? html`<a href=${url} target="_blank" rel="noopener noreferrer">${code}</a>` : code}</span>`;
  })}</span>`;
}

/**
 * Every field of a note, in the order of its frontmatter, and where the note lives in the vault. The
 * commits link to GitLab through `repository`: the one the change names, or the only one of its project.
 * @param {{ frontmatter: Record<string, unknown>, path: string, repository?: string }} props
 */
export function EntryFacts({ frontmatter, path, repository }) {
  const items = Object.entries(frontmatter)
    .filter(([name]) => !NOT_LISTED.has(name))
    .map(([name, value]) => ({ label: fieldLabel(name), value: name === 'commits' ? commitsValue(value, repository) : fieldValue(name, value) }));
  return html`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${KeyValueList} items=${[...items, { label: 'Archivo', value: html`<code class="wrap-anywhere">${path}</code>` }]} />
  </div>`;
}
