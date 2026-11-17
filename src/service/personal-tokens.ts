import type { Actor } from '../access/roles.ts';
import { isoDate } from '../knowledge/ids.ts';
import { now, type ServiceContext } from './context.ts';

/** The notice before the cut: the two weeks of ADR-023, so nobody finds out from a refused token. */
export const PERSONAL_NOTICE_DAYS = 14;
const HOW_TO = 'conecte Claude Code con OAuth (C:\\kb-kit\\instalar.ps1 -Modo oauth) y entre con su usuario y su contraseña';

/** Midnight of `day` where the server runs: the day the administrator wrote, as the team reads it. */
function localMidnight(day: string): Date {
  return new Date(`${day}T00:00:00`);
}

/**
 * Whether the personal token of `user` still works (ADR-023): with `auth.personalTokensUntil`, a person's
 * stops at that day's midnight and they enter with OAuth; a service account's goes on.
 */
export function personalTokenCut(ctx: ServiceContext, user: { service?: boolean }): string | undefined {
  const until = ctx.deps.config.auth.personalTokensUntil;
  if (!until || user.service || now(ctx) < localMidnight(until)) return undefined;
  return `Desde el ${until} los tokens personales no sirven: ${HOW_TO}`;
}

/**
 * The notice for whoever enters with a personal token in the weeks before the cut, in place of the
 * token's own expiry notice. Nothing for OAuth (no personal token: no `expires`) or a service account.
 */
export function personalTokenNotice(ctx: ServiceContext, actor: Actor): { aviso_token?: string } {
  const until = ctx.deps.config.auth.personalTokensUntil;
  if (!until || actor.expires === undefined || actor.service) return {};
  const today = now(ctx);
  const cut = localMidnight(until);
  const noticeFrom = new Date(cut);
  noticeFrom.setDate(noticeFrom.getDate() - PERSONAL_NOTICE_DAYS);
  if (today < noticeFrom || today >= cut) return {};
  const days = Math.round((localMidnight(isoDate(cut)).getTime() - localMidnight(isoDate(today)).getTime()) / 86_400_000);
  return { aviso_token: `Desde el ${until} su token personal deja de servir (en ${days} día(s)): ${HOW_TO}` };
}
