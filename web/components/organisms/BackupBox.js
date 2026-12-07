// @ts-check
import { backupResultText, canTest, scheduleText, sizeText, testText } from '../../core/backups.js';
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
 * says where to load it. While a backup or a test runs, it says so and the buttons wait.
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
    { label: 'Cifrado', value: view.clave_cargada ? 'Siempre, con la clave del respaldo' : 'Falta la clave: no se respalda' },
  ];
  const hourId = 'respaldo-hora';
  const keptId = 'respaldo-conservar';
  return html`${
    view.clave_cargada
      ? null
      : html`<div class="kb-banner kb-banner--error" role="alert">
          <p class="kb-banner__title">Falta la clave del respaldo</p>
          <p class="kb-banner__detail">
            El respaldo va siempre cifrado: sin la clave no se respalda. Cárguela en la pestaña «Estado», en «Secretos de arranque»; el servidor se
            reinicia con ella. Guárdela también fuera del servidor: sin ella, un respaldo no se abre.
          </p>
        </div>`
  }
    ${view.aviso_destino ? html`<p class="kb-banner kb-banner--warn" role="note">${view.aviso_destino}</p>` : null}
    ${
      running
        ? html`<div class="kb-banner kb-banner--warn" role="status">
            <p class="kb-banner__title">${running.tipo === 'respaldo' ? 'Respaldando' : 'Probando la restauración'}</p>
            <p class="kb-banner__detail">Desde ${formatDateTime(running.desde)}. La página se actualiza sola.</p>
          </div>`
        : null
    }
    <div class="kb-card kb-stack kb-stack--tight">
      <${KeyValueList} items=${items} />
      <div class="kb-actions">
        <${Button} busy=${busy.start || running?.tipo === 'respaldo'} disabled=${!view.clave_cargada || Boolean(running)} onClick=${onStart}>Respaldar ahora<//>
      </div>
    </div>
    <section class="kb-stack kb-stack--tight" aria-labelledby="respaldo-programacion">
      <${Heading} level=${2} id="respaldo-programacion">Programación<//>
      <form class="kb-card kb-form" onSubmit=${submit} noValidate>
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
        <div class="kb-actions"><${Button} type="submit" variant="secondary" busy=${busy.schedule}>Programar<//></div>
      </form>
    </section>
    <section class="kb-stack kb-stack--tight" aria-labelledby="respaldo-lista">
      <${Heading} level=${2} id="respaldo-lista">Respaldos<//>
      <p class="kb-muted">
        «Probar la restauración» restaura el respaldo en una carpeta temporal, valida el vault y la cadena de auditoría, y borra la carpeta. Pruebe uno
        por mes.
      </p>
      ${
        view.respaldos.length
          ? html`<div class="kb-table-wrap">
              <table class="kb-table">
                <thead>
                  <tr>
                    <th scope="col">Cuándo</th>
                    <th scope="col">Resultado</th>
                    <th scope="col">Tamaño</th>
                    <th scope="col">Duración</th>
                    <th scope="col">Prueba de restauración</th>
                    <th scope="col"><span class="kb-visually-hidden">Acción</span></th>
                  </tr>
                </thead>
                <tbody>
                  ${view.respaldos.map(
                    (record) => html`<tr key=${record.id}>
                      <td class="kb-nowrap">${formatDateTime(record.en)}<p class="kb-muted">${record.origen === 'programado' ? 'Programado' : `Pedido por ${record.por}`}</p></td>
                      <td>
                        <${Badge} tone=${record.resultado === 'ok' ? 'ok' : 'danger'} dot>${record.resultado === 'ok' ? 'Correcto' : 'Falló'}<//>
                        ${record.resultado === 'ok' && !record.avisos?.length ? null : html`<p class="kb-muted">${backupResultText(record)}</p>`}
                      </td>
                      <td class="kb-nowrap">${sizeText(record)}</td>
                      <td class="kb-nowrap">${record.duracion_s} s</td>
                      <td>${testText(record.prueba)}</td>
                      <td class="kb-nowrap">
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
          : html`<p class="kb-muted">Todavía no hay respaldos hechos por el servidor.</p>`
      }
    </section>`;
}
