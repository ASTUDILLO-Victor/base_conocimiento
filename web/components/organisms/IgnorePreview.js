// @ts-check
import { PROFILE_LABELS } from '../../core/graphs.js';
import { html, useState } from '../../core/html.js';
import { exclusionProblem, lines, megabytes, previewKey, previewWarnings } from '../../core/wizard.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';
import { StatTile } from '../molecules/StatTile.js';
import { Tabs } from '../molecules/Tabs.js';
import { DataTable } from './DataTable.js';

/**
 * @typedef {import('../../core/wizard.js').WizardRow} WizardRow
 * @typedef {import('../../core/types.js').GraphProfile} GraphProfile
 * @typedef {import('../../core/types.js').WizardPreview} WizardPreview
 * @typedef {WizardPreview['carpetas'][number]} FolderRow
 */

/**
 * The wizard's third step, one marked repository at a time: the profile (the one its files suggest, once a preview
 * says it) and the exclusions, which work as a `.graphifyignore`; the repository's own `.graphifyignore`, to add; and
 * the preview the builder counts over the branch's files: how many code files enter and leave the graph, by folder, with
 * examples, the other people's code that would enter and what the graph would weigh. Once there is a preview, the page
 * asks it again a moment after each change; meanwhile, this says it is from before.
 * @param {{
 *   rows: WizardRow[],
 *   busy: boolean,
 *   builderOn: boolean,
 *   error: { title: string, detail?: string, requestId?: string } | null,
 *   onChange: (rows: WizardRow[]) => void,
 *   onPreview: (row: WizardRow) => void,
 * }} props
 */
export function IgnorePreview({ rows, busy, builderOn, error, onChange, onPreview }) {
  const marked = rows.filter((row) => row.marcado);
  const [current, setCurrent] = useState(marked[0]?.repositorio ?? '');
  const row = marked.find((one) => one.repositorio === current) ?? marked[0];
  if (!row) return null;
  /** @param {Partial<WizardRow>} change */
  const edit = (change) => onChange(rows.map((one) => (one.repositorio === row.repositorio ? { ...one, ...change } : one)));
  const problem = exclusionProblem(row.excluir);
  const preview = row.preview;
  const own = preview?.ignore_propio?.filter((line) => !lines(row.excluir).includes(line)) ?? [];
  const options = Object.entries(PROFILE_LABELS).map(([value, label]) => ({ value, label }));

  /** @type {Array<import('./DataTable.js').Column<FolderRow>>} */
  const columns = [
    { key: 'ruta', label: 'Carpeta', render: (folder) => html`<code>${folder.ruta}</code>` },
    { key: 'entran', label: 'Entran', nowrap: true, render: (folder) => String(folder.entran) },
    { key: 'salen', label: 'Quedan afuera', nowrap: true, render: (folder) => String(folder.salen) },
    {
      key: 'ejemplos',
      label: 'Ejemplos',
      render: (folder) =>
        html`${folder.ejemplos.entran.map((file) => html`<span key=${file} class="block text-nota text-tenue">entra: ${file}</span>`)}
        ${folder.ejemplos.salen.map((file) => html`<span key=${file} class="block text-nota text-tenue">afuera: ${file}</span>`)}`,
    },
  ];

  return html`<${Tabs}
    id="asistente-ignore"
    label="Repositorios marcados"
    tabs=${marked.map((one) => ({ key: one.repositorio, label: one.nombre }))}
    current=${row.repositorio}
    onChange=${setCurrent}
  >
    <div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
      <${Field}
        id="asistente-perfil"
        label="Perfil"
        hint=${
          preview && preview.perfil_detectado !== row.perfil
            ? `Por sus archivos, el sugerido es «${PROFILE_LABELS[preview.perfil_detectado]}».`
            : 'El perfil deja afuera lo de terceros de cada tipo de proyecto.'
        }
      >
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${Select}
            id="asistente-perfil"
            value=${row.perfil}
            options=${options}
            onChange=${(/** @type {string} */ perfil) => edit({ perfil: /** @type {GraphProfile} */ (perfil) })}
            describedBy="asistente-perfil-hint"
          />
          ${
            preview && preview.perfil_detectado !== row.perfil
              ? html`<${Button} variant="ghost" size="sm" onClick=${() => edit({ perfil: preview.perfil_detectado })}>Usar el sugerido<//>`
              : null
          }
        </div>
      <//>
      <${Field} id="asistente-excluir" label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore; se suman a las del perfil." error=${problem}>
        <${Textarea}
          id="asistente-excluir"
          value=${row.excluir}
          rows=${4}
          code
          onInput=${(/** @type {string} */ excluir) => edit({ excluir })}
          invalid=${Boolean(problem)}
          describedBy=${`asistente-excluir-hint${problem ? ' asistente-excluir-error' : ''}`}
        />
      <//>
      ${
        own.length
          ? html`<div class="text-nota">
              <p>El repositorio trae su propio .graphifyignore, que el constructor no usa si no lo suma:</p>
              <pre class="max-h-80 overflow-y-auto"><code>${own.join('\n')}</code></pre>
              <${Button} variant="secondary" size="sm" onClick=${() => edit({ excluir: [...lines(row.excluir), ...own].join('\n') })}>Sumar estas líneas<//>
            </div>`
          : null
      }
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${Button} variant="secondary" busy=${busy} disabled=${!builderOn || Boolean(problem)} onClick=${() => onPreview(row)}>Calcular la vista previa<//>
      </div>
      ${
        builderOn && preview && !problem && row.preview_de !== previewKey(row)
          ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" role="status">La vista previa es de antes del último cambio: se recalcula en un momento.</p>`
          : null
      }
      ${error ? html`<${ErrorBanner} ...${error} />` : null}
      ${
        preview
          ? html`<div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
                <${StatTile} label="Archivos de código" value=${preview.codigo} hint=${`de ${preview.archivos} en la rama ${preview.rama}`} />
                <${StatTile} label="Entran al grafo" value=${preview.entran} tone=${preview.entran ? 'ok' : 'danger'} />
                <${StatTile} label="Quedan afuera" value=${preview.salen} />
                <${StatTile}
                  label="Tamaño estimado"
                  value=${megabytes(preview.bytes_estimados)}
                  hint=${`tope ${megabytes(preview.tope_bytes)}`}
                  tone=${preview.bytes_estimados >= preview.tope_bytes * 0.8 ? 'warn' : 'neutral'}
                />
              </div>
              ${previewWarnings(preview).map((warning) => html`<p key=${warning}><${Badge} tone="warn" dot>Atención<//> ${warning}</p>`)}
              <${DataTable} caption="Qué entra en el grafo, por carpeta" columns=${columns} rows=${preview.carpetas} rowKey=${(/** @type {FolderRow} */ folder) => folder.ruta} empty="La rama no tiene archivos de código." />`
          : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La vista previa cuenta los archivos de la rama sin construir nada: tarda unos segundos, o un par de minutos en un repositorio grande.</p>`
      }
    </div>
  <//>`;
}
