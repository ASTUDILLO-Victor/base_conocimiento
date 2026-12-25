// @ts-check
import { formatDay, roleLabel } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Link } from '../atoms/Link.js';

/**
 * @typedef {{ user: string, name: string, role: string, projects: string[], vence_el: string, dias_vencida: number, revisado_en?: string, revisado_por?: string }} DueReview
 */

/** How late a review is, in words. @param {DueReview} review */
export function lateness(review) {
  if (!review.dias_vencida) return `vence el ${formatDay(review.vence_el)}`;
  return `venció el ${formatDay(review.vence_el)}, hace ${review.dias_vencida === 1 ? '1 día' : `${review.dias_vencida} días`}`;
}

/**
 * The accesses whose review is due that the person makes (SC-2026-055): in Usuarios, with «Accesos por revisar», and in
 * «Mi día». Each opens the page of the person, where the review is made; with `onKeep` («Mi día» of who answers for
 * the access without being an administrator), «Sigue igual» is right there.
 * @param {{ reviews: DueReview[], empty: string, onKeep?: (review: DueReview) => void, busy?: boolean }} props
 */
export function DueReviews({ reviews, empty, onKeep, busy = false }) {
  if (!reviews.length) return html`<p class="px-4 py-3 text-suave">${empty}</p>`;
  return html`<ul class="grid gap-1.5 p-0 m-0 list-none">
    ${reviews.map(
      (review) => html`<li key=${review.user} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido">
        <${Link} to=${`/usuarios/${review.user}`}>${review.name}<//>
        <span class="text-nota text-suave">${review.user} · ${roleLabel(review.role)} · ${review.projects.includes('*') ? 'todos los proyectos' : review.projects.join(', ') || 'sin proyectos'}</span>
        <span class="text-nota ${review.dias_vencida > 14 ? 'text-error font-medium' : 'text-suave'} basis-full">La revisión ${lateness(review)}.</span>
        ${onKeep ? html`<${Button} variant="secondary" size="sm" busy=${busy} onClick=${() => onKeep(review)}>Sigue igual<//>` : null}
      </li>`,
    )}
  </ul>`;
}
