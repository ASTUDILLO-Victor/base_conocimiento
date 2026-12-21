import type { Actor } from '../access/roles.ts';
import { MIN_PASSPHRASE_LENGTH, shortPassphrase } from '../backup/cifrado.ts';
import type { CodeVersion } from '../backup/codigo.ts';
import { isSecretName, type Restart, SECRET_NAMES, type SecretName } from '../supervisor/protocol.ts';
import { requirePerson, requireRole, requireWholeServer, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { requireConfirmation } from './high-risk.ts';
import { withRequest } from './request-context.ts';
import { trackOperation } from './tracking.ts';

/**
 * Sistema → Servidor (SC-2026-023): how the server runs, and what its supervisor does for it. The administrator sees
 * since when it runs, which code, its process and memory, the restarts of the last week and the supervisor's last
 * lines; restarts it and replaces the secrets it starts with, confirming the session with the second factor (both are
 * of high risk, SC-2026-016). A server started by hand says so, and neither restarts nor keeps secrets.
 */

/** How long the supervisor has to answer the state before the page shows the server without it. */
const STATUS_TIMEOUT_NOTE = 'El supervisor no respondió: se muestra solo lo que sabe el servidor';
/** Long enough for the answer to leave before the supervisor stops this process. */
const RESTART_DELAY_MS = 500;
const MAX_SECRET = 500;

export interface ServerView {
  /** Since when this process serves (ISO 8601). */
  desde?: string;
  codigo?: CodeVersion;
  pid: number;
  memoria_mb: number;
  supervisado: boolean;
  /** Since when the supervisor runs: since the machine started, with the task. */
  supervisor_desde?: string;
  reinicios: Restart[];
  registro: string[];
  aviso?: string;
}

function supervisorOf(ctx: ServiceContext) {
  const link = ctx.deps.supervisor;
  if (!link) {
    throw new KbError(
      'NOT_SUPERVISED',
      'Este servidor se lanzó a mano, sin su supervisor: no se reinicia ni guarda secretos desde el panel. Instálelo con scripts\\instalar-servidor.ps1',
    );
  }
  return link;
}

export function serverStatus(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_servidor', 'read', async () => {
    requireRole(actor, 'admin');
    const link = ctx.deps.supervisor;
    const state = link ? await link.status().catch(() => undefined) : undefined;
    const value: ServerView = {
      ...(ctx.state.startedAt ? { desde: ctx.state.startedAt } : {}),
      ...(ctx.deps.code ? { codigo: ctx.deps.code } : {}),
      pid: process.pid,
      memoria_mb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
      supervisado: Boolean(link),
      ...(state ? { supervisor_desde: state.desde } : {}),
      reinicios: state?.reinicios ?? [],
      registro: state?.registro ?? [],
      ...(link && !state ? { aviso: STATUS_TIMEOUT_NOTE } : {}),
    };
    return { value };
  });
}

/** «Reiniciar»: the supervisor stops this process in order and starts it again, with the builder; the answer goes first. */
export function restartServer(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'reiniciar_servidor', 'write', async () => {
    requireWholeServer(actor);
    requirePerson(actor);
    const confirmed = requireConfirmation(ctx, actor);
    const link = supervisorOf(ctx);
    setTimeout(() => link.restart(`pedido por ${actor.user} desde el panel`), RESTART_DELAY_MS).unref();
    return { value: { reiniciando: true }, ids: [], confirmed };
  });
}

/**
 * Replaces a secret the server starts with: the supervisor seals it for its own account and restarts the server, which
 * starts with it. Never read back, by any route; the audit line names the secret, never its value.
 */
export function replaceSecret(ctx: ServiceContext, actor: Actor, name: string, value: string) {
  return trackOperation(ctx, actor, 'reemplazar_secreto', 'write', async () => {
    requireWholeServer(actor);
    requirePerson(actor);
    if (!isSecretName(name)) throw new KbError('NOT_FOUND', `No hay un secreto «${name}»: son ${SECRET_NAMES.join(' y ')}`);
    if (!value.trim() || value.length > MAX_SECRET) {
      throw new KbError('INVALID_ARGUMENT', `El secreto va de 1 a ${MAX_SECRET} caracteres, sin ser solo espacios`, {
        problemas: [{ campo: 'valor', mensaje: 'Escriba el valor nuevo' }],
      });
    }
    // The passphrase of the backup encrypts every new backup: a short one would make them easy to open (SC-2026-040).
    if (name === 'respaldo' && shortPassphrase(value)) {
      throw new KbError('INVALID_ARGUMENT', `La clave del respaldo lleva ${MIN_PASSPHRASE_LENGTH} caracteres o más`, {
        problemas: [{ campo: 'valor', mensaje: `Escriba una clave de ${MIN_PASSPHRASE_LENGTH} caracteres o más` }],
      });
    }
    const confirmed = requireConfirmation(ctx, actor);
    const link = supervisorOf(ctx);
    try {
      await link.saveSecret(name as SecretName, value);
    } catch (error) {
      throw new KbError('WRITE_FAILED', `El supervisor no pudo guardar el secreto: ${(error as Error).message}`, undefined, 'reintentar');
    }
    setTimeout(() => link.restart(`secreto «${name}» reemplazado por ${actor.user}`), RESTART_DELAY_MS).unref();
    return { value: { secreto: name, guardado: true, reiniciando: true }, ids: [name], confirmed };
  });
}

/**
 * What a start of the server leaves in the audit: when the supervisor went back to the last configuration that started
 * (a changed `kb.config.json` did not let the server start), that it did, and why.
 */
export async function noteStart(ctx: ServiceContext): Promise<void> {
  const cause = ctx.deps.supervisor?.startCause;
  if (cause?.causa !== 'configuracion_revertida') return;
  await withRequest({ client: 'scheduler' }, (request) =>
    ctx.deps.audit.record({
      user: 'supervisor',
      role: 'admin',
      authenticated: true,
      client: request.client,
      request_id: request.requestId,
      tool: 'configuracion_revertida',
      ids: ['kb.config.json'],
      result: 'error',
      code: 'CONFIGURACION_REVERTIDA',
      served: ctx.state.head,
    }),
  );
}
