// @ts-check
import { bodySections, fieldLabel, typeLabel } from '../../core/entries.js';
import { html } from '../../core/html.js';
import { changeLabel, lineDiff, proposedContent, proposedEntry } from '../../core/proposals.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Heading } from '../atoms/Heading.js';
import { KeyValueList } from '../molecules/KeyValueList.js';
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
  return html`<span class="kb-refs">${ids.map((id) => html`<span key=${id}><${EntryRef} id=${id} /></span>`)}</span>`;
}

/**
 * The entry a `crear` proposal would create, as the server keeps it: its type, title, relations and
 * fields, then each section as text. The server writes it again on approval, so what shows here is
 * what will exist, except the ID and the dates, which approving assigns.
 * @param {{ proposal: EntryDetail }} props
 */
function ProposedEntry({ proposal }) {
  const entry = proposedEntry(proposal.body);
  if (!entry) {
    return html`<p class="kb-banner kb-banner--warn">La propuesta no trae la entrada a crear: el servidor no podrá aplicarla.</p>`;
  }
  const items = [
    { label: 'Tipo', value: typeLabel(entry.tipo) },
    { label: 'Título', value: entry.titulo },
    { label: 'Origen', value: fieldValue('origen', proposal.frontmatter['origen_propuesto']) },
    ...(entry.estado ? [{ label: 'Estado', value: entry.estado }] : []),
    ...(entry.modulo ? [{ label: 'Módulo', value: html`<${EntryRef} id=${entry.modulo} />` }] : []),
    ...(entry.afecta?.length ? [{ label: 'Afecta a', value: refs(entry.afecta) }] : []),
    ...(entry.relacionados?.length ? [{ label: 'Relacionados', value: refs(entry.relacionados) }] : []),
    ...Object.entries(entry.campos ?? {}).map(([name, value]) => ({ label: fieldLabel(name), value: fieldValue(name, value) })),
  ];
  return html`<div class="kb-card"><${KeyValueList} items=${items} /></div>
    ${Object.entries(entry.secciones ?? {}).map(
      ([title, text]) => html`<section class="kb-stack kb-stack--tight" key=${title}>
        <${Heading} level=${3}>${title}<//>
        <pre class="kb-body">${text}</pre>
      </section>`,
    )}
    <p class="kb-muted">Al aprobarla, la entrada se crea a nombre de quien la propuso, con verificación pendiente; el ID y las fechas se asignan en ese momento.</p>`;
}

/**
 * What the proposal would change on its entry, as approving it applies it: the new content against the
 * current one, the new title or module beside the current one, that the entry goes away, or the entry
 * it would create. Without `target` (a resolved proposal, whose entry already changed or is gone) only
 * what was proposed shows.
 * @param {{ proposal: EntryDetail, target: EntryDetail | undefined }} props
 */
function ProposedChange({ proposal, target }) {
  const { frontmatter } = proposal;
  const kind = frontmatter['tipo_cambio'];
  if (kind === 'crear') return html`<${ProposedEntry} proposal=${proposal} />`;
  if (kind === 'reemplazar_cuerpo') {
    // The API cuts a very long note: the proposed block may be incomplete or missing, while the server
    // applies the whole file. Showing it would misstate what approving does.
    if (proposal.truncated) {
      return html`<p class="kb-banner kb-banner--warn">
        La propuesta es demasiado larga para mostrarla entera aquí. Lea el contenido propuesto en Obsidian, en <code class="kb-path">${proposal.ruta}</code>,
        antes de decidir.
      </p>`;
    }
    const content = proposedContent(proposal.body);
    if (content === undefined) {
      return html`<p class="kb-banner kb-banner--warn">La propuesta no trae el bloque con el contenido propuesto: el servidor no podrá aplicarla.</p>`;
    }
    // A body the API cut (a very long note) would show as removed what is only missing here.
    return target && !target.truncated
      ? html`<${DiffView} title="El contenido de la entrada, del actual al propuesto" diff=${lineDiff(target.body, content)} truncated=${false} />`
      : html`<pre class="kb-body">${content}</pre>`;
  }
  if (kind === 'renombrar' || kind === 'mover') {
    const rename = kind === 'renombrar';
    return html`<div class="kb-card">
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
    ${rename ? html`<p class="kb-muted">El archivo conserva su nombre, que empieza con el ID; el título anterior queda como alias.</p>` : null}`;
  }
  if (kind === 'eliminar') {
    const incoming = target?.links.in ?? [];
    return html`<p class="kb-banner kb-banner--warn">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${
        incoming.length
          ? html`<p class="kb-banner kb-banner--warn">
                ${incoming.length === 1 ? 'Una entrada enlaza' : `${incoming.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Una
                propuesta de archivar la retira sin romperlos.
              </p>
              <p>${refs(incoming)}</p>`
          : null
      }`;
  }
  if (kind === 'archivar') {
    return html`<div class="kb-card">
        <${KeyValueList}
          items=${[...(target ? [{ label: 'Estado actual', value: fieldValue('estado', target.frontmatter['estado']) }] : []), { label: 'Estado nuevo', value: 'archivado' }]}
        />
      </div>
      <p class="kb-muted">
        Al aprobarla, la entrada sale de las búsquedas y de las listas por omisión; sigue en el vault, en el panel y en el historial, y «Volver a esta
        versión» la recupera.
      </p>`;
  }
  return html`<pre class="kb-body">${sectionText(proposal, 'Cambio propuesto') || '—'}</pre>
    <p class="kb-muted">Este cambio no se aplica solo: aprobar la propuesta deja constancia de la decisión.</p>`;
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
  else if (frontmatter['tipo_cambio'] === 'crear') entry = html`<span class="kb-muted">${open ? 'Se crea al aprobarla' : 'No se creó'}</span>`;
  return html`<div class="kb-card">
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
    <section class="kb-stack kb-stack--tight" aria-labelledby="propuesta-motivo">
      <${Heading} level=${2} id="propuesta-motivo">Motivo<//>
      <pre class="kb-body">${sectionText(proposal, 'Motivo') || '—'}</pre>
    </section>
    <section class="kb-stack kb-stack--tight" aria-labelledby="propuesta-cambio">
      <${Heading} level=${2} id="propuesta-cambio">Cambio propuesto<//>
      <${ProposedChange} proposal=${proposal} target=${open ? target : undefined} />
    </section>
    ${
      resolution
        ? html`<section class="kb-stack kb-stack--tight" aria-labelledby="propuesta-resolucion">
            <${Heading} level=${2} id="propuesta-resolucion">Resolución<//>
            <pre class="kb-body">${resolution}</pre>
          </section>`
        : null
    }`;
}
