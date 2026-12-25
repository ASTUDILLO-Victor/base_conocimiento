// @ts-check

/**
 * @typedef {import('./types.js').HealthData} HealthData
 * @typedef {(
 *   | { kind: 'reparar', label: string, body: Record<string, unknown>, confirm?: string }
 *   | { kind: 'subir', label: string, id: string }
 *   | { kind: 'editar', label: string, ruta: string }
 *   | { kind: 'abrir', label: string, to: string }
 *   | { kind: 'asignar', label: string, id: string, para: 'revision' | 'autor' }
 * )} HealthAction What a person does about a finding in Salud (SC-2026-031): a repair (with what to confirm first), the file
 * a document lost, the raw text of a note that does not load, or the entry where it is fixed.
 * @typedef {{ refs?: string[], paths?: string[], detail?: string, actions?: HealthAction[] }} HealthFinding What one check found: entries, files, a detail and what to do.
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
    ...serverChecks(report),
    check(
      'problem',
      'problemas_de_carga',
      'Notas que no se pudieron cargar',
      'El servidor no las sirve hasta que se corrijan.',
      report.problemas_de_carga.map((found) => ({
        paths: [found.path],
        detail: found.message,
        actions: [{ kind: 'editar', label: 'Corregir el texto', ruta: found.path }],
      })),
    ),
    check(
      'problem',
      'ids_duplicados',
      'IDs repetidos',
      'El mismo ID está en más de un archivo: abrir o editar esa entrada por su ID falla hasta que quede uno solo.',
      report.ids_duplicados.map((found) => ({
        refs: [found.id],
        paths: found.paths,
        // The one kept keeps the ID and the links; another copy gets a new one. One copy at a time.
        actions: found.paths.map((kept) => ({
          kind: 'reparar',
          label: `Conservar el ID en ${fileName(kept)}`,
          body: { tipo: 'id_repetido', conserva: kept, otra: found.paths.find((path) => path !== kept) },
          confirm: `${fileName(kept)} conserva ${found.id} y los enlaces que ya lo nombran; la otra copia recibe un ID nuevo.`,
        })),
      })),
    ),
    check(
      'problem',
      'enlaces_rotos',
      'Enlaces rotos',
      'Enlaces que no llevan a ninguna nota del vault.',
      report.enlaces_rotos.map((found) => ({
        refs: [found.id],
        detail: found.enlaces.join(', '),
        actions: [{ kind: 'abrir', label: 'Abrir la entrada', to: `/entradas/${found.id}` }],
      })),
    ),
    check(
      'problem',
      'metadatos',
      'Notas que no cumplen las reglas',
      'Frontmatter, ID, nombre del archivo o cuerpo fuera de las reglas del vault; incluye posibles secretos, marcadores de conflicto y notas demasiado grandes.',
      report.metadatos.map((found) => ({
        refs: [found.id],
        detail: found.problemas.map((issue) => `${issue.field}: ${issue.message}`).join('; '),
        actions: [{ kind: 'abrir', label: 'Abrir la entrada', to: `/entradas/${found.id}` }],
      })),
    ),
    check(
      'problem',
      'adjuntos_sin_ficha',
      'Adjuntos sin ficha',
      'Archivos adjuntos que ninguna ficha DOC describe.',
      report.adjuntos_sin_ficha.map((path) => ({
        paths: [path],
        actions: [
          { kind: 'reparar', label: 'Registrarlo como documento', body: { tipo: 'adjunto_sin_ficha', ruta: path, accion: 'registrar' } },
          {
            kind: 'reparar',
            label: 'Quitar el archivo',
            body: { tipo: 'adjunto_sin_ficha', ruta: path, accion: 'quitar' },
            confirm: `${fileName(path)} sale del vault; queda en el historial.`,
          },
        ],
      })),
    ),
    check(
      'problem',
      'documentos_sin_archivo',
      'Documentos sin archivo',
      'Fichas DOC cuyo archivo falta en el vault.',
      report.documentos_sin_archivo.map((id) => ({
        refs: [id],
        actions: [
          { kind: 'subir', label: 'Subir el archivo', id },
          {
            kind: 'reparar',
            label: 'Archivar la ficha',
            body: { tipo: 'documento_sin_archivo', id, accion: 'archivar' },
            confirm: `${id} queda archivado: deja de ofrecerse, y se puede volver a poner vigente.`,
          },
        ],
      })),
    ),
    check(
      'problem',
      'documentos_modificados',
      'Documentos modificados',
      'El archivo ya no coincide con la huella SHA-256 que se registró al subirlo.',
      report.documentos_modificados.map((id) => ({
        refs: [id],
        actions: [
          {
            kind: 'reparar',
            label: 'Aceptarlo como versión nueva',
            body: { tipo: 'documento_modificado', id, accion: 'aceptar' },
            confirm: `El archivo como está ahora pasa a ser la versión siguiente de ${id}, si pasa el control de una subida.`,
          },
          {
            kind: 'reparar',
            label: 'Volver al archivo registrado',
            body: { tipo: 'documento_modificado', id, accion: 'volver' },
            confirm: `El archivo de ${id} vuelve al que registró su ficha; el cambiado queda en el historial.`,
          },
        ],
      })),
    ),
    check(
      'warning',
      'contenido_duplicado',
      'Contenido duplicado',
      'Entradas con el mismo texto: puede ser una copia, o no. Es un aviso y no cuenta como problema.',
      report.contenido_duplicado.map((ids) => ({ refs: ids })),
    ),
    check(
      'warning',
      'entradas_parecidas',
      'Entradas que se parecen',
      'Fixes o funcionalidades de un mismo proyecto o de proyectos hermanos con la misma incidencia o commits en común, y que ninguna nombra a la otra: puede ser el mismo trabajo registrado dos veces, o no. Es un aviso y no cuenta como problema.',
      (report.entradas_parecidas ?? []).map((pair) => ({
        refs: [pair.a, pair.b],
        detail: lookAlikeDetail(pair),
        actions: [
          {
            kind: 'reparar',
            label: 'Relacionarlas',
            body: { tipo: 'entradas_parecidas', a: pair.a, b: pair.b, accion: 'relacionar' },
            confirm: `${pair.a} y ${pair.b} se nombran en «relacionados»; las dos siguen vigentes.`,
          },
          { kind: 'abrir', label: `Retirar ${pair.a} a favor de ${pair.b}`, to: retireLink(pair.a, pair.b) },
          { kind: 'abrir', label: `Retirar ${pair.b} a favor de ${pair.a}`, to: retireLink(pair.b, pair.a) },
        ],
      })),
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
      report.resueltos_sin_evidencia.map((id) => ({ refs: [id], actions: [{ kind: 'asignar', label: 'Asignar', id, para: 'autor' }] })),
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
      // Its author's work, or anyone's of the project (SC-2026-052).
      report.cambios_estancados.map((id) => ({ refs: [id], actions: [{ kind: 'asignar', label: 'Asignar', id, para: 'autor' }] })),
    ),
    check(
      'pending',
      'vencidos',
      'Asignados vencidos',
      'Lo asignado a una persona cuyo plazo pasó: se ve en rojo en las colas y en «Mi día», y ya se avisó a quien lo tiene y al titular del proyecto. Reasígnelo si esa persona no puede.',
      (report.vencidos ?? []).map((id) => ({ refs: [id], actions: [{ kind: 'asignar', label: 'Reasignar', id, para: 'revision' }] })),
    ),
    check(
      'pending',
      'documentos_para_revisar',
      'Documentos para revisar',
      'Llegó el día en que su ficha pide revisarlos de nuevo: quien los mantiene al día los revisa y pone la fecha siguiente, o sube una versión nueva.',
      (report.documentos_para_revisar ?? []).map((id) => ({ refs: [id], actions: [{ kind: 'abrir', label: 'Abrir el documento', to: `/documentos/${id}` }] })),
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

/**
 * What two look-alike changes share (SC-2026-035): «Incidencia 26487» and the commits.
 * @param {import('./types.js').LookAlike} pair
 */
