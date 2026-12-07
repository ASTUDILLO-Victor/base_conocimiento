// @ts-check
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { BackupBox } from '../components/organisms/BackupBox.js';
import { api } from '../core/api.js';
import { BACKUP_REFRESH_MS, scheduleBody, scheduleProblems } from '../core/backups.js';
import { html, useState } from '../core/html.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useAutoRefresh } from '../hooks/useAutoRefresh.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';

/** @typedef {import('../core/backups.js').BackupsView} BackupsView */

/**
 * Sistema → Servidor → Respaldo (SC-2026-025): reads the backups, asks again every few seconds while one runs, and
 * sends «Respaldar ahora», «Probar la restauración» and «Programar». The first and the last ask for the session
 * confirmed with the second factor; the panel asks for the code by itself.
 */
export function ServerBackupTab() {
  /** @type {import('../hooks/useApi.js').ApiState<BackupsView>} */
  const backups = useApi('/backups');
  const view = backups.data;
  const [hour, setHour] = useState(/** @type {string | null} */ (null));
  const [kept, setKept] = useState(/** @type {string | null} */ (null));
  const [problems, setProblems] = useState(/** @type {{ hora?: string, conservar?: string }} */ ({}));
  useAutoRefresh(Boolean(view?.en_curso), backups.reload, BACKUP_REFRESH_MS);

  const shownHour = hour ?? view?.programacion.hora ?? '';
  const shownKept = kept ?? String(view?.programacion.conservar ?? '');
  const start = useAction(async () => {
    await api.post('/backups');
    showToast({ kind: 'ok', title: 'Respaldo en curso', detail: 'Aparece en la lista cuando termina.' });
    backups.reload();
  });
  const test = useAction(async (/** @type {string} */ id) => {
    await api.post(`/backups/${encodeURIComponent(id)}/test`);
    showToast({ kind: 'ok', title: 'Prueba de restauración en curso', detail: 'El resultado aparece en la fila del respaldo.' });
    backups.reload();
  });
  const schedule = useSubmit(async () => {
    await api.put('/backups/schedule', scheduleBody(shownHour, shownKept));
    setHour(null);
    setKept(null);
    showToast({ kind: 'ok', title: 'Programación guardada', detail: 'El servidor la usa desde ahora.' });
    backups.reload();
  });
  const send = () => {
    const found = scheduleProblems(shownHour, shownKept);
    setProblems(found);
    if (!found.hora && !found.conservar) void schedule.submit();
  };
  const failure = schedule.failure;
  const errors = {
    hora: problems.hora ?? failure?.fields['backup.time'],
    conservar: problems.conservar ?? failure?.fields['backup.keep'] ?? (failure && !failure.fields['backup.time'] ? failure.error.detail : undefined),
  };

  if (backups.error && !view) return html`<${ErrorBanner} ...${backups.error} onRetry=${backups.reload} />`;
  if (!view) return html`<${Spinner} label="Cargando los respaldos" />`;
  return html`<${BackupBox}
    view=${view}
    hour=${shownHour}
    kept=${shownKept}
    errors=${errors}
    busy=${{ start: start.busy, schedule: schedule.busy, test: test.busy }}
    onHour=${(/** @type {string} */ value) => {
      setHour(value);
      setProblems((current) => ({ ...current, hora: undefined }));
    }}
    onKept=${(/** @type {string} */ value) => {
      setKept(value);
      setProblems((current) => ({ ...current, conservar: undefined }));
    }}
    onSchedule=${send}
    onStart=${() => void start.run()}
    onTest=${(/** @type {string} */ id) => void test.run(id)}
  />`;
}
