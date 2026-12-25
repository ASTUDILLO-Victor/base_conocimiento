import { hasRole, type Actor } from '../access/roles.ts';
import { EVIDENCED_TYPES, isResolvedChange, missingEvidence } from '../knowledge/evidence.ts';
import { linkTarget } from '../knowledge/note.ts';
import { type Entry, INACTIVE_STATES } from '../knowledge/types.ts';
import { now, requireRole, type ServiceContext } from './context.ts';
import { evidenceOf } from './evidence-check.ts';
import { integrationOf } from './integration.ts';
import { trackOperation } from './tracking.ts';

/**
 * «Mi trabajo» (SC-2026-045): what each person has open in the cycle, and whether the agent stops them before they take
 * something new. A change is of whoever registered it (recommendation 2), to whom a reviewer returns it today. The server
 * says it; it never refuses a write because of it: what stops is the agent (SC-2026-046).
 */

export interface WorkItem {
  id: string;
  titulo: string;
  proyecto: string;
  /** Since when it is in that list (a day). */
  desde: string;
  dias: number;
  detalle?: string;
}

export interface Work {
  frenado: boolean;
  motivos: string[];
  tope: number;
  devueltas: WorkItem[];
  sin_evidencia: WorkItem[];
  sin_integrar: WorkItem[];
  esperando_qa: WorkItem[];
}

const DAY_MS = 86_400_000;

/** Who registered a change: its `creado_por`, without `USR-`. */
export function ownerOf(entry: Entry): string | undefined {
  return linkTarget(entry.frontmatter['creado_por'])?.replace(/^USR-/, '');
}

function day(value: unknown, fallback: string): string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : fallback.slice(0, 10);
}

function item(entry: Entry, since: string, at: number, detalle?: string): WorkItem {
  return {
    id: entry.id,
    titulo: entry.title,
    proyecto: entry.projectCode ?? '',
    desde: since,
    dias: Math.max(0, Math.floor((at - Date.parse(`${since}T00:00:00Z`)) / DAY_MS)),
    ...(detalle ? { detalle } : {}),
  };
}

/**
 * The open work of the changes given, all of one person: what QA returned, what is resolved without its commits on its
 * branch, what was verified more than the days of grace ago and did not reach the main branch, and what waits for QA.
 */
export function workOf(ctx: ServiceContext, changes: readonly Entry[]): Work {
  const at = now(ctx);
  const time = at.getTime();
  const today = at.toISOString().slice(0, 10);
  const { maxWaitingQa: tope, integrationGraceDays: grace } = ctx.deps.config.workflow;
  const work: Work = { frenado: false, motivos: [], tope, devueltas: [], sin_evidencia: [], sin_integrar: [], esperando_qa: [] };
  for (const entry of changes) {
    if (!EVIDENCED_TYPES.has(entry.type) || INACTIVE_STATES.has(String(entry.frontmatter['estado']))) continue;
    const verdict = entry.frontmatter['verificacion'];
    const updated = entry.updated ?? today;
    if (verdict === 'devuelta') {
      const note = entry.frontmatter['nota_verificacion'];
      work.devueltas.push(item(entry, day(entry.frontmatter['fecha_verificacion'], updated), time, typeof note === 'string' ? note : undefined));
      continue;
    }
    if (!isResolvedChange(entry.frontmatter)) continue;
    const resolved = day(entry.frontmatter['fecha_resolucion'], updated);
    if (verdict === 'verificado') {
      const integration = integrationOf(ctx, entry);
      const verified = day(entry.frontmatter['fecha_verificacion'], updated);
      const late = time - Date.parse(`${verified}T00:00:00Z`) > grace * DAY_MS;
      if (integration?.estado === 'pendiente' && late) {
        work.sin_integrar.push(item(entry, verified, time, `faltan en la rama principal: ${(integration.faltan ?? []).join(', ')}`));
      }
      continue;
    }
    if (verdict !== 'pendiente') continue;
    const missing = missingEvidence(entry.frontmatter);
    const evidence = evidenceOf(ctx, entry);
    if (missing.length) {
      work.sin_evidencia.push(item(entry, resolved, time, `le falta ${missing.join(', ')}`));
    } else if (evidence?.estado === 'no-encontrada') {
      work.sin_evidencia.push(item(entry, resolved, time, `no están en su rama: ${(evidence.faltan ?? []).join(', ')}`));
    } else {
      work.esperando_qa.push(item(entry, resolved, time));
    }
  }
  for (const list of [work.devueltas, work.sin_evidencia, work.sin_integrar, work.esperando_qa])
    list.sort((a, b) => b.dias - a.dias || a.id.localeCompare(b.id));
  work.motivos = reasons(work);
  work.frenado = work.motivos.length > 0;
  return work;
}

