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
  return html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="revision-titulo">
    <${Heading} level=${2} id="revision-titulo">Decisión<//>
    ${warning ? html`<p class="py-3 px-4 rounded-control border border-warn bg-warn-tint [&_p]:m-0">${warning}</p>` : null}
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
    <div class="items-center flex flex-wrap gap-2">
      <${Button} busy=${busy} onClick=${() => decide('aprobar')}>Aprobar<//>
      <${Button} variant="danger" disabled=${busy} onClick=${() => decide('rechazar')}>Rechazar<//>
    </div>
  </section>`;
}
