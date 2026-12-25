// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { Textarea } from '../components/atoms/Textarea.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { FileDrop } from '../components/molecules/FileDrop.js';
import { UploadStatus } from '../components/molecules/UploadStatus.js';
import { AssignDialog } from '../components/organisms/AssignDialog.js';
import { HealthFixDialog } from '../components/organisms/HealthFixDialog.js';
import { DataTable } from '../components/organisms/DataTable.js';
import { HealthReport } from '../components/organisms/HealthReport.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api, LONG_WAIT_MS } from '../core/api.js';
import { formatDay, shortSha } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { showToast } from '../hooks/useToast.js';
import { useUpload } from '../hooks/useUpload.js';
import { helpFor } from '../core/help.js';

/**
 * @typedef {import('../core/types.js').HealthData} HealthData
 * @typedef {import('../core/health.js').HealthAction} HealthAction
 * @typedef {{ commit?: string, detalle: string }} RepairResult
 */

/** Where a repair of Salud is sent (SC-2026-031). */
export const REPAIRS = '/health/repairs';

/** Where the file a document lost is sent back. @param {string} id */
export function missingFilePath(id) {
  return `${REPAIRS}/documents/${id}/archivo`;
}

/** Where the raw text of a note that does not load is read. @param {string} ruta */
export function brokenNotePath(ruta) {
  return `/health/notes?${new URLSearchParams({ ruta })}`;
}

/**
 * Salud (SC-2026-031): the report of the vault and of the server, kept by the server and made again when the vault
 * changes; «Revisar de nuevo» makes it now. Each finding has what to do about it here: a repair (confirmed first when it
 * removes or rewrites something), the file a document lost, the raw text of a note that does not load, or the entry
 * where it is fixed. «Liberar» and the raw text ask for the session confirmed with the second factor.
 */
export function HealthPage() {
  /** @type {import('../hooks/useApi.js').ApiState<HealthData>} */
  const health = useApi('/health');
  const [confirming, setConfirming] = useState(/** @type {Extract<HealthAction, { kind: 'reparar' }> | null} */ (null));
  const [missing, setMissing] = useState(/** @type {string | null} */ (null));
  // Assigning what stalled, lacks evidence or went overdue (SC-2026-052).
  const [assigning, setAssigning] = useState(/** @type {import('../components/organisms/AssignDialog.js').AssignTarget | null} */ (null));
  /** @type {import('../hooks/useApi.js').ApiState<{ semanas: WeekCount[] }>} */
  const evolution = useApi('/health/evolucion?semanas=8');
  const [editing, setEditing] = useState(/** @type {{ ruta: string, contenido: string, error: string } | null} */ (null));
  // A link, a field, the evidence, returning or discarding a change (SC-2026-044).
  const [fixing, setFixing] = useState(/** @type {import('../components/organisms/HealthFixDialog.js').HealthFix | null} */ (null));
  // A request to the server, confirmed first when it says so (SC-2026-044).
  const [asking, setAsking] = useState(/** @type {Extract<HealthAction, { kind: 'pedir' }> | null} */ (null));

  const refresh = useAction(async () => {
    await api.post('/health/refresh', {}, { timeoutMs: LONG_WAIT_MS });
    health.reload();
  });
  const done = (/** @type {RepairResult} */ result) => {
    showToast({ kind: 'ok', title: 'Reparado', detail: result.commit ? `${result.detalle} (commit ${shortSha(result.commit)}).` : `${result.detalle}.` });
    health.reload();
  };
  const repair = useAction(async (/** @type {Record<string, unknown>} */ body) => done(/** @type {RepairResult} */ (await api.post(REPAIRS, body))));
  const request = useAction(async (/** @type {Extract<HealthAction, { kind: 'pedir' }>} */ action) => {
    await api.post(action.path, action.body, { timeoutMs: LONG_WAIT_MS });
    showToast({ kind: 'ok', title: action.label, detail: action.done });
    setAsking(null);
    health.reload();
  });
  const openNote = useAction(async (/** @type {string} */ ruta) => {
    setEditing(/** @type {{ ruta: string, contenido: string, error: string }} */ (await api.get(brokenNotePath(ruta))));
  });

  const act = (/** @type {HealthAction} */ action) => {
    if (action.kind === 'reparar') {
      if (action.confirm) setConfirming(action);
      else void repair.run(action.body);
    } else if (action.kind === 'subir') setMissing(action.id);
    else if (action.kind === 'editar') void openNote.run(action.ruta);
    else if (action.kind === 'asignar') setAssigning({ ids: [action.id], project: action.id.split('-')[1] ?? '', kind: action.para, title: action.id });
    else if (action.kind === 'pedir') {
      if (action.confirm) setAsking(action);
      else void request.run(action);
    } else if (action.kind !== 'abrir') setFixing(action);
  };
  // The dialog closes also when the repair fails, so its notice is not left behind it.
  const confirm = async () => {
    if (!confirming) return;
    await repair.run(confirming.body);
    setConfirming(null);
  };

  return html`<${PageTemplate}
    help=${helpFor('/salud')}
    title="Salud del vault"
    actions=${html`<${Button} variant="secondary" busy=${refresh.busy || health.loading} onClick=${refresh.run}>Revisar de nuevo<//>`}
  >
    ${health.error ? html`<${ErrorBanner} ...${health.error} onRetry=${health.reload} />` : null}
    ${
      missing
        ? html`<${MissingFile} id=${missing} onDone=${(/** @type {RepairResult} */ result) => {
            setMissing(null);
            done(result);
          }} onCancel=${() => setMissing(null)} />`
        : null
    }
    ${
      editing
        ? html`<${BrokenNoteEditor} note=${editing} onDone=${(/** @type {RepairResult} */ result) => {
            setEditing(null);
            done(result);
          }} onCancel=${() => setEditing(null)} />`
        : null
    }
    ${health.data ? html`<${HealthReport} report=${health.data} onAction=${act} />` : health.loading ? html`<${Spinner} label="Revisando el vault" />` : null}
    ${evolution.data ? html`<${HealthWeeks} weeks=${evolution.data.semanas} />` : null}
    <${HealthFixDialog}
      fix=${fixing}
      onDone=${(/** @type {string} */ detail) => {
        setFixing(null);
        showToast({ kind: 'ok', title: 'Resuelto', detail });
        health.reload();
      }}
      onCancel=${() => setFixing(null)}
    />
    <${ConfirmDialog}
      id="salud-pedir"
      open=${asking !== null}
      title=${asking ? `¿${asking.label}?` : ''}
      description=${asking?.confirm ?? ''}
      confirmLabel=${asking?.label ?? 'Confirmar'}
      busy=${request.busy}
      onConfirm=${() => asking && request.run(asking)}
      onCancel=${() => setAsking(null)}
    />
    <${AssignDialog}
      target=${assigning}
      onDone=${() => {
        setAssigning(null);
        health.reload();
      }}
      onCancel=${() => setAssigning(null)}
    />
    <${ConfirmDialog}
      id="salud-reparar"
      open=${confirming !== null}
      title=${confirming ? `¿${confirming.label}?` : ''}
      description=${confirming?.confirm ?? ''}
      confirmLabel=${confirming?.label ?? 'Confirmar'}
      busy=${repair.busy}
      onConfirm=${confirm}
      onCancel=${() => setConfirming(null)}
    />
  <//>`;
}

