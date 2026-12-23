// @ts-check
import { validateBuilder } from '../../core/graphs.js';
import { html, useState } from '../../core/html.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {import('../../core/graphs.js').BuilderValues} BuilderValues
 * @typedef {import('../../core/graphs.js').BuilderErrors} BuilderErrors
 * @typedef {{ field: keyof BuilderValues, label: string, hint: string, type: 'number' | 'time', min?: string, max?: string }} SettingField
 */

/** Each setting, in the order the form shows them, with what it does. @type {SettingField[]} */
const FIELDS = [
  {
    field: 'intervaloMinutos',
    label: 'Revisar cada (minutos)',
    hint: 'Cada cuánto pregunta a GitLab por cada repositorio; un proyecto puede tener los suyos.',
    type: 'number',
    min: '1',
    max: '1440',
  },
  { field: 'paralelo', label: 'Trabajos a la vez', hint: 'Cuántos repositorios mira o construye al mismo tiempo.', type: 'number', min: '1', max: '16' },
  {
    field: 'pesados',
    label: 'Pesados a la vez',
    hint: 'Cuántos de esos pueden ser construcciones pesadas; el resto queda para las livianas.',
    type: 'number',
    min: '1',
    max: '16',
  },
  {
    field: 'umbralPesadoMinutos',
    label: 'Pesada desde (minutos)',
    hint: 'Una construcción es pesada si la última de su repositorio tardó más, o si nunca se hizo.',
    type: 'number',
    min: '1',
    max: '600',
  },
  { field: 'ventana_desde', label: 'Ventana: desde', hint: 'Las reconstrucciones de cero programadas de los pesados esperan esta franja.', type: 'time' },
  { field: 'ventana_hasta', label: 'Ventana: hasta', hint: 'Puede pasar la medianoche; la misma hora dos veces es cualquier hora.', type: 'time' },
  {
    field: 'reconstruirCadaDias',
    label: 'De cero cada (días)',
    hint: 'Aunque no cambie nada, cada cuántos días se construye de cero.',
    type: 'number',
    min: '1',
    max: '365',
  },
  { field: 'horaReconstruccion', label: 'Desde la hora', hint: 'A partir de qué hora de ese día (0 a 23).', type: 'number', min: '0', max: '23' },
];

/**
 * How the builder works (SC-2026-013): how often it looks, how many at once and how many heavy, the window of the
 * heavy rebuilds from scratch and the weekly rebuild. The builder takes the change in its next minute.
 * @param {{
 *   initial: BuilderValues,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string } | null,
 *   onSubmit: (values: BuilderValues) => void,
 * }} props
 */
export function BuilderSettingsForm({ initial, busy, error, onSubmit }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState(/** @type {BuilderErrors} */ ({}));
  const focusLater = useFocusLater();

  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    const found = validateBuilder(values);
    setErrors(found);
    const first = FIELDS.find(({ field }) => found[field]);
    if (first) focusLater(`constructor-${first.field}`);
    else onSubmit(values);
  };

  return html`<form class="grid gap-5 max-w-none p-6 border border-line rounded-card bg-surface" onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    <div class="items-start grid gap-6 grid-cols-[repeat(auto-fit,minmax(min(22rem,100%),1fr))]">
      ${FIELDS.map(({ field, label, hint, type, min, max }) => {
        const id = `constructor-${field}`;
        return html`<${Field} key=${field} id=${id} label=${label} hint=${hint} error=${errors[field]}>
          <${Input}
            id=${id}
            type=${type}
            min=${min}
            max=${max}
            value=${values[field]}
            onInput=${(/** @type {string} */ value) => {
              setValues((current) => ({ ...current, [field]: value }));
              setErrors((current) => ({ ...current, [field]: undefined }));
            }}
            invalid=${Boolean(errors[field])}
            describedBy=${`${id}-hint${errors[field] ? ` ${id}-error` : ''}`}
          />
        <//>`;
      })}
    </div>
    <div class="items-center flex flex-wrap gap-2 justify-end">
      <${Button} type="submit" busy=${busy}>Guardar<//>
    </div>
  </form>`;
}
