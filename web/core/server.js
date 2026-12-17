// @ts-check

/**
 * What the panel needs for Sistema → Servidor (SC-2026-023): how to name each cause of a restart, the secrets the
 * server starts with, and how to wait for the server to come back after «Reiniciar». And for its configuration
 * (SC-2026-024): the groups of keys by when they apply, how a value reads, and how a field turns into a value.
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
 * @typedef {'caliente' | 'reinicio' | 'instalacion'} ConfigApplication
 * @typedef {'texto' | 'numero' | 'decimal' | 'lista' | 'booleano' | 'fecha' | 'mixto'} ConfigKind
 * @typedef {{
 *   clave: string,
 *   valor: unknown,
 *   origen: 'archivo' | 'omision' | 'entorno',
 *   aplica: ConfigApplication,
 *   tipo: ConfigKind,
 *   ayuda: string,
 *   en_uso?: unknown,
 * }} ConfigKeyView One key of `kb.config.json`; `en_uso` when the server runs with another value until it restarts.
 * @typedef {{ vence: string, sujeto: string }} CertificateView
 * @typedef {{
 *   claves: ConfigKeyView[],
 *   pendiente_de_reinicio: string[],
 *   certificado?: CertificateView,
 *   certificado_nuevo?: CertificateView,
 *   sin_contrasena?: number,
 *   problema?: string,
 * }} ServerConfigView What `GET /server/config` answers.
 */

/** The three groups of keys, by when a change applies, in the order the page shows them. */
export const CONFIG_GROUPS = /** @type {const} */ ([
  {
    applies: 'caliente',
    title: 'Se aplican al guardar',
    detail: 'El servidor las usa apenas se guardan, sin reiniciar.',
  },
  {
    applies: 'reinicio',
    title: 'Se aplican al reiniciar',
    detail: 'Quedan pendientes hasta «Reiniciar». Si el servidor no arranca con ellas, su supervisor vuelve a la configuración anterior y lo arranca con esa.',
  },
  {
    applies: 'instalacion',
    title: 'Solo en la instalación',
    detail: 'Se muestran y no se cambian desde el panel: cambiarlas equivale a tomar el servidor o a dejar a todos afuera.',
  },
]);

const ORIGINS = { archivo: 'kb.config.json', omision: 'Por omisión', entorno: 'Variable de entorno' };

/** Where a value comes from, as the table names it. @param {string} origin */
export function originLabel(origin) {
  return ORIGINS[/** @type {keyof typeof ORIGINS} */ (origin)] ?? origin;
}

/** How a value of the configuration reads in the table: a list with commas, yes or no, a dash for none. @param {unknown} value */
export function configValueText(value) {
  if (value === null || value === undefined) return '—';
  if (Array.isArray(value)) return value.length ? value.join(', ') : '—';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  return String(value);
}

/** Whether the panel offers to change a key: neither one of the installation nor one an environment variable decides. @param {ConfigKeyView} key */
export function editable(key) {
  return key.aplica !== 'instalacion' && key.origen !== 'entorno';
}

/** The text a field starts with when a key is changed: a list, one item per line. @param {ConfigKeyView} key */
export function configDraft(key) {
  if (key.valor === null || key.valor === undefined) return '';
  if (Array.isArray(key.valor)) return key.valor.join('\n');
  return String(key.valor);
}

/**
 * What a field says, as the value the server takes, or why it is not one. An empty field is not a value: going back to
 * the one by default is its own button.
 * @param {ConfigKind} kind
 * @param {string} text
 * @returns {{ value: unknown, error?: undefined } | { error: string, value?: undefined }}
 */
export function configValueOf(kind, text) {
  const trimmed = text.trim();
  if (!trimmed) return { error: 'Escriba un valor, o use «Volver al valor por omisión».' };
  switch (kind) {
    case 'numero':
      return /^\d+$/.test(trimmed) ? { value: Number(trimmed) } : { error: 'Debe ser un número entero, sin puntos ni espacios.' };
    case 'decimal': {
      const number = Number(trimmed.replace(',', '.'));
      return Number.isFinite(number) ? { value: number } : { error: 'Debe ser un número, como 0.2.' };
    }
    case 'lista':
      return {
        value: trimmed
          .split(/[\n,]+/)
          .map((item) => item.trim())
          .filter(Boolean),
      };
    case 'booleano':
      if (/^(si|sí|true)$/i.test(trimmed)) return { value: true };
      return /^(no|false)$/i.test(trimmed) ? { value: false } : { error: 'Escriba sí o no.' };
    case 'fecha':
      return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? { value: trimmed } : { error: 'Una fecha AAAA-MM-DD.' };
    default:
      return { value: trimmed };
  }
}

/** Whole days from now to a date (ISO 8601); negative once it passed. @param {string} iso @param {number} [now] */
export function daysUntil(iso, now = Date.now()) {
  return Math.floor((Date.parse(iso) - now) / 86_400_000);
}

/** The largest certificate file the server takes. */
export const MAX_CERTIFICATE = 64 * 1024;

/** What is wrong with a certificate file before sending it, if anything: the server checks the rest. @param {string} text */
export function certificateProblem(text) {
  if (/PRIVATE KEY-----/.test(text)) return 'El archivo trae una clave privada: elija solo el certificado.';
  if (!text.includes('-----BEGIN CERTIFICATE-----')) return 'No es un certificado en PEM: debe empezar con -----BEGIN CERTIFICATE-----.';
  if (text.length > MAX_CERTIFICATE) return `Supera ${MAX_CERTIFICATE / 1024} KB: elija solo el certificado con su cadena.`;
  return undefined;
}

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
    hint: 'De 20 caracteres o más, con la que se cifra cada respaldo (KB_RESPALDO_CLAVE). Guárdela también fuera del servidor, y la anterior mientras haya respaldos hechos con ella: sin su clave, un respaldo no se abre.',
  },
];
export const MAX_SECRET = 500;
/** The shortest passphrase of the backup the server takes (SC-2026-040). */
export const MIN_BACKUP_KEY = 20;

/** What is wrong with a secret before sending it, if anything. @param {string} value @param {string} [name] */
export function secretProblem(value, name) {
  if (!value.trim()) return 'Escriba el valor nuevo.';
  if (value.length > MAX_SECRET) return `Supera ${MAX_SECRET} caracteres.`;
  if (name === 'respaldo' && [...value.normalize('NFC')].length < MIN_BACKUP_KEY) return `La clave del respaldo lleva ${MIN_BACKUP_KEY} caracteres o más.`;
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
