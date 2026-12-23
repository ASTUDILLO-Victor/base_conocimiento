// @ts-check
import { MAX_SUMMARY, nextVersion, validateVersion } from '../../core/documents.js';
import { html, useState } from '../../core/html.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';
import { Textarea } from '../atoms/Textarea.js';
import { Field } from '../molecules/Field.js';
import { FileDrop } from '../molecules/FileDrop.js';
import { UploadStatus } from '../molecules/UploadStatus.js';

/**
 * @typedef {import('../../core/documents.js').VersionValues} VersionValues
 * @typedef {import('../../core/documents.js').DocumentErrors} DocumentErrors
 * @typedef {import('../../core/documents.js').FileLimits} FileLimits
 * @typedef {import('../../hooks/useUpload.js').UploadFailure} UploadFailure
 */

const ORDER = /** @type {const} */ (['archivo', 'version', 'notas']);

/**
 * A new version of a document: the file that replaces the current one (which stays in the history),
 * its number and what changed. A version that is a plain number goes up by one on its own.
 * @param {{
 *   current: unknown,
 *   limits: FileLimits,
 *   progress: { sent: number, total: number } | null,
 *   failure: UploadFailure | null,
 *   onSubmit: (values: VersionValues, file: File) => void,
 *   onCancel: () => void,
 *   onAbort: () => void,
 * }} props
 */
export function DocumentVersionForm({ current, limits, progress, failure, onSubmit, onCancel, onAbort }) {
  const [values, setValues] = useState(/** @type {VersionValues} */ ({ version: '', notas: '' }));
  const [file, setFile] = useState(/** @type {File | null} */ (null));
  const [errors, setErrors] = useState(/** @type {DocumentErrors} */ ({}));
  const focusLater = useFocusLater();
  const busy = progress !== null;
  // Once the whole file is out, the server saves it anyway: there is nothing left to cancel.
  const delivered = progress !== null && progress.sent >= progress.total;
  const next = nextVersion(current);

  /** @param {keyof VersionValues} field @param {string} value */
  const change = (field, value) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => (previous[field] ? { ...previous, [field]: undefined } : previous));
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    const found = validateVersion(values, file, limits, current);
    setErrors(found);
    const first = ORDER.find((field) => found[field]);
    if (first) focusLater(`version-${first}`);
    else if (file) onSubmit(values, file);
  };

  /** @param {keyof DocumentErrors} field */
  const describedBy = (field) => [`version-${field}-hint`, errors[field] ? `version-${field}-error` : ''].filter(Boolean).join(' ');
  return html`<form class="grid gap-5 max-w-form p-6 border border-line rounded-card bg-surface" onSubmit=${submit} noValidate>
    <${FileDrop}
      id="version-archivo"
      label="Archivo de la nueva versión"
      file=${file}
      onChange=${(/** @type {File | null} */ chosen) => {
        setFile(chosen);
        setErrors((previous) => ({ ...previous, archivo: undefined }));
      }}
      accept=${limits.formatos.map((format) => `.${format}`).join(',')}
      hint="Reemplaza al archivo actual, que queda en el historial del vault."
      error=${errors.archivo}
      disabled=${busy}
    />
    <${Field}
      id="version-version"
      label="Versión"
      hint=${next ? `Ahora es la ${String(current)}. Vacía, pasa a la ${next}.` : `Ahora es «${String(current ?? '')}»: indique la nueva.`}
      error=${errors.version}
    >
      <${Input}
        id="version-version"
        value=${values.version}
        onInput=${(/** @type {string} */ value) => change('version', value)}
        placeholder=${next ?? ''}
        maxLength=${20}
        autocomplete="off"
        invalid=${Boolean(errors.version)}
        describedBy=${describedBy('version')}
        disabled=${busy}
      />
    <//>
    <${Field} id="version-notas" label="Qué cambió (opcional)" hint="Se agrega a las notas de versión del documento." error=${errors.notas}>
      <${Textarea}
        id="version-notas"
        value=${values.notas}
        onInput=${(/** @type {string} */ value) => change('notas', value)}
        rows=${3}
        maxLength=${MAX_SUMMARY}
        invalid=${Boolean(errors.notas)}
        describedBy=${describedBy('notas')}
        disabled=${busy}
      />
    <//>
    <${UploadStatus} id="version-progreso" progress=${progress} failure=${failure} />
    <div class="items-center flex flex-wrap gap-2">
      <${Button} type="submit" busy=${busy}>Subir la nueva versión<//>
      <${Button} variant="secondary" disabled=${delivered} onClick=${busy ? onAbort : onCancel}>${busy ? 'Cancelar el envío' : 'Cancelar'}<//>
    </div>
  </form>`;
}
