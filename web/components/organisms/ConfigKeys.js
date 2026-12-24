// @ts-check
import { html } from '../../core/html.js';
import { CONFIG_GROUPS, configValueText, editable, originLabel } from '../../core/server.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Input } from '../atoms/Input.js';
import { Textarea } from '../atoms/Textarea.js';
import { Field } from '../molecules/Field.js';

/** @typedef {import('../../core/server.js').ConfigKeyView} ConfigKeyView */
/** @typedef {import('../../core/server.js').ServerConfigView} ServerConfigView */

/**
 * The field to change one key: a list, one item per line; a number, a date or a text, in their own field. The key of
 * the cut of the personal tokens says first who loses the access (SC-2026-024, «Para revisar» 5).
 * @param {{
 *   item: ConfigKeyView,
 *   draft: string,
 *   error?: string,
 *   busy: boolean,
 *   withoutPassword?: number,
 *   onDraft: (text: string) => void,
 *   onSave: () => void,
 *   onDefault: () => void,
 *   onCancel: () => void,
 * }} props
 */
function KeyForm({ item, draft, error, busy, withoutPassword, onDraft, onSave, onDefault, onCancel }) {
  const id = `config-${item.clave.replaceAll('.', '-')}`;
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (!busy) onSave();
  };
  const describedBy = [`${id}-hint`, error ? `${id}-error` : ''].filter(Boolean).join(' ');
  const hint = item.tipo === 'lista' ? `${item.ayuda} Una por línea.` : item.ayuda;
  const type = item.tipo === 'numero' ? 'number' : item.tipo === 'fecha' ? 'date' : 'text';
  const cut =
    item.clave === 'auth.personalTokensUntil' && withoutPassword !== undefined
      ? html`<p class="kb-banner kb-banner--warn" role="note">
          ${
            withoutPassword === 0
              ? 'Todas las personas activas tienen contraseña: desde esa fecha entran con OAuth.'
              : `${withoutPassword} persona(s) activa(s) no tienen contraseña: desde esa fecha no entran hasta tenerla (el administrador les da una temporal o un enlace).`
          }
        </p>`
      : null;
  return html`<form class="kb-form kb-stack kb-stack--tight" onSubmit=${submit} noValidate aria-label=${`Cambiar ${item.clave}`}>
    ${cut}
    <${Field} id=${id} label=${`Valor nuevo de ${item.clave}`} hint=${hint} error=${error}>
      ${
        item.tipo === 'lista'
          ? html`<${Textarea} id=${id} value=${draft} onInput=${onDraft} rows=${4} code invalid=${Boolean(error)} describedBy=${describedBy} autofocus />`
          : html`<${Input} id=${id} type=${type} value=${draft} onInput=${onDraft} invalid=${Boolean(error)} describedBy=${describedBy} autofocus />`
      }
    <//>
    <div class="kb-actions">
      <${Button} type="submit" busy=${busy}>Guardar<//>
      ${item.origen === 'archivo' ? html`<${Button} variant="secondary" disabled=${busy} onClick=${onDefault}>Volver al valor por omisión<//>` : null}
      <${Button} variant="ghost" disabled=${busy} onClick=${onCancel}>Cancelar<//>
    </div>
  </form>`;
}

/**
 * Sistema → Servidor → Configuración (SC-2026-024): every key of `kb.config.json` in three groups, by when a change
 * applies, with its value, where it comes from and what it is for. A key whose value in the file is not the one the
 * server runs with says so, with the one in use. The keys of the installation and the ones an environment variable
 * decides are only shown. One key is changed at a time, in its own row.
 * @param {{
 *   view: ServerConfigView,
 *   editing: string | null,
 *   draft: string,
 *   error?: string,
 *   busy: boolean,
 *   onEdit: (key: string) => void,
 *   onDraft: (text: string) => void,
 *   onSave: () => void,
 *   onDefault: () => void,
 *   onCancel: () => void,
 * }} props
 */
export function ConfigKeys({ view, editing, draft, error, busy, onEdit, onDraft, onSave, onDefault, onCancel }) {
  return html`${
    view.problema
      ? html`<div class="kb-banner kb-banner--error" role="alert">
          <p class="kb-banner__title">kb.config.json no pasa sus propias reglas</p>
          <p class="kb-banner__detail">${view.problema}. Se muestran los valores con que corre el servidor; corrija el archivo en su máquina.</p>
        </div>`
      : null
  }
  ${CONFIG_GROUPS.map((group) => {
    const items = view.claves.filter((item) => item.aplica === group.applies);
    const headingId = `config-grupo-${group.applies}`;
    return html`<section key=${group.applies} class="kb-stack kb-stack--tight" aria-labelledby=${headingId}>
      <${Heading} level=${2} id=${headingId}>${group.title}<//>
      <p class="kb-muted">${group.detail}</p>
      <div class="kb-table-wrap">
        <table class="kb-table">
          <thead>
            <tr>
              <th scope="col">Clave</th>
              <th scope="col">Valor</th>
              <th scope="col">De dónde viene</th>
              <th scope="col"><span class="kb-visually-hidden">Acción</span></th>
            </tr>
          </thead>
          <tbody>
            ${items.map(
              (item) => html`<tr key=${item.clave}>
                  <td>
                    <code>${item.clave}</code>
                    <p class="kb-muted">${item.ayuda}</p>
                  </td>
                  <td>
                    ${configValueText(item.valor)}
                    ${
                      item.en_uso !== undefined
                        ? html`<p><${Badge} tone="warn" dot>Pendiente de reinicio<//> <span class="kb-muted">en uso: ${configValueText(item.en_uso)}</span></p>`
                        : null
                    }
                  </td>
                  <td class="kb-nowrap">${originLabel(item.origen)}</td>
                  <td class="kb-nowrap">
                    ${
                      editable(item) && editing !== item.clave
                        ? html`<${Button} variant="secondary" size="sm" disabled=${busy} onClick=${() => onEdit(item.clave)}>Cambiar<//>`
                        : null
                    }
                  </td>
                </tr>
                ${
                  editing === item.clave
                    ? html`<tr key=${`${item.clave}-form`}>
                        <td colspan="4">
                          <${KeyForm}
                            item=${item}
                            draft=${draft}
                            error=${error}
                            busy=${busy}
                            withoutPassword=${view.sin_contrasena}
                            onDraft=${onDraft}
                            onSave=${onSave}
                            onDefault=${onDefault}
                            onCancel=${onCancel}
                          />
                        </td>
                      </tr>`
                    : null
                }`,
            )}
          </tbody>
        </table>
      </div>
    </section>`;
  })}`;
}
