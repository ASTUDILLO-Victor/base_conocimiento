// @ts-check

/**
 * Sistema → Indicadores (SC-2026-034): whether the base is used and whether what it gives serves. The server
 * measures; this only builds the requests and words the numbers.
 * @typedef {{ sin_dato: true, spec: string }} NoData
 * @typedef {{
 *   semana: string,
 *   adopcion: { escribieron: number, leyeron: number, entradas_conocimiento: number },
 *   curacion: { veredictos: number, devueltas: number, segundos_entre_veredictos: number | null, apurado: boolean, por_revisor?: Record<string, { veredictos: number, segundos_entre_veredictos: number | null }> },
 *   uso: { busquedas: number, lecturas: number, consultas_grafos: number, reportes: Record<string, number>, consultas_grafos_por_persona?: Record<string, number> },
 * }} IndicatorsWeek
 * @typedef {{
 *   adopcion: { personas: number, con_kit_al_dia: number, kit: string },
 *   curacion: { cola_conocimiento: number, cola_catalogo: number, antiguedad_mediana_dias: number | null, antiguedad_maxima_dias: number | null },
 *   confianza: { conocimiento: number, verificadas: number, porcentaje_verificado: number | null, verificadas_por_su_autor: number, resueltos_con_evidencia_comprobada: { comprobados: number, resueltos: number } | NoData },
 *   uso: { leidas_alguna_vez: number, nunca_leidas: number, mas_leidas: Array<{ id: string, titulo: string, lecturas: number }> },
 *   cobertura: { modulos: number, modulos_con_conocimiento: number, tablas_con_descripcion: { descritas: number, tablas: number } },
 * }} IndicatorsToday
 * @typedef {{ desde: string, hasta: string, proyecto?: string, semanas: IndicatorsWeek[], actual: IndicatorsToday }} Indicators
 */

/**
 * The request of the indicators with the filters set.
 * @param {{ desde?: string, hasta?: string, proyecto?: string }} filters
 */
export function indicatorsPath(filters) {
  const query = new URLSearchParams();
  if (filters.desde) query.set('desde', filters.desde);
  if (filters.hasta) query.set('hasta', filters.hasta);
  if (filters.proyecto) query.set('project', filters.proyecto.trim().toUpperCase());
  const text = query.toString();
  return text ? `/indicators?${text}` : '/indicators';
}

/**
 * The month before the one of `today` (`AAAA-MM`): the report is made of a month already closed.
 * @param {Date} today
 */
export function previousMonth(today) {
  const month = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  return `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * A measure that waits for its spec, or a number with its unit.
 * @param {number | null | NoData | undefined} value
 * @param {string} [unit]
 */
export function measureLabel(value, unit = '') {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'object') return `Sin dato (llega con ${value.spec})`;
  const rounded = Number.isInteger(value) ? value : Math.round(value * 10) / 10;
  return unit ? `${rounded} ${unit}` : String(rounded);
}

/**
 * The resolved changes whose commits the server found on their branch (SC-2026-020), or what still waits for it.
 * @param {{ comprobados: number, resueltos: number } | NoData} value
 */
export function evidenceLabel(value) {
  return 'sin_dato' in value ? measureLabel(value) : shareLabel(value.comprobados, value.resueltos);
}

/**
 * A share of a total, as the page shows it: «12 de 40 (30 %)».
 * @param {number} part
 * @param {number} total
 */
export function shareLabel(part, total) {
  return total ? `${part} de ${total} (${Math.round((part / total) * 100)} %)` : `${part} de ${total}`;
}

/**
 * The reports of a week in one line: «2 útiles, 1 incorrecta, 0 desactualizadas».
 * @param {Record<string, number>} reports
 */
export function reportsLabel(reports) {
  const util = reports['util'] ?? 0;
  const wrong = reports['incorrecta'] ?? 0;
  const old = reports['desactualizada'] ?? 0;
  return `${util} ${util === 1 ? 'útil' : 'útiles'}, ${wrong} ${wrong === 1 ? 'incorrecta' : 'incorrectas'}, ${old} ${old === 1 ? 'desactualizada' : 'desactualizadas'}`;
}
