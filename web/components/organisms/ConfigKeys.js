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
      ? html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
          ${
            withoutPassword === 0
              ? 'Todas las personas activas tienen contraseña: desde esa fecha entran con OAuth.'
              : `${withoutPassword} persona(s) activa(s) no tienen contraseña: desde esa fecha no entran hasta tenerla (el administrador les da una temporal o un enlace).`
          }
        </p>`
      : null;
  return html`<form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate aria-label=${`Cambiar ${item.clave}`}>
    ${cut}
    <${Field} id=${id} label=${`Valor nuevo de ${item.clave}`} hint=${hint} error=${error}>
      ${
        item.tipo === 'lista'
          ? html`<${Textarea} id=${id} value=${draft} onInput=${onDraft} rows=${4} code invalid=${Boolean(error)} describedBy=${describedBy} autofocus />`
          : html`<${Input} id=${id} type=${type} value=${draft} onInput=${onDraft} invalid=${Boolean(error)} describedBy=${describedBy} autofocus />`
      }
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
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
      ? html`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">kb.config.json no pasa sus propias reglas</p>
          <p class="mt-0.5 text-nota">${view.problema}. Se muestran los valores con que corre el servidor; corrija el archivo en su máquina.</p>
        </div>`
      : null
  }
  ${CONFIG_GROUPS.map((group) => {
    const items = view.claves.filter((item) => item.aplica === group.applies);
    const headingId = `config-grupo-${group.applies}`;
    return html`<section key=${group.applies} class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${headingId}>
      <${Heading} level=${2} id=${headingId}>${group.title}<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${group.detail}</p>
      <div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
        <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
          <thead>
            <tr>
              <th scope="col">Clave</th>
              <th scope="col">Valor</th>
              <th scope="col">De dónde viene</th>
              <th scope="col"><span class="sr-only">Acción</span></th>
            </tr>
          </thead>
          <tbody>
            ${items.map(
              (item) => html`<tr key=${item.clave}>
                  <td>
                    <code>${item.clave}</code>
                    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${item.ayuda}</p>
                  </td>
                  <td>
                    ${configValueText(item.valor)}
                    ${
                      item.en_uso !== undefined
                        ? html`<p><${Badge} tone="warn" dot>Pendiente de reinicio<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">en uso: ${configValueText(item.en_uso)}</span></p>`
                        : null
                    }
                  </td>
                  <td class="whitespace-nowrap">${originLabel(item.origen)}</td>
                  <td class="whitespace-nowrap">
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