/** Why a person is stopped, in words, with what to do about each list. Empty when nothing stops them. */
function reasons(work: Work): string[] {
  const named = (items: WorkItem[]) => items.map((one) => one.id).join(', ');
  const out: string[] = [];
  if (work.devueltas.length) {
    out.push(
      `QA le devolvió ${work.devueltas.length} cambio(s) (${named(work.devueltas)}): corríjalos según la nota del revisor y vuelva a subirlos antes de empezar otro.`,
    );
  }
  if (work.sin_evidencia.length) {
    out.push(
      `${work.sin_evidencia.length} cambio(s) resueltos sin sus commits en la rama (${named(work.sin_evidencia)}): suba los commits o corrija el repositorio, la rama y los commits de la entrada.`,
    );
  }
  if (work.sin_integrar.length) {
    out.push(
      `${work.sin_integrar.length} cambio(s) verificados que no llegaron a la rama principal (${named(work.sin_integrar)}): intégrelos y compruebe que quedaron en GitLab.`,
    );
  }
  if (work.esperando_qa.length > work.tope) {
    out.push(
      work.tope === 0
        ? `${work.esperando_qa.length} cambio(s) esperan a QA (${named(work.esperando_qa)}): espere su veredicto antes de empezar otro.`
        : `${work.esperando_qa.length} cambios esperan a QA y el tope es ${work.tope} (${named(work.esperando_qa)}): pida a QA que los verifique antes de empezar otro.`,
    );
  }
  return out;
}

/** The changes registered by `user` in the projects given. */
function changesOf(ctx: ServiceContext, user: string, projects: Actor['projects']): Entry[] {
  return ctx.deps.index.list({ projects, types: ['fix', 'funcionalidad'] }).filter((entry) => ownerOf(entry) === user);
}

/** What the actor has open (SC-2026-045): `get_my_work`, every role, only its own. */
export function myWork(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'get_my_work', 'read', async () => ({ value: workOf(ctx, changesOf(ctx, actor.user, actor.projects)) }));
}

/** Whether the actor is stopped and why: what `get_project` adds for `/kb:contexto`. */
export function myWorkSummary(ctx: ServiceContext, actor: Actor): { frenado: boolean; motivos: string[] } {
  const work = workOf(ctx, changesOf(ctx, actor.user, actor.projects));
  return { frenado: work.frenado, motivos: work.motivos };
}

/** A person of «Seguimiento»: their open work within the projects of who looks. */
export interface TeamRow extends Work {
  usuario: string;
  nombre?: string;
}

/**
 * «Seguimiento» (SC-2026-045, a reviewer): a row per person with their open work, only of the changes of the projects
 * the reviewer reaches; `proyecto` narrows to one, `usuario` to one person. People with nothing open are left out.
 */
export function teamWork(ctx: ServiceContext, actor: Actor, input: { proyecto?: string | undefined; usuario?: string | undefined }) {
  return trackOperation(ctx, actor, 'seguimiento', 'read', async () => {
    requireRole(actor, 'revisor');
    const changes = ctx.deps.index.list({
      projects: actor.projects,
      ...(input.proyecto ? { project: input.proyecto } : {}),
      types: ['fix', 'funcionalidad'],
    });
    const byOwner = new Map<string, Entry[]>();
    for (const entry of changes) {
      const owner = ownerOf(entry);
      if (!owner || (input.usuario && owner !== input.usuario)) continue;
      byOwner.set(owner, [...(byOwner.get(owner) ?? []), entry]);
    }
    const rows: TeamRow[] = [];
    const names = new Map(ctx.deps.users.list().map((one) => [one.user, one.name]));
    for (const [usuario, own] of byOwner) {
      const work = workOf(ctx, own);
      const open = work.devueltas.length + work.sin_evidencia.length + work.sin_integrar.length + work.esperando_qa.length;
      if (!open) continue;
      const name = names.get(usuario);
      rows.push({ usuario, ...(name ? { nombre: name } : {}), ...work });
    }
    rows.sort((a, b) => Number(b.frenado) - Number(a.frenado) || b.esperando_qa.length - a.esperando_qa.length || a.usuario.localeCompare(b.usuario));
    return { value: { personas: rows, tope: ctx.deps.config.workflow.maxWaitingQa } };
  });
}

/** How many people are stopped and how many verified changes did not reach the main branch: what Inicio shows. */
export function workCounts(ctx: ServiceContext, actor: Pick<Actor, 'projects' | 'role'>): { personas_frenadas: number; sin_integrar: number } {
  if (!hasRole(actor.role, 'revisor')) return { personas_frenadas: 0, sin_integrar: 0 };
  const byOwner = new Map<string, Entry[]>();
  for (const entry of ctx.deps.index.list({ projects: actor.projects, types: ['fix', 'funcionalidad'] })) {
    const owner = ownerOf(entry);
    if (owner) byOwner.set(owner, [...(byOwner.get(owner) ?? []), entry]);
  }
  let stopped = 0;
  let unmerged = 0;
  for (const own of byOwner.values()) {
    const work = workOf(ctx, own);
    if (work.frenado) stopped++;
    unmerged += work.sin_integrar.length;
  }
  return { personas_frenadas: stopped, sin_integrar: unmerged };
}
