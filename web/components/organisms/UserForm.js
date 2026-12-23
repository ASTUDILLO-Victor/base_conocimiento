// @ts-check
import { formatDateTime, roleLabel } from '../../core/format.js';
import { html, useEffect, useState } from '../../core/html.js';
import { DELIVERIES, expiryLimits, MAX_DAYS, SERVICE_ROLES, validateUser } from '../../core/users.js';
import { useDraft } from '../../hooks/useDraft.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { Button } from '../atoms/Button.js';
import { Checkbox } from '../atoms/Checkbox.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {import('../../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {import('../../core/users.js').UserValues} UserValues
 * @typedef {import('../../core/users.js').UserErrors} UserErrors
 */

/** The fields in the order the form shows them, to focus the first one with a problem. */
const ORDER = /** @type {const} */ (['usuario', 'nombre', 'email', 'rol', 'proyectos', 'dias', 'vence']);
const ROLE_HELP =
  'Lector: busca y lee. Contribuidor: además crea y completa entradas, sube documentos de sus proyectos y propone cambios. Revisor: además aprueba propuestas de otros y marca entradas verificadas. Administrador: además gestiona usuarios, proyectos y este panel.';
/** @type {Record<string, string>} */
const NO_ERRORS = {};

/**
 * The form of a user, to create it or to edit it. It keeps what is typed, checks it before calling
 * `onSubmit` and shows next to each control the problems it found or the server found (`fieldErrors`).
 * To edit, `expires` is the current expiry; `self` says it is the administrator's own user, which
 * cannot lose its role nor expire earlier. With `draftKey` (a new user), what is typed survives the end
 * of the session; an edit starts again from the user as the server has it. With the accounts in the database
 * (`accounts`), a new user may be a service account, and a person is told how it gets in: the link of its first
 * sign-in, its token or both (SC-2026-026).
 * @param {{
 *   mode: 'create' | 'edit',
 *   initial: UserValues,
 *   draftKey?: string,
 *   roles: string[],
 *   projects: ProjectSummary[],
 *   expires?: string,
 *   self?: boolean,
 *   accounts?: boolean,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string } | null,
 *   fieldErrors?: Record<string, string>,
 *   onSubmit: (values: UserValues) => void,
 *   onCancel: () => void,
 * }} props
 */
