// @ts-check
import { Button } from '../components/atoms/Button.js';
import { previewPath } from '../core/documents.js';
import { Heading } from '../components/atoms/Heading.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { Textarea } from '../components/atoms/Textarea.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { DocumentDetails } from '../components/organisms/DocumentDetails.js';
import { DocumentVersionForm } from '../components/organisms/DocumentVersionForm.js';
import { DocumentVersions } from '../components/organisms/DocumentVersions.js';
import { MAX_REASON } from '../components/organisms/FieldsForm.js';
import { PAGE_TITLE, PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { fileNameFrom, fileOfVersion, saveFile, versionPath } from '../core/documents.js';
import { ENTRY_ID } from '../core/entries.js';
import { formatDateTime, shortSha } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { hasRole } from '../core/roles.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useFocusLater } from '../hooks/useFocusLater.js';
import { useLeaveGuard } from '../hooks/useLeaveGuard.js';
import { useSession } from '../hooks/useSession.js';
import { showToast } from '../hooks/useToast.js';
import { useUpload } from '../hooks/useUpload.js';
import { LEAVE_SAVING, LEAVE_UPLOAD } from './DocumentRegisterPage.js';

/**
 * @typedef {import('../core/types.js').EntryDetail} EntryDetail
 * @typedef {import('../core/types.js').PanelConfig} PanelConfig
 * @typedef {import('../core/types.js').DocumentVersion} DocumentVersion
 * @typedef {import('../core/types.js').DocumentVersions} DocumentVersions
 * @typedef {import('../core/types.js').DocumentVersionItem} DocumentVersionItem
 * @typedef {import('../core/documents.js').VersionValues} VersionValues
 */

/**
 * One document: what describes it, its versions with the file of each one to download (every download is audited) and,
 * for the administrator, a new version that replaces the file and the way back to a previous one, file included
 * (SC-2026-029). A reviewer of its project downloads too: verifying a document means reading it. The summary and the
 * other fields are edited on its entry.
 * @param {{ params: Record<string, string> }} props
 */
export function DocumentDetailPage({ params }) {
  const id = params['id'] ?? '';
  const known = ENTRY_ID.test(id);
  const session = useSession();
  const admin = hasRole(session?.user.role ?? '', 'admin');
  /** @type {import('../hooks/useApi.js').ApiState<EntryDetail>} */
  const doc = useApi(known ? `/documents/${id}` : null);
  const [mode, setMode] = useState(/** @type {'view' | 'version'} */ ('view'));
  /** @type {import('../hooks/useApi.js').ApiState<DocumentVersions>} */
  const versions = useApi(known && mode === 'view' ? `/documents/${id}/versions` : null);
  /** @type {import('../hooks/useApi.js').ApiState<PanelConfig>} */
  const config = useApi(mode === 'version' ? '/config' : null);
  const upload = useUpload();
  const release = useLeaveGuard(upload.busy, upload.delivered ? LEAVE_SAVING : LEAVE_UPLOAD);
  const focusLater = useFocusLater();
  const [downloading, setDownloading] = useState(/** @type {string | undefined} */ (undefined));
  const [restoring, setRestoring] = useState(/** @type {DocumentVersionItem | null} */ (null));
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const data = doc.data;
  const isDocument = data?.frontmatter['tipo'] === 'documento';

  const changeMode = (/** @type {'view' | 'version'} */ next) => {
    upload.clear();
    setMode(next);
    focusLater(PAGE_TITLE);
  };
  const refresh = () => {
    doc.reload();
    versions.reload();
  };
  /** The current file, or the one of a version. */
  const download = useAction(async (/** @type {DocumentVersionItem | undefined} */ version) => {
    setDownloading(version?.commit ?? 'vigente');
    try {
      const file = await api.download(fileOfVersion(id, version?.commit));
      saveFile(file.blob, fileNameFrom(file.disposition));
      if (!file.integro) {
        showToast({
          kind: 'error',
          title: 'El archivo no coincide con el registrado',
          detail: 'Su huella SHA-256 ya no es la que se guardó al subirlo: se cambió fuera del panel. Revíselo en Salud.',
        });
      }
    } finally {
      setDownloading(undefined);
    }
  });
  const sendVersion = async (/** @type {VersionValues} */ values, /** @type {File} */ file) => {
    const result = /** @type {DocumentVersion | undefined} */ (await upload.send(versionPath(id, values, file.name), file));
    if (!result) return;
    release();
    showToast({ kind: 'ok', title: `Versión ${result.version} subida`, detail: `Commit ${shortSha(result.commit)}` });
    doc.reload();
    changeMode('view');
  };
  const abort = () => {
    upload.abort();
    showToast({ kind: 'ok', title: 'Envío cancelado', detail: 'El documento sigue con la versión que tenía.' });
  };
  const restore = useAction(async (/** @type {DocumentVersionItem} */ version) => {
    if (!data) return;
    const result = /** @type {{ commit?: string }} */ (
      await api.post(`/entries/${id}/restore`, { commit: version.commit, expected_version: data.version, motivo: reason.trim() })
    );
    showToast({
      kind: 'ok',
      title: `Volvió a la versión ${version.version}`,
      detail: `Con su archivo, ${version.archivo}; commit ${shortSha(result.commit)}.`,
    });
    refresh();
  });
  const openRestore = (/** @type {DocumentVersionItem} */ version) => {
    setReason('');
    setReasonError('');
    setRestoring(version);
  };
  // The dialog closes also when the action fails, so its notice is not left behind the dialog.
  const confirmRestore = async () => {
    if (!restoring) return;
    const text = reason.trim();
    if (text.length < 5 || text.length > MAX_REASON) {
      setReasonError(`Explique el motivo en 5 a ${MAX_REASON} caracteres: queda en el historial.`);
      focusLater('documento-restaurar-motivo');
      return;
    }
    await restore.run(restoring);
    setRestoring(null);
  };

  if (!known) {
    return html`<${PageTemplate} title="Documento">
      <${EmptyState} title="No existe ese documento.">${admin ? html`<${Link} to="/documentos">Volver a Documentos<//>` : null}<//>
    <//>`;
  }

  let content = doc.loading && !data ? html`<${Spinner} label="Cargando el documento" />` : null;
  if (data && !isDocument) {
    content = html`<${EmptyState} title=${`${id} no es un documento.`}><${Link} to=${`/entradas/${id}`}>Abrir la entrada<//><//>`;
  } else if (data && mode === 'version') {
    content = config.error
      ? html`<${ErrorBanner} ...${config.error} onRetry=${config.reload} />`
      : config.data
        ? html`<${DocumentVersionForm}
            current=${data.frontmatter['version']}
            limits=${{ formatos: config.data.formatos, maxBytes: config.data.limites.maxDocumentBytes }}
            progress=${upload.progress}
            failure=${upload.failure}
            onSubmit=${sendVersion}
            onCancel=${() => changeMode('view')}
            onAbort=${abort}
          />`
        : html`<${Spinner} label="Preparando el formulario" />`;
  } else if (data) {
    content = html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${data.id}</code></p>
      <${DocumentDetails} entry=${data} />
      <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
        <${Heading} level=${2} id="documento-versiones">Versiones<//>
        ${versions.error ? html`<${ErrorBanner} ...${versions.error} onRetry=${versions.reload} />` : null}
        ${
          versions.data
            ? html`<${DocumentVersions}
                versions=${versions.data.versiones}
                downloading=${download.busy ? downloading : undefined}
                onDownload=${download.run}
                onRestore=${admin ? openRestore : undefined}
              />`
            : versions.loading
              ? html`<${Spinner} label="Cargando las versiones" />`
              : null
        }
      </section>`;
  }

  // The preview of a PDF (SC-2026-068): fetched with the session and opened in a new tab, as a PDF only.
  const preview = useAction(async () => {
    const file = await api.download(previewPath(id));
    const url = URL.createObjectURL(new Blob([file.blob], { type: 'application/pdf' }));
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  });
  const actions =
    data && isDocument && mode === 'view'
      ? html`<${Button} busy=${download.busy && downloading === 'vigente'} onClick=${() => download.run(undefined)}>Descargar<//>
          ${String(data.frontmatter['formato'] ?? '').toLowerCase() === 'pdf' ? html`<${Button} variant="secondary" busy=${preview.busy} onClick=${() => preview.run()}>Ver<//>` : null}
          ${
            admin
              ? html`<${Button} variant="secondary" onClick=${() => changeMode('version')}>Nueva versión<//>
                  <${Link} to=${`/entradas/${id}`} variant="secondary">Editar la ficha<//>`
              : null
          }`
      : null;
  const title = data ? String(data.frontmatter['titulo'] ?? id) : id;
  return html`<${PageTemplate} title=${mode === 'version' ? `Nueva versión de ${title}` : title} actions=${actions}>
    ${doc.error ? html`<${ErrorBanner} ...${doc.error} onRetry=${doc.reload} />` : null}
    ${content}
    <${ConfirmDialog}
      id="documento-restaurar"
      open=${restoring !== null}
      title="¿Volver a esta versión?"
      description=${
        restoring
          ? `El documento vuelve a la versión ${restoring.version} (${formatDateTime(restoring.fecha)}) con su archivo, ${restoring.archivo}. Es un cambio nuevo: el historial conserva todo.`
          : ''
      }
      confirmLabel="Restaurar"
      busy=${restore.busy}
      onConfirm=${confirmRestore}
      onCancel=${() => setRestoring(null)}
    >
      <${Field} id="documento-restaurar-motivo" label="Motivo" error=${reasonError}>
        <${Textarea}
          id="documento-restaurar-motivo"
          value=${reason}
          onInput=${(/** @type {string} */ value) => {
            setReason(value);
            setReasonError('');
          }}
          rows=${3}
          maxLength=${MAX_REASON}
          invalid=${Boolean(reasonError)}
          describedBy=${reasonError ? 'documento-restaurar-motivo-error' : undefined}
          required
        />
      <//>
    <//>
  <//>`;
}
