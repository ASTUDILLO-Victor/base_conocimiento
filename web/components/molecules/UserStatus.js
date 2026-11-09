// @ts-check
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';

/** Days before the expiry from which a token counts as about to expire. */
const SOON_DAYS = 14;
const DAY_MS = 86_400_000;

/** @type {Record<ReturnType<typeof userStatus>, { tone: import('../atoms/Badge.js').Tone, label: string }>} */
const LOOK = {
  activo: { tone: 'ok', label: 'Activo' },
  'por-vencer': { tone: 'warn', label: 'Vence pronto' },
  vencido: { tone: 'danger', label: 'Vencido' },
  revocado: { tone: 'neutral', label: 'Revocado' },
};

/**
 * Where a user stands: revoked, its token expired (as the server judges it: at the expiry instant it no
 * longer works), about to expire, or active.
 * @param {{ active: boolean, expires: string }} user
 * @param {number} now
 * @returns {'activo' | 'por-vencer' | 'vencido' | 'revocado'}
 */
export function userStatus(user, now) {
  if (!user.active) return 'revocado';
  const left = Date.parse(user.expires) - now;
  if (left <= 0) return 'vencido';
  return left <= SOON_DAYS * DAY_MS ? 'por-vencer' : 'activo';
}

/** @param {{ user: { active: boolean, expires: string }, now?: number }} props */
export function UserStatus({ user, now = Date.now() }) {
  const { tone, label } = LOOK[userStatus(user, now)];
  return html`<${Badge} tone=${tone} dot>${label}<//>`;
}
