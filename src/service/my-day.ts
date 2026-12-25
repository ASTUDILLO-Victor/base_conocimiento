import type { Actor } from '../access/roles.ts';
import { dueReviews } from './access-review.ts';
import { assignments, openKind, overdue } from './assignments.ts';
import { requireRole, type ServiceContext, today } from './context.ts';
import { returnedToMe } from './entries.ts';
import { ownProposals } from './proposals.ts';
import { trackOperation } from './tracking.ts';

/**
 * «Mi día» (SC-2026-052), for every role: what is assigned to the person and still open (the overdue first, then by its
 * deadline), what a reviewer returned to it, and its proposals that still wait. Only its own: what is assigned to another
 * is never here.
 */
export function myDay(ctx: ServiceContext, actor: Actor, lists: { stalled: ReadonlySet<string>; withoutEvidence: ReadonlySet<string> }) {
  return trackOperation(ctx, actor, 'mi_dia', 'read', async () => {
    requireRole(actor, 'lector');
    const day = today(ctx);
    const asignado = Object.entries(await assignments(ctx))
      .filter(([, assignment]) => assignment.asignado === actor.user)
      .flatMap(([id, assignment]) => {
        const entry = ctx.deps.index.get(id);
        const kind = openKind(entry, lists.stalled, lists.withoutEvidence);
        if (!entry || !kind) return [];
        // Only what the person may read: an assignment never opens a project it does not have.
        if (actor.projects !== 'all' && (!entry.projectCode || !actor.projects.has(entry.projectCode))) return [];
        return [
          {
            id,
            titulo: entry.title,
            tipo: kind,
            proyecto: entry.projectCode ?? null,
            vence_el: assignment.vence_el,
            vencido: overdue(assignment, day),
            asignado_por: assignment.asignado_por,
            ...(assignment.motivo ? { motivo: assignment.motivo } : {}),
          },
        ];
      })
      .sort((a, b) => Number(b.vencido) - Number(a.vencido) || a.vence_el.localeCompare(b.vence_el) || a.id.localeCompare(b.id));
    const { devueltas } = await returnedToMe(ctx, actor);
    // The accesses whose review is due that the person makes (SC-2026-055).
    const accesos = await dueReviews(ctx, actor);
    const { propuestas } = await ownProposals(ctx, actor);
    return {
      value: {
        hoy: day,
        asignado,
        devueltas,
        propuestas: propuestas.filter((proposal) => proposal.estado_propuesta === 'pendiente'),
        accesos_por_revisar: accesos,
      },
    };
  });
}
