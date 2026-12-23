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
      : html`<div class="py-3 px-4 rounded-control border border-danger bg-danger-tint [&_p]:m-0" role="alert">
          <p class="font-semibold">Falta la clave del respaldo</p>
          <p class="mt-1 text-(length:--kb-size-sm)">
            El respaldo va siempre cifrado: sin la clave no se respalda. Cárguela en la pestaña «Estado», en «Secretos de arranque»; el servidor se
            reinicia con ella. Guárdela también fuera del servidor: sin ella, un respaldo no se abre.
          </p>
        </div>`
  }
    ${
      view.clave_corta
        ? html`<div class="py-3 px-4 rounded-control border border-danger bg-danger-tint [&_p]:m-0" role="alert">
            <p class="font-semibold">La clave del respaldo es demasiado corta</p>
            <p class="mt-1 text-(length:--kb-size-sm)">
              Con menos de 20 caracteres no se respalda. Cámbiela en la pestaña «Estado», en «Secretos de arranque», y conserve la anterior: abre los
              respaldos ya hechos.
            </p>
          </div>`
        : null
    }
    ${view.aviso_destino ? html`<p class="py-3 px-4 rounded-control border border-warn bg-warn-tint [&_p]:m-0" role="note">${view.aviso_destino}</p>` : null}
    ${
      running
        ? html`<div class="py-3 px-4 rounded-control border border-warn bg-warn-tint [&_p]:m-0" role="status">
            <p class="font-semibold">${running.tipo === 'respaldo' ? 'Respaldando' : 'Probando la restauración'}</p>
            <p class="mt-1 text-(length:--kb-size-sm)">Desde ${formatDateTime(running.desde)}. La página se actualiza sola.</p>
          </div>`
        : null
    }
    <div class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0">
      <${KeyValueList} items=${items} />
      <p class="text-ink-muted">
        Guarde la huella junto con la clave, fuera de este servidor. Antes de usar el <code>descifrar.mjs</code> de un respaldo en otra máquina, compare
        su huella con esta: si no coincide, no lo ejecute.
      </p>
      <div class="items-center flex flex-wrap gap-2">
        <${Button} busy=${busy.start || running?.tipo === 'respaldo'} disabled=${!canBackUp(view)} onClick=${onStart}>Respaldar ahora<//>
      </div>
    </div>
    <section class="grid gap-3 [:where(&>*)]:my-0" aria-labelledby="respaldo-programacion">
      <${Heading} level=${2} id="respaldo-programacion">Programación<//>
      <form class="grid gap-5 max-w-form p-6 border border-line rounded-card bg-surface" onSubmit=${submit} noValidate>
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
        <div class="items-center flex flex-wrap gap-2"><${Button} type="submit" variant="secondary" busy=${busy.schedule}>Programar<//></div>
      </form>
    </section>
    <section class="grid gap-3 [:where(&>*)]:my-0" aria-labelledby="respaldo-lista">
      <${Heading} level=${2} id="respaldo-lista">Respaldos<//>
      <p class="text-ink-muted">
        «Probar la restauración» restaura el respaldo en una carpeta temporal, valida el vault y la cadena de auditoría, y borra la carpeta. Pruebe uno
        por mes.
      </p>
      ${
        view.respaldos.length
          ? html`<div class="relative overflow-x-auto border border-line rounded-card [background:linear-gradient(to_right,var(--kb-surface)_30%,transparent)_left_/_2.5rem_100%_no-repeat_local,linear-gradient(to_left,var(--kb-surface)_30%,transparent)_right_/_2.5rem_100%_no-repeat_local,radial-gradient(farthest-side_at_0_50%,var(--kb-edge),transparent)_left_/_0.75rem_100%_no-repeat_scroll,radial-gradient(farthest-side_at_100%_50%,var(--kb-edge),transparent)_right_/_0.75rem_100%_no-repeat_scroll,var(--kb-surface)] [--kb-edge:color-mix(in_srgb,var(--kb-ink)_14%,transparent)] group-aria-busy/results:cursor-progress group-aria-busy/results:opacity-60">
              <table class="w-full border-collapse text-md [:where(&)_td]:h-row [:where(&)_th]:p-3 [:where(&)_td]:p-3 [:where(&)_th]:py-2 [:where(&)_th]:border-b [:where(&)_th]:border-b-line [:where(&)_td]:border-b [:where(&)_td]:border-b-line [:where(&)_tbody_tr:last-child_td]:border-b-0 [:where(&)_th]:bg-sunken [:where(&)_tbody_tr:hover]:bg-page [:where(&)_th]:text-left [:where(&)_td]:text-left [:where(&)_th]:text-ink-muted [:where(&)_th]:text-caption [:where(&)_th]:font-semibold [:where(&)_th]:whitespace-nowrap [:where(&)_th]:align-middle [:where(&)_td]:align-middle">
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
                      <td class="whitespace-nowrap">${formatDateTime(record.en)}<p class="text-ink-muted">${record.origen === 'programado' ? 'Programado' : `Pedido por ${record.por}`}</p></td>
                      <td>
                        <${Badge} tone=${record.resultado === 'ok' ? 'ok' : 'danger'} dot>${record.resultado === 'ok' ? 'Correcto' : 'Falló'}<//>
                        ${record.resultado === 'ok' && !record.avisos?.length ? null : html`<p class="text-ink-muted">${backupResultText(record)}</p>`}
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
          : html`<p class="text-ink-muted">Todavía no hay respaldos hechos por el servidor.</p>`
      }
    </section>`;
}
