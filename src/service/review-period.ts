import { reviewDate } from '../knowledge/freshness.ts';
import type { Entry } from '../knowledge/types.ts';
import type { ServiceContext } from './context.ts';

/**
 * When verified knowledge is reviewed again (SC-2026-062): the days after its verdict depend on the criticality of its
 * project (alta, media, baja), with the days of a project without one otherwise. The day is still computed, never
 * stored (SC-2026-035): changing the criticality or the days moves it.
 */

export const CRITICALITIES = ['alta', 'media', 'baja'] as const;
export type Criticality = (typeof CRITICALITIES)[number];

/** The criticality of a project card, if it says a valid one. */
export function criticalityOf(project: Pick<Entry, 'frontmatter'> | undefined): Criticality | undefined {
  const value = project?.frontmatter['criticidad'];
  return (CRITICALITIES as readonly unknown[]).includes(value) ? (value as Criticality) : undefined;
}

/** The criticality of the project of an entry. */
export function projectCriticality(ctx: ServiceContext, projectCode: string | undefined): Criticality | undefined {
  return projectCode ? criticalityOf(ctx.deps.index.projectEntry(projectCode)) : undefined;
}

/** The days after its verdict that an entry of this project is reviewed again. */
export function reviewDaysOf(ctx: ServiceContext, entry: Pick<Entry, 'projectCode'>): number {
  const days = ctx.deps.config.verificacion.revisionDias;
  const criticality = projectCriticality(ctx, entry.projectCode);
  return criticality ? days[criticality] : days.sinCriticidad;
}

/** The day an entry is reviewed again, with the days of its project. */
export function entryReviewDate(ctx: ServiceContext, entry: Pick<Entry, 'type' | 'frontmatter' | 'projectCode'>): string | undefined {
  return reviewDate(entry, reviewDaysOf(ctx, entry));
}

/** Whether the day an entry is reviewed again came on `day`. */
export function entryReviewDue(ctx: ServiceContext, entry: Pick<Entry, 'type' | 'frontmatter' | 'projectCode'>, day: string): boolean {
  const due = entryReviewDate(ctx, entry);
  return due !== undefined && due <= day;
}
