// @ts-check
import { formatBytes } from '../../core/documents.js';
import { bodySections } from '../../core/entries.js';
import { html } from '../../core/html.js';
import { CONFIDENTIALITY, DOCUMENT_KINDS, labelOf } from '../../core/new-data.js';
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
  return html`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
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
          // What SC-2026-049 adds to a document; who may see it is its confidentiality, changed only with a proposal.
          { label: 'Clase', value: labelOf(DOCUMENT_KINDS, typeof frontmatter['clase'] === 'string' ? frontmatter['clase'] : undefined) },
          { label: 'Quién puede verlo', value: labelOf(CONFIDENTIALITY, String(frontmatter['confidencialidad'] ?? 'interna')) },
          { label: 'Lo mantiene al día', value: fieldValue('responsable', frontmatter['responsable']) },
          { label: 'Revisar de nuevo', value: fieldValue('revisar_el', frontmatter['revisar_el']) },
          { label: 'SHA-256', value: html`<code class="wrap-anywhere">${String(frontmatter['sha256'] ?? '—')}</code>` },
        ]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-resumen">
      <${Heading} level=${2} id="documento-resumen">Resumen<//>
      ${summary ? html`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${summary}</pre>` : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin resumen. Agréguelo desde la ficha.</p>`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
      <${Heading} level=${2} id="documento-versiones">Notas de versión<//>
      ${notes ? html`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${notes}</pre>` : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin notas.</p>`}
    </section>`;
}
