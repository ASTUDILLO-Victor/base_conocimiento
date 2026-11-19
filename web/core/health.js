// @ts-check

/**
 * @typedef {import('./types.js').HealthData} HealthData
 * @typedef {{ refs?: string[], paths?: string[], detail?: string }} HealthFinding What one check found: entries, files and a detail.
 * @typedef {'problem' | 'warning' | 'pending'} HealthKind
 * @typedef {{ key: string, label: string, help: string, kind: HealthKind, count: number, findings: HealthFinding[] }} HealthCheck
 */

/**
 * @param {HealthKind} kind
 * @param {string} key
 * @param {string} label
 * @param {string} help
 * @param {HealthFinding[]} findings
 * @returns {HealthCheck}
 */
function check(kind, key, label, help, findings) {
  return { key, label, help, kind, count: findings.length, findings };
}

/**
 * What each part of the vault's consistency report means, in the order the panel shows it: the problems
 * to fix, a warning that may be fine, and the work that waits for a person.
 * @param {HealthData} report
 * @returns {HealthCheck[]}
 */
export function healthChecks(report) {
  return [
    check(
      'problem',
      'problemas_de_carga',
      'Notas que no se pudieron cargar',
      'El servidor no las sirve hasta que se corrijan.',
      report.problemas_de_carga.map((found) => ({ paths: [found.path], detail: found.message })),
    ),
    check(
      'problem',
      'ids_duplicados',
      'IDs repetidos',
      'El mismo ID está en más de un archivo: abrir o editar esa entrada por su ID falla hasta que quede uno solo.',
      report.ids_duplicados.map((found) => ({ refs: [found.id], paths: found.paths })),
    ),
    check(
      'problem',
      'enlaces_rotos',
      'Enlaces rotos',
      'Enlaces que no llevan a ninguna nota del vault.',
      report.enlaces_rotos.map((found) => ({ refs: [found.id], detail: found.enlaces.join(', ') })),
    ),
    check(
      'problem',
      'metadatos',
      'Notas que no cumplen las reglas',
      'Frontmatter, ID, nombre del archivo o cuerpo fuera de las reglas del vault; incluye posibles secretos, marcadores de conflicto y notas demasiado grandes.',
      report.metadatos.map((found) => ({ refs: [found.id], detail: found.problemas.map((issue) => `${issue.field}: ${issue.message}`).join('; ') })),
    ),
    check(
      'problem',
      'adjuntos_sin_ficha',
      'Adjuntos sin ficha',
      'Archivos adjuntos que ninguna ficha DOC describe.',
      report.adjuntos_sin_ficha.map((path) => ({ paths: [path] })),
    ),
    check(
      'problem',
      'documentos_sin_archivo',
      'Documentos sin archivo',
      'Fichas DOC cuyo archivo falta en el vault.',
      report.documentos_sin_archivo.map((id) => ({ refs: [id] })),
    ),
    check(
      'problem',
      'documentos_modificados',
      'Documentos modificados',
      'El archivo ya no coincide con la huella SHA-256 que se registró al subirlo.',
      report.documentos_modificados.map((id) => ({ refs: [id] })),
    ),
    check(
      'warning',
      'contenido_duplicado',
      'Contenido duplicado',
      'Entradas con el mismo texto: puede ser una copia, o no. Es un aviso y no cuenta como problema.',
      report.contenido_duplicado.map((ids) => ({ refs: ids })),
    ),
    check(
      'pending',
      'propuestas_pendientes',
      'Propuestas pendientes',
      'Esperan la revisión de otra persona con rol de revisor o administrador.',
      report.propuestas_pendientes.map((id) => ({ refs: [id] })),
    ),
    check(
      'pending',
      'resueltos_sin_evidencia',
      'Resueltos sin evidencia',
      'Fixes y funcionalidades declarados resueltos sin ningún commit: quien los registró debe completar repositorio, rama y commits, o reabrirlos.',
      report.resueltos_sin_evidencia.map((id) => ({ refs: [id] })),
    ),
    check(
      'pending',
      'resueltos_sin_verificar',
      'Resueltos sin verificar hace más de 14 días',
      'Cambios resueltos que todavía esperan a QA o a un revisor, contados desde la fecha de resolución (o la última actualización, si no la tienen).',
      report.resueltos_sin_verificar.map((id) => ({ refs: [id] })),
    ),
    check(
      'pending',
      'cambios_estancados',
      'Cambios estancados',
      'Reportados o en análisis sin ninguna actualización en más de 90 días: conviene retomarlos o descartarlos con motivo. Nada cambia solo.',
      report.cambios_estancados.map((id) => ({ refs: [id] })),
    ),
    check(
      'warning',
      'grafos_desactualizados',
      'Grafos de código sin enviar',
      'Grafos que su constructor no envía hace más de los días configurados (graphs.staleAfterDays): puede haberse detenido. Es un aviso y no cuenta como problema.',
      report.grafos_desactualizados.map((graph) => ({ detail: graph })),
    ),
    {
      key: 'pendientes_de_verificacion',
      label: 'Pendientes de verificación',
      help: 'Entradas que un revisor todavía no marcó como verificadas.',
      kind: 'pending',
      count: report.pendientes_de_verificacion,
      findings: [],
    },
  ];
}

/** How many problems the report found; warnings and pending work do not count, as in `kb validar`. @param {HealthData} report */
export function problemCount(report) {
  return healthChecks(report)
    .filter((found) => found.kind === 'problem')
    .reduce((total, found) => total + found.count, 0);
}
