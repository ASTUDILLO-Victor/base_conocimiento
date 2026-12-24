// @ts-check
import { formatDateTime, roleLabel } from '../../core/format.js';
import { html, useEffect, useState } from '../../core/html.js';
import { AREA_OPTIONS, ENGAGEMENTS, NOT_STORED_YET, personOptions } from '../../core/new-data.js';
import { DELIVERIES, expiryLimits, MAX_DAYS, SERVICE_ROLES, suggestUser, validateUser } from '../../core/users.js';
import { useDraft } from '../../hooks/useDraft.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { Button } from '../atoms/Button.js';
import { Checkbox } from '../atoms/Checkbox.js';
import { Heading } from '../atoms/Heading.js';
import { Input } from '../atoms/Input.js';
import { NewMark } from '../atoms/NewMark.js';
import { Select } from '../atoms/Select.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';
import { ProjectPicker } from '../molecules/ProjectPicker.js';

/**
 * @typedef {import('../../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {import('../../core/types.js').PanelUser} PanelUser
 * @typedef {import('../../core/users.js').UserValues} UserValues
 * @typedef {import('../../core/users.js').UserErrors} UserErrors
 */

/** The fields in the order the form shows them, to focus the first one with a problem. */
const ORDER = /** @type {const} */ (['nombre', 'usuario', 'email', 'rol', 'proyectos', 'entrega', 'dias', 'vence']);
/** What each role adds to the one before, under its name (SC-2026-042). @type {Record<string, string>} */
const ROLE_HELP = {
  lector: 'Busca y lee.',
  contribuidor: 'Además crea y completa entradas, sube documentos de sus proyectos y propone cambios.',
  revisor: 'Además aprueba propuestas de otros y marca entradas verificadas.',
  admin: 'Además gestiona usuarios, proyectos y este panel.',
};
/** @type {PanelUser[]} */
const NOBODY = [];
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
 *
 * The redesign (SC-2026-042) puts it in three parts: the person, what they can do (the roles as choices with what
 * each one adds, the projects to write in) and how they get in. Typing the name proposes the user (`suggestUser`)
 * until the user is changed by hand, and a new person may copy the role and projects of another of `users`. What
 * it adds about the person (phone, position, area, who answers for the access, the tie with the company and the
 * request) is SC-2026-049's, which the server does not keep yet: their fields are there, disabled.
 * @param {{
 *   mode: 'create' | 'edit',
 *   initial: UserValues,
 *   draftKey?: string,
 *   roles: string[],
 *   projects: ProjectSummary[],
 *   users?: PanelUser[],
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
  users = NOBODY,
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
  /** What every text field of the form shares. @param {'usuario' | 'nombre' | 'email' | 'dias' | 'vence'} field */
  const text = (field) => ({ id: `user-${field}`, value: String(values[field] ?? ''), invalid: Boolean(errors[field]), autocomplete: 'off' });

  const service = mode === 'create' && Boolean(values.servicio);
  const offered = service ? roles.filter((role) => SERVICE_ROLES.includes(role)) : roles;
  // The user follows the name while it is the one proposed (or empty): once changed by hand, it stays.
  const typeName = (/** @type {string} */ value) => {
    const follows = mode === 'create' && !service && (values.usuario === '' || values.usuario === suggestUser(values.nombre));
    change('nombre', value);
    if (follows) change('usuario', suggestUser(value));
  };
  const copyFrom = (/** @type {string} */ user) => {
    const other = users.find((one) => one.user === user);
    if (!other) return;
    const all = other.projects.includes('*');
    setValues((current) => ({ ...current, rol: other.role, todos: all, proyectos: all ? [] : [...other.projects] }));
    setErrors((current) => ({ ...current, rol: undefined, proyectos: undefined }));
  };
  const none = () => {};
  const expiryHint = expired
    ? `El token venció el ${formatDateTime(expires)}. Para devolverle el acceso, renuévelo: se emite un token nuevo.`
    : `Ahora vence el ${formatDateTime(expires)}. Si cambia la fecha, deja de funcionar al terminar ese día.`;

  const userField = html`<${Field}
    id="user-usuario"
    label="Usuario"
    hint=${service ? 'Un nombre que diga qué script es, como ci-indexador. No se puede cambiar después.' : 'Se propone desde el nombre; ajústelo a su usuario de red. No se puede cambiar después.'}
    error=${errors.usuario}
  >
    <${Input} ...${text('usuario')} onInput=${(/** @type {string} */ value) => change('usuario', value.trim().toLowerCase())} maxLength=${40} describedBy=${describedBy('usuario', true)} required />
  <//>`;
  // What SC-2026-049 adds about a person: the server does not keep it yet.
  const personFields = html`<${Field} id="user-telefono" label=${html`Teléfono (opcional)<${NewMark} />`}>
      <${Input} id="user-telefono" value="" onInput=${none} placeholder="099 555 0123" disabled />
    <//>
    <${Field} id="user-cargo" label=${html`Cargo (opcional)<${NewMark} />`}>
      <${Input} id="user-cargo" value="" onInput=${none} disabled />
    <//>
    <${Field} id="user-area" label=${html`Área<${NewMark} />`}>
      <${Select} id="user-area" value="" onChange=${none} options=${AREA_OPTIONS} disabled />
    <//>
    <${Field} id="user-responsable" label=${html`Responde por su acceso<${NewMark} />`}>
      <${Select} id="user-responsable" value="" onChange=${none} options=${[{ value: '', label: 'Nadie todavía' }]} disabled />
    <//>
    <${Field} id="user-vinculo" label=${html`Vínculo<${NewMark} />`}>
      <${Select} id="user-vinculo" value="interno" onChange=${none} options=${ENGAGEMENTS} disabled />
    <//>`;

  return html`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-persona">
      <${Heading} level=${2} id="user-parte-persona">${service ? 'La cuenta' : 'La persona'}<//>
      ${
        mode === 'create' && accounts
          ? html`<${Checkbox} id="user-servicio" checked=${service} onChange=${toggleService} label="Es una cuenta de servicio: la usa un script o la integración continua, no una persona" />`
          : null
      }
      ${service ? null : html`<p class="wrap-anywhere text-nota text-tenue">${NOT_STORED_YET}</p>`}
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${Field} id="user-nombre" label="Nombre" error=${errors.nombre}>
          <${Input} ...${text('nombre')} onInput=${typeName} maxLength=${120} describedBy=${describedBy('nombre')} required autofocus=${mode === 'create'} />
        <//>
        ${mode === 'create' ? userField : null}
        <${Field} id="user-email" label="Correo" error=${errors.email}>
          <${Input} ...${text('email')} type="email" onInput=${(/** @type {string} */ value) => change('email', value)} maxLength=${200} describedBy=${describedBy('email')} required />
        <//>
        ${service ? null : personFields}
      </div>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-acceso">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${Heading} level=${2} id="user-parte-acceso">Qué puede hacer<//>
        ${
          mode === 'create' && !service && users.length
            ? html`<div class="grid content-start gap-1 min-w-0">
                <label class="sr-only" for="user-copiar">Copiar el acceso de otra persona</label>
                <${Select} id="user-copiar" value="" onChange=${copyFrom} options=${personOptions(users, 'Copiar el acceso de…')} />
              </div>`
            : null
        }
      </div>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Rol</legend>
        <div class="grid gap-2 @min-[34rem]:grid-cols-2">
          ${offered.map(
            (
              role,
              index,
            ) => html`<label key=${role} class="grid content-start gap-x-2.5 p-3 border rounded-lg border-linea transition-colors cursor-pointer [grid-template-columns:auto_1fr] [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:mt-0.5 has-[*:checked]:border-accion has-[*:focus-visible]:outline-2 has-[*:focus-visible]:outline-accion hover:bg-hundido has-[*:checked]:bg-accion-tenue [&_small]:text-nota [&_small]:text-suave has-[*:disabled]:cursor-not-allowed has-[*:disabled]:opacity-60 [&_input]:accent-accion [&_small]:[grid-column-start:2]">
              <input
                type="radio"
                name="user-rol"
                id=${index ? `user-rol-${role}` : 'user-rol'}
                checked=${values.rol === role}
                disabled=${self}
                onChange=${() => change('rol', role)}
                aria-describedby=${errors.rol ? 'user-rol-error' : undefined}
              />
              <span>${roleLabel(role)}</span>
              <small>${ROLE_HELP[role] ?? ''}</small>
            </label>`,
          )}
        </div>
        ${self ? html`<p class="wrap-anywhere text-nota text-tenue">No puede quitarse a sí mismo el rol de administrador.</p>` : null}
        ${errors.rol ? html`<p id="user-rol-error" class="text-nota font-medium text-error animate-cae">${errors.rol}</p>` : null}
      </fieldset>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Proyectos</legend>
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
            : projects.length
              ? html`<${ProjectPicker}
                  id="user-proyectos-lista"
                  projects=${projects}
                  value=${values.proyectos}
                  onChange=${(/** @type {string[]} */ codes) => change('proyectos', codes)}
                  invalid=${Boolean(errors.proyectos)}
                  describedBy=${describedBy('proyectos')}
                />`
              : html`<p class="wrap-anywhere text-nota text-tenue">No hay proyectos registrados en el vault.</p>`
        }
        ${errors.proyectos ? html`<p id="user-proyectos-error" class="text-nota font-medium text-error animate-cae">${errors.proyectos}</p>` : null}
      </fieldset>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-entrada">
      <${Heading} level=${2} id="user-parte-entrada">${mode === 'create' ? 'Cómo entra y hasta cuándo' : 'Hasta cuándo'}<//>
      ${service ? null : html`<p class="wrap-anywhere text-nota text-tenue">${NOT_STORED_YET}</p>`}
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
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
                <${Input} ...${text('dias')} type="number" onInput=${(/** @type {string} */ value) => change('dias', value)} min="1" max=${String(MAX_DAYS)} describedBy=${describedBy('dias', true)} required />
              <//>`
            : html`<${Field} id="user-vence" label="El token vence" hint=${expiryHint} error=${errors.vence}>
                <${Input}
                  ...${text('vence')}
                  type="date"
                  onInput=${(/** @type {string} */ value) => change('vence', value)}
                  min=${limits.today}
                  max=${limits.latest}
                  describedBy=${describedBy('vence', true)}
                  disabled=${expired}
                  required
                />
              <//>`
        }
        ${
          service
            ? null
            : html`<${Field} id="user-solicitud" label=${html`Solicitud o motivo (opcional)<${NewMark} />`}>
                <${Input} id="user-solicitud" value="" onInput=${none} placeholder="SOL-1042" disabled />
              <//>`
        }
      </div>
    </section>
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} type="submit" busy=${busy}>${mode === 'create' ? 'Crear usuario' : 'Guardar cambios'}<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onCancel}>Cancelar<//>
    </div>
  </form>`;
}
