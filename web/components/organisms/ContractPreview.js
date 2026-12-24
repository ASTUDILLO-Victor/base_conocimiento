// @ts-check
import { ago, sourcesNote } from '../../core/graphs.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Heading } from '../atoms/Heading.js';
import { Spinner } from '../atoms/Spinner.js';
import { EmptyState } from '../molecules/EmptyState.js';
import { StatTile } from '../molecules/StatTile.js';

/** @typedef {import('../../core/types.js').ContractsPreview} ContractsPreview */

const ROLES = { origen: 'de origen', destino: 'de destino', proxy: 'del proxy' };

/**
 * The contracts these rules would build now, computed by the server with the sources the builder last read
 * and without saving: the edges by type next to what the builder last built, the services without a
 * repository, the variables used and not declared (the call fails at run time) and the anchors not found.
 * @param {{ preview: ContractsPreview | undefined, loading: boolean, now: number }} props
 */
export function ContractPreview({ preview, loading, now }) {
  if (!preview) return loading ? html`<${Spinner} label="Calculando la vista previa" />` : null;
  const { vista, ultimo } = preview;
  if (!vista) {
    return html`<${EmptyState} title="El constructor todavía no leyó las fuentes de este proyecto.">
      La vista previa aparece después de su primer ciclo con dos o más repositorios activos.
    <//>`;
  }
  const note = sourcesNote(preview.fuentes_cambian);
  const before = (/** @type {number | undefined} */ count) => (ultimo && count !== undefined ? `el constructor subió ${count}` : undefined);
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="contratos-vista" aria-busy=${loading ? 'true' : undefined}>
    <${Heading} level=${2} id="contratos-vista">Vista previa<//>
    <p>
      ${preview.borrador ? html`<${Badge} tone="warn" dot>Sin guardar<//>` : html`<${Badge} tone="ok" dot>Reglas guardadas<//>`}
      <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> Fuentes leídas por el constructor ${ago(preview.fuentes_en, now)}; grafos de ${vista.repos.join(', ') || 'ningún repositorio'}.</span>
    </p>
    ${note ? html`<p class="text-nota">${note}</p>` : null}
    <div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
      <${StatTile} label="Llamadas entre servicios" value=${vista.aristas_por_tipo.HTTP_CALL} hint=${before(ultimo?.aristas_por_tipo.HTTP_CALL)} />
      <${StatTile} label="Rutas del gateway" value=${vista.aristas_por_tipo.GATEWAY_ROUTE} hint=${before(ultimo?.aristas_por_tipo.GATEWAY_ROUTE)} />
      <${StatTile} label="Proxy del front" value=${vista.aristas_por_tipo.DEV_PROXY} hint=${before(ultimo?.aristas_por_tipo.DEV_PROXY)} />
      <${StatTile} label="Variables sin declarar" value=${vista.env_gap} tone=${vista.env_gap ? 'warn' : 'ok'} />
      <${StatTile} label="Anclas que faltan" value=${vista.anclas_faltantes.length} tone=${vista.anclas_faltantes.length ? 'warn' : 'ok'} />
    </div>
    <${Heading} level=${3}>Servicios sin repositorio<//>
    ${
      vista.ausentes.length
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nombrados por las variables o el gateway, sin grafo en el proyecto: quedan como nodos de reemplazo.</p>
            <ul>${vista.ausentes.map((service) => html`<li key=${service}><code>${service}</code></li>`)}</ul>`
        : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguno.</p>`
    }
    <${Heading} level=${3}>Variables usadas sin declarar<//>
    ${
      vista.sin_declarar.length
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El código las usa y el archivo de variables de su repositorio no las declara: la llamada falla en ejecución.</p>
            <ul>
              ${vista.sin_declarar.map(
                (gap) =>
                  html`<li key=${`${gap.repo}:${gap.variable}`}><code>${gap.variable}</code> en ${gap.repo}, <code>${gap.archivo}</code> línea ${gap.linea}</li>`,
              )}
            </ul>`
        : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna.</p>`
    }
    <${Heading} level=${3}>Anclas que faltan<//>
    ${
      vista.anclas_faltantes.length
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Archivos que el grafo de su repositorio no tiene: las aristas que los necesitan quedan fuera.</p>
            <ul>
              ${vista.anclas_faltantes.map(
                (anchor) =>
                  html`<li key=${`${anchor.repo}:${anchor.archivo}:${anchor.para}`}>
                    ${anchor.repo}: ${anchor.archivo ? html`<code>${anchor.archivo}</code>` : 'ningún archivo de rutas conocido'} (ancla ${ROLES[anchor.para]})
                  </li>`,
              )}
            </ul>`
        : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna.</p>`
    }
  </section>`;
}
