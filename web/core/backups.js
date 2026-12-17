// @ts-check
import { formatBytes } from './documents.js';
import { formatDateTime } from './format.js';

/**
 * What the panel needs for Sistema → Servidor → Respaldo (SC-2026-025): how a backup and the test of its restore read,
 * what is wrong with a schedule before sending it, and when a backup can be tested.
 */

/**
 * @typedef {{
 *   en: string,
 *   resultado: 'ok' | 'fallo',
 *   notas?: number,
 *   commits?: number,
 *   problemas: string[],
 *   hallazgos?: string[],
 *   avisos?: string[],
 *   por: string,
 * }} BackupTestView The test of a restore.
 * @typedef {{
 *   id: string,
 *   en: string,
 *   origen: 'programado' | 'pedido',
 *   por: string,
 *   resultado: 'ok' | 'fallo',
 *   motivo?: string,
 *   carpeta?: string,
 *   tamano?: number,
 *   duracion_s: number,
 *   avisos?: string[],
 *   prueba?: BackupTestView,
 * }} BackupRecordView One backup.
 * @typedef {{
 *   programacion: { hora: string | null, conservar: number },
 *   destino: string,
 *   aviso_destino?: string,
 *   clave_cargada: boolean,
 *   clave_corta: boolean,
 *   descifrador_sha256: string,
 *   en_curso?: { tipo: 'respaldo' | 'prueba', desde: string, id?: string },
 *   respaldos: BackupRecordView[],
 * }} BackupsView What `GET /backups` answers.
 */

/** How often the page asks again while a backup or a test runs. */
export const BACKUP_REFRESH_MS = 5000;

/** The schedule as a line: the hour and how many are kept. @param {BackupsView['programacion']} schedule */
export function scheduleText(schedule) {
  const kept = `conserva los ${schedule.conservar} más nuevos`;
  return schedule.hora ? `Todos los días a las ${schedule.hora}; ${kept}` : `Sin programar: el servidor no respalda solo (${kept})`;
}

/**
 * What is wrong with the fields of the schedule before sending them, field by field. An empty hour is valid: it stops
 * the daily backup.
 * @param {string} hour
 * @param {string} kept
 * @returns {{ hora?: string, conservar?: string }}
 */
export function scheduleProblems(hour, kept) {
  /** @type {{ hora?: string, conservar?: string }} */
  const problems = {};
  if (hour.trim() && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(hour.trim())) problems.hora = 'Una hora HH:MM, como 13:00.';
  const count = Number(kept);
  if (!/^\d+$/.test(kept.trim()) || count < 1 || count > 365) problems.conservar = 'Un número de 1 a 365.';
  return problems;
}

/** What the server takes for the schedule. @param {string} hour @param {string} kept */
export function scheduleBody(hour, kept) {
  return { hora: hour.trim() || null, conservar: Number(kept) };
}

/** How the result of a backup reads. @param {BackupRecordView} record */
export function backupResultText(record) {
  if (record.resultado === 'fallo') return `Falló: ${record.motivo ?? 'sin motivo'}`;
  return record.avisos?.length ? `Correcto, con avisos: ${record.avisos.join('; ')}` : 'Correcto';
}

/** How the test of the restore of a backup reads. @param {BackupTestView | undefined} test */
export function testText(test) {
  if (!test) return 'Sin probar';
  if (test.resultado === 'fallo') return `Falló el ${formatDateTime(test.en)}: ${test.problemas.join('; ')}`;
  const found = test.hallazgos?.length ? `; el vault trae ${test.hallazgos.join(', ')} (como en Salud)` : '';
  const unchecked = test.avisos?.length ? `; ${test.avisos.join('; ')}` : '';
  return `Correcta el ${formatDateTime(test.en)}: ${test.notas ?? 0} notas, ${test.commits ?? 0} commits${found}${unchecked}`;
}

/** Whether a backup can be made now: with a passphrase long enough, while nothing else runs (SC-2026-040). @param {BackupsView} view */
export function canBackUp(view) {
  return view.clave_cargada && !view.clave_corta && !view.en_curso;
}

/** How the encryption reads: always, unless the passphrase is missing or too short. @param {BackupsView} view */
export function cipherText(view) {
  if (!view.clave_cargada) return 'Falta la clave: no se respalda';
  if (view.clave_corta) return 'La clave es demasiado corta: no se respalda';
  return 'Siempre, con la clave del respaldo';
}

/** The size of a backup, before encrypting. @param {BackupRecordView} record */
export function sizeText(record) {
  return record.tamano === undefined ? '—' : formatBytes(record.tamano);
}

/** Whether the restore of a backup can be tested now: a good one, with the passphrase, while nothing else runs. @param {BackupsView} view @param {BackupRecordView} record */
export function canTest(view, record) {
  return record.resultado === 'ok' && view.clave_cargada && !view.en_curso;
}
