// @ts-check

/** The title the panel shows for each error code; the server's message goes underneath as the detail. */
const MESSAGES = {
  INVALID_ARGUMENT: 'Los datos no son válidos',
  NOT_FOUND: 'No existe',
  FORBIDDEN: 'Operación no permitida',
  AMBIGUOUS_ID: 'El ID está repetido en dos archivos',
  VERSION_CONFLICT: 'La entrada cambió desde que se abrió',
  POSSIBLE_DUPLICATE: 'Ya existe algo muy parecido',
  VALIDATION_FAILED: 'No cumple las reglas del vault',
  SECRET_DETECTED: 'El contenido parece incluir un secreto',
  SENSITIVE_CHANGE: 'El cambio necesita una propuesta',
  TOO_LARGE: 'Supera el tamaño permitido',
  WRITE_FAILED: 'No se pudo guardar el cambio',
  VAULT_NOT_INITIALIZED: 'El vault no está inicializado',
  RATE_LIMITED: 'Demasiadas solicitudes; espere un minuto',
  UNAUTHORIZED: 'La sesión no es válida o venció',
  NETWORK: 'No se pudo conectar con el servidor',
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
   */
  constructor(status, code, message, details, requestId) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

/**
 * What to show for an error: a title by code and the server's message as the detail.
 * @param {unknown} error
 * @returns {{ title: string, detail?: string, requestId?: string }}
 */
export function describeError(error) {
  if (error instanceof ApiError) {
    const title = MESSAGES[/** @type {keyof typeof MESSAGES} */ (error.code)] ?? MESSAGES.INTERNAL;
    return {
      title,
      ...(error.message && error.message !== title ? { detail: error.message } : {}),
      ...(error.requestId ? { requestId: error.requestId } : {}),
    };
  }
  return { title: MESSAGES.INTERNAL, detail: error instanceof Error ? error.message : String(error) };
}
