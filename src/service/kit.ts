import type { Actor } from '../access/roles.ts';
import { isoDate } from '../knowledge/ids.ts';
import { KNOWLEDGE_TYPES } from '../knowledge/types.ts';
import { compareVersions, KIT_VERSION, kitFiles, kitVersionOf, SERVER_FILE, KIT_FOLDER } from '../kit/kit.ts';
import { zip } from '../kit/zip.ts';
import { now, type ServiceContext, requireWholeServer } from './context.ts';
import { KbError } from './errors.ts';
import { oauthEnabled } from './oauth.ts';
import { trackOperation } from './tracking.ts';
import { authorOf } from './summaries.ts';
import { waitingDays } from './verification-queue.ts';

/** Days without using the base by MCP after which a person counts as not using it (Usuarios and Inicio). */
export const IDLE_DAYS = 14;
/** The window of the entries each person wrote, in Usuarios. */
const RECENT_DAYS = 30;
const DAY_MS = 86_400_000;
const KNOWLEDGE: readonly string[] = KNOWLEDGE_TYPES;

/** How Claude Code enters this server: with the person's user and password in the browser when it offers OAuth (ADR-023). */
function authMode(ctx: ServiceContext): 'oauth' | 'token' {
  return oauthEnabled(ctx) ? 'oauth' : 'token';
}

const archiveName = () => `kb-kit-${KIT_VERSION}.zip`;

/** What «Mi cuenta» shows before the download: the kit's version, the file and the server it connects to. */
export function kitInfo(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_kit', 'read', async () => ({
    value: { version: KIT_VERSION, archivo: archiveName(), servidor: ctx.deps.config.publicUrl ?? null, modo: authMode(ctx) },
  }));
}

/**
 * The kit as a ZIP, built now from this server's own `kit/` folder, with `servidor.json` (the address and
 * the way to enter) for the installer to read. It carries no secret: each person gives their token, or
 * signs in, when they install it.
 */
export function downloadKit(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'descargar_kit', 'audited', async () => {
    const url = ctx.deps.config.publicUrl;
    if (!url) {
      throw new KbError('NO_PUBLIC_URL', 'El kit no sabe adónde conectarse: falta la dirección del servidor ("publicUrl") en la configuración');
    }
    const server = { url, modo: authMode(ctx), version: KIT_VERSION };
    const files = [...(await kitFiles()), { name: `${KIT_FOLDER}/${SERVER_FILE}`, data: Buffer.from(`${JSON.stringify(server, null, 2)}\n`, 'utf8') }];
    return { value: { archivo: archiveName(), bytes: zip(files, now(ctx)) } };
  });
}

/** The kit's version a request to an MCP endpoint said (`X-KB-Kit`); anything that is not a version is ignored. */
export async function noteKitVersion(ctx: ServiceContext, user: string, header: string | undefined): Promise<void> {
  const version = kitVersionOf(header);
  if (version) await ctx.kitActivity.noteKit(user, version, now(ctx));
}

/**
 * A tool of the base or of the graphs was used: the person's last activity moves, and the first answer of
 * the day to someone with an older kit says that there is a new one (`aviso_kit`). A service account is a
 * script, not a person: nothing is noted for it.
 */
export async function kitUse(ctx: ServiceContext, actor: Actor): Promise<{ aviso_kit?: string }> {
  if (actor.service) return {};
  const at = now(ctx);
  await ctx.kitActivity.noteUse(actor.user, at);
  const kit = (await ctx.kitActivity.all()).get(actor.user)?.kit;
  if (!kit || compareVersions(kit, KIT_VERSION) >= 0) return {};
  if (!(await ctx.kitActivity.noticeDue(actor.user, isoDate(at), at))) return {};
  return { aviso_kit: `Hay una versión nueva del kit (${KIT_VERSION}; usted tiene la ${kit}): descárguela en Mi cuenta, en el panel` };
}

/** Whether a person used the base by MCP in the last `IDLE_DAYS`, with which kit. */
function idle(activity: { kit?: string; ultima_actividad?: string } | undefined, at: Date): boolean {
  if (!activity?.kit || !activity.ultima_actividad) return true;
  return at.getTime() - Date.parse(activity.ultima_actividad) > IDLE_DAYS * DAY_MS;
}

/** The people (not the service accounts) of active accounts. */
function people(ctx: ServiceContext) {
  return ctx.deps.users.list().filter((user) => user.active && !user.service);
}

/** For Inicio: how many people with an active account have no kit or have not used the base in `IDLE_DAYS`. */
export async function peopleWithoutKit(ctx: ServiceContext): Promise<number> {
  const activity = await ctx.kitActivity.all();
  const at = now(ctx);
  return people(ctx).filter((user) => idle(activity.get(user.user), at)).length;
}

/**
 * For Usuarios (the administrator's): each active account with its kit, its last MCP activity and the
 * knowledge it wrote in the last 30 days. Who uses the base is followed only here (SC-2026-033, «Para revisar» 2).
 */
export function kitUsage(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_uso_kit', 'read', async () => {
    requireWholeServer(actor);
    await ctx.deps.users.refresh();
    const activity = await ctx.kitActivity.all();
    const at = now(ctx);
    const written = new Map<string, number>();
    for (const entry of ctx.deps.index.all()) {
      if (!KNOWLEDGE.includes(entry.type) || waitingDays(entry, at) >= RECENT_DAYS) continue;
      const author = authorOf(entry);
      written.set(author, (written.get(author) ?? 0) + 1);
    }
    const usuarios = ctx.deps.users
      .list()
      .filter((user) => user.active)
      .sort((a, b) => a.user.localeCompare(b.user))
      .map((user) => {
        const own = activity.get(user.user);
        return {
          usuario: user.user,
          ...(own?.kit ? { kit: own.kit } : {}),
          ...(own?.ultima_actividad ? { ultima_actividad: own.ultima_actividad } : {}),
          entradas_30d: written.get(user.user) ?? 0,
          ...(user.service ? { servicio: true } : {}),
          desactualizado: Boolean(own?.kit && compareVersions(own.kit, KIT_VERSION) < 0),
          sin_actividad: !user.service && idle(own, at),
        };
      });
    return { value: { version: KIT_VERSION, dias_sin_actividad: IDLE_DAYS, usuarios } };
  });
}
