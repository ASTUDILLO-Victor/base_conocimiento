// @ts-check
import { bodySections, fieldLabel, typeLabel } from '../../core/entries.js';
import { html } from '../../core/html.js';
import {
  changeLabel,
  COMPLIANCE_FLAGS,
  lineDiff,
  operationRows,
  proposedContent,
  proposedEntry,
  proposedOperations,
  restrictionOf,
} from '../../core/proposals.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Heading } from '../atoms/Heading.js';
import { FieldChanges } from '../molecules/FieldChanges.js';
import { KeyValueList } from '../molecules/KeyValueList.js';
import { Markdown } from '../molecules/Markdown.js';
import { ProposalState } from '../molecules/ProposalState.js';
import { DiffView } from './DiffView.js';
import { fieldValue } from './EntryFacts.js';

/** @typedef {import('../../core/types.js').EntryDetail} EntryDetail */

/** The text of a section of the proposal, or nothing while it is pending. @param {EntryDetail} proposal @param {string} title */
function sectionText(proposal, title) {
  const text = bodySections(proposal.body).find((section) => section.title === title)?.content ?? '';
  return text && text !== '_Pendiente._' ? text : '';
}

/** Links to entries by ID. @param {string[]} ids */
function refs(ids) {
  return html`<span class="flex flex-wrap gap-x-2 gap-y-1">${ids.map((id) => html`<span key=${id}><${EntryRef} id=${id} /></span>`)}</span>`;
}

/**
 * The entry a `crear` proposal would create, as the server keeps it: its type, title, relations and
 * fields, then each section with its format (SC-2026-028). The server writes it again on approval, so what shows here is
 * what will exist, except the ID and the dates, which approving assigns.
 * @param {{ proposal: EntryDetail }} props
 */
