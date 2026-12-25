import type { Actor } from '../access/roles.ts';
import { isCalendarDay } from '../access/users.ts';
import { documentReviewDue } from '../knowledge/freshness.ts';
import { isoDate } from '../knowledge/ids.ts';
import { nextScheduledTest, TEST_WARNING_DAYS } from './backups.ts';
import { CERTIFICATE_NOTICE_DAYS, runningCertificate } from './certificate.ts';
import { now, requireWholeServer, type ServiceContext } from './context.ts';
import { entryReviewDate, entryReviewDue } from './review-period.ts';
import { credentialExpiries, EXPIRY_WARNING_DAYS } from './graph-credentials.ts';
import { TOKEN_NOTICE_DAYS } from './health.ts';
import { trackOperation } from './tracking.ts';

/**
 * The calendar of expiries (SC-2026-057): what expires in the next days and what already expired, in one list ordered by
 * date. It computes nothing new: each class comes from the function that already computes it (the expiry of a token,
 * the certificate the server runs, the GitLab credentials, the day an entry is reviewed again, the day a document is,
 * the end of a person's access and the next test of the restore of the backup).
 */

export const EXPIRY_CLASSES = ['token', 'certificado', 'credencial_git', 'revision', 'documento', 'fin_acceso', 'prueba_respaldo'] as const;
export type ExpiryClass = (typeof EXPIRY_CLASSES)[number];

export interface Expiry {
  clase: ExpiryClass;
  id: string;
  nombre: string;
  /** The day it expires (YYYY-MM-DD). */
  vence: string;
  /** Days from today; negative when it already expired. */
  dias: number;
  /** Whether it is within the days its class already warns about (or past): what the panel marks. */
  avisa: boolean;
  /** Where it is solved in the panel. */
  enlace: string;
  proyecto?: string;
}

const DAY_MS = 86_400_000;

/**
 * How many days before its day each class warns today: the token and the end of access (whose day cuts the token) with
 * the notice of Inicio, the certificate and the GitLab credentials with theirs; a review, a document and the test of the
 * backup are due on their day.
 */
function noticeDays(clase: ExpiryClass): number {
  if (clase === 'token' || clase === 'fin_acceso') return TOKEN_NOTICE_DAYS;
  if (clase === 'certificado') return CERTIFICATE_NOTICE_DAYS;
  if (clase === 'credencial_git') return EXPIRY_WARNING_DAYS;
  return 0;
}

/** Days from `today` to `day`, both calendar days. */
function daysBetween(today: string, day: string): number {
  return Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / DAY_MS);
}

/** The day `days` after `today`. */
function plus(today: string, days: number): string {
  return new Date(Date.parse(`${today}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Every expiry until `dias` days from now, and every one already past, ordered by date. */
export async function collectExpiries(ctx: ServiceContext, dias: number): Promise<Expiry[]> {
  const at = now(ctx);
  const today = isoDate(at);
  const until = plus(today, dias);
  const rows: Expiry[] = [];
  const add = (row: Omit<Expiry, 'dias' | 'avisa'>) => {
    if (row.vence > until) return;
    const dias = daysBetween(today, row.vence);
    rows.push({ ...row, dias, avisa: dias <= noticeDays(row.clase) });
  };
  // Tokens: those that expire within the days (the same function as the notice of Inicio), and those already expired.
  const soon = new Set(ctx.deps.users.expiringSoon(dias, at).map((user) => user.user));
  for (const user of ctx.deps.users.list()) {
    if (!user.active) continue;
    const expired = Date.parse(user.expires) <= at.getTime();
    if (soon.has(user.user) || expired)
      add({ clase: 'token', id: user.user, nombre: `Token de ${user.name}`, vence: isoDate(new Date(user.expires)), enlace: `/usuarios/${user.user}` });
    // The end of a person's access (SC-2026-049).
    const end = user.datos?.fin_acceso;
    if (!user.service && typeof end === 'string' && isCalendarDay(end))
      add({ clase: 'fin_acceso', id: user.user, nombre: `Acceso de ${user.name}`, vence: end, enlace: `/usuarios/${user.user}` });
  }
  // The certificate the server runs (SC-2026-024).
  const certificate = runningCertificate(ctx.deps.config);
  if (certificate)
    add({
      clase: 'certificado',
      id: 'certificado',
      nombre: 'Certificado TLS del servidor',
      vence: isoDate(certificate.expiresAt),
      enlace: '/servidor?pestana=configuracion',
    });
  // The GitLab credentials of the graphs (SC-2026-011).
  for (const credential of await credentialExpiries(ctx)) {
    add({
      clase: 'credencial_git',
      id: credential.id,
      nombre: `Credencial de GitLab para ${credential.alcance}`,
      vence: credential.vence_en,
      enlace: '/grafos?pestana=credenciales',
    });
  }
  // Verified knowledge reviewed again (SC-2026-035) and documents with their day to be reviewed (SC-2026-049), with the
  // same functions that put them in the queue and in Salud, asked about the last day of the calendar.
  for (const entry of ctx.deps.index.all()) {
    const project = entry.projectCode ? { proyecto: entry.projectCode } : {};
    if (entryReviewDue(ctx, entry, until)) {
      add({ clase: 'revision', id: entry.id, nombre: entry.title, vence: entryReviewDate(ctx, entry) ?? until, enlace: `/entradas/${entry.id}`, ...project });
    }
    if (documentReviewDue(entry, until)) {
      add({
        clase: 'documento',
        id: entry.id,
        nombre: entry.title,
        vence: String(entry.frontmatter['revisar_el']),
        enlace: `/documentos/${entry.id}`,
        ...project,
      });
    }
  }
  // The next test of the restore of the backup (SC-2026-057); without the monthly test, the warning of SC-2026-025.
  const next = nextScheduledTest(ctx);
  const tests = ctx.backups.history.records().flatMap((one) => (one.prueba?.resultado === 'ok' ? [one.prueba.en] : []));
  const lastGood = tests.sort().at(-1);
  const due = next ?? (lastGood ? plus(isoDate(new Date(lastGood)), TEST_WARNING_DAYS) : undefined);
  if (due)
    add({
      clase: 'prueba_respaldo',
      id: 'prueba_respaldo',
      nombre: next ? 'Prueba mensual del respaldo' : 'Probar la restauración del respaldo',
      vence: due,
      enlace: '/servidor?pestana=respaldo',
    });
  return rows.sort((a, b) => a.vence.localeCompare(b.vence) || a.clase.localeCompare(b.clase) || a.id.localeCompare(b.id));
}

/** The calendar for the panel (`GET /expiries`): of the whole server, filtered by class and by project. */
export function expiries(ctx: ServiceContext, actor: Actor, input: { dias: number; clase?: ExpiryClass | undefined; proyecto?: string | undefined }) {
  return trackOperation(ctx, actor, 'vencimientos', 'read', async () => {
    requireWholeServer(actor);
    const rows = (await collectExpiries(ctx, input.dias))
      .filter((row) => !input.clase || row.clase === input.clase)
      .filter((row) => !input.proyecto || row.proyecto === input.proyecto);
    return { value: { dias: input.dias, vencimientos: rows } };
  });
}

/** How many expire within 30 days, or already expired: what Inicio says, for an administrator of the whole server. */
export async function expiringThisMonth(ctx: ServiceContext, actor: Pick<Actor, 'projects' | 'role'>): Promise<number> {
  if (actor.role !== 'admin' || actor.projects !== 'all') return 0;
  return (await collectExpiries(ctx, 30)).length;
}