export function UserForm({
  mode,
  initial,
  draftKey,
  roles,
  projects,
  expires,
  self = false,
  accounts = false,
  busy,
  error,
  fieldErrors = NO_ERRORS,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useDraft(draftKey, initial);
  const [errors, setErrors] = useState(/** @type {UserErrors} */ ({}));
  const focusLater = useFocusLater();
  const limits = expiryLimits(new Date());
  const expired = expires !== undefined && Date.parse(expires) <= Date.now();

  useEffect(() => {
    if (Object.keys(fieldErrors).length) setErrors((current) => ({ ...current, ...fieldErrors }));
  }, [fieldErrors]);

  /**
   * @template {keyof UserValues} K
   * @param {K} field
   * @param {UserValues[K]} value
   */
  function change(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    // Checking «Todos los proyectos» also answers the problem of the projects.
    const answered = field === 'todos' ? 'proyectos' : field;
    setErrors((current) => (current[answered] ? { ...current, [answered]: undefined } : current));
  }

  /** A service account chooses its expiry by hand: the days start empty (SC-2026-026). @param {boolean} checked */
  function toggleService(checked) {
    setValues((current) => ({ ...current, servicio: checked, dias: checked ? '' : current.dias || '180' }));
    setErrors((current) => ({ ...current, rol: undefined, dias: undefined }));
  }

  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    const found = validateUser(values, { mode, roles, initial, self, ...limits });
    setErrors(found);
    const first = ORDER.find((field) => found[field]);
    if (first) focusLater(`user-${first}`);
    else onSubmit(values);
  };

  /** @param {keyof UserValues} field @param {boolean} [hint] */
  const describedBy = (field, hint = false) =>
    [hint ? `user-${field}-hint` : '', errors[field] ? `user-${field}-error` : ''].filter(Boolean).join(' ') || undefined;

  const titles = new Map(projects.map((project) => [project.codigo, project.titulo]));
  const codes = [...new Set([...titles.keys(), ...values.proyectos])].sort();
  const service = mode === 'create' && Boolean(values.servicio);
  const offered = service ? roles.filter((role) => SERVICE_ROLES.includes(role)) : roles;
  const roleOptions = [
    ...(mode === 'create' ? [{ value: '', label: 'Elija un rol' }] : []),
    ...offered.map((role) => ({ value: role, label: roleLabel(role) })),
  ];
  const expiryHint = expired
    ? `El token venció el ${formatDateTime(expires)}. Para devolverle el acceso, renuévelo: se emite un token nuevo.`
    : `Ahora vence el ${formatDateTime(expires)}. Si cambia la fecha, deja de funcionar al terminar ese día.`;

  return html`<form class="grid gap-5 max-w-form p-6 border border-line rounded-card bg-surface" onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    ${
      mode === 'create'
        ? html`<${Field} id="user-usuario" label="Usuario" hint="El usuario de red de la persona, por ejemplo jperez. No se puede cambiar después." error=${errors.usuario}>
            <${Input}
              id="user-usuario"
              value=${values.usuario}
              onInput=${(/** @type {string} */ value) => change('usuario', value.trim().toLowerCase())}
              autocomplete="off"
              maxLength=${40}
              invalid=${Boolean(errors.usuario)}
              describedBy=${describedBy('usuario', true)}
              required
              autofocus
            />
          <//>`
        : null
    }
    ${
      mode === 'create' && accounts
        ? html`<${Checkbox}
            id="user-servicio"
            checked=${service}
            onChange=${toggleService}
            label="Es una cuenta de servicio: la usa un script o la integración continua, no una persona"
          />`
        : null
    }
    <${Field} id="user-nombre" label="Nombre" error=${errors.nombre}>
      <${Input}
        id="user-nombre"
        value=${values.nombre}
        onInput=${(/** @type {string} */ value) => change('nombre', value)}
        autocomplete="off"
        maxLength=${120}
        invalid=${Boolean(errors.nombre)}
        describedBy=${describedBy('nombre')}
        required
      />
    <//>
    <${Field} id="user-email" label="Correo" error=${errors.email}>
      <${Input}
        id="user-email"
        type="email"
        value=${values.email}
        onInput=${(/** @type {string} */ value) => change('email', value)}
        autocomplete="off"
        maxLength=${200}
        invalid=${Boolean(errors.email)}
        describedBy=${describedBy('email')}
        required
      />
    <//>
    <${Field} id="user-rol" label="Rol" hint=${self ? 'No puede quitarse a sí mismo el rol de administrador.' : ROLE_HELP} error=${errors.rol}>
      <${Select}
        id="user-rol"
        value=${values.rol}
        onChange=${(/** @type {string} */ value) => change('rol', value)}
        options=${roleOptions}
        invalid=${Boolean(errors.rol)}
        describedBy=${describedBy('rol', true)}
        disabled=${self}
      />
    <//>
    <fieldset class="grid gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
      <legend class="text-sm font-semibold">Proyectos</legend>
      <${Checkbox}
        id="user-proyectos"
        checked=${values.todos}
        onChange=${(/** @type {boolean} */ checked) => change('todos', checked)}
        label="Todos los proyectos, también los que se creen después"
        describedBy=${describedBy('proyectos')}
      />
      ${
        values.todos
          ? null
          : codes.length
            ? html`<div class="grid gap-1 pl-6">
                ${codes.map(
                  (code) => html`<${Checkbox}
                    key=${code}
                    id=${`user-proyecto-${code}`}
                    checked=${values.proyectos.includes(code)}
                    onChange=${(/** @type {boolean} */ checked) =>
                      change('proyectos', checked ? [...values.proyectos, code] : values.proyectos.filter((other) => other !== code))}
                    label=${titles.has(code) ? `${code} · ${titles.get(code)}` : code}
                  />`,
                )}
              </div>`
            : html`<p class="m-0 wrap-anywhere text-ink-muted text-sm">No hay proyectos registrados en el vault.</p>`
      }
      ${errors.proyectos ? html`<p id="user-proyectos-error" class="m-0 text-danger text-sm">${errors.proyectos}</p>` : null}
    </fieldset>
    ${
      mode === 'create' && accounts && !service
        ? html`<${Field}
            id="user-entrega"
            label="Cómo entra"
            hint="Con el enlace elige su contraseña (sirve una vez, por 24 horas); el token personal es para un Claude Code que no entra con su usuario y contraseña."
            error=${errors.entrega}
          >
            <${Select}
              id="user-entrega"
              value=${values.entrega ?? 'enlace'}
              onChange=${(/** @type {import('../../core/users.js').Delivery} */ value) => change('entrega', value)}
              options=${DELIVERIES}
              invalid=${Boolean(errors.entrega)}
              describedBy=${describedBy('entrega', true)}
            />
          <//>`
        : null
    }
    ${
      mode === 'create'
        ? html`<${Field}
            id="user-dias"
            label="Días de vigencia del token"
            hint=${service ? 'Elíjalos a mano: un token de un script que no vence es un riesgo.' : 'El token vence esa cantidad de días después de hoy.'}
            error=${errors.dias}
          >
            <${Input}
              id="user-dias"
              type="number"
              value=${values.dias}
              onInput=${(/** @type {string} */ value) => change('dias', value)}
              min="1"
              max=${String(MAX_DAYS)}
              invalid=${Boolean(errors.dias)}
              describedBy=${describedBy('dias', true)}
              required
            />
          <//>`
        : html`<${Field} id="user-vence" label="El token vence" hint=${expiryHint} error=${errors.vence}>
            <${Input}
              id="user-vence"
              type="date"
              value=${values.vence}
              onInput=${(/** @type {string} */ value) => change('vence', value)}
              min=${limits.today}
              max=${limits.latest}
              invalid=${Boolean(errors.vence)}
              describedBy=${describedBy('vence', true)}
              disabled=${expired}
              required
            />
          <//>`
    }
    <div class="items-center flex flex-wrap gap-2">
      <${Button} type="submit" busy=${busy}>${mode === 'create' ? 'Crear usuario' : 'Guardar cambios'}<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onCancel}>Cancelar<//>
    </div>
  </form>`;
}
