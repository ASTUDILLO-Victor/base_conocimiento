// @ts-check
import { formatDateTime } from '../../core/format.js';
import { credentialState, EMPTY_CREDENTIAL, validateCredential } from '../../core/graphs.js';
import { html, useState } from '../../core/html.js';
import { repositoryLabel } from '../../core/projects.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Input } from '../atoms/Input.js';
import { Field } from '../molecules/Field.js';
import { DataTable } from './DataTable.js';

/**
 * @typedef {import('../../core/types.js').GitlabCredential} GitlabCredential
 * @typedef {import('../../core/types.js').CredentialsView} CredentialsView
 * @typedef {import('../../core/graphs.js').CredentialValues} CredentialValues
 * @typedef {import('../../core/graphs.js').CredentialErrors} CredentialErrors
 */

/**
 * The fields of a credential. A new one asks its scope; replacing keeps it. The token never comes back from the
 * server: the field starts empty and is a password field.
 * @param {{ id: string, values: CredentialValues, errors: CredentialErrors, replacing: boolean, suggestions: string[], onChange: (change: Partial<CredentialValues>) => void }} props
 */
function CredentialFields({ id, values, errors, replacing, suggestions, onChange }) {
  /** @param {keyof CredentialValues} name */
  const described = (name) => `${id}-${name}-hint${errors[name] ? ` ${id}-${name}-error` : ''}`;
  return html`
    ${
      replacing
        ? null
        : html`<${Field}
            id=${`${id}-alcance`}
            label="Alcance (grupo de GitLab)"
            hint=${suggestions.length ? `Sin credencial todavía: ${suggestions.join(' · ')}` : 'Por ejemplo, https://gitlab.viamatica.com/murano1/muranov3-ia/'}
            error=${errors.alcance}
            wide
          >
            <${Input}
              id=${`${id}-alcance`}
              value=${values.alcance}
              placeholder=${suggestions[0] ?? 'https://gitlab.viamatica.com/murano1/muranov3-ia/'}
              onInput=${(/** @type {string} */ alcance) => onChange({ alcance })}
              invalid=${Boolean(errors.alcance)}
              describedBy=${described('alcance')}
            />
          <//>`
    }
    <${Field} id=${`${id}-token`} label="Token" hint="Con read_repository. No se vuelve a mostrar." error=${errors.token}>
      <${Input}
        id=${`${id}-token`}
        type="password"
        autocomplete="new-password"
        value=${values.token}
        onInput=${(/** @type {string} */ token) => onChange({ token })}
        invalid=${Boolean(errors.token)}
        describedBy=${described('token')}
      />
    <//>
    <${Field} id=${`${id}-usuario`} label="Usuario" hint="El de un deploy token (gitlab+deploy-token-…), o oauth2 con un token de acceso." error=${errors.usuario}>
      <${Input}
        id=${`${id}-usuario`}
        value=${values.usuario}
        onInput=${(/** @type {string} */ usuario) => onChange({ usuario })}
        invalid=${Boolean(errors.usuario)}
        describedBy=${described('usuario')}
      />
    <//>
    <${Field} id=${`${id}-vence_en`} label="Vence" hint="Opcional: avisa 14 días antes." error=${errors.vence_en}>
      <${Input}
        id=${`${id}-vence_en`}
        type="date"
        value=${values.vence_en}
        onInput=${(/** @type {string} */ vence_en) => onChange({ vence_en })}
        invalid=${Boolean(errors.vence_en)}
        describedBy=${described('vence_en')}
      />
    <//>
    <${Field} id=${`${id}-nota`} label="Nota" hint="Opcional: quién lo creó en GitLab, para qué." error=${errors.nota}>
      <${Input}
        id=${`${id}-nota`}
        value=${values.nota}
        onInput=${(/** @type {string} */ nota) => onChange({ nota })}
        invalid=${Boolean(errors.nota)}
        describedBy=${described('nota')}
      />
    <//>`;
}

/**
 * A form for one credential: checks like the server before sending, and empties the token after it was taken.
 * @param {{ id: string, initial: CredentialValues, replacing: boolean, suggestions: string[], busy: boolean, submitLabel: string, onSubmit: (values: CredentialValues) => Promise<boolean>, onCancel?: () => void }} props
 */
