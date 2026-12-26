// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Input } from '../components/atoms/Input.js';
import { Link } from '../components/atoms/Link.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ConfidenceBadge } from '../components/molecules/ConfidenceBadge.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { typeLabel } from '../core/entries.js';
import { plural } from '../core/format.js';
import { helpFor } from '../core/help.js';
import { html, useState } from '../core/html.js';
import { useApi } from '../hooks/useApi.js';
import { useRemembered } from '../hooks/useRemembered.js';
import { ProjectSelect } from '../components/molecules/ProjectSelect.js';

/**
 * @typedef {{ id: string, titulo: string, tipo: string, proyecto?: string, confianza?: string, resumen?: string , proyecto_retirado?: boolean }} ConsultHit
 */

/** The types a person looks for when it consults: the knowledge and the changes, then the catalog and the documents. */
const TYPES = [
  { value: '', label: 'Todos los tipos' },
  ...['conocimiento', 'fix', 'funcionalidad', 'decision', 'arquitectura', 'modulo', 'opcion', 'documento'].map((type) => ({
    value: type,
    label: typeLabel(type),
  })),
];

/**
 * «Consulta» (SC-2026-053), for every role: search the base with the project and the type, each result with its
 * confidence; it opens the entry to read it, never to edit it. A reader or a contributor sees only its projects, as by
 * MCP.
 */
export function ConsultPage() {
  const [filter, setFilter] = useRemembered('consulta', { text: '', project: '', type: '' });
  const [typed, setTyped] = useState(filter.text);
  const query =
    filter.text.trim().length >= 2
      ? `/entries/search?${new URLSearchParams({ q: filter.text.trim(), limit: '30', ...(filter.project ? { project: filter.project } : {}), ...(filter.type ? { tipo: filter.type } : {}) })}`
      : null;
  /** @type {import('../hooks/useApi.js').ApiState<{ total: number, results: ConsultHit[] }>} */
  const results = useApi(query);
  const search = (/** @type {Event} */ event) => {
    event.preventDefault();
    setFilter({ ...filter, text: typed });
  };
  return html`<${PageTemplate} help=${helpFor('/consulta')} title="Consulta" description="Busque en la base: cada resultado dice si una persona lo comprobó.">
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>button]:min-h-8.5" role="search" onSubmit=${search}>
      <${Field} id="consulta-texto" label="Buscar">
        <${Input} id="consulta-texto" type="search" value=${typed} onInput=${setTyped} placeholder="Un síntoma, una opción, una tabla" maxLength=${200} autocomplete="off" />
      <//>
      <${Field} id="consulta-proyecto" label="Proyecto">
        <${ProjectSelect} id="consulta-proyecto" value=${filter.project} onChange=${(/** @type {string} */ project) => setFilter({ ...filter, project })} first="Todos" />
      <//>
      <${Field} id="consulta-tipo" label="Tipo">
        <${Select} id="consulta-tipo" value=${filter.type} onChange=${(/** @type {string} */ type) => setFilter({ ...filter, type })} options=${TYPES} />
      <//>
      <${Button} type="submit">Buscar<//>
    </form>
    ${results.error ? html`<${ErrorBanner} ...${results.error} onRetry=${results.reload} />` : null}
    ${
      !query
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Escriba al menos dos letras y elija «Buscar».</p>`
        : results.data
          ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${plural(results.data.total, 'resultado', 'resultados')}</p>
              <ul class="grid gap-1 p-0 list-none">
                ${results.data.results.map(
                  (hit) => html`<li key=${hit.id} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido">
                    <${ConfidenceBadge} value=${hit.confianza} />
                    <${Link} to=${`/consulta/${hit.id}`}>${hit.titulo}<//>
                    <span class="text-nota text-suave">${typeLabel(hit.tipo)}${hit.proyecto ? ` · ${hit.proyecto}` : ''} · <code>${hit.id}</code></span>
                    ${hit.proyecto_retirado ? html`<span class="text-nota text-aviso">De un proyecto retirado</span>` : null}
                  </li>`,
                )}
              </ul>`
          : results.loading
            ? html`<${Spinner} label="Buscando" />`
            : null
    }
  <//>`;
}
