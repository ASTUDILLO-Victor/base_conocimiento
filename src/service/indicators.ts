import type { AuditRecord } from '../access/audit.ts';
import { type Actor, canAccessProject, hasRole } from '../access/roles.ts';
import { compareVersions, KIT_VERSION } from '../kit/kit.ts';
import { isoDate, projectCodeFromId } from '../knowledge/ids.ts';
import { linkTarget } from '../knowledge/note.ts';
import { isDescribed } from '../knowledge/tables.ts';
import { type Entry, INACTIVE_STATES, KNOWLEDGE_TYPES } from '../knowledge/types.ts';
import { isResolvedChange } from '../knowledge/evidence.ts';
import { confidenceOf } from '../knowledge/verification.ts';
import { REPORT_RESULTS } from '../usage/usage.ts';
import { now, requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { evidenceOf } from './evidence-check.ts';
import { trackOperation } from './tracking.ts';
import { pendingCounts, waitingDays } from './verification-queue.ts';
import { assignments, openKind, overdue } from './assignments.ts';
import { changeQueues } from './health.ts';

/** How many assigned elements went overdue (SC-2026-052) and are still open, of what the actor reads (one project, with `project`). */
async function overdueCount(ctx: ServiceContext, actor: Actor, project: string | undefined): Promise<number> {
  const at = now(ctx);
  const queues = changeQueues(ctx, ctx.deps.index.all(), at);
  const lists = { stalled: new Set(queues.cambios_estancados), withoutEvidence: new Set(queues.resueltos_sin_evidencia) };
  const day = isoDate(at);
  return Object.entries(await assignments(ctx)).filter(([id, assignment]) => {
    const entry = ctx.deps.index.get(id);
    if (!entry?.projectCode || (project && entry.projectCode !== project) || !canAccessProject(actor, entry.projectCode)) return false;
    return overdue(assignment, day) && openKind(entry, lists.stalled, lists.withoutEvidence) !== undefined;
  }).length;
}

/**
 * Whether the base is used and whether what it gives serves (SC-2026-034): per week, what happened (who wrote,
 * who read, the verdicts, the reports); and as of today, what the base is (its queues, its confidence, what is
 * read, what it covers). A queue or a confidence of a past week cannot be rebuilt: those go in `actual`.
 */

const KNOWLEDGE: readonly string[] = KNOWLEDGE_TYPES;
/** Below this median of seconds between one verdict and the next, a reviewer is not reading: marked in red. */
export const RUSHED_SECONDS = 30;
/** The weeks shown when no range is asked for. */
const DEFAULT_WEEKS = 8;

export interface IndicatorsQuery {
  desde?: string | undefined;
  hasta?: string | undefined;
  project?: string | undefined;
}

/** The Monday (local) of the week of `day`, as `AAAA-MM-DD`. */
export function weekOf(day: string): string {
  const date = new Date(`${day}T12:00:00`);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return isoDate(date);
}

function addDays(day: string, days: number): string {
  const date = new Date(`${day}T12:00:00`);
  date.setDate(date.getDate() + days);
  return isoDate(date);
}

function median(values: readonly number[]): number | undefined {
  if (!values.length) return undefined;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
}

const userOf = (value: unknown) => {
  const target = linkTarget(value) ?? '';
  return target.startsWith('USR-') ? target.slice(4) : target;
};

/** The day an entry entered the base. */
function createdOn(entry: Entry): string {
  const created = entry.frontmatter['creado'];
  return typeof created === 'string' ? created.slice(0, 10) : '';
}

/** The verdicts of the trail in the months of the range (SC-2026-019 leaves `veredicto` in each line). */
async function verdictLines(ctx: ServiceContext, from: string, to: string): Promise<AuditRecord[]> {
  const months: string[] = [];
  for (let month = from.slice(0, 7); month <= to.slice(0, 7); ) {
    months.push(month);
    const [year, number] = month.split('-').map(Number) as [number, number];
    month = number === 12 ? `${year + 1}-01` : `${year}-${String(number + 1).padStart(2, '0')}`;
  }
  const lines: AuditRecord[] = [];
  for (const month of months) {
    const { records } = await ctx.deps.audit.read(month, { tool: 'verificar_entrada', result: 'ok', limit: 1_000_000 });
    lines.push(...records.filter((record) => record.veredicto));
  }
  return lines;
}

/**
 * The indicators of a range of weeks and, as of today, of the base; for a reviewer the totals, for the
 * administrator also who did what (SC-2026-034, «Fuera de alcance»: the numbers per person are the administrator's).
 */
export function indicators(ctx: ServiceContext, actor: Actor, query: IndicatorsQuery) {
  return trackOperation(ctx, actor, 'ver_indicadores', 'read', async () => ({ value: await measure(ctx, actor, query) }));
}

/** The month's report for the management: the weeks of the month and the base as of today (administrator). */
export function monthReport(ctx: ServiceContext, actor: Actor, month: string) {
  return trackOperation(ctx, actor, 'informe_del_mes', 'read', async () => {
    requireRole(actor, 'admin');
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new KbError('INVALID_ARGUMENT', 'El mes va como AAAA-MM');
    const [year, number] = month.split('-').map(Number) as [number, number];
    const last = isoDate(new Date(year, number, 0, 12));
    return { value: { mes: month, generado: now(ctx).toISOString(), ...(await measure(ctx, actor, { desde: `${month}-01`, hasta: last })) } };
  });
}

async function measure(ctx: ServiceContext, actor: Actor, query: IndicatorsQuery) {
  requireRole(actor, 'revisor');
  const at = now(ctx);
  const today = isoDate(at);
  const hasta = query.hasta ?? today;
  const desde = query.desde ?? addDays(weekOf(hasta), -7 * (DEFAULT_WEEKS - 1));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(desde) || !/^\d{4}-\d{2}-\d{2}$/.test(hasta) || desde > hasta) {
    throw new KbError('INVALID_ARGUMENT', 'El rango va como desde y hasta en AAAA-MM-DD, y desde no pasa de hasta');
  }
  const project = query.project?.toUpperCase();
  if (project && !canAccessProject(actor, project)) throw new KbError('FORBIDDEN', `Sin acceso al proyecto ${project}`);
  const admin = hasRole(actor.role, 'admin');
  const inScope = (code: string | undefined) => (project ? code === project : canAccessProject(actor, code));

  const entries = ctx.deps.index.all().filter((entry) => inScope(entry.projectCode));
  const knowledge = entries.filter((entry) => KNOWLEDGE.includes(entry.type) && !INACTIVE_STATES.has(String(entry.frontmatter['estado'])));
  // The map of the database in use (SC-2026-030): how much of it someone described.
  const tables = entries.filter((entry) => entry.type === 'tabla' && !INACTIVE_STATES.has(String(entry.frontmatter['estado'])));
  const days = (await ctx.usage.days()).filter((day) => day.dia >= desde && day.dia <= hasta);
  const reports = (await ctx.usage.reports()).filter((report) => inScope(projectCodeFromId(report.id)));
  const verdicts = (await verdictLines(ctx, desde, hasta)).filter((line) => inScope(projectCodeFromId(line.ids[0] ?? '')));

  const semanas = [];
  for (let semana = weekOf(desde); semana <= hasta; semana = addDays(semana, 7)) {
    const end = addDays(semana, 7);
    const within = (day: string) => day >= semana && day < end && day >= desde && day <= hasta;
    const written = knowledge.filter((entry) => within(createdOn(entry)));
    const used = days.filter((day) => within(day.dia));
    const given = verdicts.filter((line) => within(line.ts.slice(0, 10)));
    const byReviewer = new Map<string, number[]>();
    for (const line of given) byReviewer.set(line.user, [...(byReviewer.get(line.user) ?? []), Date.parse(line.ts)]);
    const gaps = new Map<string, number | undefined>();
    for (const [reviewer, times] of byReviewer) {
      const sorted = times.sort((a, b) => a - b);
      gaps.set(reviewer, median(sorted.slice(1).map((time, index) => (time - (sorted[index] ?? time)) / 1000)));
    }
    const rushed = [...gaps.values()].some((gap) => gap !== undefined && gap < RUSHED_SECONDS);
    const graphsByPerson = Object.fromEntries(used.filter((day) => day.consultas_grafos).map((day) => [day.usuario, day.consultas_grafos]));
    const reported = reports.filter((report) => within(report.en.slice(0, 10)));
    semanas.push({
      semana,
      adopcion: {
        escribieron: new Set(written.map((entry) => userOf(entry.frontmatter['creado_por']))).size,
        leyeron: new Set(used.filter((day) => day.lecturas || day.busquedas || day.consultas_grafos).map((day) => day.usuario)).size,
        entradas_conocimiento: written.length,
      },
      curacion: {
        veredictos: given.length,
        devueltas: given.filter((line) => line.veredicto === 'devuelta').length,
        segundos_entre_veredictos: median([...gaps.values()].filter((gap): gap is number => gap !== undefined)) ?? null,
        apurado: rushed,
        ...(admin
          ? {
              por_revisor: Object.fromEntries(
                [...byReviewer].map(([reviewer, times]) => [reviewer, { veredictos: times.length, segundos_entre_veredictos: gaps.get(reviewer) ?? null }]),
              ),
            }
          : {}),
      },
      uso: {
        busquedas: used.reduce((sum, day) => sum + day.busquedas, 0),
        lecturas: used.reduce((sum, day) => sum + day.lecturas, 0),
        consultas_grafos: used.reduce((sum, day) => sum + day.consultas_grafos, 0),
        reportes: Object.fromEntries(REPORT_RESULTS.map((result) => [result, reported.filter((report) => report.resultado === result).length])),
        ...(admin ? { consultas_grafos_por_persona: graphsByPerson } : {}),
      },
    });
  }

  // As of today: what the base is.
  const scope = { projects: project ? new Set([project]) : actor.projects };
  const queue = await pendingCounts(ctx, scope);
  const waiting = ctx.deps.index
    .list({ projects: scope.projects, types: [...KNOWLEDGE_TYPES], verification: 'pendiente', activeOnly: true })
    .map((entry) => waitingDays(entry, at));
  const verified = knowledge.filter((entry) => confidenceOf(entry) === 'verificada');
  const resolved = knowledge.filter((entry) => isResolvedChange(entry.frontmatter));
  const reads = await ctx.usage.allReads();
  const read = knowledge.filter((entry) => reads[entry.id]);
  const modules = entries.filter((entry) => entry.type === 'modulo');
  const covered = new Set(
    knowledge.flatMap((entry) => [
      ...(entry.moduleId ? [entry.moduleId] : []),
      ...(Array.isArray(entry.frontmatter['afecta']) ? (entry.frontmatter['afecta'] as unknown[]).map((link) => linkTarget(link) ?? '') : []),
    ]),
  );
  const activity = await ctx.kitActivity.all();
  const people = ctx.deps.users.list().filter((user) => user.active && !user.service);
  const withKit = people.filter((user) => {
    const kit = activity.get(user.user)?.kit;
    return kit !== undefined && compareVersions(kit, KIT_VERSION) >= 0;
  });

  return {
    desde,
    hasta,
    ...(project ? { proyecto: project } : {}),
    semanas,
    actual: {
      adopcion: { personas: people.length, con_kit_al_dia: withKit.length, kit: KIT_VERSION },
      curacion: {
        cola_conocimiento: queue.conocimiento,
        cola_catalogo: queue.catalogo,
        antiguedad_mediana_dias: median(waiting) ?? null,
        antiguedad_maxima_dias: waiting.length ? Math.max(...waiting) : null,
        // What was assigned and went overdue (SC-2026-052), of the projects measured.
        vencidos: await overdueCount(ctx, actor, project),
      },
      confianza: {
        conocimiento: knowledge.length,
        verificadas: verified.length,
        porcentaje_verificado: knowledge.length ? Math.round((verified.length / knowledge.length) * 100) : null,
        verificadas_por_su_autor: knowledge.filter(
          (entry) =>
            entry.frontmatter['verificacion'] === 'verificado' && userOf(entry.frontmatter['verificado_por']) === userOf(entry.frontmatter['creado_por']),
        ).length,
        // SC-2026-020: of the changes declared resolved, how many have their commits found on their branch.
        resueltos_con_evidencia_comprobada: {
          comprobados: resolved.filter((entry) => evidenceOf(ctx, entry)?.estado === 'comprobada').length,
          resueltos: resolved.length,
        },
      },
      uso: {
        leidas_alguna_vez: read.length,
        nunca_leidas: knowledge.length - read.length,
        mas_leidas: read
          .map((entry) => ({ id: entry.id, titulo: entry.title, lecturas: reads[entry.id]?.lecturas ?? 0 }))
          .sort((a, b) => b.lecturas - a.lecturas || a.id.localeCompare(b.id))
          .slice(0, 20),
      },
      cobertura: {
        modulos: modules.length,
        modulos_con_conocimiento: modules.filter((module) => covered.has(module.id)).length,
        tablas_con_descripcion: { descritas: tables.filter((table) => isDescribed(table.body)).length, tablas: tables.length },
      },
    },
  };
}
