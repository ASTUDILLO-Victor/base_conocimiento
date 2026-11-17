import type { Actor } from '../access/roles.ts';
import type { PublicUser } from '../access/users.ts';
import { activeUser } from './accounts.ts';
import { now, requireRole, type ServiceContext } from './context.ts';
import { trackOperation } from './tracking.ts';

/**
 * `/kb:doc` without a token on the developer's machine (ADR-023, decision 8): the agent asks the MCP for
 * an upload ticket and hands it to the script, which spends it on one `POST /api/documents`. The upload
 * itself keeps every rule of `registerDocument`; the ticket only says who uploads.
 */
export function requestUpload(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'request_upload', 'write', async () => {
    requireRole(actor, 'contribuidor');
    const { ticket, expires } = ctx.uploads.issue(actor.user, now(ctx));
    const server = ctx.deps.config.publicUrl;
    return { value: { ticket, vence: expires.toISOString(), ...(server ? { servidor: server } : {}) }, ids: [`USR-${actor.user}`] };
  });
}

/** The active user a ticket uploads for and until when it was valid, spending it; undefined for a ticket that does not work. */
export async function uploadTicketUser(ctx: ServiceContext, ticket: string): Promise<{ usuario: PublicUser; vence: Date } | undefined> {
  const spent = ctx.uploads.spend(ticket, now(ctx));
  if (!spent) return undefined;
  await ctx.deps.users.refresh();
  const usuario = activeUser(ctx, spent.user);
  return usuario ? { usuario, vence: spent.expires } : undefined;
}
