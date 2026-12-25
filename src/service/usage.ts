import { isoDate } from '../knowledge/ids.ts';
import type { Actor } from '../access/roles.ts';
import { KNOWLEDGE_TYPES } from '../knowledge/types.ts';
import { NO_PROJECT, type EntryReport, isOpenReport, type ReportResult } from '../usage/usage.ts';
import { entryOrThrow, now, requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { trackOperation } from './tracking.ts';

/** A person reports at most this many entries per hour (SC-2026-034). */
export const REPORTS_PER_HOUR = 30;

/**
 * A search of knowledge that found nothing (SC-2026-059): one more for its day and project, as `countUse` counts, never
 * of a service account nor of the CLI, and never with its text nor who searched. Counting never fails the search.
 */
export async function countZeroResult(ctx: ServiceContext, actor: Actor, project: string | undefined): Promise<void> {
  if (actor.service || actor.client === 'cli') return;
  try {
    await ctx.usage.noteZeroResult(isoDate(now(ctx)), project ?? NO_PROJECT);
  } catch (error) {
    console.error('[kb] búsquedas sin resultado:', error);
  }
}
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;
/** The note of a report that says the entry is wrong or old: enough to tell a reviewer what to look at. */
export const REPORT_NOTE = { min: 20, max: 1000 } as const;
const KNOWLEDGE: readonly string[] = KNOWLEDGE_TYPES;

export interface ReportInput {
  id: string;
  resultado: ReportResult;
  nota?: string | undefined;
}

/**
 * What someone who used an entry says of it (`report_entry`): useful, wrong or old. A wrong or old one goes
 * to the queue of knowledge marked «reportada» with its note, until a reviewer gives a verdict on it; its
 * current verdict does not change. Any role reports: the one who consumes gives an opinion without editing.
 */
export function reportEntry(ctx: ServiceContext, actor: Actor, input: ReportInput) {
  return trackOperation<{ id: string; resultado: ReportResult; en_cola: boolean; repetido?: true }>(ctx, actor, 'reportar_entrada', 'write', async () => {
    requireRole(actor, 'lector');
    const entry = entryOrThrow(ctx, actor, input.id);
    const nota = input.nota?.trim() ?? '';
    if (input.resultado !== 'util' && nota.length < REPORT_NOTE.min) {
      throw new KbError('INVALID_ARGUMENT', `Diga en la nota qué está mal o qué cambió (al menos ${REPORT_NOTE.min} caracteres): con eso la revisa un revisor`);
    }
    if (nota.length > REPORT_NOTE.max) throw new KbError('INVALID_ARGUMENT', `La nota tiene más de ${REPORT_NOTE.max} caracteres`);
    const at = now(ctx);
    const reports = await ctx.usage.reports();
    // The same answer of the same person on the same entry within a day counts once (SC-2026-053, security review).
    const repeated = reports.find(
      (report) => report.id === entry.id && report.por === actor.user && report.resultado === input.resultado && at.getTime() - Date.parse(report.en) < DAY_MS,
    );
    if (repeated) {
      return {
        value: { id: entry.id, resultado: input.resultado, en_cola: isOpenReport(repeated) && KNOWLEDGE.includes(entry.type), repetido: true as const },
        ids: [entry.id],
      };
    }
    const recent = reports.filter((report) => report.por === actor.user && at.getTime() - Date.parse(report.en) < HOUR_MS);
    if (recent.length >= REPORTS_PER_HOUR) {
      throw new KbError('TOO_MANY_REPORTS', `Más de ${REPORTS_PER_HOUR} reportes en una hora: espere un rato y vuelva a intentarlo`);
    }
    const report: EntryReport = { id: entry.id, resultado: input.resultado, ...(nota ? { nota } : {}), por: actor.user, en: at.toISOString() };
    await ctx.usage.addReport(report);
    return {
      value: { id: entry.id, resultado: input.resultado, en_cola: isOpenReport(report) && KNOWLEDGE.includes(entry.type) },
      ids: [entry.id],
    };
  });
}

/** The open reports, by entry: what puts an entry in the queue of knowledge. */
export async function openReportsByEntry(ctx: ServiceContext): Promise<Map<string, EntryReport[]>> {
  const open = new Map<string, EntryReport[]>();
  for (const report of await ctx.usage.reports()) {
    if (isOpenReport(report)) open.set(report.id, [...(open.get(report.id) ?? []), report]);
  }
  return open;
}

/** For a reviewer, in an entry: how many times it was read, the last one, and what was reported of it. */
export async function entryUsage(ctx: ServiceContext, id: string) {
  const reads = await ctx.usage.readsOf(id);
  const reportes = (await ctx.usage.reports())
    .filter((report) => report.id === id)
    .map(({ resultado, nota, por, en, atendido }) => ({ resultado, ...(nota ? { nota } : {}), por, en, ...(atendido ? { atendido } : {}) }));
  return { lecturas: reads?.lecturas ?? 0, ...(reads ? { ultima_lectura: reads.ultima_lectura } : {}), reportes };
}
