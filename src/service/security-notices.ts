import path from 'node:path';
import * as z from 'zod/v4';
import { panelOnNetwork } from '../access/networks.ts';
import { type Actor, type Role, secondFactorRequired } from '../access/roles.ts';
import { JsonFile } from '../graph/json-file.ts';
import { now, type ServiceContext, requireWholeServer } from './context.ts';
import { trackOperation } from './tracking.ts';

/**
 * What every administrator sees in Inicio for a week (SC-2026-016): an administrator whose second factor another one
 * removed, and a new administrator. Whoever did it cannot keep it from the others. Kept next to the configuration
 * (`avisos-seguridad.json`), out of the vault; a notice older than a week goes away. With the panel on the network
 * (SC-2026-017), Inicio also shows who cannot open it from their machine yet and the panel sessions of the last day.
 */

export const NOTICES_FILE = 'avisos-seguridad.json';
export const NOTICE_DAYS = 7;
/** How far back Inicio lists the panel sessions (SC-2026-017). */
export const RECENT_SESSION_HOURS = 24;

const noticesSchema = z.strictObject({
  version: z.literal(1),
  avisos: z.array(z.strictObject({ texto: z.string().min(1).max(300), en: z.iso.datetime(), por: z.string().min(1).max(100) })),
});
type Notices = z.infer<typeof noticesSchema>;
export type SecurityNotice = Notices['avisos'][number];

/** One file per service, so two notices at once are written one after the other. */
const files = new WeakMap<ServiceContext, JsonFile<Notices>>();

function noticesFile(ctx: ServiceContext): JsonFile<Notices> {
  let file = files.get(ctx);
  if (!file) {
    file = new JsonFile(
      path.join(ctx.deps.config.configDir, NOTICES_FILE),
      (raw, where) => {
        const parsed = noticesSchema.safeParse(raw);
        if (parsed.success) return parsed.data;
        throw new Error(`${where} no son los avisos de seguridad: ${parsed.error.issues[0]?.message ?? ''}`);
      },
      () => ({ version: 1, avisos: [] }),
    );
    files.set(ctx, file);
  }
  return file;
}

function lastWeek(avisos: readonly SecurityNotice[], at: Date): SecurityNotice[] {
  const since = at.getTime() - NOTICE_DAYS * 86_400_000;
  return avisos.filter((aviso) => Date.parse(aviso.en) >= since);
}

/** Notes a notice for every administrator; those older than a week go away. */
export async function addSecurityNotice(ctx: ServiceContext, actor: Actor, texto: string): Promise<void> {
  const at = now(ctx);
  await noticesFile(ctx).update((file) => ({
    next: { version: 1, avisos: [...lastWeek(file.avisos, at), { texto, en: at.toISOString(), por: actor.user }] },
    result: undefined,
  }));
}

/**
 * With the panel on the network (SC-2026-017), the active reviewers and administrators without a second factor: they
 * get no session from their machines until they set it up on the server. None with the panel on this machine only,
 * or without the accounts in the database.
 */
export async function secondFactorGaps(ctx: ServiceContext): Promise<Array<{ usuario: string; rol: Role }>> {
  const accounts = ctx.deps.accounts;
  if (!accounts || !panelOnNetwork(ctx.deps.config.admin)) return [];
  const gaps: Array<{ usuario: string; rol: Role }> = [];
  for (const record of ctx.deps.users.list()) {
    if (!record.active || !secondFactorRequired(record.role)) continue;
    if (!(await accounts.secondFactor(record.user))?.confirmed) gaps.push({ usuario: record.user, rol: record.role });
  }
  return gaps.sort((a, b) => a.usuario.localeCompare(b.usuario));
}

/** The notices of the last week, the newest first, and who still needs a second factor: the administrator's. */
export function securityNotices(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_avisos_seguridad', 'read', async () => {
    requireWholeServer(actor);
    const { avisos } = await noticesFile(ctx).read();
    await ctx.deps.users.refresh();
    return { value: { avisos: lastWeek(avisos, now(ctx)).reverse(), sin_segundo_factor: await secondFactorGaps(ctx) } };
  });
}

/**
 * The panel sessions opened in the last day, the newest first (SC-2026-017): whose, with which role, from which address
 * and when. The administrator's; none without the accounts in the database.
 */
export function recentSessions(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_sesiones_recientes', 'read', async () => {
    requireWholeServer(actor);
    const accounts = ctx.deps.accounts;
    if (!accounts) return { value: { sesiones: [] } };
    await ctx.deps.users.refresh();
    const roles = new Map(ctx.deps.users.list().map((record) => [record.user, record.role]));
    const since = new Date(now(ctx).getTime() - RECENT_SESSION_HOURS * 3_600_000);
    const sesiones = (await accounts.recentSessions(since)).map((session) => ({
      usuario: session.user,
      rol: roles.get(session.user) ?? '',
      direccion: session.address,
      desde: session.opened,
    }));
    return { value: { sesiones } };
  });
}
