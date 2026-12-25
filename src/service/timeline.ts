import type { Actor } from '../access/roles.ts';
import { getSection, linkTarget } from '../knowledge/note.ts';
import type { Frontmatter } from '../knowledge/types.ts';
import { entryOrThrow, parseStoredNote, requireRole, type ServiceContext } from './context.ts';
import { declaredEvidence } from './evidence-check.ts';
import { trackOperation } from './tracking.ts';
import { sameEvidence } from '../knowledge/evidence-cache.ts';

/**
 * The trace of an entry (SC-2026-045), in order: registered (who, when and in what state), each change of state, the
 * commits it declared, the evidence the server checked, each verdict with its note and its author, each correction after
 * a return, and whether it reached the main branch. Of a proposal: who proposed it and why, who decided, when and with
 * what comment, and the commit that applied it. Read from the history of its note and from what the server checked.
 */

export type TimelineKind = 'registrada' | 'estado' | 'commits' | 'evidencia' | 'veredicto' | 'correccion' | 'decision' | 'integracion';

export interface TimelineEvent {
  tipo: TimelineKind;
  /** When: the date of its commit, or of the check. */
  en: string;
  quien?: string;
  commit?: string;
  detalle: string;
  nota?: string;
}

/** How far back the history of a note is read: far more versions than any entry has. */
const MAX_VERSIONS = 200;
const STATE_FIELDS = ['estado_cambio', 'estado_decision', 'estado_propuesta', 'estado'] as const;

function user(value: unknown): string | undefined {
  return linkTarget(value)?.replace(/^USR-/, '');
}

function stateOf(frontmatter: Frontmatter): { field: string; value: string } | undefined {
  for (const field of STATE_FIELDS) {
    const value = frontmatter[field];
    if (typeof value === 'string') return { field, value };
  }
  return undefined;
}

function list(value: unknown): string {
  return Array.isArray(value) ? value.map(String).join(',') : '';
}

/** The trace of an entry or a proposal, oldest first (a reviewer). */
export function entryTimeline(ctx: ServiceContext, actor: Actor, id: string) {
  return trackOperation(ctx, actor, 'trazabilidad', 'read', async () => {
    requireRole(actor, 'revisor');
    const entry = entryOrThrow(ctx, actor, id);
    const commits = (await ctx.deps.git.log({ path: entry.path, limit: MAX_VERSIONS })).reverse();
    const events: TimelineEvent[] = [];
    let previous: { frontmatter: Frontmatter; body: string } | undefined;
    for (const commit of commits) {
      const raw = await ctx.deps.git.show(commit.sha, entry.path).catch(() => undefined);
      if (raw === undefined) continue;
      let note: { frontmatter: Frontmatter; body: string };
      try {
        note = parseStoredNote(entry.id, raw);
      } catch {
        continue;
      }
      const fm = note.frontmatter;
      const by = user(fm['actualizado_por']) ?? commit.author;
      const at = new Date(commit.date).toISOString();
      if (!previous) {
        const state = stateOf(fm);
        const motivo = entry.type === 'propuesta' ? getSection(note.body, 'Motivo')?.trim() : undefined;
        events.push({
          tipo: 'registrada',
          en: at,
          quien: user(fm['solicitante']) ?? user(fm['creado_por']) ?? commit.author,
          commit: commit.sha,
          detalle: entry.type === 'propuesta' ? 'Propuesta' : state ? `Registrada como ${state.value}` : 'Registrada',
          ...(motivo ? { nota: motivo } : {}),
        });
      } else {
        const before = previous.frontmatter;
        const was = stateOf(before);
        const now = stateOf(fm);
        if (entry.type === 'propuesta' && before['estado_propuesta'] === 'pendiente' && fm['estado_propuesta'] !== 'pendiente') {
          const resolution = getSection(note.body, 'Resolución')?.trim();
          events.push({
            tipo: 'decision',
            en: at,
            quien: user(fm['revisado_por']) ?? by,
            commit: commit.sha,
            detalle: fm['estado_propuesta'] === 'aprobada' ? 'Aprobada y aplicada en este commit' : 'Rechazada',
            ...(resolution ? { nota: resolution } : {}),
          });
        } else if (now && was?.value !== now.value) {
          events.push({ tipo: 'estado', en: at, quien: by, commit: commit.sha, detalle: `De ${was?.value ?? '—'} a ${now.value}` });
        }
        if (list(before['commits']) !== list(fm['commits']) && list(fm['commits'])) {
          events.push({ tipo: 'commits', en: at, quien: by, commit: commit.sha, detalle: `Commits declarados: ${list(fm['commits']).replaceAll(',', ', ')}` });
        }
        const verdict = fm['verificacion'];
        const verdictChanged =
          verdict !== before['verificacion'] ||
          fm['fecha_verificacion'] !== before['fecha_verificacion'] ||
          fm['nota_verificacion'] !== before['nota_verificacion'];
        if (verdictChanged && (verdict === 'verificado' || verdict === 'devuelta' || verdict === 'no-verificable') && fm['verificado_por']) {
          const note = fm['nota_verificacion'];
          events.push({
            tipo: 'veredicto',
            en: at,
            quien: user(fm['verificado_por']) ?? by,
            commit: commit.sha,
            detalle: verdict === 'verificado' ? 'Verificada' : verdict === 'devuelta' ? 'Devuelta a su autor' : 'No verificable',
            ...(typeof note === 'string' ? { nota: note } : {}),
          });
        } else if (before['verificacion'] === 'devuelta' && verdict === 'pendiente') {
          events.push({ tipo: 'correccion', en: at, quien: by, commit: commit.sha, detalle: 'Corregida tras la devolución: vuelve a esperar a QA' });
        }
      }
      previous = note;
    }
    // What the server checked, apart from the note: the evidence on its branch and, once verified, the main branch.
    const declared = declaredEvidence(entry);
    const evidence = declared ? ctx.evidence.peek(entry.id) : undefined;
    if (declared && evidence && sameEvidence(evidence, declared)) {
      const words = {
        comprobada: 'Commits comprobados en su rama',
        'no-encontrada': 'Commits que no están en su rama',
        'sin-acceso': 'Evidencia sin acceso',
      } as const;
      events.push({
        tipo: 'evidencia',
        en: evidence.comprobada_en,
        detalle: `${words[evidence.estado]} (${evidence.rama})${evidence.faltan?.length ? `: faltan ${evidence.faltan.join(', ')}` : ''}`,
        ...(evidence.motivo ? { nota: evidence.motivo } : {}),
      });
    }
    const integration = ctx.integration.peek(entry.id);
    if (integration && entry.frontmatter['verificacion'] === 'verificado') {
      const words = {
        integrada: 'Integrada a la rama principal',
        pendiente: 'Todavía no llegó a la rama principal',
        'sin-rama-principal': 'La ficha no dice su rama principal',
        'sin-acceso': 'Integración sin acceso',
      } as const;
      const equivalent = integration.equivalentes?.length
        ? `; por equivalencia: ${integration.equivalentes.map((one) => `${one.commit.slice(0, 8)} como ${one.en.slice(0, 8)}`).join(', ')}`
        : '';
      events.push({
        tipo: 'integracion',
        en: integration.comprobada_en,
        detalle: `${words[integration.estado]} (${integration.rama_principal || '—'})${integration.faltan?.length ? `: faltan ${integration.faltan.join(', ')}` : ''}${equivalent}`,
        ...(integration.motivo ? { nota: integration.motivo } : {}),
      });
    }
    events.sort((a, b) => a.en.localeCompare(b.en));
    return { value: { id: entry.id, eventos: events }, ids: [entry.id] };
  });
}
