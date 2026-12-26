// @ts-check

/**
 * @typedef {import('./types.js').HealthData} HealthData
 * @typedef {(
 *   | { kind: 'reparar', label: string, body: Record<string, unknown>, confirm?: string }
 *   | { kind: 'subir', label: string, id: string }
 *   | { kind: 'editar', label: string, ruta: string }
 *   | { kind: 'abrir', label: string, to: string }
 *   | { kind: 'asignar', label: string, id: string, para: 'revision' | 'autor' }
 *   | { kind: 'enlace', label: string, id: string, enlace: string }
 *   | { kind: 'campo', label: string, id: string, campo: string, opciones?: string[] }
 *   | { kind: 'evidencia', label: string, id: string }
 *   | { kind: 'devolver', label: string, id: string, motivo: string }
 *   | { kind: 'descartar', label: string, id: string }
 *   | { kind: 'pedir', label: string, path: string, body: Record<string, unknown>, done: string, confirm?: string }
 * )} HealthAction What a person does about a finding in Salud (SC-2026-031): a repair (with what to confirm first), the file
 * a document lost, the raw text of a note that does not load, or the entry where it is fixed. SC-2026-044 adds the
 * destination of a broken link, one field, the evidence of a change, returning it to its author with a reason ready to
 * edit, discarding it, and a request to the server (sync, back up, rebuild a graph).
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
      'Enlaces que no llevan a ninguna nota del vault: elija a qué entrada llevan, o quítelos y quede su texto. La nota se corrige sin abrirla.',
      // One finding per link (SC-2026-044): each is pointed elsewhere or taken away on its own.
      report.enlaces_rotos.flatMap((found) =>
        found.enlaces.map((enlace) => ({
          refs: [found.id],
          detail: `[[${enlace}]]`,
          actions: /** @type {HealthAction[]} */ ([
            { kind: 'enlace', label: 'Elegir el destino', id: found.id, enlace },
            {
              kind: 'reparar',
              label: 'Quitar el enlace',
              body: { tipo: 'enlace_roto', id: found.id, enlace, accion: 'quitar' },
              confirm: `El enlace [[${enlace}]] sale de ${found.id} y queda su texto.`,
            },
          ]),
        })),
      ),
    ),
    check(
      'problem',
      'metadatos',
      'Notas que no cumplen las reglas',
      'Frontmatter, ID, nombre del archivo o cuerpo fuera de las reglas del vault; incluye posibles secretos, marcadores de conflicto y notas demasiado grandes. Un campo se corrige solo; el texto, en su editor.',
      report.metadatos.map((found) => ({
        refs: [found.id],
        detail: found.problemas.map((issue) => `${issue.field}: ${issue.message}`).join('; '),
        actions: ruleActions(found),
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
      // Two by two, those that neither names (SC-2026-044): related, or one retired in favour of the other.
      report.contenido_duplicado.map((ids) => ({ refs: ids, actions: pairActions(ids[0] ?? '', ids[1] ?? '', 'tienen el mismo texto') })),
    ),
    check(
      'warning',
      'entradas_parecidas',
      'Entradas que se parecen',
      'Fixes o funcionalidades de un mismo proyecto o de proyectos hermanos con la misma incidencia o commits en común, y que ninguna nombra a la otra: puede ser el mismo trabajo registrado dos veces, o no. Es un aviso y no cuenta como problema.',
      (report.entradas_parecidas ?? []).map((pair) => ({
        refs: [pair.a, pair.b],
        detail: lookAlikeDetail(pair),
        actions: pairActions(pair.a, pair.b, 'se parecen'),
      })),
    ),
    check(
      'pending',
      'propuestas_pendientes',
      'Propuestas pendientes',
      'Esperan la revisión de otra persona con rol de revisor o administrador.',
      report.propuestas_pendientes.map((id) => ({ refs: [id], actions: [{ kind: 'abrir', label: 'Revisar', to: `/propuestas/${id}` }] })),
    ),
    check(
      'pending',
      'resueltos_sin_evidencia',
      'Resueltos sin evidencia',
      'Fixes y funcionalidades declarados resueltos sin ningún commit: quien los registró debe completar repositorio, rama y commits, o reabrirlos.',
      // Returning it is the default (SC-2026-044, recommendation 2); the administrator may also complete it, in their name.
      report.resueltos_sin_evidencia.map((id) => ({
        refs: [id],
        actions: [
          { kind: 'devolver', label: 'Devolver al autor', id, motivo: NO_EVIDENCE_REASON },
          { kind: 'evidencia', label: 'Completar la evidencia', id },
          { kind: 'asignar', label: 'Asignar', id, para: 'autor' },
        ],
      })),
    ),
    check(
      'pending',
      'resueltos_sin_verificar',
      'Resueltos sin verificar hace más de 14 días',
      'Cambios resueltos que todavía esperan a QA o a un revisor, contados desde la fecha de resolución (o la última actualización, si no la tienen).',
      report.resueltos_sin_verificar.map((id) => ({ refs: [id], actions: [{ kind: 'abrir', label: 'Verificar', to: verdictLink(id) }] })),
    ),
    check(
      'pending',
      'cambios_estancados',
      'Cambios estancados',
      'Reportados o en análisis sin ninguna actualización en más de 90 días: conviene retomarlos o descartarlos con motivo. Nada cambia solo.',
      // Its author's work, or anyone's of the project (SC-2026-052).
      // Asking for an update returns it to its author (SC-2026-044, recommendation 1).
      report.cambios_estancados.map((id) => ({
        refs: [id],
        actions: [
          { kind: 'devolver', label: 'Pedir una actualización', id, motivo: STALLED_REASON },
          { kind: 'descartar', label: 'Descartar', id },
          { kind: 'asignar', label: 'Asignar', id, para: 'autor' },
        ],
      })),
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
      'problem',
      'accesos_sin_revisar',
      'Accesos sin revisar',
      'Cuentas activas cuya revisión del acceso venció hace más de 14 días (SC-2026-055): quien responde por su acceso, o un administrador de sus proyectos, confirma que siguen igual, las cambia o las revoca.',
      (report.accesos_sin_revisar ?? []).map((user) => ({
        detail: user,
        actions: [{ kind: 'abrir', label: 'Revisar el acceso', to: `/usuarios/${encodeURIComponent(user)}` }],
      })),
    ),
    check(
      'warning',
      'ruta_con_elementos_no_vigentes',
      'Rutas de inducción con elementos que ya no valen',
      'Proyectos cuya ruta «Para empezar» lleva una entrada retirada, archivada o eliminada (SC-2026-061): un revisor del proyecto la cambia por la vigente.',
      (report.ruta_con_elementos_no_vigentes ?? []).map((item) => ({
        refs: item.elementos,
        detail: item.proyecto,
        actions: [{ kind: 'abrir', label: 'Cambiar la ruta', to: `/proyectos/${encodeURIComponent(item.proyecto)}` }],
      })),
    ),
    check(
      'warning',
      'mapa_viejo',
      'Mapas de la base sin importar',
      'Proyectos cuyo mapa de la base no se importa hace más de los días configurados (dbMap.staleDays, 90): se extrae con kb bd extraer y se importa en Proyecto → Base de datos (SC-2026-067).',
      (report.mapa_viejo ?? []).map((item) => ({
        detail: `${item.proyecto}: importado el ${item.importado_en}, hace ${item.dias} días`,
        actions: [{ kind: 'abrir', label: 'Ir a la base de datos', to: `/proyectos/${encodeURIComponent(item.proyecto)}` }],
      })),
    ),
    check(
      'problem',
      'integraciones_sin_entrada',
      'Integraciones sin entrada',
      'Integraciones de una rama de cambio a la rama principal cuyo autor no tiene cuenta (SC-2026-060): asígnelas a quien las hizo, que completa su borrador, o descártelas.',
      (report.integraciones_sin_entrada ?? []).map((item) => ({
        detail: `${item.proyecto}: ${item.titulo} (${item.rama_origen || 'sin rama'}, ${item.autor_correo || 'sin correo'})`,
        actions: [{ kind: 'abrir', label: 'Asignar o descartar', to: '/integraciones' }],
      })),
    ),
    check(
      'warning',
      'integraciones_sin_acceso',
      'Integraciones sin revisar',
      'Repositorios cuya última vuelta de integraciones no llegó a GitLab o encontró el constructor detenido: la próxima vuelta sigue desde donde quedó.',
      (report.integraciones_sin_acceso ?? []).map((item) => ({
        detail: `${item.proyecto}: ${item.repositorio} (${item.motivo})`,
        actions: [{ kind: 'abrir', label: 'Ver los grafos del proyecto', to: `/proyectos/${encodeURIComponent(item.proyecto)}` }],
      })),
    ),
    check(
      'warning',
      'grafos_desactualizados',
      'Grafos de código sin enviar',
      'Grafos que su constructor no envía hace más de los días configurados (graphs.staleAfterDays): puede haberse detenido. Es un aviso y no cuenta como problema.',
      report.grafos_desactualizados.map((graph) => ({ detail: graph, actions: graphActions(graph) })),
    ),
    {
      key: 'pendientes_de_verificacion',
      label: 'Pendientes de verificación',
      help: 'Entradas que un revisor todavía no marcó como verificadas.',
      kind: 'pending',
      count: report.pendientes_de_verificacion,
      findings: report.pendientes_de_verificacion
        ? [
            {
              detail: `${report.pendientes_de_verificacion} ${report.pendientes_de_verificacion === 1 ? 'entrada espera' : 'entradas esperan'} un veredicto.`,
              actions: [{ kind: 'abrir', label: 'Ir a la cola', to: '/verificacion' }],
            },
          ]
        : [],
    },
  ];
}

/** The reason a change resolved without evidence goes back to its author with, ready to edit (SC-2026-044). */
export const NO_EVIDENCE_REASON = 'Está resuelto sin evidencia: complete el repositorio, la rama y los commits que lo contienen, o vuelva a abrirlo.';
/** The reason a stalled change goes back to its author with, ready to edit (SC-2026-044). */
export const STALLED_REASON = 'Lleva más de 90 días sin cambios: actualícelo con lo que se sabe hoy, o descártelo con su motivo.';

/** The fields Salud does not correct one by one: the ID, the type and the text go with the editor of the note. */
const TEXT_FIELDS = new Set(['id', 'tipo', 'cuerpo', 'contenido', '(raíz)']);

/**
 * What to do about a note that breaks the rules (SC-2026-044): each field that fails, corrected alone (with the options
 * the schema allows, when it says them); the ID, the type or the text, in the editor of the note.
 * @param {HealthData['metadatos'][number]} found
 * @returns {HealthAction[]}
 */
export function ruleActions(found) {
  /** @type {Map<string, string[] | undefined>} */
  const fields = new Map();
  let text = false;
  for (const issue of found.problemas) {
    const field = issue.field.split('.')[0] ?? issue.field;
    if (TEXT_FIELDS.has(field)) {
      text = true;
      continue;
    }
    const options = /opciones: (.+)$/.exec(issue.message)?.[1]?.split(', ');
    fields.set(field, options ?? fields.get(field));
  }
  /** @type {HealthAction[]} */
  const actions = [...fields].map(([campo, opciones]) => ({
    kind: 'campo',
    label: `Corregir ${campo}`,
    id: found.id,
    campo,
    ...(opciones ? { opciones } : {}),
  }));
  if (text) {
    actions.push(
      found.ruta ? { kind: 'editar', label: 'Corregir el texto', ruta: found.ruta } : { kind: 'abrir', label: 'Abrir la entrada', to: `/entradas/${found.id}` },
    );
  }
  return actions;
}

/**
 * Two entries that may be one (SC-2026-035, SC-2026-044): related, or one retired in favour of the other.
 * @param {string} a @param {string} b @param {string} why
 * @returns {HealthAction[]}
 */
function pairActions(a, b, why) {
  const tipo = why === 'se parecen' ? 'entradas_parecidas' : 'contenido_duplicado';
  return [
    {
      kind: 'reparar',
      label: 'Relacionarlas',
      body: { tipo, a, b, accion: 'relacionar' },
      confirm: `${a} y ${b} se nombran en «relacionados»; las dos siguen vigentes.`,
    },
    { kind: 'abrir', label: `Retirar ${a} a favor de ${b}`, to: retireLink(a, b) },
    { kind: 'abrir', label: `Retirar ${b} a favor de ${a}`, to: retireLink(b, a) },
  ];
}

/** The page of an entry with its verdict open (SC-2026-044). @param {string} id */
export function verdictLink(id) {
  return `/entradas/${id}?${new URLSearchParams({ veredicto: '1' })}`;
}

/**
 * «Reconstruir ahora» for a graph its builder stopped sending (SC-2026-044): `proyecto/repo@rama`, rebuilt from zero.
 * @param {string} graph
 * @returns {HealthAction[]}
 */
export function graphActions(graph) {
  const match = /^([A-Z0-9]{2,8})\/([^@]+)@/.exec(graph);
  if (!match) return [];
  return [
    {
      kind: 'pedir',
      label: 'Reconstruir ahora',
      path: '/graphs/rebuild',
      body: { project: match[1], repositorio: match[2] },
      done: `El constructor reconstruye ${match[2]} en su próximo ciclo.`,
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

/** A notice of the server as the panel reads it: a server of before sends only its text. @param {import('./types.js').ServerNotice | string} notice */
function noticeOf(notice) {
  return typeof notice === 'string' ? { codigo: notice.startsWith(BLOCK_LINE) ? 'vault_bloqueado' : '', texto: notice } : notice;
}

/**
 * What the panel does about a notice of the server (SC-2026-044): sync or back up now, here; the certificate, the backups,
 * their passphrase, the audit trail or a user, where they are changed. Without one, the text says what to do and where.
 * @param {string | undefined} action
 * @returns {HealthAction[]}
 */
export function noticeActions(action) {
  if (!action) return [];
  if (action.startsWith('usuario:')) {
    const user = action.slice('usuario:'.length);
    return [{ kind: 'abrir', label: `Ver a ${user}`, to: `/usuarios/${encodeURIComponent(user)}` }];
  }
  /** @type {Record<string, HealthAction>} */
  const known = {
    sincronizar: { kind: 'pedir', label: 'Sincronizar ahora', path: '/vault/sync', body: {}, done: 'Las ediciones manuales quedaron confirmadas.' },
    respaldar: {
      kind: 'pedir',
      label: 'Respaldar ahora',
      path: '/backups',
      body: {},
      done: 'El respaldo está en curso; aparece en Sistema → Servidor → Respaldo cuando termina.',
      confirm: 'El servidor hace un respaldo cifrado ahora, como el diario.',
    },
    respaldo: { kind: 'abrir', label: 'Ir al respaldo', to: '/servidor?pestana=respaldo' },
    certificado: { kind: 'abrir', label: 'Cambiar el certificado', to: '/servidor?pestana=configuracion' },
    clave_respaldo: { kind: 'abrir', label: 'Ir a la clave del respaldo', to: '/servidor?pestana=estado' },
    auditoria: { kind: 'abrir', label: 'Comprobar la auditoría', to: '/auditoria' },
    usuarios: { kind: 'abrir', label: 'Ver los usuarios', to: '/usuarios' },
  };
  return known[action] ? [known[action]] : [];
}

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
      server.problemas
        .map(noticeOf)
        .filter((notice) => notice.codigo !== 'vault_bloqueado')
        .map((notice) => ({ detail: notice.texto, actions: noticeActions(notice.accion) })),
    ),
    check(
      'warning',
      'servidor_avisos',
      'Avisos del servidor',
      'Lo que conviene atender antes de que sea un problema.',
      server.avisos.map(noticeOf).map((notice) => ({ detail: notice.texto, actions: noticeActions(notice.accion) })),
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
