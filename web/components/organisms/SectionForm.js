// @ts-check
import { MAX_SECTION, sectionOperations } from '../../core/entries.js';
import { html, useState } from '../../core/html.js';
import { useDraft } from '../../hooks/useDraft.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { useLeaveGuard } from '../../hooks/useLeaveGuard.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';
import { Markdown } from '../molecules/Markdown.js';
import { LEAVE, MAX_REASON } from './FieldsForm.js';

/**
 * @typedef {import('../../core/entries.js').BodySection} BodySection
 * @typedef {import('./FieldsForm.js').EntryChange} EntryChange
 */

/**
 * The sections of a note, to rewrite them in Markdown. Each one keeps what was typed while another is
 * chosen, and «Guardar cambios» saves every section that changed in one commit (`sectionOperations`).
 * A section's subsections are not part of its text: they stay as they are. What is typed survives the
 * end of the session under `draftKey`, which names the version of the note, as in `FieldsForm`. Beside the text, its
 * preview with format (SC-2026-028).
 * @param {{
 *   sections: BodySection[],
 *   draftKey: string,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string, action?: { label: string, onClick: () => void } } | null,
 *   onSubmit: (change: EntryChange) => void,
 *   onCancel: () => void,
 * }} props
 */
export function SectionForm({ sections, draftKey, busy, error, onSubmit, onCancel }) {
  const [chosen, setChosen] = useDraft(`${draftKey}:elegida`, sections[0]?.title ?? '');
  const [drafts, setDrafts] = useDraft(
    `${draftKey}:textos`,
    /** @type {Record<string, string>} */ (Object.fromEntries(sections.map((section) => [section.title, section.content]))),
  );
  const [motivo, setMotivo] = useDraft(`${draftKey}:motivo`, '');
  const [problems, setProblems] = useState(/** @type {{ contenido?: string, motivo?: string }} */ ({}));
  const focusLater = useFocusLater();
  const changed = sections.filter((section) => drafts[section.title] !== section.content);
  useLeaveGuard(changed.length > 0, LEAVE);

  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    const tooLong = changed.find((section) => (drafts[section.title] ?? '').length > MAX_SECTION);
    /** @type {{ contenido?: string, motivo?: string }} */
    const found = {};
    if (tooLong) found.contenido = `«${tooLong.title}» supera ${MAX_SECTION.toLocaleString('es')} caracteres.`;
    if (motivo.trim().length > MAX_REASON) found.motivo = `Escriba hasta ${MAX_REASON} caracteres.`;
    setProblems(found);
    if (tooLong) {
      setChosen(tooLong.title);
      focusLater('seccion-contenido');
      return;
    }
    if (found.motivo) {
      focusLater('seccion-motivo');
      return;
    }
    onSubmit({ operaciones: sectionOperations(sections, drafts), motivo: motivo.trim() });
  };

  const options = sections.map((section) => ({
    value: section.title,
    // A subsection under its section: the list of a select does not keep leading spaces.
    label: `${'— '.repeat(Math.max(0, section.level - 2))}${section.title}${changed.includes(section) ? ' (modificada)' : ''}`,
  }));
  return html`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    <${Field} id="seccion-nombre" label="Sección" hint="Se guardan todas las secciones modificadas.">
      <${Select} id="seccion-nombre" value=${chosen} onChange=${setChosen} options=${options} describedBy="seccion-nombre-hint" />
    <//>
    <div class="grid gap-3 @min-[52rem]:grid-cols-2" data-editor>
    <${Field}
      id="seccion-contenido"
      label=${`Contenido de «${chosen}»`}
      hint="En Markdown. Las subsecciones no aparecen aquí y no cambian."
      error=${problems.contenido}
    >
      <${Textarea}
        key=${chosen}
        id="seccion-contenido"
        value=${drafts[chosen] ?? ''}
        onInput=${(/** @type {string} */ value) => {
          setDrafts((current) => ({ ...current, [chosen]: value }));
          setProblems((current) => ({ ...current, contenido: undefined }));
        }}
        rows=${14}
        code
        invalid=${Boolean(problems.contenido)}
        describedBy=${['seccion-contenido-hint', problems.contenido ? 'seccion-contenido-error' : ''].filter(Boolean).join(' ')}
      />
    <//>
    <section class="grid content-start gap-2.5 max-h-128 p-3.5 overflow-y-auto border rounded-lg border-linea bg-superficie" aria-labelledby="seccion-vista-previa">
      <p class="text-nota font-semibold text-suave" id="seccion-vista-previa">Vista previa</p>
      ${Markdown({ text: drafts[chosen] ?? '' })}
    </section>
    </div>
    <${Field} id="seccion-motivo" label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${problems.motivo}>
      <${Input}
        id="seccion-motivo"
        value=${motivo}
        onInput=${(/** @type {string} */ value) => {
          setMotivo(value);
          setProblems((current) => ({ ...current, motivo: undefined }));
        }}
        maxLength=${MAX_REASON}
        autocomplete="off"
        invalid=${Boolean(problems.motivo)}
        describedBy=${['seccion-motivo-hint', problems.motivo ? 'seccion-motivo-error' : ''].filter(Boolean).join(' ')}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} type="submit" busy=${busy}>Guardar cambios<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onCancel}>Cancelar<//>
    </div>
  </form>`;
}
