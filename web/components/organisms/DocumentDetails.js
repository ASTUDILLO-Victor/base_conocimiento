// @ts-check
import { formatBytes } from '../../core/documents.js';
import { bodySections } from '../../core/entries.js';
import { html } from '../../core/html.js';
import { Heading } from '../atoms/Heading.js';
import { KeyValueList } from '../molecules/KeyValueList.js';
import { attachmentName } from './DocumentTable.js';
import { fieldValue } from './EntryFacts.js';

/** @typedef {import('../../core/types.js').EntryDetail} EntryDetail */

/** The text of a section of the note, or nothing when it is still pending. @param {EntryDetail} entry @param {string} title */
function sectionText(entry, title) {
  const text = bodySections(entry.body).find((section) => section.title === title)?.content ?? '';
  return text && text !== '_Pendiente._' ? text : '';
}

/**
 * A document: the file it describes (name, format, version, size and fingerprint), where it belongs,
 * its summary and the notes of each version.
 * @param {{ entry: EntryDetail }} props
 */
export function DocumentDetails({ entry }) {
  const { frontmatter } = entry;
  const summary = sectionText(entry, 'Resumen');
  const notes = sectionText(entry, 'Notas de versión');
  return html`<div class="p-6 border border-line rounded-card bg-surface">
      <${KeyValueList}
        items=${[
          { label: 'Archivo', value: html`<span class="wrap-anywhere">${attachmentName(String(frontmatter['archivo'] ?? ''))}</span>` },
          { label: 'Formato', value: fieldValue('formato', frontmatter['formato']) },
          { label: 'Versión', value: fieldValue('version', frontmatter['version']) },
          { label: 'Tamaño', value: formatBytes(frontmatter['tamano_bytes']) },
          { label: 'Fecha del documento', value: fieldValue('fecha_documento', frontmatter['fecha_documento']) },
          { label: 'Proyecto', value: fieldValue('proyecto', frontmatter['proyecto']) },
          { label: 'Módulo', value: fieldValue('modulo', frontmatter['modulo']) },
          {
            label: 'Actualizado',
            value: html`${fieldValue('actualizado', frontmatter['actualizado'])} ${fieldValue('actualizado_por', frontmatter['actualizado_por'])}`,
          },
          { label: 'SHA-256', value: html`<code class="wrap-anywhere">${String(frontmatter['sha256'] ?? '—')}</code>` },
        ]}
      />
    </div>
    <section class="grid gap-3 [:where(&>*)]:my-0" aria-labelledby="documento-resumen">
      <${Heading} level=${2} id="documento-resumen">Resumen<//>
      ${summary ? html`<pre class="m-0 p-4 wrap-anywhere border border-line rounded-control bg-surface font-mono text-(length:--kb-size-sm) whitespace-pre-wrap">${summary}</pre>` : html`<p class="text-ink-muted">Sin resumen. Agréguelo desde la ficha.</p>`}
    </section>
    <section class="grid gap-3 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
      <${Heading} level=${2} id="documento-versiones">Notas de versión<//>
      ${notes ? html`<pre class="m-0 p-4 wrap-anywhere border border-line rounded-control bg-surface font-mono text-(length:--kb-size-sm) whitespace-pre-wrap">${notes}</pre>` : html`<p class="text-ink-muted">Sin notas.</p>`}
    </section>`;
}
