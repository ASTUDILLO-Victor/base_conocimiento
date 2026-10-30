// @ts-check

const DATE = new Intl.DateTimeFormat('es', { dateStyle: 'medium' });
const DATE_TIME = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' });

/** @param {string | undefined} iso */
export function formatDate(iso) {
  return iso ? DATE.format(new Date(iso)) : '—';
}

/** @param {string | undefined} iso */
export function formatDateTime(iso) {
  return iso ? DATE_TIME.format(new Date(iso)) : '—';
}
