// @ts-check
import { Heading } from '../components/atoms/Heading.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { AssignedList } from '../components/organisms/AssignedList.js';
import { DueReviews } from '../components/organisms/DueReviews.js';
import { OwnWork } from '../components/organisms/OwnWork.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { helpFor } from '../core/help.js';
import { html } from '../core/html.js';
import { hasRole } from '../core/roles.js';
import { api } from '../core/api.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { showToast } from '../hooks/useToast.js';
import { useSession } from '../hooks/useSession.js';

/**
 * @typedef {{
 *   hoy: string,
 *   asignado: import('../components/organisms/AssignedList.js').AssignedItem[],
 *   devueltas: import('../components/organisms/OwnWork.js').ReturnedEntry[],
 *   propuestas: import('../components/organisms/OwnWork.js').OwnProposal[],
 *   accesos_por_revisar?: import('../components/organisms/DueReviews.js').DueReview[],
 * }} MyDay
 */

/**
 * The part of «Mi día» (SC-2026-052) that is the person's work: what is assigned to it, the overdue first. Inicio shows
 * it to the administrator above «Requiere su atención».
 * @param {{ day: MyDay, links: boolean }} props
 */
export function MyDayAssigned({ day, links }) {
  return html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="mi-dia-asignado">
    <${Heading} level=${2} id="mi-dia-asignado">Asignado a usted<//>
    <${AssignedList} items=${day.asignado} links=${links} />
  </section>`;
}

/**
 * «Mi día» (SC-2026-052), for every role: what is assigned to the person (the overdue first), what a reviewer returned to
 * it and its proposals that still wait. Only its own.
 */
export function MyDayPage() {
  const session = useSession();
  /** @type {import('../hooks/useApi.js').ApiState<MyDay>} */
  const day = useApi('/me/dia');
  // «Sigue igual» of an access the person answers for (SC-2026-055), with what it saw.
  const keep = useAction(async (/** @type {import('../components/organisms/DueReviews.js').DueReview} */ review) => {
    await api.post(`/users/${review.user}/revision`, { decision: 'sigue', rol: review.role, proyectos: review.projects });
    showToast({ kind: 'ok', title: 'Acceso confirmado', detail: `${review.name} sigue con el mismo rol y los mismos proyectos.` });
    day.reload();
  });
  const links = hasRole(session?.user.role ?? '', 'revisor');
  return html`<${PageTemplate} help=${helpFor('/mi-dia')} title="Mi día" description="Lo que le toca hoy: lo asignado a usted, lo que le devolvieron y sus propuestas que esperan.">
    ${day.error ? html`<${ErrorBanner} ...${day.error} onRetry=${day.reload} />` : null}
    ${
      day.data
        ? html`<${MyDayAssigned} day=${day.data} links=${links} />
            <${OwnWork} returned=${day.data.devueltas} proposals=${day.data.propuestas} total=${day.data.propuestas.length} />
            ${
              day.data.accesos_por_revisar?.length
                ? html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave" aria-labelledby="mi-dia-accesos">
                    <${Heading} level=${2} id="mi-dia-accesos">Accesos por revisar<//>
                    <${DueReviews} reviews=${day.data.accesos_por_revisar} empty="No hay accesos por revisar." onKeep=${(/** @type {import('../components/organisms/DueReviews.js').DueReview} */ review) => keep.run(review)} busy=${keep.busy} />
                  </section>`
                : null
            }`
        : day.loading
          ? html`<${Spinner} label="Cargando su día" />`
          : null
    }
  <//>`;
}
