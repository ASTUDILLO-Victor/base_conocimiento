// @ts-check
import { ALERT_RULE_LABELS, alertLink, alertsPath, alertWho, seenProblem } from '../../core/alerts.js';
import { api } from '../../core/api.js';
import { formatDateTime } from '../../core/format.js';
import { html, useState } from '../../core/html.js';
import { useAction } from '../../hooks/useAction.js';
import { useApi } from '../../hooks/useApi.js';
import { showToast } from '../../hooks/useToast.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { Checkbox } from '../atoms/Checkbox.js';
import { Link } from '../atoms/Link.js';
import { Spinner } from '../atoms/Spinner.js';
import { Textarea } from '../atoms/Textarea.js';
import { ConfirmDialog } from '../molecules/ConfirmDialog.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/alerts.js').UsageAlert} UsageAlert */

/**
 * Auditoría → Alertas (SC-2026-056): what the check of every hour found (a mass download or read, a write or a download
 * out of the usual hours, repeated failures), with who, from where, when and its lines of the audit trail. An alert only
 * informs; «Marcar vista» asks for a note of what was looked at or done, and the audit trail keeps it.
 */
export function AuditAlerts() {
  const [withSeen, setWithSeen] = useState(false);
  /** @type {import('../../hooks/useApi.js').ApiState<{ alertas: UsageAlert[], sin_ver: number }>} */
  const list = useApi(alertsPath(withSeen));
  const [marking, setMarking] = useState(/** @type {UsageAlert | null} */ (null));
  const [note, setNote] = useState('');
  const [problem, setProblem] = useState(/** @type {string | undefined} */ (undefined));
  const mark = useAction(async () => {
    if (!marking) return;
    const why = seenProblem(note);
    if (why) {
      setProblem(why);
      return;
    }
    await api.post(`/audit/alerts/${marking.id}/vista`, { nota: note.trim() });
    showToast({ kind: 'ok', title: 'Alerta marcada como vista', detail: ALERT_RULE_LABELS[marking.regla] ?? marking.regla });
    setMarking(null);
    setNote('');
    list.reload();
  });
  /** @type {Array<import('./DataTable.js').Column<UsageAlert>>} */
  const columns = [
    {
      key: 'regla',
      label: 'Regla',
      nowrap: true,
      render: (row) => html`<${Badge} tone=${row.vista_por ? 'neutral' : 'warn'} dot=${true}>${ALERT_RULE_LABELS[row.regla] ?? row.regla}<//>`,
    },
    { key: 'quien', label: 'Quién y desde dónde', render: (row) => html`<span class="wrap-anywhere">${alertWho(row)}</span>` },
    { key: 'cuando', label: 'Cuándo', nowrap: true, sort: (row) => row.desde, render: (row) => `${formatDateTime(row.desde)} – ${formatDateTime(row.hasta)}` },
    { key: 'detalle', label: 'Qué pasó', render: (row) => html`<span class="wrap-anywhere">${row.detalle}</span>` },
    {
      key: 'lineas',
      label: 'Auditoría',
      render: (row) => {
        const to = alertLink(row);
        return to ? html`<${Link} to=${to} variant="secondary">Ver las líneas<//>` : '—';
      },
    },
    {
      key: 'vista',
      label: '',
      render: (row) =>
        row.vista_por
          ? html`<span class="text-nota text-suave">Vista por ${row.vista_por}: ${row.nota ?? ''}</span>`
          : html`<${Button}
              variant="secondary"
              onClick=${() => {
                setMarking(row);
                setNote('');
                setProblem(undefined);
              }}
              >Marcar vista<//
            >`,
    },
  ];
  return html`<section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-label="Alertas de uso">
    <p class="text-suave">
      La revisión de cada hora busca descargas o lecturas masivas, escrituras y descargas fuera del horario habitual y fallos de acceso repetidos. Una alerta
      solo informa: revocar o cerrar sesiones lo decide usted.
    </p>
    <${Checkbox} id="alertas-vistas" checked=${withSeen} onChange=${setWithSeen} label="Mostrar también las vistas" />
    ${list.error ? html`<${ErrorBanner} ...${list.error} onRetry=${list.reload} />` : null}
    ${
      list.data
        ? html`<${DataTable}
            caption="Alertas de uso"
            columns=${columns}
            rows=${list.data.alertas}
            rowKey=${(/** @type {UsageAlert} */ row) => row.id}
            empty=${withSeen ? 'No hay alertas.' : 'No hay alertas sin ver.'}
          />`
        : list.loading
          ? html`<${Spinner} label="Cargando las alertas" />`
          : null
    }
    <${ConfirmDialog}
      id="alerta-vista"
      open=${marking !== null}
      title="Marcar la alerta como vista"
      description=${marking ? `${ALERT_RULE_LABELS[marking.regla] ?? marking.regla}: ${marking.detalle}` : ''}
      confirmLabel="Marcar vista"
      busy=${mark.busy}
      onConfirm=${() => mark.run()}
      onCancel=${() => setMarking(null)}
    >
      <${Field} id="alerta-nota" label="Nota" hint="Qué miró o qué hizo: queda en la auditoría. 10 caracteres o más." error=${problem}>
        <${Textarea} id="alerta-nota" value=${note} onInput=${setNote} rows=${3} maxLength=${500} invalid=${Boolean(problem)} describedBy=${problem ? 'alerta-nota-hint alerta-nota-error' : 'alerta-nota-hint'} />
      <//>
    <//>
  </section>`;
}
