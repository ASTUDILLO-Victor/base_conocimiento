// @ts-check
import { api } from '../../core/api.js';
import { html, useEffect, useState } from '../../core/html.js';
import { useAction } from '../../hooks/useAction.js';
import { useApi } from '../../hooks/useApi.js';
import { Select } from '../atoms/Select.js';
import { ConfirmDialog } from '../molecules/ConfirmDialog.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {'cambios' | 'proyectos_y_modulos' | 'asignaciones'} ChargeGroup
 * @typedef {Record<ChargeGroup, Array<{ id: string, titulo: string }>> & { fuera_de_su_alcance?: number }} InCharge
 */

/** The groups of what a person has in charge, in order, with what each one is called (SC-2026-055). */
export const CHARGE_GROUPS = /** @type {const} */ ([
  { key: 'cambios', label: 'Fix y funcionalidades abiertos' },
  { key: 'proyectos_y_modulos', label: 'Proyectos y módulos' },
  { key: 'asignaciones', label: 'Asignaciones de las colas' },
]);

/** The choice that leaves a group without anyone in charge, explicitly. */
export const NOBODY = '__nadie__';

/**
 * The destinations to send (SC-2026-055): one per group with something in charge, a person or `null` for nobody; a
 * group without a choice stops it before sending.
 * @param {InCharge} charge
 * @param {Partial<Record<ChargeGroup, string>>} choices
 * @returns {{ problem: string } | { destinos: Partial<Record<ChargeGroup, string | null>> }}
 */
export function revokeRequest(charge, choices) {
  /** @type {Partial<Record<ChargeGroup, string | null>>} */
  const destinos = {};
  for (const { key, label } of CHARGE_GROUPS) {
    if (!charge[key].length) continue;
    const choice = choices[key] ?? '';
    if (!choice) return { problem: `Elija a quién pasan «${label}», o «Dejar sin responsable».` };
    destinos[key] = choice === NOBODY ? null : choice;
  }
  return { destinos };
}

/**
 * Revoking a person (SC-2026-055): before confirming, what it has in charge, grouped, with a destination for each group
 * that has something (another person, or «Dejar sin responsable», said explicitly). From a review, it is the review's
 * decision; otherwise, a revocation.
 * @param {{
 *   user: { user: string, name: string } | null,
 *   viaReview?: boolean,
 *   onDone: (result: unknown) => void,
 *   onCancel: () => void,
 * }} props
 */
export function RevokeDialog({ user, viaReview = false, onDone, onCancel }) {
  /** @type {import('../../hooks/useApi.js').ApiState<InCharge>} */
  const charge = useApi(user ? `/users/${user.user}/a-cargo` : null);
  /** @type {import('../../hooks/useApi.js').ApiState<Array<{ user: string, name: string, active: boolean, service?: true }>>} */
  const people = useApi(user ? '/users' : null);
  const [choices, setChoices] = useState(/** @type {Partial<Record<ChargeGroup, string>>} */ ({}));
  const [problem, setProblem] = useState('');
  useEffect(() => {
    setChoices({});
    setProblem('');
  }, [user?.user]);
  const send = useAction(async () => {
    if (!user || !charge.data) return;
    const request = revokeRequest(charge.data, choices);
    if ('problem' in request) {
      setProblem(request.problem);
      return;
    }
    const result = viaReview
      ? await api.post(`/users/${user.user}/revision`, { decision: 'revocar', destinos: request.destinos })
      : await api.post(`/users/${user.user}/revoke`, { destinos: request.destinos });
    onDone(result);
  });
  const options = [
    { value: '', label: 'Elija a quién pasa' },
    ...(people.data ?? [])
      .filter((one) => one.active && !one.service && one.user !== user?.user)
      .map((one) => ({ value: one.user, label: `${one.name} (${one.user})` })),
    { value: NOBODY, label: 'Dejar sin responsable' },
  ];
  const groups = CHARGE_GROUPS.filter(({ key }) => charge.data?.[key].length);
  return html`<${ConfirmDialog}
    id="revocar"
    open=${user !== null}
    title=${user ? `¿Revocar a ${user.name}?` : ''}
    description=${user ? `El token de ${user.name} deja de funcionar al instante. La ficha USR-${user.user} queda archivada: sigue como autora de lo que escribió, y sus propuestas siguen esperando su revisión.` : ''}
    confirmLabel="Revocar"
    tone="danger"
    busy=${send.busy}
    onConfirm=${() => send.run()}
    onCancel=${onCancel}
  >
    ${charge.loading ? html`<p class="text-suave">Buscando lo que tiene a cargo…</p>` : null}
    ${charge.data && !groups.length ? html`<p class="text-suave">No tiene nada a cargo.</p>` : null}
    ${
      charge.data?.fuera_de_su_alcance
        ? html`<p id="revocar-fuera-de-alcance" class="text-nota font-medium text-error" role="note">Tiene a cargo ${charge.data.fuera_de_su_alcance} cosa(s) de proyectos que usted no administra: la revoca un administrador de todos los proyectos.</p>`
        : null
    }
    ${groups.map(
      ({ key, label }) => html`<${Field} key=${key} id=${`revocar-${key}`} label=${`${label} (${charge.data?.[key].length ?? 0})`} hint=${(
        charge.data?.[key] ?? []
      )
        .slice(0, 5)
        .map((item) => item.id)
        .join(', ')}>
        <${Select}
          id=${`revocar-${key}`}
          value=${choices[key] ?? ''}
          onChange=${(/** @type {string} */ value) => {
            setChoices({ ...choices, [key]: value });
            setProblem('');
          }}
          options=${options}
        />
      <//>`,
    )}
    ${problem ? html`<p class="text-nota font-medium text-error" role="alert">${problem}</p>` : null}
  <//>`;
}
