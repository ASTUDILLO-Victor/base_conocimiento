// @ts-check
import { MAX_SUMMARY, titleFromFileName, validateDocument } from '../../core/documents.js';
import { html, useState } from '../../core/html.js';
import { CONFIDENTIALITY, DOCUMENT_KINDS, personOptions } from '../../core/new-data.js';
import { projectOptions } from '../../core/options.js';
import { useDraft } from '../../hooks/useDraft.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { Field } from '../molecules/Field.js';
import { FileDrop } from '../molecules/FileDrop.js';
import { UploadStatus } from '../molecules/UploadStatus.js';

/**
 * @typedef {import('../../core/documents.js').DocumentValues} DocumentValues
 * @typedef {import('../../core/documents.js').DocumentErrors} DocumentErrors
 * @typedef {import('../../core/documents.js').FileLimits} FileLimits
 * @typedef {import('../../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {import('../../core/types.js').ModuleSummary} ModuleSummary
 * @typedef {import('../../hooks/useUpload.js').UploadFailure} UploadFailure
 */

const ORDER = /** @type {const} */ (['archivo', 'proyecto', 'titulo', 'resumen', 'version', 'fecha', 'revisar_el']);

/**
 * The form of a new document: the file, where it belongs (a project and, if it is about one, a module)
 * and what describes it. The title starts as the file's name, until the administrator writes another.
 * The modules come from the page, for the chosen project (`onProjectChange`). What is written survives a reload and the
 * end of the session under `draftKey` (SC-2026-029); the file does not, because the browser does not keep it. Its class,
 * who keeps it up to date (among `users`, which only an administrator gets) and when it is reviewed again are
 * SC-2026-049's; every document is born internal, and becomes confidential only with a proposal a reviewer approves.
 * @param {{
 *   initial: DocumentValues,
 *   users?: import('../../core/types.js').PanelUser[],
 *   draftKey?: string,
 *   projects: ProjectSummary[],
 *   modules: ModuleSummary[] | undefined,
 *   limits: FileLimits,
 *   progress: { sent: number, total: number } | null,
 *   failure: UploadFailure | null,
 *   onProjectChange: (code: string) => void,
 *   onSubmit: (values: DocumentValues, file: File) => void,
 *   onCancel: () => void,
 *   onAbort: () => void,
 * }} props
 */
