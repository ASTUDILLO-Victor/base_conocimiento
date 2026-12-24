// @ts-check
import { html, useState } from '../../core/html.js';
import { addRepository, probeState } from '../../core/wizard.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { Checkbox } from '../atoms/Checkbox.js';
import { Input } from '../atoms/Input.js';
import { Link } from '../atoms/Link.js';
import { Field } from '../molecules/Field.js';

/** @typedef {import('../../core/wizard.js').WizardRow} WizardRow */

/**
 * The wizard's first step: the repositories of the project's card, which to graph, a new one by its address, and whether
 * GitLab answers for each one marked, with the credential of its group (a missing one leads to where it is loaded).
 * @param {{
 *   rows: WizardRow[],
 *   busy: boolean,
 *   builderOn: boolean,
 *   onChange: (rows: WizardRow[]) => void,
 *   onProbe: () => void,
 * }} props
 */
export function RepoPicker({ rows, busy, builderOn, onChange, onProbe }) {
  const [address, setAddress] = useState('');
  const [error, setError] = useState(/** @type {string | undefined} */ (undefined));
  const add = () => {
    const result = addRepository(rows, address);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setError(undefined);
    setAddress('');
    onChange(result.rows);
  };
  /** @param {number} index @param {boolean} marcado */
  const mark = (index, marcado) => onChange(rows.map((row, at) => (at === index ? { ...row, marcado } : row)));

  return html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Marque los repositorios que el constructor va a graficar. «Probar GitLab» comprueba, con la credencial del grupo de cada
      uno, que GitLab responde; sin eso no se puede seguir.
    </p>
    <ul class="grid gap-1 p-0 list-none">
      ${rows.map((row, index) => {
        const probe = row.probe ? probeState(row.probe.estado) : undefined;
        return html`<li key=${row.repositorio} class="grid gap-1 py-2 border-b border-linea last:border-0">
          <${Checkbox} id=${`asistente-repo-${index}`} checked=${row.marcado} onChange=${(/** @type {boolean} */ on) => mark(index, on)} label=${row.nombre} />
          <span class="block text-nota text-tenue">${row.repositorio}${row.nuevo ? ' · nuevo: se suma a la ficha al guardar' : ''}</span>
          <span class="block text-nota text-tenue">${row.credencial ? `credencial de ${row.credencial}` : 'sin credencial del panel que lo cubra'}</span>
          ${
            probe
              ? html`<span><${Badge} tone=${probe.tone} dot>${probe.label}<//>${
                  row.probe?.estado === 'sin_credencial' || row.probe?.estado === 'rechazada'
                    ? html` <${Link} to="/grafos?pestana=credenciales">Cargar o reemplazar la credencial<//>`
                    : null
                }</span>
                ${row.probe?.mensaje && row.probe.estado !== 'responde' ? html`<span class="block text-nota text-tenue">${row.probe.mensaje}</span>` : null}`
              : null
          }
        </li>`;
      })}
    </ul>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} variant="secondary" busy=${busy} disabled=${!builderOn || !rows.some((row) => row.marcado)} onClick=${onProbe}>Probar GitLab<//>
    </div>
    <${Field} id="asistente-nuevo" label="Agregar un repositorio" hint="Su dirección https; se suma a la ficha del proyecto al guardar." error=${error}>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${Input}
          id="asistente-nuevo"
          value=${address}
          onInput=${(/** @type {string} */ value) => {
            setAddress(value);
            setError(undefined);
          }}
          placeholder="https://gitlab.viamatica.com/grupo/repositorio.git"
          invalid=${Boolean(error)}
          describedBy=${`asistente-nuevo-hint${error ? ' asistente-nuevo-error' : ''}`}
        />
        <${Button} variant="secondary" disabled=${!address.trim()} onClick=${add}>Agregar<//>
      </div>
    <//>
  </div>`;
}
