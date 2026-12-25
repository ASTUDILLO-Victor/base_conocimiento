// @ts-check
import { api } from '../../core/api.js';
import { formatDate, formatDay } from '../../core/format.js';
import { html, useState } from '../../core/html.js';
import { useAction } from '../../hooks/useAction.js';
import { showToast } from '../../hooks/useToast.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { Select } from '../atoms/Select.js';
import { ConfirmDialog } from '../molecules/ConfirmDialog.js';
import { Field } from '../molecules/Field.js';
import { ProjectPicker } from '../molecules/ProjectPicker.js';

/**
 * @typedef {{ revisado_en?: string, revisado_por?: string, vence_el: string, vencida: boolean, dias_vencida: number }} AccessReview
 */

/** What the card says of a review: when it was done and by whom, and when it is due. @param {AccessReview} review */
export function reviewLine(review) {
  const done = review.revisado_en ? `Revisado el ${formatDate(review.revisado_en)} por ${review.revisado_por ?? '—'}.` : 'Nunca se revisó.';
  const due = review.vencida
    ? `La revisión venció el ${formatDay(review.vence_el)}${review.dias_vencida ? `, hace ${review.dias_vencida === 1 ? '1 día' : `${review.dias_vencida} días`}` : ''}.`
    : `La próxima revisión vence el ${formatDay(review.vence_el)}.`;
  return `${done} ${due}`;
}

/**
 * The review of an access (SC-2026-055), in the page of the person: when it was reviewed and when it is due, and the
 * three decisions: it stays as it is, its role or projects change, or it is revoked (with a destination for what it has
 * in charge, which the page's dialog asks).
 * @param {{
 *   user: { user: string, name: string, role: string, projects: string[] },
 *   review: AccessReview,
 *   roles: Array<{ value: string, label: string }>,
 *   onRevoke: () => void,
 *   onDone: () => void,
 * }} props
 */
export function AccessReviewCard({ user, review, roles, onRevoke, onDone }) {
  const [changing, setChanging] = useState(false);
  const [role, setRole] = useState(user.role);
  const [projects, setProjects] = useState(user.projects.filter((code) => code !== '*'));
  const keep = useAction(async () => {
    await api.post(`/users/${user.user}/revision`, { decision: 'sigue', rol: user.role, proyectos: user.projects });
    showToast({ kind: 'ok', title: 'Acceso confirmado', detail: `${user.name} sigue con el mismo rol y los mismos proyectos.` });
    onDone();
  });
  const change = useAction(async () => {
    await api.post(`/users/${user.user}/revision`, {
      decision: 'cambiar',
      rol: role,
      ...(user.projects.includes('*') && !projects.length ? {} : { proyectos: projects }),
    });
    showToast({ kind: 'ok', title: 'Acceso cambiado', detail: `${user.name} quedó con su rol y sus proyectos nuevos.` });
    setChanging(false);
    onDone();
  });
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave" aria-labelledby="usuario-revision">
    <h2 id="usuario-revision" class="m-0 leading-6 font-titulo text-[1.0625rem]">Revisión del acceso</h2>
    <p>${review.vencida ? html`<${Badge} tone="warn" dot=${true}>Por revisar<//> ` : null}${reviewLine(review)}</p>
    <p class="text-suave text-nota">Confirme que el rol y los proyectos siguen siendo los que corresponden.</p>
    <div class="group/actions flex flex-wrap items-center gap-2">
      <${Button} variant="secondary" busy=${keep.busy} onClick=${() => keep.run()}>Sigue igual<//>
      <${Button} variant="secondary" onClick=${() => setChanging(true)}>Cambiar el rol o los proyectos<//>
      <${Button} variant="danger" onClick=${onRevoke}>Revocar<//>
    </div>
    <${ConfirmDialog}
      id="revision-cambiar"
      open=${changing}
      title=${`Cambiar el acceso de ${user.name}`}
      description="El rol y los proyectos nuevos, con las mismas reglas que al editar; la revisión queda hecha a su nombre."
      confirmLabel="Guardar y dar por revisado"
      busy=${change.busy}
      onConfirm=${() => change.run()}
      onCancel=${() => setChanging(false)}
    >
      <${Field} id="revision-rol" label="Rol">
        <${Select} id="revision-rol" value=${role} onChange=${setRole} options=${roles} />
      <//>
      <${Field} id="revision-proyectos" label="Proyectos" hint=${user.projects.includes('*') ? 'Hoy tiene todos; elegir algunos los acota.' : undefined}>
        <${ProjectPicker} id="revision-proyectos" value=${projects} onChange=${setProjects} />
      <//>
    <//>
  </section>`;
}
