// @ts-check

/** The title the panel shows for each error code; the server's message goes underneath as the detail. */
const MESSAGES = {
  INVALID_ARGUMENT: 'Los datos no son válidos',
  NOT_FOUND: 'No existe',
  FORBIDDEN: 'Operación no permitida',
  AMBIGUOUS_ID: 'El ID está repetido en dos archivos',
  VERSION_CONFLICT: 'La entrada cambió desde que se abrió',
  POSSIBLE_DUPLICATE: 'Ya existe algo muy parecido',
  WRONG_PROJECT: 'El repositorio es de otro proyecto',
  VALIDATION_FAILED: 'No cumple las reglas del vault',
  SECRET_DETECTED: 'El contenido parece incluir un secreto',
  SENSITIVE_CHANGE: 'El cambio necesita una propuesta',
  TOO_LARGE: 'Supera el tamaño permitido',
  WRITE_FAILED: 'No se pudo guardar el cambio',
  VAULT_NOT_INITIALIZED: 'El vault no está inicializado',
  RATE_LIMITED: 'Demasiadas solicitudes; espere un minuto',
  INVALID_CREDENTIALS: 'Usuario o contraseña incorrectos',
  ACCOUNT_LOCKED: 'Demasiados intentos fallidos',
  PASSWORD_CHANGE_REQUIRED: 'Cambie la contraseña temporal para seguir',
  TOTP_REQUIRED: 'Falta el código de verificación',
  SECOND_FACTOR_REQUIRED: 'Configure el segundo factor para seguir',
  SECOND_FACTOR_ON_SERVER: 'Active el segundo factor desde el propio servidor',
  CONFIRMATION_REQUIRED: 'Confirme con el código de su segundo factor para seguir',
  INCOMPLETE_SAMPLE: 'Abra todas las entradas de la muestra antes de aceptar el grupo',
  OWN_ENTRY: 'Quien la escribió o la editó por última vez no la verifica',
  NO_PUBLIC_URL: 'Falta la dirección del servidor',
  TOO_MANY_REPORTS: 'Demasiados reportes en una hora',
  EVIDENCE_NOT_FOUND: 'Sus commits no están en la rama: devuélvala a su autor',
  LOCKS_OUT_SESSION: 'Con ese cambio usted quedaría afuera del panel',
  NO_BACKUP_KEY: 'Falta la clave del respaldo',
  BACKUP_RUNNING: 'Ya hay un respaldo o una prueba en curso',
  LAST_ADMIN: 'Es el último administrador de todos los proyectos',
  NOT_EMPTY: 'Todavía tiene contenido: archívelo',
  BUSY: 'El servidor está ocupado; intente de nuevo en unos segundos',
  DATABASE_UNAVAILABLE: 'La base de cuentas no está disponible',
  NOT_CONFIGURED: 'Falta configurarlo en el servidor',
  GRAPH_SHRUNK: 'El grafo nuevo tiene muchos menos nodos que el actual',
  BUILDER_OFF: 'El constructor está apagado',
  BUILDER_ERROR: 'El constructor no pudo responder',
  UNAUTHORIZED: 'La sesión no es válida o venció',
  NETWORK: 'No se pudo conectar con el servidor',
  ABORTED: 'Se canceló el envío',
  INTERNAL: 'Error interno del servidor',
};

/** An error answered by the administration API. */
export class ApiError extends Error {
  /**
   * @param {number} status
   * @param {string} code
   * @param {string} message
   * @param {unknown} [details]
   * @param {string} [requestId]
   * @param {string} [suggestion] What the server suggests doing instead (`sugerencia`), such as `proponer_mover`.
   */
  constructor(status, code, message, details, requestId, suggestion) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
    this.suggestion = suggestion;
  }
}

/** @param {unknown} error @param {'problemas' | 'hallazgos' | 'motivos'} key */
function listed(error, key) {
  const details = error instanceof ApiError ? /** @type {Record<string, unknown> | null | undefined} */ (error.details) : undefined;
  const items = details?.[key];
  return Array.isArray(items) ? items : [];
}

/** A problem the service found, as text: `{ field, message }` from a note, or a plain sentence from a file. @param {any} problem */
function problemText(problem) {
  if (typeof problem === 'string') return problem;
  return typeof problem?.field === 'string' && typeof problem.message === 'string' ? `${problem.field}: ${problem.message}` : undefined;
}

/** A wrong code of the second factor: an `INVALID_CREDENTIALS` too, though the password was right. @param {ApiError} error */
function wrongCode(error) {
  return error.code === 'INVALID_CREDENTIALS' && /** @type {{ factor?: unknown } | null | undefined} */ (error.details)?.factor === 'totp';
}

/**
 * What to show for an error: a title by code, the server's message as the detail and the problems the
 * service listed: those of a note (`{ field, message }` in `details.problemas` or `details.hallazgos`),
 * those of a file (sentences in `details.problemas`) and why a change is sensitive (`details.motivos`).
 * @param {unknown} error
 * @returns {{ title: string, detail?: string, requestId?: string, problems?: string[] }}
 */
export function describeError(error) {
  if (error instanceof ApiError) {
    const title = wrongCode(error) ? 'Código de verificación incorrecto' : (MESSAGES[/** @type {keyof typeof MESSAGES} */ (error.code)] ?? MESSAGES.INTERNAL);
    const problems = [...listed(error, 'problemas'), ...listed(error, 'hallazgos'), ...listed(error, 'motivos')]
      .map(problemText)
      .filter((problem) => problem !== undefined);
    return {
      title,
      ...(error.message && error.message !== title ? { detail: error.message } : {}),
      ...(error.requestId ? { requestId: error.requestId } : {}),
      ...(problems.length ? { problems } : {}),
    };
  }
  return { title: MESSAGES.INTERNAL, detail: error instanceof Error ? error.message : String(error) };
}

/**
 * The entries the server found to be the same or very similar to what was sent (`details.similar` of a
 * `POSSIBLE_DUPLICATE`), to offer opening them instead; with their project, state and why they look alike (SC-2026-035).
 * @param {unknown} error
 * @returns {Array<{ id: string, titulo: string, proyecto?: string, estado?: string, motivos?: string[] }>}
 */
export function similarEntries(error) {
  const details = error instanceof ApiError ? /** @type {{ similar?: unknown } | null | undefined} */ (error.details) : undefined;
  const items = Array.isArray(details?.similar) ? details.similar : [];
  return items
    .filter((item) => typeof item?.id === 'string')
    .map((item) => ({
      id: String(item.id),
      titulo: String(item.titulo ?? ''),
      ...(typeof item.proyecto === 'string' ? { proyecto: item.proyecto } : {}),
      ...(typeof item.estado === 'string' ? { estado: item.estado } : {}),
      ...(Array.isArray(item.motivos) ? { motivos: item.motivos.filter((/** @type {unknown} */ motive) => typeof motive === 'string') } : {}),
    }));
}

/**
 * The problems of a request that did not pass the API's checks (`details.problemas` as
 * `{ campo, mensaje }`), to show each one next to its control. Keys are the names of the fields in the
 * request body.
 * @param {unknown} error
 * @returns {Record<string, string>}
 */
export function fieldErrors(error) {
  /** @type {Record<string, string>} */
  const byField = {};
  for (const problem of listed(error, 'problemas')) {
    if (typeof problem?.campo === 'string' && typeof problem.mensaje === 'string' && !byField[problem.campo]) byField[problem.campo] = problem.mensaje;
  }
  return byField;
}
