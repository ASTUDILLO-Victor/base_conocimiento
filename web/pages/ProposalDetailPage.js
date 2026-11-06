// @ts-check
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { ProposalDetails } from '../components/organisms/ProposalDetails.js';
import { ReviewForm } from '../components/organisms/ReviewForm.js';
import { PAGE_TITLE, PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { ENTRY_ID } from '../core/entries.js';
import { shortSha } from '../core/format.js';
import { html, useEffect, useState } from '../core/html.js';
import { changeLabel, entryChangedSince, isOwnProposal } from '../core/proposals.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useSession } from '../hooks/useSession.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/types.js').EntryDetail} EntryDetail
 * @typedef {import('../components/organisms/ReviewForm.js').Decision} Decision
 */

const BACK = { to: '/propuestas', label: 'Propuestas' };
const STALE =
  'La entrada cambió desde que se hizo la propuesta: aprobarla fallaría, porque se aprobaría un cambio sobre una versión que nadie revisó. Rechácela y pida una nueva.';

/**
 * One proposal: what it asks and why, the change it would make on its entry, and the decision. Nobody
 * reviews their own proposals, the administrator neither (ADR-007, ADR-015): on one of theirs the panel
 * says it needs another reviewer instead of offering the decision.
 * @param {{ params: Record<string, string> }} props
 */
export function ProposalDetailPage({ params }) {
  const id = params['id'] ?? '';
  const known = ENTRY_ID.test(id);
  const session = useSession();
  /** @type {import('../hooks/useApi.js').ApiState<EntryDetail>} */
  const proposal = useApi(known ? `/proposals/${id}` : null);
  const data = proposal.data;
  const entryId = typeof data?.frontmatter['entrada'] === 'string' ? data.frontmatter['entrada'] : '';
  /** @type {import('../hooks/useApi.js').ApiState<EntryDetail>} */
  const target = useApi(ENTRY_ID.test(entryId) ? `/entries/${entryId}` : null);
  const [pending, setPending] = useState(/** @type {{ decision: Decision, comment: string } | null} */ (null));

  const review = useAction(async (/** @type {Decision} */ decision, /** @type {string} */ comment) => {
    const result = /** @type {{ estado: string, commit: string }} */ (await api.post(`/proposals/${id}/review`, { decision, comentario: comment }));
    showToast({ kind: 'ok', title: decision === 'aprobar' ? 'Propuesta aprobada' : 'Propuesta rechazada', detail: `Commit ${shortSha(result.commit)}` });
    proposal.reload();
    target.reload();
    return true;
  });
  const [decided, setDecided] = useState(false);
  // The dialog closes also when the review fails, so its notice is not left behind the dialog.
  const confirm = async () => {
    if (!pending) return;
    const done = await review.run(pending.decision, pending.comment);
    setPending(null);
    if (done) setDecided(true);
  };
  // The decision buttons go away when the resolved proposal arrives: the title takes the focus then.
  // Earlier would not do: closing the dialog gives the focus back to the button that opened it.
  useEffect(() => {
    if (!decided || !data || data.frontmatter['estado_propuesta'] === 'pendiente') return;
    setDecided(false);
    document.getElementById(PAGE_TITLE)?.focus();
  }, [decided, data]);

  if (!known) {
    return html`<${PageTemplate} title="Propuesta" back=${BACK}>
      <${EmptyState} title="No existe esa propuesta."><${Link} to="/propuestas">Volver a Propuestas<//><//>
    <//>`;
  }

  let content = proposal.loading && !data ? html`<${Spinner} label="Cargando la propuesta" />` : null;
  if (data && data.frontmatter['tipo'] !== 'propuesta') {
    content = html`<${EmptyState} title=${`${id} no es una propuesta.`}><${Link} to=${`/entradas/${id}`}>Abrir la entrada<//><//>`;
  } else if (data) {
    const open = data.frontmatter['estado_propuesta'] === 'pendiente';
    const own = session ? isOwnProposal(data.frontmatter, session.user.user) : false;
    const stale = entryChangedSince(data.frontmatter, target.data?.version);
    let decision = null;
    if (open && own) {
      decision = html`<div class="kb-banner kb-banner--warn" role="note">
        <p class="kb-banner__title">Requiere otro revisor</p>
        <p class="kb-banner__detail">
          Usted hizo esta propuesta, y nadie aprueba ni rechaza las suyas. Debe revisarla otra persona con rol de revisor o de administrador, que entra a
          este panel con su propio token.
        </p>
      </div>`;
    } else if (open) {
      decision = html`<${ReviewForm}
        draftKey=${`propuesta:${id}`}
        busy=${review.busy}
        warning=${stale ? STALE : undefined}
        onDecide=${(/** @type {Decision} */ choice, /** @type {string} */ comment) => setPending({ decision: choice, comment })}
      />`;
    }
    // An entry that is gone is expected once a deletion was approved; otherwise it is a problem to show.
    const targetError = target.error && open ? html`<${ErrorBanner} ...${target.error} onRetry=${target.reload} />` : null;
    const targetGone = target.error && !open ? html`<p class="kb-muted">La entrada ya no está en el vault.</p>` : null;
    content = html`<p class="kb-muted"><code>${data.id}</code></p>
      ${targetError}${targetGone}
      <${ProposalDetails} proposal=${data} target=${target.data} />
      ${decision}`;
  }

  const kind = data?.frontmatter['tipo_cambio'];
  const approving = pending?.decision === 'aprobar';
  let effect = 'La propuesta queda rechazada con su comentario; la entrada no cambia.';
  if (approving && kind === 'crear') {
    effect = `Se crea la entrada «${String(data?.frontmatter['titulo_propuesto'] ?? '')}» a nombre de quien la propuso, en el mismo commit, con su comentario.`;
  } else if (approving) {
    effect = `Se aplica el cambio («${changeLabel(kind)}») sobre ${entryId || 'la entrada'} en el mismo commit, con su comentario.`;
  }
  return html`<${PageTemplate} title=${data ? String(data.frontmatter['titulo'] ?? id) : id} back=${BACK}>
    ${proposal.error ? html`<${ErrorBanner} ...${proposal.error} onRetry=${proposal.reload} />` : null}
    ${content}
    <${ConfirmDialog}
      id="revisar"
      open=${pending !== null}
      title=${approving ? '¿Aprobar la propuesta?' : '¿Rechazar la propuesta?'}
      description=${effect}
      confirmLabel=${approving ? 'Aprobar' : 'Rechazar'}
      tone=${approving ? 'primary' : 'danger'}
      busy=${review.busy}
      onConfirm=${confirm}
      onCancel=${() => setPending(null)}
    />
  <//>`;
}