export function lookAlikeDetail(pair) {
  return [
    pair.incidencia?.length ? `${pair.incidencia.length === 1 ? 'Incidencia' : 'Incidencias'} ${pair.incidencia.join(', ')}` : '',
    pair.commits?.length ? `${pair.commits.length === 1 ? 'commit' : 'commits'} ${pair.commits.map((sha) => sha.slice(0, 8)).join(', ')} en común` : '',
  ]
    .filter(Boolean)
    .join('; ');
}

/**
 * The page of an entry with the proposal to retire it in favour of another already open (SC-2026-035, SC-2026-022).
 * @param {string} id @param {string} replacement
 */
export function retireLink(id, replacement) {
  return `/entradas/${id}?${new URLSearchParams({ retirar_a_favor_de: replacement })}`;
}

/** The name of a file of the vault, without its folder. @param {string} path */
function fileName(path) {
  return path.slice(path.lastIndexOf('/') + 1);
}

/** The line of `status` that repeats the block of the vault, shown as its own check with «Liberar». */
const BLOCK_LINE = 'el vault no admite escrituras';

/**
 * What the server says of itself (SC-2026-031): the block of the vault with «Liberar» when the server can undo it, or
 * what the administrator of the machine has to run; its other problems and its warnings (sync, audit trail,
 * certificate, backups, graphs).
 * @param {HealthData} report
 * @returns {HealthCheck[]}
 */
