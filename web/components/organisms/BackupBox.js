// @ts-check
import { backupResultText, canBackUp, canTest, cipherText, scheduleText, sizeText, testText } from '../../core/backups.js';
import { formatDateTime } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Input } from '../atoms/Input.js';
import { Field } from '../molecules/Field.js';
import { KeyValueList } from '../molecules/KeyValueList.js';

/** @typedef {import('../../core/backups.js').BackupsView} BackupsView */

/**
 * Sistema → Servidor → Respaldo (SC-2026-025): the last backup, the schedule and the folder; «Respaldar ahora»; the
 * schedule to change; and the backups with the test of their restore. Without the passphrase nothing runs, and it
 * says where to load it; with one too short, no backup runs (SC-2026-040). The fingerprint of `descifrar.mjs` is shown
 * to keep it apart from the backups. While a backup or a test runs, it says so and the buttons wait.
 * @param {{
 *   view: BackupsView,
 *   hour: string,
 *   kept: string,
 *   errors: { hora?: string, conservar?: string },
 *   busy: { start: boolean, schedule: boolean, test: boolean },
 *   onHour: (value: string) => void,
 *   onKept: (value: string) => void,
 *   onSchedule: () => void,
 *   onStart: () => void,
 *   onTest: (id: string) => void,
 * }} props
 */
export function BackupBox({ view, hour, kept, errors, busy, onHour, onKept, onSchedule, onStart, onTest }) {
  const last = view.respaldos[0];
  const running = view.en_curso;
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (!busy.schedule) onSchedule();
  };
  const items = [
    { label: 'Último respaldo', value: last ? `${formatDateTime(last.en)}: ${backupResultText(last)}` : 'Ninguno todavía' },
    { label: 'Programación', value: scheduleText(view.programacion) },
    { label: 'Carpeta', value: view.destino },
    { label: 'Cifrado', value: cipherText(view) },
    { label: 'Huella de descifrar.mjs (sha256)', value: html`<code class="wrap-anywhere">${view.descifrador_sha256}</code>` },
  ];
  const hourId = 'respaldo-hora';
  const keptId = 'respaldo-conservar';
  return html`${
    view.clave_cargada
      ? null
      : html`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Falta la clave del respaldo</p>
          <p class="mt-0.5 text-nota">
            El respaldo va siempre cifrado: sin la clave no se respalda. Cárguela en la pestaña «Estado», en «Secretos de arranque»; el servidor se
            reinicia con ella. Guárdela también fuera del servidor: sin ella, un respaldo no se abre.
          </p>
        </div>`
  }
    ${
      view.clave_corta
        ? html`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">La clave del respaldo es demasiado corta</p>
            <p class="mt-0.5 text-nota">
              Con menos de 20 caracteres no se respalda. Cámbiela en la pestaña «Estado», en «Secretos de arranque», y conserve la anterior: abre los
              respaldos ya hechos.
            </p>
          </div>`
        : null
    }
    ${view.aviso_destino ? html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${view.aviso_destino}</p>` : null}
    ${
      running
        ? html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${running.tipo === 'respaldo' ? 'Respaldando' : 'Probando la restauración'}</p>
            <p class="mt-0.5 text-nota">Desde ${formatDateTime(running.desde)}. La página se actualiza sola.</p>
          </div>`
        : null
    }
    <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${KeyValueList} items=${items} />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Guarde la huella junto con la clave, fuera de este servidor. Antes de usar el <code>descifrar.mjs</code> de un respaldo en otra máquina, compare
        su huella con esta: si no coincide, no lo ejecute.
      </p>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${Button} busy=${busy.start || running?.tipo === 'respaldo'} disabled=${!canBackUp(view)} onClick=${onStart}>Respaldar ahora<//>
      </div>
    </div>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="respaldo-programacion">
      <${Heading} level=${2} id="respaldo-programacion">Programación<//>
      <form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate>
        <${Field} id=${hourId} label="Hora del respaldo diario" hint="La del servidor. Vacía, el servidor no respalda solo." error=${errors.hora}>
          <${Input}
            id=${hourId}
            type="time"
            value=${hour}
            onInput=${onHour}
            invalid=${Boolean(errors.hora)}
            describedBy=${[`${hourId}-hint`, errors.hora ? `${hourId}-error` : ''].filter(Boolean).join(' ')}
          />
        <//>
        <${Field} id=${keptId} label="Respaldos a conservar" hint="De 1 a 365; los más viejos se borran." error=${errors.conservar}>
          <${Input}
            id=${keptId}
            type="number"
            min="1"
            max="365"
            value=${kept}
            onInput=${onKept}
            invalid=${Boolean(errors.conservar)}
            describedBy=${[`${keptId}-hint`, errors.conservar ? `${keptId}-error` : ''].filter(Boolean).join(' ')}
          />
        <//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Button} type="submit" variant="secondary" busy=${busy.schedule}>Programar<//></div>
      </form>
    </section>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="respaldo-lista">
      <${Heading} level=${2} id="respaldo-lista">Respaldos<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        «Probar la restauración» restaura el respaldo en una carpeta temporal, valida el vault y la cadena de auditoría, y borra la carpeta. Pruebe uno
        por mes.
      </p>
      ${
        view.respaldos.length
          ? html`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
              <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
                <thead>
                  <tr>
                    <th scope="col">Cuándo</th>
                    <th scope="col">Resultado</th>
                    <th scope="col">Tamaño</th>
                    <th scope="col">Duración</th>
                    <th scope="col">Prueba de restauración</th>
                    <th scope="col"><span class="sr-only">Acción</span></th>
                  </tr>
                </thead>
                <tbody>
                  ${view.respaldos.map(
                    (record) => html`<tr key=${record.id}>
                      <td class="whitespace-nowrap">${formatDateTime(record.en)}<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${record.origen === 'programado' ? 'Programado' : `Pedido por ${record.por}`}</p></td>
                      <td>
                        <${Badge} tone=${record.resultado === 'ok' ? 'ok' : 'danger'} dot>${record.resultado === 'ok' ? 'Correcto' : 'Falló'}<//>
                        ${record.resultado === 'ok' && !record.avisos?.length ? null : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${backupResultText(record)}</p>`}
                      </td>
                      <td class="whitespace-nowrap">${sizeText(record)}</td>
                      <td class="whitespace-nowrap">${record.duracion_s} s</td>
                      <td>${testText(record.prueba)}</td>
                      <td class="whitespace-nowrap">
                        ${
                          record.resultado === 'ok'
                            ? html`<${Button}
                                variant="secondary"
                                size="sm"
                                busy=${running?.tipo === 'prueba' && running.id === record.id}
                                disabled=${!canTest(view, record) || busy.test}
                                onClick=${() => onTest(record.id)}
                                >Probar la restauración<//
                              >`
                            : null
                        }
                      </td>
                    </tr>`,
                  )}
                </tbody>
              </table>
            </div>`
          : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay respaldos hechos por el servidor.</p>`
      }
    </section>`;
}
