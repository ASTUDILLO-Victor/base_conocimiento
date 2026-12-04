// @ts-check

/**
 * What the panel needs for Sistema → Servidor (SC-2026-023): how to name each cause of a restart, the secrets the
 * server starts with, and how to wait for the server to come back after «Reiniciar».
 */

/**
 * @typedef {{ en: string, causa: 'pedido' | 'caida' | 'configuracion_revertida', detalle?: string }} Restart
 * @typedef {{
 *   desde?: string,
 *   codigo?: { kb_mcp: string, commit?: string, rama?: string, carpeta: string, sin_confirmar?: number, problema?: string },
 *   pid: number,
 *   memoria_mb: number,
 *   supervisado: boolean,
 *   supervisor_desde?: string,
 *   reinicios: Restart[],
 *   registro: string[],
 *   aviso?: string,
 * }} ServerView What `GET /server` answers.
 */

const CAUSES = {
  pedido: 'Pedido',
  caida: 'Caída',
  configuracion_revertida: 'Configuración revertida',
};

/** How a cause of a restart reads. @param {string} cause */
export function restartLabel(cause) {
  return CAUSES[/** @type {keyof typeof CAUSES} */ (cause)] ?? cause;
}

/** The secrets the server starts with: written from here, never shown. */
export const SECRET_FIELDS = [
  {
    name: 'db',
    label: 'Contraseña de la base de cuentas',
    hint: 'La del usuario de MySQL de las cuentas (la que hoy va en KB_DB_PASSWORD). El servidor se reinicia con ella.',
  },
  {
    name: 'respaldo',
    label: 'Clave del respaldo',
    hint: 'Con la que se cifra cada respaldo (KB_RESPALDO_CLAVE). Guárdela también fuera del servidor: sin ella, un respaldo no se abre.',
  },
];
export const MAX_SECRET = 500;

/** What is wrong with a secret before sending it, if anything. @param {string} value */
export function secretProblem(value) {
  if (!value.trim()) return 'Escriba el valor nuevo.';
  if (value.length > MAX_SECRET) return `Supera ${MAX_SECRET} caracteres.`;
  return undefined;
}

/**
 * Waits for the server to answer again after a restart: asks `probe` every `intervalMs` until it answers, up to
 * `timeoutMs`. True when it came back. The first answers are of the server that is stopping: they count only after it
 * failed once, or after `settleMs`.
 * @param {() => Promise<unknown>} probe
 * @param {{ intervalMs?: number, timeoutMs?: number, settleMs?: number, sleep?: (ms: number) => Promise<void>, now?: () => number }} [options]
 */
export async function waitForServer(probe, options = {}) {
  const intervalMs = options.intervalMs ?? 2000;
  const timeoutMs = options.timeoutMs ?? 180_000;
  const settleMs = options.settleMs ?? 5000;
  const sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  const now = options.now ?? (() => Date.now());
  const start = now();
  let wentDown = false;
  while (now() - start < timeoutMs) {
    await sleep(intervalMs);
    try {
      await probe();
      if (wentDown || now() - start >= settleMs) return true;
    } catch {
      wentDown = true;
    }
  }
  return false;
}
