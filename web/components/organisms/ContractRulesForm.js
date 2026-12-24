// @ts-check
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';
import { Textarea } from '../atoms/Textarea.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {import('../../core/graphs.js').RuleValues} RuleValues
 * @typedef {import('../../core/graphs.js').RuleErrors} RuleErrors
 * @typedef {import('../../core/types.js').ResolvedRules} ResolvedRules
 * @typedef {{ field: keyof RuleValues, label: string, detected: string, hint?: string, lines?: boolean }} RuleField
 */

/** `{ a: 'b' }` as «a = b» lines. @param {Record<string, string>} map */
const mapText = (map) =>
  Object.entries(map)
    .map(([key, value]) => `${key} = ${value}`)
    .join('\n');

/**
 * The groups of rules, each with what the builder detected for it. The first one is answered at once with
 * the sources at hand; changing the others changes what the builder reads, which arrives with its next cycle.
 * @param {ResolvedRules} detected
 * @returns {Array<{ key: string, title: string, note?: string, fields: RuleField[] }>}
 */
function groupsOf(detected) {
  const later = 'Cambiar esto cambia lo que lee el constructor: el resultado llega con su próximo ciclo después de guardar.';
  return [
    {
      key: 'servicios',
      title: 'Servicios y anclas',
      fields: [
        {
          field: 'servicios',
          label: 'Servicio y su repositorio',
          detected: mapText(detected.servicios) || 'cada servicio en el repositorio de su mismo nombre',
          hint: 'Una por línea, servicio = repositorio, cuando el repositorio de un servicio no se llama como él.',
          lines: true,
        },
        {
          field: 'anclas',
          label: 'Archivo que recibe las llamadas',
          detected: mapText(detected.anclas) || 'el primero de src/modules/routes.ts o src/routes/index.ts que tenga su grafo',
          hint: 'Una por línea, repositorio = ruta/del/archivo.ts.',
          lines: true,
        },
      ],
    },
    {
      key: 'variables',
      title: 'Variables de las direcciones',
      note: later,
      fields: [
        { field: 'variables_repo', label: 'Repositorio de las variables', detected: detected.variables.repo },
        {
          field: 'variables_archivo',
          label: 'Archivo de cada repositorio',
          detected: detected.variables.archivo,
          hint: '<repo> es el repositorio que lo lee.',
        },
        {
          field: 'variables_patron',
          label: 'Patrón de las variables',
          detected: detected.variables.patron,
          hint: 'Una expresión regular con el grupo (?<servicio>…).',
        },
      ],
    },
    {
      key: 'consumidores',
      title: 'Código que usa las variables',
      note: later,
      fields: [
        { field: 'consumidores_carpeta', label: 'Carpeta', detected: detected.consumidores.carpeta },
        { field: 'consumidores_extensiones', label: 'Extensiones', detected: detected.consumidores.extensiones.join(', '), hint: 'Separadas por comas.' },
        {
          field: 'consumidores_excluir',
          label: 'Archivos que no cuentan',
          detected: detected.consumidores.excluir.join(', '),
          hint: 'Patrones separados por comas.',
        },
      ],
    },
    {
      key: 'gateway',
      title: 'Gateway',
      note: later,
      fields: [
        { field: 'gateway_repo', label: 'Repositorio', detected: detected.gateway.repo },
        { field: 'gateway_archivo', label: 'Archivo de rutas', detected: detected.gateway.archivo },
        { field: 'gateway_ruta', label: 'Ruta de un servicio', detected: detected.gateway.ruta, hint: '<servicio> va donde está su nombre.' },
        {
          field: 'gateway_entrada',
          label: 'Archivo de entrada',
          detected: detected.gateway.entrada,
          hint: 'Este se recalcula al momento: es el nodo del que salen las rutas.',
        },
      ],
    },
    {
      key: 'proxy',
      title: 'Proxy de desarrollo del front',
      note: later,
      fields: [
        { field: 'proxy_repo', label: 'Repositorio', detected: detected.proxy.repo },
        { field: 'proxy_archivo', label: 'Archivo', detected: detected.proxy.archivo },
        {
          field: 'proxy_claves',
          label: 'Claves y su repositorio',
          detected: mapText(detected.proxy.claves),
          hint: 'Una por línea, /ruta = repositorio. Agregar o quitar una clave lo lee el constructor; cambiar adónde va, no.',
          lines: true,
        },
      ],
    },
  ];
}

/**
 * The rules of a project's contracts (SC-2026-003). Each field left empty takes what the builder detected,
 * shown as such. The page holds the values: each change goes back to it, which asks the server for the
 * preview without saving.
 * @param {{
 *   values: RuleValues,
 *   detected: ResolvedRules,
 *   errors: RuleErrors,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string } | null,
 *   onChange: (field: keyof RuleValues, value: string) => void,
 *   onSubmit: () => void,
 * }} props
 */
export function ContractRulesForm({ values, detected, errors, busy, error, onChange, onSubmit }) {
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (!busy) onSubmit();
  };
  /** @param {RuleField} rule */
  const control = (rule) => {
    const id = `contratos-${rule.field}`;
    const failed = errors[rule.field];
    const describedBy = `${id}-hint${failed ? ` ${id}-error` : ''}`;
    const hint = `${rule.hint ? `${rule.hint} ` : ''}Vacío: ${rule.detected} (detectado).`;
    return html`<${Field} key=${rule.field} id=${id} label=${rule.label} hint=${hint} error=${failed}>
      ${
        rule.lines
          ? html`<${Textarea}
              id=${id}
              value=${values[rule.field]}
              rows=${3}
              code
              onInput=${(/** @type {string} */ value) => onChange(rule.field, value)}
              invalid=${Boolean(failed)}
              describedBy=${describedBy}
            />`
          : html`<${Input}
              id=${id}
              value=${values[rule.field]}
              placeholder=${rule.detected}
              onInput=${(/** @type {string} */ value) => onChange(rule.field, value)}
              invalid=${Boolean(failed)}
              describedBy=${describedBy}
            />`
      }
    <//>`;
  };

  return html`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    ${groupsOf(detected).map(
      (group) => html`<fieldset key=${group.key} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${group.title}</legend>
        ${group.note ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${group.note}</p>` : null}
        ${group.fields.map(control)}
      </fieldset>`,
    )}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} type="submit" busy=${busy}>Guardar las reglas<//>
    </div>
  </form>`;
}
