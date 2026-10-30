// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { DocumentDetails } from '../components/organisms/DocumentDetails.js';
import { DocumentVersionForm } from '../components/organisms/DocumentVersionForm.js';
import { PAGE_TITLE, PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { fileNameFrom, saveFile, versionPath } from '../core/documents.js';
import { ENTRY_ID } from '../core/entries.js';
import { shortSha } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useFocusLater } from '../hooks/useFocusLater.js';
import { useLeaveGuard } from '../hooks/useLeaveGuard.js';
import { showToast } from '../hooks/useToast.js';
import { useUpload } from '../hooks/useUpload.js';
import { LEAVE_SAVING, LEAVE_UPLOAD } from './DocumentRegisterPage.js';

/**
 * @typedef {import('../core/types.js').EntryDetail} EntryDetail
 * @typedef {import('../core/types.js').PanelConfig} PanelConfig
 * @typedef {import('../core/types.js').DocumentVersion} DocumentVersion
 * @typedef {import('../core/documents.js').VersionValues} VersionValues
 */

const BACK = { to: '/documentos', label: 'Documentos' };

/**
 * One document: what describes it, its original file to download (the download is audited) and a new
 * version that replaces the file. The summary and the other fields are edited on its entry.
 * @param {{ params: Record<string, string> }} props
 */
export function DocumentDetailPage({ params }) {
  const id = params['id'] ?? '';
  const known = ENTRY_ID.test(id);
  /** @type {import('../hooks/useApi.js').ApiState<EntryDetail>} */
  const doc = useApi(known ? `/documents/${id}` : null);
  const [mode, setMode] = useState(/** @type {'view' | 'version'} */ ('view'));
  /** @type {import('../hooks/useApi.js').ApiState<PanelConfig>} */
  const config = useApi(mode === 'version' ? '/config' : null);
  const upload = useUpload();
  const release = useLeaveGuard(upload.busy, upload.delivered ? LEAVE_SAVING : LEAVE_UPLOAD);
  const focusLater = useFocusLater();
  const data = doc.data;
  const isDocument = data?.frontmatter['tipo'] === 'documento';

  const changeMode = (/** @type {'view' | 'version'} */ next) => {
    upload.clear();
    setMode(next);
    focusLater(PAGE_TITLE);
  };
  const download = useAction(async () => {
    const file = await api.download(`/documents/${id}/archivo`);
    saveFile(file.blob, fileNameFrom(file.disposition));
    if (!file.integro) {
      showToast({
        kind: 'error',
        title: 'El archivo no coincide con el registrado',
        detail: 'Su huella SHA-256 ya no es la que se guardó al subirlo: se cambió fuera del panel. Revíselo en Salud.',
      });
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

  if (!known) {
    return html`<${PageTemplate} title="Documento" back=${BACK}>
      <${EmptyState} title="No existe ese documento."><${Link} to="/documentos">Volver a Documentos<//><//>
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
    content = html`<p class="kb-muted"><code>${data.id}</code></p>
      <${DocumentDetails} entry=${data} />`;
  }

  const actions =
    data && isDocument && mode === 'view'
      ? html`<${Button} busy=${download.busy} onClick=${download.run}>Descargar<//>
          <${Button} variant="secondary" onClick=${() => changeMode('version')}>Nueva versión<//>
          <${Link} to=${`/entradas/${id}`} variant="secondary">Editar la ficha<//>`
      : null;
  const title = data ? String(data.frontmatter['titulo'] ?? id) : id;
  return html`<${PageTemplate} title=${mode === 'version' ? `Nueva versión de ${title}` : title} back=${BACK} actions=${actions}>
    ${doc.error ? html`<${ErrorBanner} ...${doc.error} onRetry=${doc.reload} />` : null}
    ${content}
  <//>`;
}
