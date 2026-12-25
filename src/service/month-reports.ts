import { randomBytes } from 'node:crypto';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Actor } from '../access/roles.ts';
import { exists } from '../backup/archivos.ts';
import { now, requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { monthReportBody } from './indicators.ts';
import { notify } from './notices.ts';
import { trackOperation } from './tracking.ts';

/**
 * The monthly report saved by the server (SC-2026-059): on the first day of each month, from the configured hour, the
 * report of the month before is computed once and saved as it was (`<configDir>/informes/AAAA-MM.json`), and the
 * administrators of the whole server hear of it. A server that was off that day makes it when it starts. A saved report
 * opens with the content it had when it was made, whatever the base became.
 */

export const REPORTS_DIR = 'informes';
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Who computes the saved report: the server, as an administrator of the whole base. */
const SERVER: Actor = { user: 'servidor', name: 'Servidor', email: 'servidor@kb.local', role: 'admin', projects: 'all', authenticated: true, agent: false };

/** The month before the one of `at`, as `AAAA-MM`. */
export function previousMonth(at: Date): string {
  const month = new Date(at.getFullYear(), at.getMonth() - 1, 1);
  return `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
}

const reportFile = (ctx: ServiceContext, month: string) => path.join(ctx.deps.config.configDir, REPORTS_DIR, `${month}.json`);
const making = new WeakSet<ServiceContext>();

/**
 * The check of every minute and of the start: the report of the month before, if the monthly report is on, its hour came
 * (any time after the first day) and it is not saved yet. Returns the month saved, or nothing.
 */
export async function tickMonthReport(ctx: ServiceContext): Promise<string | undefined> {
  const { activo, hora } = ctx.deps.config.informeMensual;
  if (!activo || making.has(ctx)) return undefined;
  const at = now(ctx);
  const clock = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
  if (at.getDate() === 1 && clock < hora) return undefined;
  const month = previousMonth(at);
  const file = reportFile(ctx, month);
  if (await exists(file)) return undefined;
  making.add(ctx);
  try {
    const report = await monthReportBody(ctx, SERVER, month);
    await mkdir(path.dirname(file), { recursive: true });
    const temporary = `${file}.${randomBytes(4).toString('hex')}.tmp`;
    try {
      await writeFile(temporary, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
      await rename(temporary, file);
    } finally {
      await rm(temporary, { force: true });
    }
    const admins = ctx.deps.users.list().filter((user) => user.active && !user.service && user.role === 'admin' && user.projects.includes('*'));
    await notify(
      ctx,
      { user: SERVER.user },
      admins.map((admin) => ({
        para: admin.user,
        tipo: 'informe_mensual' as const,
        texto: `El informe de ${month} está guardado: ábralo en Indicadores → Informes guardados.`,
      })),
    ).catch((error: unknown) => console.error('[kb] avisar el informe del mes:', error));
    return month;
  } finally {
    making.delete(ctx);
  }
}

/** The saved reports, the newest first, with when each one was made. Of the administrator. */
export function savedReports(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_informes', 'read', async () => {
    requireRole(actor, 'admin');
    const dir = path.join(ctx.deps.config.configDir, REPORTS_DIR);
    const months = (await readdir(dir).catch(() => [] as string[]))
      .filter((name) => /^\d{4}-\d{2}\.json$/.test(name))
      .map((name) => name.slice(0, 7))
      .sort()
      .reverse();
    const informes = await Promise.all(
      months.map(async (mes) => {
        const report = JSON.parse(await readFile(reportFile(ctx, mes), 'utf8')) as { generado?: string };
        return { mes, generado: report.generado ?? '' };
      }),
    );
    return { value: { informes } };
  });
}

/** A saved report as it was made. */
export function savedReport(ctx: ServiceContext, actor: Actor, month: string) {
  return trackOperation(ctx, actor, 'ver_informe_guardado', 'read', async () => {
    requireRole(actor, 'admin');
    if (!MONTH.test(month)) throw new KbError('INVALID_ARGUMENT', 'El mes va como AAAA-MM');
    const text = await readFile(reportFile(ctx, month), 'utf8').catch(() => undefined);
    if (text === undefined) throw new KbError('NOT_FOUND', `No hay un informe guardado de ${month}`);
    return { value: JSON.parse(text) as Record<string, unknown> };
  });
}
