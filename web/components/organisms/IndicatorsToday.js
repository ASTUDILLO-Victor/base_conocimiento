// @ts-check
import { html } from '../../core/html.js';
import { evidenceLabel, measureLabel, shareLabel } from '../../core/indicators.js';
import { KeyValueList } from '../molecules/KeyValueList.js';

/**
 * The base as of today (SC-2026-034): its queues and how old they are, how much of its knowledge a person
 * verified, what is read and what it covers. A measure that another spec brings says so instead of a number.
 * @param {{ today: import('../../core/indicators.js').IndicatorsToday }} props
 */
export function IndicatorsToday({ today }) {
  const { adopcion, curacion, confianza, uso, cobertura } = today;
  const card = (/** @type {string} */ id, /** @type {string} */ title, /** @type {Array<{ label: string, value: any }>} */ items) =>
    html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${id}>
      <h2 id=${id} class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">${title}</h2>
      <${KeyValueList} items=${items} figures />
    </section>`;
  return html`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    ${card('hoy-adopcion', 'Adopción', [{ label: `Con el kit al día (${adopcion.kit})`, value: shareLabel(adopcion.con_kit_al_dia, adopcion.personas) }])}
    ${card('hoy-curacion', 'Curación', [
      { label: 'Conocimiento por verificar', value: String(curacion.cola_conocimiento) },
      { label: 'Catálogo por aceptar', value: String(curacion.cola_catalogo) },
      { label: 'Espera (mediana)', value: measureLabel(curacion.antiguedad_mediana_dias, 'días') },
      { label: 'La que más espera', value: measureLabel(curacion.antiguedad_maxima_dias, 'días') },
    ])}
    ${card('hoy-confianza', 'Confianza', [
      { label: 'Conocimiento verificado', value: shareLabel(confianza.verificadas, confianza.conocimiento) },
      { label: 'Verificadas por su propio autor', value: String(confianza.verificadas_por_su_autor) },
      { label: 'Resueltos con sus commits en la rama', value: evidenceLabel(confianza.resueltos_con_evidencia_comprobada) },
    ])}
    ${card('hoy-uso', 'Uso', [
      { label: 'Conocimiento leído alguna vez', value: shareLabel(uso.leidas_alguna_vez, uso.leidas_alguna_vez + uso.nunca_leidas) },
      {
        label: 'Las más leídas',
        value: uso.mas_leidas.length
          ? html`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${uso.mas_leidas.map((entry) => html`<li>${entry.titulo} (${entry.id}): ${entry.lecturas}</li>`)}</ol>`
          : 'Todavía nadie leyó por MCP o por el panel',
      },
    ])}
    ${card('hoy-cobertura', 'Cobertura', [
      { label: 'Módulos con conocimiento', value: shareLabel(cobertura.modulos_con_conocimiento, cobertura.modulos) },
      { label: 'Tablas con descripción', value: shareLabel(cobertura.tablas_con_descripcion.descritas, cobertura.tablas_con_descripcion.tablas) },
    ])}
  </div>`;
}