export function serverChecks(report) {
  const server = report.servidor;
  if (!server) return [];
  const block = server.vault;
  return [
    check(
      'problem',
      'vault_bloqueado',
      'Vault bloqueado',
      'Git no admite commits en el vault: nadie puede escribir hasta liberarlo. Las lecturas siguen funcionando.',
      block
        ? [
            block.liberable
              ? {
                  detail: block.detalle,
                  actions: [
                    {
                      kind: 'reparar',
                      label: 'Liberar el vault',
                      body: { tipo: 'vault_bloqueado' },
                      confirm:
                        'Se aborta el merge o el rebase pendiente, o se quita el bloqueo de un git que se cortó, y se confirman las ediciones que esperaban.',
                    },
                  ],
                }
              : { detail: `${block.detalle}. No se libera desde el panel: lo resuelve el administrador del equipo en la consola.` },
          ]
        : [],
    ),
    check(
      'problem',
      'servidor_problemas',
      'Problemas del servidor',
      'Sincronización, auditoría, cuentas, certificado y respaldo: lo que el servidor sabe de sí mismo.',
      server.problemas.filter((text) => !text.startsWith(BLOCK_LINE)).map((detail) => ({ detail })),
    ),
    check(
      'warning',
      'servidor_avisos',
      'Avisos del servidor',
      'Lo que conviene atender antes de que sea un problema.',
      server.avisos.map((detail) => ({ detail })),
    ),
  ];
}

/**
 * The checks that found something, shown whole, and those at zero, which go together in «Todo en orden» (SC-2026-042,
 * D5): a vault with nothing to fix fits in a short list instead of eighteen cards. A count without findings to list
 * (the entries that wait for verification) also found something.
 * @param {HealthCheck[]} checks
 * @returns {{ found: HealthCheck[], clean: HealthCheck[] }}
 */
export function splitChecks(checks) {
  const found = checks.filter((check) => check.count > 0 || check.findings.length > 0);
  return { found, clean: checks.filter((check) => !found.includes(check)) };
}

/** How many problems the report found; warnings and pending work do not count, as in `kb validar`. @param {HealthData} report */
export function problemCount(report) {
  return healthChecks(report)
    .filter((found) => found.kind === 'problem')
    .reduce((total, found) => total + found.count, 0);
}
