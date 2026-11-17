import express, { type Request, type RequestHandler, type Response, Router } from 'express';
import { DatabaseError } from '../../access/db.ts';
import { PASSWORD_MIN_LENGTH } from '../../access/passwords.ts';
import type { KbConfig } from '../../config.ts';
import { RESET_PATH } from '../../service/accounts.ts';
import { KbError } from '../../service/errors.ts';
import type { KnowledgeService } from '../../service/knowledge-service.ts';
import { reportDatabaseFailure } from '../errors.ts';
import { rateLimit } from '../middleware.ts';
import { escapeHtml, PAGE_CSP, page, problem } from './pages.ts';

/** Requests per minute and address to these pages: a person types a password, a script guesses. */
const PAGE_REQUESTS_PER_MINUTE = 20;
/** Bounded before anything is read: three fields of a form. */
const FORM_LIMIT = '8kb';
const TITLE = 'Elegir una contraseña nueva';

/**
 * `same-origin`, not the server's usual `no-referrer`: with it a browser sends `Origin: null` with the
 * form, and the server refuses it as it refuses any other site. The page loads nothing from elsewhere,
 * so the address with the code goes, as `Referer`, only to this same server.
 */
const pageHeaders: RequestHandler = (_req, res, next) => {
  res.set({ 'Content-Security-Policy': PAGE_CSP, 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' });
  next();
};

function send(res: Response, status: number, title: string, body: string): void {
  res.status(status).type('html').send(page(title, body));
}

/** The form, with the code of the link kept in it and, after a refused attempt, why. */
function form(code: string, minLength: number, refusal?: string): string {
  const field = (id: string, label: string) =>
    `<label for="${id}">${label}</label>\n<input id="${id}" name="${id}" type="password" autocomplete="new-password" required minlength="${minLength}" maxlength="1024">`;
  return `${refusal ? problem(refusal) : ''}
<p>Escriba la contraseña con la que va a entrar desde ahora. Al guardarla, este enlace deja de servir.</p>
<form method="post" action="${RESET_PATH}">
<input type="hidden" name="codigo" value="${escapeHtml(code)}">
${field('nueva', 'Contraseña nueva')}
<p class="hint">Al menos ${minLength} caracteres, sin su nombre de usuario. Una frase de varias palabras es más fácil de recordar y más segura.</p>
${field('repetida', 'Repita la contraseña nueva')}
<button type="submit">Guardar la contraseña</button>
</form>`;
}

/** A field of the form as sent: text, or nothing. */
function fieldOf(req: Request, name: string): string {
  const value = (req.body as Record<string, unknown> | undefined)?.[name];
  return typeof value === 'string' ? value : '';
}

/**
 * The pages of the server itself (U-D6), on the same listener as `/mcp`: whoever uses them may not reach
 * the panel, which listens on loopback and is for reviewers. For now, choosing a new password with the
 * link an administrator issued (ADR-023). The GET only shows the form, so the preview a chat makes of a
 * link never spends it; the POST does. A cross-site POST never gets here: the server checks `Origin`.
 */
export function createAccountRouter(service: KnowledgeService, config: KbConfig): Router {
  const router = Router();
  const address = (req: Request) => req.ip ?? 'desconocido';
  const minLength = config.auth.passwordMinLength ?? PASSWORD_MIN_LENGTH;
  const limited = rateLimit(PAGE_REQUESTS_PER_MINUTE, address);

  router.get(RESET_PATH, limited, pageHeaders, (req, res) => {
    const code = typeof req.query['codigo'] === 'string' ? req.query['codigo'] : '';
    if (!code) {
      send(res, 400, TITLE, problem('Falta el código del enlace: abra el enlace completo que le dio el administrador.'));
      return;
    }
    send(res, 200, TITLE, form(code, minLength));
  });

  router.post(RESET_PATH, limited, pageHeaders, express.urlencoded({ extended: false, limit: FORM_LIMIT }), async (req, res) => {
    const code = fieldOf(req, 'codigo');
    const password = fieldOf(req, 'nueva');
    if (password !== fieldOf(req, 'repetida')) {
      send(res, 400, TITLE, form(code, minLength, 'Las dos contraseñas no coinciden: escríbalas de nuevo.'));
      return;
    }
    try {
      const done = await service.redeemReset({ code, password, address: address(req) });
      const factor = done.segundo_factor_quitado ? '<p>También se quitó su segundo factor: si su rol lo exige, configure uno nuevo al entrar.</p>' : '';
      send(
        res,
        200,
        'Contraseña guardada',
        `<p>Su contraseña quedó guardada y este enlace ya no sirve. Las sesiones que tenía abiertas se cerraron.</p>${factor}`,
      );
    } catch (error) {
      if (error instanceof KbError && error.code === 'INVALID_ARGUMENT') {
        send(res, 400, TITLE, form(code, minLength, error.message));
      } else if (error instanceof KbError && error.code === 'INVALID_CREDENTIALS') {
        send(res, 400, TITLE, problem(error.message));
      } else if (error instanceof KbError && error.code === 'ACCOUNT_LOCKED') {
        const seconds = (error.details as { reintentar_en_segundos?: unknown } | undefined)?.reintentar_en_segundos;
        if (typeof seconds === 'number') res.set('Retry-After', String(seconds));
        send(res, 429, TITLE, problem(error.message));
      } else if (error instanceof KbError && error.code === 'BUSY') {
        res.set('Retry-After', '5');
        send(res, 503, TITLE, problem('El servidor está ocupado: intente de nuevo en unos segundos.'));
      } else if (error instanceof DatabaseError) {
        reportDatabaseFailure(error);
        if (error.unavailable) res.set('Retry-After', '5');
        send(res, 503, TITLE, problem('La base de cuentas no responde: intente de nuevo en unos segundos.'));
      } else {
        console.error('[kb] error de la página de cuenta:', error);
        send(res, 500, TITLE, problem('Error interno del servidor: avise al administrador.'));
      }
    }
  });
  return router;
}
