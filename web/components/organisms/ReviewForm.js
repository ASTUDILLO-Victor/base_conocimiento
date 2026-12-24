// @ts-check
import { html, useState } from '../../core/html.js';
import { commentProblem, MAX_COMMENT } from '../../core/proposals.js';
import { useDraft } from '../../hooks/useDraft.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Textarea } from '../atoms/Textarea.js';
import { Field } from '../molecules/Field.js';

/** @typedef {'aprobar' | 'rechazar'} Decision */

/**
 * The decision on a proposal: a comment, which stays in the proposal, and «Aprobar» (applies the change
 * in the same commit) or «Rechazar». The page asks for confirmation before sending it. The comment
 * survives the end of the session under `draftKey`.
 * @param {{ draftKey: string, busy: boolean, warning?: string, onDecide: (decision: Decision, comment: string) => void }} props
 */
export function ReviewForm({ draftKey, busy, warning, onDecide }) {
  const [comment, setComment] = useDraft(draftKey, '');
  const [problem, setProblem] = useState('');
  const focusLater = useFocusLater();
  const decide = (/** @type {Decision} */ decision) => {
    if (busy) return;
    const found = commentProblem(comment);
    setProblem(found ?? '');
    if (found) focusLater('revision-comentario');
    else onDecide(decision, comment.trim());
  };
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="revision-titulo">
    <${Heading} level=${2} id="revision-titulo">Decisión<//>
    ${warning ? html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">${warning}</p>` : null}
    <${Field} id="revision-comentario" label="Comentario" hint="Queda escrito en la propuesta, con su decisión." error=${problem}>
      <${Textarea}
        id="revision-comentario"
        value=${comment}
        onInput=${(/** @type {string} */ value) => {
          setComment(value);
          setProblem('');
        }}
        rows=${3}
        maxLength=${MAX_COMMENT}
        invalid=${Boolean(problem)}
        describedBy=${['revision-comentario-hint', problem ? 'revision-comentario-error' : ''].filter(Boolean).join(' ')}
        required
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} busy=${busy} onClick=${() => decide('aprobar')}>Aprobar<//>
      <${Button} variant="danger" disabled=${busy} onClick=${() => decide('rechazar')}>Rechazar<//>
    </div>
  </section>`;
}
