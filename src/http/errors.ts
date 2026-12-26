import type { ErrorRequestHandler, RequestHandler, Response } from 'express';
import * as z from 'zod/v4';
import { DatabaseError } from '../access/db.ts';
import { KbError, type KbErrorCode } from '../service/errors.ts';

/** Errors of the administration API: the service's code, its HTTP status and the request id to find it in the audit trail. */

const STATUS: Record<KbErrorCode, number> = {
  INVALID_ARGUMENT: 400,
  NOT_FOUND: 404,
  FORBIDDEN: 403,
  AMBIGUOUS_ID: 409,
  VERSION_CONFLICT: 409,
  POSSIBLE_DUPLICATE: 409,
  WRONG_PROJECT: 409,
  VALIDATION_FAILED: 422,
  SECRET_DETECTED: 422,
  SENSITIVE_CHANGE: 422,
  TOO_LARGE: 413,
  WRITE_FAILED: 500,
  VAULT_NOT_INITIALIZED: 503,
  INVALID_CREDENTIALS: 401,
  TOTP_REQUIRED: 401,
  ACCOUNT_LOCKED: 429,
  BUSY: 503,
  NOT_CONFIGURED: 501,
  GRAPH_SHRUNK: 409,
  BUILDER_MANAGED: 409,
  BUILDER_LOCKED: 409,
  BUILDER_OFF: 503,
  BUILDER_ERROR: 502,
  CONFIRMATION_REQUIRED: 403,
  SECOND_FACTOR_ON_SERVER: 403,
  INCOMPLETE_SAMPLE: 400,
  OWN_ENTRY: 403,
  NO_PUBLIC_URL: 409,
  TOO_MANY_REPORTS: 429,
  EVIDENCE_NOT_FOUND: 409,
  NOT_SUPERVISED: 409,
  LOCKS_OUT_SESSION: 409,
  NO_BACKUP_KEY: 409,
  BACKUP_RUNNING: 409,
  LAST_ADMIN: 409,
  NOT_EMPTY: 409,
  ATTACHMENT_NOT_IN_HISTORY: 409,
  GIT_RUNNING: 409,
  FINDING_GONE: 409,
  GIT_TIMEOUT: 503,
  PROJECT_RETIRED: 409,
  PROJECT_HAS_PENDING: 409,
  UNSUPPORTED_MEDIA_TYPE: 415,
};

export function statusOf(code: KbErrorCode): number {
  return STATUS[code];
}

/** Seconds to wait before trying again: an account or address that failed too often, or passwords being checked at their limit. */
function retryAfter(error: KbError): number | undefined {
  if (error.code === 'BUSY') return 5;
  const seconds = (error.details as { reintentar_en_segundos?: unknown } | undefined)?.reintentar_en_segundos;
  return error.code === 'ACCOUNT_LOCKED' && typeof seconds === 'number' ? seconds : undefined;
}

export function sendApiError(res: Response, status: number, code: string, message: string, extra: Record<string, unknown> = {}): void {
  const requestId = res.locals['requestId'] as string | undefined;
  res.status(status).json({ ok: false, error: { code, message, ...extra, ...(requestId ? { request_id: requestId } : {}) } });
}

/** The last database failure the console heard of: the same one is told again only after a minute. */
let reported = { message: '', at: Number.NEGATIVE_INFINITY };

/** The reason a database failure gives, for the console, where the administrator looks: once a minute, not on every request. */
export function reportDatabaseFailure(error: DatabaseError, now = Date.now()): void {
  if (error.message !== reported.message || now - reported.at >= 60_000) {
    reported = { message: error.message, at: now };
    console.error(`[kb] ${error.message}`);
  }
}

/**
 * The accounts database failed (ADR-023): 503 `DATABASE_UNAVAILABLE` for whoever asked, without the
 * server's address, and the reason for the console. One that does not answer may pass: `Retry-After`.
 */
export function sendDatabaseFailure(res: Response, error: DatabaseError, now = Date.now()): void {
  reportDatabaseFailure(error, now);
  if (error.unavailable) res.set('Retry-After', '5');
  const message = error.unavailable
    ? 'La base de cuentas no responde; intente de nuevo en unos segundos'
    : 'La base de cuentas no está disponible; el administrador ve el motivo en la consola del servidor';
  sendApiError(res, 503, 'DATABASE_UNAVAILABLE', message);
}

/** For every `/api/*` route, including the errors of the body parsers that run before the route. */
export const apiErrorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (error instanceof KbError) {
    const wait = retryAfter(error);
    if (wait !== undefined) res.set('Retry-After', String(wait));
    sendApiError(res, statusOf(error.code), error.code, error.message, {
      details: error.details ?? null,
      ...(error.suggestion ? { sugerencia: error.suggestion } : {}),
    });
    return;
  }
  if (error instanceof z.ZodError) {
    const problemas = error.issues.map((issue) => ({ campo: issue.path.join('.'), mensaje: issue.message }));
    sendApiError(res, 400, 'INVALID_ARGUMENT', 'Los datos enviados no son válidos', { details: { problemas } });
    return;
  }
  const { status, type } = error as { status?: unknown; type?: unknown };
  if (status === 413 || type === 'entity.too.large') {
    sendApiError(res, 413, 'TOO_LARGE', 'El cuerpo de la solicitud supera el tamaño permitido');
    return;
  }
  if (status === 400) {
    sendApiError(res, 400, 'INVALID_ARGUMENT', 'El cuerpo de la solicitud no es JSON válido');
    return;
  }
  if (error instanceof DatabaseError) {
    sendDatabaseFailure(res, error);
    return;
  }
  console.error('[kb-mcp] error de la API:', error);
  sendApiError(res, 500, 'INTERNAL', 'Error interno del servidor');
};

/** Any `/api/*` path that does not exist answers in the same JSON shape. */
export const apiNotFound: RequestHandler = (_req, res) => {
  sendApiError(res, 404, 'NOT_FOUND', 'No existe');
};
