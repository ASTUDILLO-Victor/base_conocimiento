// @ts-check
import { api } from '../../core/api.js';
import { html, useState } from '../../core/html.js';
import { closingProblem, MATURITY_LABELS, pointValue } from '../../core/maturity.js';
import { useAction } from '../../hooks/useAction.js';
import { useApi } from '../../hooks/useApi.js';
import { showToast } from '../../hooks/useToast.js';
import { Badge } from '../atoms/Badge.js';
import { Link } from '../atoms/Link.js';
import { Textarea } from '../atoms/Textarea.js';
import { ConfirmDialog } from '../molecules/ConfirmDialog.js';
import { Field } from '../molecules/Field.js';

/** @typedef {import('../../core/maturity.js').Maturity} Maturity */
/** @typedef {import('../../core/maturity.js').ClosingPlan} ClosingPlan */

/**
 * The maturity of a project (SC-2026-064): six points computed from what exists, each met or not, with the list that
 * resolves it; the level is how many are met.
 * @param {{ code: string }} props
 */
export function ProjectMaturity({ code }) {
  /** @type {import('../../hooks/useApi.js').ApiState<Maturity>} */
  const data = useApi(`/projects/${code}/madurez`);
  if (!data.data) return null;
  return html`<section class="group/stack grid gap-2 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave" aria-labelledby="proyecto-madurez">
    <h2 id="proyecto-madurez" class="m-0 leading-6 font-titulo text-[1.0625rem]">Madurez: ${data.data.nivel} de 6</h2>
    <ul class="grid gap-1 p-0 m-0 list-none">
      ${data.data.puntos.map(
        (point) => html`<li key=${point.clave} class="flex flex-wrap items-baseline gap-2">
          <${Badge} tone=${point.cumple ? 'ok' : 'warn'} dot=${true}>${point.cumple ? 'Se cumple' : 'Falta'}<//>
          <${Link} to=${point.enlace}>${MATURITY_LABELS[point.clave] ?? point.clave}<//>
          <span class="text-nota text-suave">${pointValue(point)}</span>
        </li>`,
      )}
    </ul>
  </section>`;
}

/**
 * «Cerrar el proyecto» (SC-2026-064), for an administrator: what blocks it, its steps and the closing note, seen
 * before confirming. With something pending it does not close.
 * @param {{ code: string, open: boolean, onDone: () => void, onCancel: () => void }} props
 */
export function ProjectClosingDialog({ code, open, onDone, onCancel }) {
  /** @type {import('../../hooks/useApi.js').ApiState<ClosingPlan>} */
  const plan = useApi(open ? `/projects/${code}/cierre` : null);
  const [note, setNote] = useState('');
  const problem = closingProblem(plan.data, note);
  const close = useAction(async () => {
    if (problem) return;
    await api.post(`/projects/${code}/cierre`, { nota: note.trim() });
    showToast({ kind: 'ok', title: 'Proyecto cerrado', detail: `${code} quedó retirado.` });
    setNote('');
    onDone();
  });
  return html`<${ConfirmDialog}
    id="proyecto-cerrar"
    open=${open}
    title=${`¿Cerrar el proyecto ${code}?`}
    description="Revise lo que impide cerrarlo y los pasos del cierre antes de confirmar."
    confirmLabel="Cerrar el proyecto"
    tone="danger"
    busy=${close.busy}
    onConfirm=${() => close.run()}
    onCancel=${onCancel}
  >
    ${
      plan.data?.bloqueos.length
        ? html`<div class="grid gap-1" role="alert">
            <p class="m-0 font-medium text-error">Lo que impide cerrarlo:</p>
            <ul class="grid gap-0.5 pl-5 m-0">${plan.data.bloqueos.map((item) => html`<li key=${item.id}><${Link} to=${item.enlace}>${item.titulo}<//> <span class="text-nota text-suave">(${item.motivo})</span></li>`)}</ul>
          </div>`
        : null
    }
    ${plan.data ? html`<ol class="grid gap-0.5 pl-5 m-0 text-nota">${plan.data.pasos.map((step, index) => html`<li key=${index}>${step}</li>`)}</ol>` : null}
    <${Field} id="proyecto-cierre-nota" label="Nota de cierre" hint="El motivo y quién lo reemplaza, si algo lo reemplaza: queda en la ficha y en su historial." error=${note && problem ? problem : undefined}>
      <${Textarea} id="proyecto-cierre-nota" value=${note} onInput=${setNote} rows=${3} maxLength=${1000} />
    <//>
  <//>`;
}
