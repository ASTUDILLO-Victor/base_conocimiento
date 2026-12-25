import { INACTIVE_STATES, type Entry, type EntryType } from './types.ts';
import { confidenceOf } from './verification.ts';

/**
 * When a verified entry is reviewed again (SC-2026-035): knowledge, decisions and architecture describe how things
 * are, and that can stop being true; 180 days after its verdict a reviewer says whether it still holds. A fix or a
 * functionality is history: it never comes due. The date is computed from `fecha_verificacion`, never stored, so a
 * new verdict («Sigue vigente», with its note) moves it.
 */

export const REVIEW_DAYS = 180;
export const REVIEWED_TYPES: readonly EntryType[] = ['conocimiento', 'decision', 'arquitectura'];

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** `day` plus `days`, both calendar dates (`YYYY-MM-DD`); undefined when `day` is not one. */
export function addDays(day: string, days: number): string | undefined {
  const match = DAY.exec(day);
  if (!match) return undefined;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days));
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
}

/**
 * The day a verified entry is reviewed again, or undefined when it never is: another type, not verified by a person
 * (pending, returned, accepted with its catalog group), retired or archived, or without a date of verification. `days`
 * after the verdict: since SC-2026-062 the service gives them by the criticality of the project; 180 without it.
 */
export function reviewDate(entry: Pick<Entry, 'type' | 'frontmatter'>, days: number = REVIEW_DAYS): string | undefined {
  if (!REVIEWED_TYPES.includes(entry.type)) return undefined;
  if (confidenceOf(entry) !== 'verificada') return undefined;
  if (INACTIVE_STATES.has(String(entry.frontmatter['estado']))) return undefined;
  const verified = entry.frontmatter['fecha_verificacion'];
  return typeof verified === 'string' ? addDays(verified, days) : undefined;
}

/** Whether the entry is due for review on `today` (`YYYY-MM-DD`): its day came. */
export function reviewDue(entry: Pick<Entry, 'type' | 'frontmatter'>, today: string, days: number = REVIEW_DAYS): boolean {
  const due = reviewDate(entry, days);
  return due !== undefined && due <= today;
}

/**
 * Whether a document is due to be reviewed again on `today` (SC-2026-049): its `revisar_el` came and it is still offered
 * (not retired nor archived). Who keeps it up to date reviews it and sets the next day, or uploads a new version.
 */
export function documentReviewDue(entry: Pick<Entry, 'type' | 'frontmatter'>, today: string): boolean {
  if (entry.type !== 'documento' || INACTIVE_STATES.has(String(entry.frontmatter['estado']))) return false;
  const day = entry.frontmatter['revisar_el'];
  return typeof day === 'string' && DAY.test(day) && day <= today;
}