/** @typedef {{ semana: string, desde: string, estancados: number | null, sin_evidencia: number | null, vencidos: number | null }} WeekCount */

/** @type {Array<import('../components/organisms/DataTable.js').Column<WeekCount>>} */
const WEEK_COLUMNS = [
  { key: 'semana', label: 'Semana del', nowrap: true, render: (week) => formatDay(week.desde) },
  { key: 'estancados', label: 'Estancados', numeric: true, render: (week) => (week.estancados ?? '—').toString() },
  { key: 'sin_evidencia', label: 'Sin evidencia', numeric: true, render: (week) => (week.sin_evidencia ?? '—').toString() },
  { key: 'vencidos', label: 'Vencidos', numeric: true, render: (week) => (week.vencidos ?? '—').toString() },
];

/**
 * How Salud closed each of the last weeks (SC-2026-052): the stalled, those without evidence and the overdue; a week
 * without a report has «—».
 * @param {{ weeks: WeekCount[] }} props
 */
function HealthWeeks({ weeks }) {
  return html`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="salud-semanas">
    <${Heading} level=${2} id="salud-semanas">Cómo cerró cada semana<//>
    <${DataTable} caption="Cómo cerró cada semana" columns=${WEEK_COLUMNS} rows=${[...weeks].reverse()} rowKey=${(/** @type {WeekCount} */ week) => week.semana} empty="Todavía no hay semanas." />
  </section>`;
}

/**
 * The file a document lost, sent back: the server takes it only if its sum is the one the note registered.
 * @param {{ id: string, onDone: (result: RepairResult) => void, onCancel: () => void }} props
 */
function MissingFile({ id, onDone, onCancel }) {
  const [file, setFile] = useState(/** @type {File | null} */ (null));
  const upload = useUpload();
  const send = async () => {
    if (!file) return;
    const result = /** @type {RepairResult | undefined} */ (await upload.send(missingFilePath(id), file));
    if (result) onDone(result);
  };
  return html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-subir">
    <${Heading} level=${2} id="salud-subir">El archivo de ${id}<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se acepta solo el archivo que registró la ficha: su huella SHA-256 tiene que ser la misma. Para otro, use «Nueva versión» en el documento.</p>
    <${FileDrop} id="salud-archivo" label="Archivo" file=${file} onChange=${setFile} disabled=${upload.busy} />
    <${UploadStatus} id="salud-progreso" progress=${upload.progress} failure=${upload.failure} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} busy=${upload.busy} disabled=${!file} onClick=${send}>Subir el archivo<//>
      <${Button} variant="secondary" onClick=${onCancel}>Cancelar<//>
    </div>
  </section>`;
}

/**
 * The raw text of a note that does not load, with why: it is written only if it loads and passes the checks of any
 * write. The one write of the panel without a form, for these notes only.
 * @param {{ note: { ruta: string, contenido: string, error: string }, onDone: (result: RepairResult) => void, onCancel: () => void }} props
 */
function BrokenNoteEditor({ note, onDone, onCancel }) {
  const [text, setText] = useState(note.contenido);
  const save = useAction(async () => {
    onDone(/** @type {RepairResult} */ (await api.post(REPAIRS, { tipo: 'nota_que_no_carga', ruta: note.ruta, contenido: text })));
  });
  return html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-nota">
    <${Heading} level=${2} id="salud-nota">Corregir <code>${note.ruta}</code><//>
    <p class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="note">No carga: ${note.error}</p>
    <${Field} id="salud-contenido" label="Texto de la nota" hint="Se guarda solo si carga y cumple las reglas del vault; pide confirmar la sesión con el código del segundo factor.">
      <${Textarea} id="salud-contenido" value=${text} onInput=${setText} rows=${18} describedBy="salud-contenido-hint" />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} busy=${save.busy} onClick=${save.run}>Guardar<//>
      <${Button} variant="secondary" onClick=${onCancel}>Cancelar<//>
    </div>
  </section>`;
}
