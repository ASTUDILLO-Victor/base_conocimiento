import { createHash, randomBytes } from 'node:crypto';

/** A ticket is used right after it is issued: the agent asks for it and runs the upload. */
export const TICKET_MINUTES = 10;
/** Open tickets a user may hold at once; asking for one more drops the oldest. */
const TICKETS_PER_USER = 5;
const TICKET_PREFIX = 'kbu_';

interface Ticket {
  user: string;
  expires: number;
}

/**
 * The upload tickets of `/kb:doc` with OAuth (ADR-023, decision 8): a secret of one use and a few
 * minutes that lets its user upload one document through `/api/documents`, so no long-lived token stays
 * on the developer's machine. Kept in memory, as hashes: a restart only loses tickets of minutes.
 */
export class UploadTickets {
  private readonly tickets = new Map<string, Ticket>();

  issue(user: string, now: Date): { ticket: string; expires: Date } {
    this.forgetExpired(now);
    const own = [...this.tickets].filter(([, ticket]) => ticket.user === user);
    for (const [hash] of own.slice(0, Math.max(0, own.length - TICKETS_PER_USER + 1))) this.tickets.delete(hash);
    const ticket = `${TICKET_PREFIX}${randomBytes(32).toString('base64url')}`;
    const expires = new Date(now.getTime() + TICKET_MINUTES * 60_000);
    this.tickets.set(hashOf(ticket), { user, expires: expires.getTime() });
    return { ticket, expires };
  }

  /** The user and expiry of a ticket that works, which is spent by this call; undefined for any other. */
  spend(ticket: string, now: Date): { user: string; expires: Date } | undefined {
    if (!isUploadTicket(ticket)) return undefined;
    const hash = hashOf(ticket);
    const found = this.tickets.get(hash);
    this.tickets.delete(hash);
    return found && found.expires > now.getTime() ? { user: found.user, expires: new Date(found.expires) } : undefined;
  }

  private forgetExpired(now: Date): void {
    for (const [hash, ticket] of this.tickets) if (ticket.expires <= now.getTime()) this.tickets.delete(hash);
  }
}

export function isUploadTicket(token: string): boolean {
  return token.startsWith(TICKET_PREFIX);
}

function hashOf(ticket: string): string {
  return createHash('sha256').update(ticket, 'utf8').digest('base64url');
}