export function DocumentForm({ initial, users, draftKey, projects, modules, limits, progress, failure, onProjectChange, onSubmit, onCancel, onAbort }) {
  const [values, setValues] = useDraft(draftKey && `${draftKey}:valores`, initial);
  const [titled, setTitled] = useDraft(draftKey && `${draftKey}:titulado`, false);
  // Brought back from a draft, the form has what was written but not the file: it is chosen again.
  const [restored] = useState(() => JSON.stringify(values) !== JSON.stringify(initial));
  const [file, setFile] = useState(/** @type {File | null} */ (null));
  const [errors, setErrors] = useState(/** @type {DocumentErrors} */ ({}));
  const focusLater = useFocusLater();
  const busy = progress !== null;
  // Once the whole file is out, the server saves it anyway: there is nothing left to cancel.
  const delivered = progress !== null && progress.sent >= progress.total;

  /** @template {keyof DocumentValues} K @param {K} field @param {DocumentValues[K]} value */
  const change = (field, value) => {
    setValues((current) => ({ ...current, [field]: value, ...(field === 'proyecto' ? { modulo: '' } : {}) }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    if (field === 'proyecto') onProjectChange(value);
  };
  const choose = (/** @type {File | null} */ chosen) => {
    setFile(chosen);
    setErrors((current) => ({ ...current, archivo: undefined, titulo: undefined }));
    if (chosen && !titled) setValues((current) => ({ ...current, titulo: titleFromFileName(chosen.name) }));
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    const found = validateDocument(values, file, limits);
    setErrors(found);
    const first = ORDER.find((field) => found[field]);
    if (first) focusLater(`documento-${first}`);
    else if (file) onSubmit(values, file);
  };

  /** @param {keyof DocumentErrors} field @param {boolean} [hint] */
  const describedBy = (field, hint = false) =>
    [hint ? `documento-${field}-hint` : '', errors[field] ? `documento-${field}-error` : ''].filter(Boolean).join(' ') || undefined;

  const moduleOptions = [
    { value: '', label: values.proyecto ? (modules ? 'Ninguno: es del proyecto' : 'Cargando los módulos…') : 'Elija primero el proyecto' },
    ...(modules ?? []).map((module) => ({ value: module.id, label: `${module.codigo_modulo ?? module.id} · ${module.titulo}` })),
  ];
  return html`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate>
    ${restored && !file ? html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">Se recuperó lo que había escrito. Vuelva a elegir el archivo: el navegador no lo conserva.</p>` : null}
    <${FileDrop}
      id="documento-archivo"
      label="Archivo"
      file=${file}
      onChange=${choose}
      accept=${limits.formatos.map((format) => `.${format}`).join(',')}
      hint=${`Se guarda tal cual. Hasta ${Math.round(limits.maxBytes / (1024 * 1024))} MB; formatos: ${limits.formatos.join(', ')}. Sin macros.`}
      error=${errors.archivo}
      disabled=${busy}
    />
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
    <${Field} id="documento-proyecto" label="Proyecto" error=${errors.proyecto}>
      <${Select}
        id="documento-proyecto"
        value=${values.proyecto}
        onChange=${(/** @type {string} */ code) => change('proyecto', code)}
        options=${projectOptions(projects, 'Elija un proyecto')}
        invalid=${Boolean(errors.proyecto)}
        describedBy=${describedBy('proyecto')}
        disabled=${busy}
      />
    <//>
    <${Field} id="documento-modulo" label="Módulo" hint="Si el documento trata de un módulo, queda en su carpeta doc/; si no, en la del proyecto.">
      <${Select}
        id="documento-modulo"
        value=${values.modulo}
        onChange=${(/** @type {string} */ id) => change('modulo', id)}
        options=${moduleOptions}
        describedBy="documento-modulo-hint"
        disabled=${busy || !values.proyecto || !modules}
      />
    <//>
    </div>
    <${Field} id="documento-titulo" label="Título" error=${errors.titulo}>
      <${Input}
        id="documento-titulo"
        value=${values.titulo}
        onInput=${(/** @type {string} */ value) => {
          setTitled(true);
          change('titulo', value);
        }}
        maxLength=${120}
        autocomplete="off"
        invalid=${Boolean(errors.titulo)}
        describedBy=${describedBy('titulo')}
        disabled=${busy}
      />
    <//>
    <${Field} id="documento-resumen" label="Resumen (opcional)" hint="Qué contiene y para qué sirve: lo leen las búsquedas." error=${errors.resumen}>
      <${Textarea}
        id="documento-resumen"
        value=${values.resumen}
        onInput=${(/** @type {string} */ value) => change('resumen', value)}
        rows=${4}
        maxLength=${MAX_SUMMARY}
        invalid=${Boolean(errors.resumen)}
        describedBy=${describedBy('resumen', true)}
        disabled=${busy}
      />
    <//>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${Field} id="documento-version" label="Versión" error=${errors.version}>
        <${Input}
          id="documento-version"
          value=${values.version}
          onInput=${(/** @type {string} */ value) => change('version', value)}
          maxLength=${20}
          autocomplete="off"
          invalid=${Boolean(errors.version)}
          describedBy=${describedBy('version')}
          disabled=${busy}
        />
      <//>
      <${Field} id="documento-fecha" label="Fecha del documento (opcional)" error=${errors.fecha}>
        <${Input}
          id="documento-fecha"
          type="date"
          value=${values.fecha}
          onInput=${(/** @type {string} */ value) => change('fecha', value)}
          invalid=${Boolean(errors.fecha)}
          describedBy=${describedBy('fecha')}
          disabled=${busy}
        />
      <//>
    </div>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${Field} id="documento-clase" label="Clase">
        <${Select} id="documento-clase" value=${values.clase ?? ''} onChange=${(/** @type {string} */ value) => change('clase', value)} options=${DOCUMENT_KINDS} disabled=${busy} />
      <//>
      <${Field}
        id="documento-confidencialidad"
        label="Quién puede verlo"
        hint="Todo documento nace interno. Para que lo vea solo el proyecto, proponga restringirlo desde su ficha: lo aprueba un revisor."
      >
        <${Select} id="documento-confidencialidad" value="interna" onChange=${() => {}} options=${CONFIDENTIALITY} describedBy="documento-confidencialidad-hint" disabled />
      <//>
      ${
        users
          ? html`<${Field} id="documento-responsable" label="Quién lo mantiene al día">
              <${Select}
                id="documento-responsable"
                value=${values.responsable ?? ''}
                onChange=${(/** @type {string} */ value) => change('responsable', value)}
                options=${personOptions(users, 'Sin definir')}
                disabled=${busy}
              />
            <//>`
          : null
      }
      <${Field} id="documento-revisar_el" label="Revisar de nuevo el (opcional)" hint="Ese día aparece en Inicio y en Salud para revisarlo." error=${errors.revisar_el}>
        <${Input}
          id="documento-revisar_el"
          type="date"
          value=${values.revisar_el ?? ''}
          onInput=${(/** @type {string} */ value) => change('revisar_el', value)}
          invalid=${Boolean(errors.revisar_el)}
          describedBy=${describedBy('revisar_el', true)}
          disabled=${busy}
        />
      <//>
    </div>
    <${UploadStatus} id="documento-progreso" progress=${progress} failure=${failure} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} type="submit" busy=${busy}>Registrar documento<//>
      <${Button} variant="secondary" disabled=${delivered} onClick=${busy ? onAbort : onCancel}>${busy ? 'Cancelar el envío' : 'Cancelar'}<//>
    </div>
  </form>`;
}
