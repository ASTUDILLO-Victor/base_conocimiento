import path from 'node:path';
import * as z from 'zod/v4';
import type { Actor } from '../access/roles.ts';
import { JsonFile } from '../graph/json-file.ts';
import { now, requireRole, type ServiceContext } from './context.ts';
import { trackOperation } from './tracking.ts';

/**
 * What every administrator sees in Inicio for a week (SC-2026-016): an administrator whose second factor another one
 * removed, and a new administrator. Whoever did it cannot keep it from the others. Kept next to the configuration
 * (`avisos-seguridad.json`), out of the vault; a notice older than a week goes away.
 */

export const NOTICES_FILE = 'avisos-seguridad.json';
export const NOTICE_DAYS = 7;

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

/** The notices of the last week, the newest first: the administrator's. */
export function securityNotices(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_avisos_seguridad', 'read', async () => {
    requireRole(actor, 'admin');
    const { avisos } = await noticesFile(ctx).read();
    return { value: { avisos: lastWeek(avisos, now(ctx)).reverse() } };
  });
}
