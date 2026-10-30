// @ts-check
import { bodySections } from '../../core/entries.js';
import { html } from '../../core/html.js';
import { changeLabel, lineDiff, proposedContent } from '../../core/proposals.js';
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

/**
 * What the proposal would change on its entry, as approving it applies it: the new content against the
 * current one, the new title or module beside the current one, or that the entry goes away. Without
 * `target` (a resolved proposal, whose entry already changed or is gone) only what was proposed shows.
 * @param {{ proposal: EntryDetail, target: EntryDetail | undefined }} props
 */
function ProposedChange({ proposal, target }) {
  const { frontmatter } = proposal;
  const kind = frontmatter['tipo_cambio'];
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
    return html`<p class="kb-banner kb-banner--warn">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>`;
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
  return html`<div class="kb-card">
      <${KeyValueList}
        items=${[
          { label: 'Cambio', value: changeLabel(frontmatter['tipo_cambio']) },
          { label: 'Estado', value: html`<${ProposalState} value=${frontmatter['estado_propuesta']} />` },
          { label: 'Entrada', value: typeof frontmatter['entrada'] === 'string' ? html`<${EntryRef} id=${frontmatter['entrada']} />` : '—' },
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