function ProposedEntry({ proposal }) {
  const entry = proposedEntry(proposal.body);
  if (!entry) {
    return html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae la entrada a crear: el servidor no podrá aplicarla.</p>`;
  }
  const items = [
    { label: 'Tipo', value: typeLabel(entry.tipo) },
    { label: 'Título', value: entry.titulo },
    { label: 'Origen', value: fieldValue('origen', proposal.frontmatter['origen_propuesto']) },
    ...(entry.estado ? [{ label: 'Estado', value: fieldValue('estado', entry.estado) }] : []),
    ...(entry.modulo ? [{ label: 'Módulo', value: html`<${EntryRef} id=${entry.modulo} />` }] : []),
    ...(entry.afecta?.length ? [{ label: 'Afecta a', value: refs(entry.afecta) }] : []),
    ...(entry.relacionados?.length ? [{ label: 'Relacionados', value: refs(entry.relacionados) }] : []),
    ...Object.entries(entry.campos ?? {}).map(([name, value]) => ({ label: fieldLabel(name), value: fieldValue(name, value) })),
  ];
  return html`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${KeyValueList} items=${items} /></div>
    ${Object.entries(entry.secciones ?? {}).map(
      ([title, text]) => html`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" key=${title}>
        <${Heading} level=${3}>${title}<//>
        ${Markdown({ text })}
      </section>`,
    )}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla, la entrada se crea a nombre de quien la propuso, con verificación pendiente; el ID y las fechas se asignan en ese momento.</p>`;
}

/**
 * What the proposal would change on its entry, as approving it applies it: the new content against the
 * current one, the new title or module beside the current one, that the entry goes away, or the entry
 * it would create. Without `target` (a resolved proposal, whose entry already changed or is gone) only
 * what was proposed shows.
 * @param {{ proposal: EntryDetail, target: EntryDetail | undefined }} props
 */
export function ProposedChange({ proposal, target }) {
  const { frontmatter } = proposal;
  const kind = frontmatter['tipo_cambio'];
  if (kind === 'crear') return html`<${ProposedEntry} proposal=${proposal} />`;
  if (kind === 'reemplazar_cuerpo') {
    // The panel reads a proposal whole up to a million characters (SC-2026-028): past that, the proposed block may be
    // incomplete or missing, while the server applies the whole file. Showing it would misstate what approving does.
    if (proposal.truncated) {
      return html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        La propuesta supera el millón de caracteres y no se muestra aquí. Su archivo en el vault es <code class="wrap-anywhere">${proposal.ruta}</code>.
      </p>`;
    }
    const content = proposedContent(proposal.body);
    if (content === undefined) {
      return html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae el bloque con el contenido propuesto: el servidor no podrá aplicarla.</p>`;
    }
    // How the note reads once approved, with its format (SC-2026-028), under what changes.
    const result = html`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0"><${Heading} level=${3}>Cómo queda<//>${Markdown({ text: content })}</section>`;
    // A body the API cut (over a million characters) would show as removed what is only missing here.
    return target && !target.truncated
      ? html`<${DiffView} title="El contenido de la entrada, del actual al propuesto" diff=${lineDiff(target.body, content)} truncated=${false} />${result}`
      : result;
  }
  if (kind === 'renombrar' || kind === 'mover') {
    const rename = kind === 'renombrar';
    return html`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${KeyValueList}
        items=${
          rename
            ? [
                ...(target ? [{ label: 'Título actual', value: String(target.frontmatter['titulo'] ?? '—') }] : []),
                { label: 'Título nuevo', value: String(frontmatter['nuevo_titulo'] ?? '—') },
              ]
            : [
                ...(target ? [{ label: 'Módulo actual', value: fieldValue('modulo', target.frontmatter['modulo']) }] : []),
                {
                  label: 'Módulo de destino',
                  value: typeof frontmatter['destino_modulo'] === 'string' ? html`<${EntryRef} id=${frontmatter['destino_modulo']} />` : '—',
                },
              ]
        }
      />
    </div>
    ${rename ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El archivo conserva su nombre, que empieza con el ID; el título anterior queda como alias.</p>` : null}`;
  }
  if (kind === 'eliminar') {
    const incoming = target?.links.in ?? [];
    return html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${
        incoming.length
          ? html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${incoming.length === 1 ? 'Una entrada enlaza' : `${incoming.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Una
                propuesta de archivar la retira sin romperlos.
              </p>
              <p>${refs(incoming)}</p>`
          : null
      }`;
  }
  if (kind === 'archivar') {
    return html`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${KeyValueList}
          items=${[...(target ? [{ label: 'Estado actual', value: fieldValue('estado', target.frontmatter['estado']) }] : []), { label: 'Estado nuevo', value: 'archivado' }]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Al aprobarla, la entrada sale de las búsquedas y de las listas por omisión; sigue en el vault, en el panel y en el historial, y «Volver a esta
        versión» la recupera.
      </p>`;
  }
  if (kind === 'cambiar_campos') {
    const operations = proposedOperations(proposal.body);
    if (!operations) {
      return html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae los cambios de campos: el servidor no podrá aplicarla.</p>`;
    }
    return html`<${FieldChanges} rows=${operationRows(operations, target?.frontmatter)} caption="Cambios de campos propuestos" />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican sobre la versión de la entrada de ese momento, con las mismas reglas que al editarla.</p>`;
  }
  if (kind === 'retirar' || kind === 'reactivar') {
    const retire = kind === 'retirar';
    const replacement = frontmatter['reemplazo'];
    return html`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${KeyValueList}
          items=${[
            ...(target ? [{ label: 'Estado actual', value: fieldValue('estado', target.frontmatter['estado']) }] : []),
            { label: 'Estado nuevo', value: retire ? 'obsoleto' : 'vigente' },
            ...(retire
              ? [{ label: 'La reemplaza', value: typeof replacement === 'string' ? html`<${EntryRef} id=${replacement} />` : 'Ninguna entrada' }]
              : []),
          ]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        ${
          retire
            ? 'Al aprobarla, la entrada sale de las búsquedas y de las listas; quien la pida por su ID lee cuál la reemplaza, y esa la nombra en «Reemplaza a».'
            : 'Al aprobarla, la entrada vuelve a las búsquedas y a las listas, y la que la reemplazaba deja de nombrarla.'
        }
      </p>`;
  }
  if (kind === 'marcar_restringida') {
    const flags = frontmatter['cumplimiento_propuesto'];
    const flagLabels = (/** @type {unknown} */ names) =>
      Array.isArray(names) && names.length
        ? COMPLIANCE_FLAGS.filter((flag) => names.includes(flag.name))
            .map((flag) => flag.label)
            .join(', ')
        : 'Ninguna';
    return html`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${KeyValueList}
        items=${[
          ...(target ? [{ label: 'Confidencialidad actual', value: fieldValue('confidencialidad', target.frontmatter['confidencialidad']) }] : []),
          { label: 'Confidencialidad nueva', value: fieldValue('confidencialidad', frontmatter['confidencialidad_propuesta']) },
          ...(target && Array.isArray(flags) ? [{ label: 'Banderas actuales', value: flagLabels(restrictionOf(target.frontmatter).cumplimiento) }] : []),
          ...(Array.isArray(flags) ? [{ label: 'Banderas nuevas', value: flagLabels(flags) }] : []),
        ]}
      />
    </div>`;
  }
  return html`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${sectionText(proposal, 'Cambio propuesto') || '—'}</pre>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Una propuesta de este tipo, de antes, no se aplica sola: aprobarla deja constancia de la decisión.</p>`;
}

/**
 * A proposal of change: who asked for what and why, the change it would make on its entry and, once
 * reviewed, the decision.
 * @param {{ proposal: EntryDetail, target: EntryDetail | undefined }} props
 */
export function ProposalDetails({ proposal, target }) {
  const { frontmatter } = proposal;
  const resolution = sectionText(proposal, 'Resolución');
  const open = frontmatter['estado_propuesta'] === 'pendiente';
  let entry = html`—`;
  if (typeof frontmatter['entrada'] === 'string') entry = html`<${EntryRef} id=${frontmatter['entrada']} />`;
  else if (frontmatter['tipo_cambio'] === 'crear')
    entry = html`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${open ? 'Se crea al aprobarla' : 'No se creó'}</span>`;
  return html`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${KeyValueList}
        items=${[
          { label: 'Cambio', value: changeLabel(frontmatter['tipo_cambio']) },
          { label: 'Estado', value: html`<${ProposalState} value=${frontmatter['estado_propuesta']} />` },
          { label: 'Entrada', value: entry },
          { label: 'Solicitante', value: fieldValue('solicitante', frontmatter['solicitante']) },
          { label: 'Creada', value: fieldValue('creado', frontmatter['creado']) },
          ...(frontmatter['revisado_por']
            ? [
                { label: 'Revisada por', value: fieldValue('revisado_por', frontmatter['revisado_por']) },
                { label: 'Fecha de la revisión', value: fieldValue('fecha_revision', frontmatter['fecha_revision']) },
              ]
            : []),
        ]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-motivo">
      <${Heading} level=${2} id="propuesta-motivo">Motivo<//>
      <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${sectionText(proposal, 'Motivo') || '—'}</pre>
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-cambio">
      <${Heading} level=${2} id="propuesta-cambio">Cambio propuesto<//>
      <${ProposedChange} proposal=${proposal} target=${open ? target : undefined} />
    </section>
    ${
      resolution
        ? html`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-resolucion">
            <${Heading} level=${2} id="propuesta-resolucion">Resolución<//>
            <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${resolution}</pre>
          </section>`
        : null
    }`;
}
