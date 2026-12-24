// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { Textarea } from '../components/atoms/Textarea.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { DeletedEntriesTable } from '../components/organisms/DeletedEntriesTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { shortSha } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { projectOptions } from '../core/options.js';
import { hasRole } from '../core/roles.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useFocusLater } from '../hooks/useFocusLater.js';
import { useSession } from '../hooks/useSession.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/types.js').DeletedEntry} DeletedEntry
 * @typedef {import('../core/types.js').DeletedList} DeletedList
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 */

/** Commits that removed entries, per page. */
const PAGE = 20;
const MAX_REASON = 500;

/**
 * The papelera (SC-2026-027): what was removed from the vault, newest first, with who removed it, when and why. A
 * reviewer sees it; the administrator brings an entry back as it was before its removal (a document, with its file).
 * @param {{ params?: Record<string, string> }} props
 */
export function DeletedEntriesPage({ params = {} }) {
  const session = useSession();
  const admin = hasRole(session?.user.role ?? '', 'admin');
  const [project, setProject] = useState(params['proyecto'] ?? '');
  const [older, setOlder] = useState({ key: '', rows: /** @type {DeletedEntry[]} */ ([]), next: /** @type {string | undefined} */ (undefined) });
  const [restoring, setRestoring] = useState(/** @type {DeletedEntry | null} */ (null));
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const focusLater = useFocusLater();
  /** @type {import('../hooks/useApi.js').ApiState<ProjectSummary[]>} */
  const projects = useApi('/projects');
  const path = `/entries/deleted?${new URLSearchParams({ limit: String(PAGE), ...(project ? { project } : {}) })}`;
  /** @type {import('../hooks/useApi.js').ApiState<DeletedList>} */
  const first = useApi(path);
  const key = `${path}@${first.data?.results[0]?.commit ?? ''}`;
  const pages = older.key === key ? older : { key, rows: [], next: first.data?.next_cursor };

  const more = useAction(async () => {
    if (!pages.next) return;
    const page = /** @type {DeletedList} */ (await api.get(`${path}&cursor=${pages.next}`));
    setOlder({ key, rows: [...pages.rows, ...page.results], next: page.next_cursor });
  });
  const restore = useAction(async (/** @type {DeletedEntry} */ row) => {
    const result = /** @type {{ commit?: string }} */ (await api.post(`/entries/${row.id}/restore`, { motivo: reason.trim() }));
    showToast({ kind: 'ok', title: `${row.id} restaurada`, detail: `Commit ${shortSha(result.commit ?? '')}` });
    setOlder({ key: '', rows: [], next: undefined });
    first.reload();
  });
  const openRestore = (/** @type {DeletedEntry} */ row) => {
    setReason('');
    setReasonError('');
    setRestoring(row);
  };
  // The dialog closes also when the action fails, so its notice is not left behind the dialog.
  const confirmRestore = async () => {
    if (!restoring) return;
    const text = reason.trim();
    if (text.length < 5 || text.length > MAX_REASON) {
      setReasonError(`Explique el motivo en 5 a ${MAX_REASON} caracteres: queda en el historial.`);
      focusLater('eliminada-motivo');
      return;
    }
    await restore.run(restoring);
    setRestoring(null);
  };

  const rows = first.data ? [...first.data.results, ...pages.rows] : [];
  return html`<${PageTemplate} title="Entradas eliminadas">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Lo que se eliminó de la base, de lo más reciente a lo más antiguo, con quién lo eliminó, cuándo y el motivo de la propuesta que lo hizo. ${
        admin ? 'Restaurar devuelve la entrada como estaba antes de eliminarse; un documento vuelve con su archivo.' : 'Restaurar lo hace el administrador.'
      }
    </p>
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${Field} id="eliminadas-proyecto" label="Proyecto">
        <${Select} id="eliminadas-proyecto" value=${project} onChange=${setProject} options=${projectOptions(projects.data, 'Todos')} />
      <//>
    </div>
    ${first.error ? html`<${ErrorBanner} ...${first.error} onRetry=${first.reload} />` : null}
    ${first.data ? html`<${DeletedEntriesTable} rows=${rows} onRestore=${admin ? openRestore : undefined} />` : first.loading ? html`<${Spinner} label="Cargando lo eliminado" />` : null}
    ${pages.next ? html`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Button} variant="secondary" busy=${more.busy} onClick=${() => more.run()}>Ver más<//></div>` : null}
    <${ConfirmDialog}
      id="restaurar-eliminada"
      open=${restoring !== null}
      title=${restoring ? `¿Restaurar ${restoring.id}?` : ''}
      description="Vuelve como estaba antes de eliminarse, en su lugar de siempre. Es un cambio nuevo: el historial conserva todo."
      confirmLabel="Restaurar"
      busy=${restore.busy}
      onConfirm=${confirmRestore}
      onCancel=${() => setRestoring(null)}
    >
      <${Field} id="eliminada-motivo" label="Motivo" error=${reasonError}>
        <${Textarea}
          id="eliminada-motivo"
          value=${reason}
          onInput=${(/** @type {string} */ value) => {
            setReason(value);
            setReasonError('');
          }}
          rows=${3}
          maxLength=${MAX_REASON}
          invalid=${Boolean(reasonError)}
          describedBy=${reasonError ? 'eliminada-motivo-error' : undefined}
          required
        />
      <//>
    <//>
  <//>`;
}