function CredentialForm({ id, initial, replacing, suggestions, busy, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState(/** @type {CredentialErrors} */ ({}));
  const submit = async (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    const found = validateCredential(values, { replacing });
    setErrors(found);
    if (Object.keys(found).length) return;
    if (await onSubmit(values)) setValues(replacing ? { ...values, token: '' } : { ...EMPTY_CREDENTIAL });
  };
  return html`<form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate>
    <${CredentialFields}
      id=${id}
      values=${values}
      errors=${errors}
      replacing=${replacing}
      suggestions=${suggestions}
      onChange=${(/** @type {Partial<CredentialValues>} */ change) => {
        setValues((current) => ({ ...current, ...change }));
        setErrors({});
      }}
    />
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${onCancel ? html`<${Button} variant="secondary" onClick=${onCancel}>Cancelar<//>` : null}
      <${Button} type="submit" busy=${busy}>${submitLabel}<//>
    </div>
  </form>`;
}

/** @param {GitlabCredential} credential */
function expiry(credential) {
  if (!credential.vence_en) return html`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">—</span>`;
  const days = credential.dias_para_vencer ?? 0;
  if (days < 0)
    return html`<${Badge} tone="danger" dot>Vencida<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${credential.vence_en}</span>`;
  if (days <= 14)
    return html`<${Badge} tone="warn" dot>En ${days} días<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${credential.vence_en}</span>`;
  return credential.vence_en;
}

/**
 * The GitLab credentials of the builder (SC-2026-011), only for the administrator: one per group, what each one
 * covers, whether GitLab took it, when it expires; replacing the token or removing it; loading a new one. Never a
 * token: the server does not send them back.
 * @param {{
 *   view: CredentialsView,
 *   busy?: string,
 *   onAdd: (values: CredentialValues) => Promise<boolean>,
 *   onReplace: (credential: GitlabCredential, values: CredentialValues) => Promise<boolean>,
 *   onRemove: (credential: GitlabCredential) => void,
 * }} props
 */
export function GitlabCredentials({ view, busy, onAdd, onReplace, onRemove }) {
  const [replacing, setReplacing] = useState(/** @type {string | null} */ (null));
  const editing = view.credenciales.find((credential) => credential.id === replacing);
  /** @type {Array<import('./DataTable.js').Column<GitlabCredential>>} */
  const columns = [
    { key: 'alcance', label: 'Alcance', render: (credential) => html`<code>${credential.alcance}</code>` },
    { key: 'usuario', label: 'Usuario', render: (credential) => credential.usuario },
    {
      key: 'repos',
      label: 'Repositorios',
      render: (credential) =>
        credential.repos.length
          ? html`<span title=${credential.repos.map(repositoryLabel).join('\n')}>${credential.repos.length}</span>`
          : html`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">ninguno</span>`,
    },
    {
      key: 'gitlab',
      label: 'GitLab',
      render: (credential) => {
        const state = credentialState(credential.gitlab?.estado);
        return html`<${Badge} tone=${state.tone} dot>${state.label}<//>${credential.gitlab ? html` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${formatDateTime(credential.gitlab.en)}</span>` : null}`;
      },
    },
    { key: 'vence', label: 'Vence', render: expiry },
    {
      key: 'cargada',
      label: 'Cargada',
      render: (credential) =>
        html`${credential.cargada_por} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${formatDateTime(credential.cargada_en)}</span>`,
    },
    {
      key: 'acciones',
      label: 'Acciones',
      nowrap: true,
      render: (credential) =>
        html`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${Button} size="sm" variant="secondary" onClick=${() => setReplacing(credential.id)}>Reemplazar token<//>
          <${Button} size="sm" variant="danger" busy=${busy === credential.id} onClick=${() => onRemove(credential)}>Quitar<//>
        </div>`,
    },
  ];
  return html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      ${
        view.modo === 'cuenta'
          ? 'Sin credenciales cargadas, el constructor entra a GitLab con la cuenta de Windows del servidor (su git y su administrador de credenciales). Con una o más, cada repositorio usa la de su grupo y uno sin credencial no se trae.'
          : 'Cada repositorio usa la credencial de su grupo (el alcance más largo que lo contiene); uno sin credencial no se trae. Los tokens no se vuelven a mostrar.'
      }
    </p>
    <${DataTable}
      caption="Credenciales de GitLab"
      columns=${columns}
      rows=${view.credenciales}
      rowKey=${(/** @type {GitlabCredential} */ credential) => credential.id}
      empty="Sin credenciales cargadas"
    />
    ${
      view.modo === 'panel' && view.sin_credencial.length
        ? html`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
            <${Badge} tone="danger" dot>${view.sin_credencial.length} sin credencial<//>
            <p>Estos repositorios no se traen de GitLab hasta que una credencial los cubra: ${view.sin_credencial.map(repositoryLabel).join(', ')}.</p>
          </div>`
        : null
    }
    ${
      editing
        ? html`<${Heading} level=${3}>Reemplazar el token de ${editing.alcance}<//>
            <${CredentialForm}
              key=${editing.id}
              id=${`credencial-${editing.id}`}
              initial=${{ ...EMPTY_CREDENTIAL, alcance: editing.alcance, usuario: editing.usuario, nota: editing.nota ?? '', vence_en: editing.vence_en ?? '' }}
              replacing=${true}
              suggestions=${[]}
              busy=${busy === editing.id}
              submitLabel="Reemplazar"
              onSubmit=${async (/** @type {CredentialValues} */ values) => {
                const done = await onReplace(editing, values);
                if (done) setReplacing(null);
                return done;
              }}
              onCancel=${() => setReplacing(null)}
            />`
        : html`<${Heading} level=${3}>Cargar una credencial<//>
            <${CredentialForm}
              id="credencial-nueva"
              initial=${EMPTY_CREDENTIAL}
              replacing=${false}
              suggestions=${view.sugeridos}
              busy=${busy === 'nueva'}
              submitLabel="Cargar"
              onSubmit=${onAdd}
            />`
    }
  </div>`;
}
