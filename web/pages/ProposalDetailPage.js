// @ts-check
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { OutdatedProposal } from '../components/organisms/OutdatedProposal.js';
import { ProposalDetails } from '../components/organisms/ProposalDetails.js';
import { ReviewForm } from '../components/organisms/ReviewForm.js';
import { PAGE_TITLE, PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { ENTRY_ID } from '../core/entries.js';
import { ApiError } from '../core/errors.js';
import { shortSha } from '../core/format.js';
import { html, useEffect, useState } from '../core/html.js';
import { approvalsLeft, approvedBy, changeLabel, isOutdated, isOwnProposal, mayRefresh } from '../core/proposals.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useSession } from '../hooks/useSession.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/types.js').EntryDetail} EntryDetail
 * @typedef {import('../components/organisms/ReviewForm.js').Decision} Decision
 */

const OUTDATED = 'El contenido de la entrada cambió desde la propuesta: actualícela antes de aprobarla.';

/**
 * One proposal: what it asks and why, the change it would make on its entry, and the decision. Nobody
 * reviews their own proposals, the administrator neither (ADR-007, ADR-015): on one of theirs the panel
 * says it needs another reviewer instead of offering the decision. Approving it applies it over the
 * current version of the entry; when the content of the entry changed since, the page says what changed
 * and offers to update the proposal instead of rejecting it (SC-2026-022).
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
    let result;
    try {
      result = /** @type {{ estado: string, commit: string, falta?: number }} */ (await api.post(`/proposals/${id}/review`, { decision, comentario: comment }));
    } catch (error) {
      // The entry changed its content meanwhile: the page shows what changed and offers to update the proposal.
      if (error instanceof ApiError && error.code === 'VERSION_CONFLICT') proposal.reload();
      throw error;
    }
    showToast(
      result.falta
        ? { kind: 'ok', title: 'Aprobada 1 de 2', detail: 'Es un cambio delicado: se aplica con la aprobación de otra persona.' }
        : { kind: 'ok', title: decision === 'aprobar' ? 'Propuesta aprobada' : 'Propuesta rechazada', detail: `Commit ${shortSha(result.commit)}` },
    );
    proposal.reload();
    target.reload();
    return true;
  });
  // «Actualizar la propuesta»: made again over the current version of its entry (SC-2026-022).
  const refreshProposal = useAction(async () => {
    const result = /** @type {{ commit?: string, sin_cambios: boolean }} */ (await api.post(`/proposals/${id}/refresh`));
    showToast(
      result.sin_cambios
        ? { kind: 'ok', title: 'La propuesta ya estaba al día' }
        : { kind: 'ok', title: 'Propuesta actualizada', detail: `Revise el cambio sobre la versión actual. Commit ${shortSha(result.commit)}` },
    );
    proposal.reload();
    target.reload();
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
    return html`<${PageTemplate} title="Propuesta">
      <${EmptyState} title="No existe esa propuesta."><${Link} to="/propuestas">Volver a Propuestas<//><//>
    <//>`;
  }

  let content = proposal.loading && !data ? html`<${Spinner} label="Cargando la propuesta" />` : null;
  if (data && data.frontmatter['tipo'] !== 'propuesta') {
    content = html`<${EmptyState} title=${`${id} no es una propuesta.`}><${Link} to=${`/entradas/${id}`}>Abrir la entrada<//><//>`;
  } else if (data) {
    const open = data.frontmatter['estado_propuesta'] === 'pendiente';
    const own = session ? isOwnProposal(data.frontmatter, session.user.user) : false;
    const stale = open && isOutdated(data);
    const outdated = stale
      ? html`<${OutdatedProposal}
          difference=${data.vigencia?.diferencia}
          canRefresh=${session ? mayRefresh(data.frontmatter, session.user) : false}
          busy=${refreshProposal.busy}
          onRefresh=${refreshProposal.run}
        />`
      : null;
    // A delicate change (SC-2026-063): who approved, and who may give the second approval.
    const approvals = /** @type {Array<{ por: string, fecha: string }> | undefined} */ (data['aprobaciones']);
    const left = approvalsLeft({ delicada: data['delicada'] === true, aprobaciones: approvals, estado_propuesta: data.frontmatter['estado_propuesta'] });
    const mine = session ? approvedBy(approvals, session.user.user) : false;
    const delicate = left
      ? html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
          <p class="font-semibold text-aviso">${left}</p>
          <p class="mt-0.5 text-nota">
            Es un cambio delicado: se aplica con dos aprobaciones de dos personas, y la segunda pide su sesión confirmada con el segundo factor.
            ${approvals?.length ? ` Aprobó ${approvals.map((one) => `${one.por} el ${one.fecha}`).join(', ')}; la segunda la da otro revisor del proyecto que no hizo la propuesta ni la aprobó.` : ''}
          </p>
        </div>`
      : null;
    let decision = null;
    if (open && mine) {
      decision = html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
        <p class="font-semibold text-aviso">Ya la aprobó</p>
        <p class="mt-0.5 text-nota">Usted dio la primera aprobación: la segunda la da otra persona. Puede rechazarla si cambió de opinión.</p>
      </div>`;
    } else if (open && own) {
      decision = html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
        <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Requiere otro revisor</p>
        <p class="mt-0.5 text-nota">
          Usted hizo esta propuesta, y nadie aprueba ni rechaza las suyas. Debe revisarla otra persona con rol de revisor o de administrador, que entra a
          este panel con su propio token.
        </p>
      </div>`;
    } else if (open) {
      decision = html`<${ReviewForm}
        draftKey=${`propuesta:${id}`}
        busy=${review.busy}
        warning=${stale ? OUTDATED : undefined}
        onDecide=${(/** @type {Decision} */ choice, /** @type {string} */ comment) => setPending({ decision: choice, comment })}
      />`;
    }
    // An entry that is gone is expected once a deletion was approved; otherwise it is a problem to show.
    const targetError = target.error && open ? html`<${ErrorBanner} ...${target.error} onRetry=${target.reload} />` : null;
    const targetGone =
      target.error && !open
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada ya no está en el vault.</p>`
        : null;
    content = html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${data.id}</code></p>
      ${targetError}${targetGone}${outdated}
      <${ProposalDetails} proposal=${data} target=${target.data} />
      ${delicate}${decision}`;
  }

  const kind = data?.frontmatter['tipo_cambio'];
  const approving = pending?.decision === 'aprobar';
  let effect = 'La propuesta queda rechazada con su comentario; la entrada no cambia.';
  if (approving && kind === 'crear') {
    effect = `Se crea la entrada «${String(data?.frontmatter['titulo_propuesto'] ?? '')}» a nombre de quien la propuso, en el mismo commit, con su comentario.`;
  } else if (approving && kind === 'otro') {
    effect = 'La propuesta queda aprobada con su comentario; una propuesta de este tipo, de antes, no cambia ninguna nota.';
  } else if (approving) {
    effect = `Se aplica el cambio («${changeLabel(kind)}») sobre ${entryId || 'la entrada'} en el mismo commit, con su comentario.`;
  }
  return html`<${PageTemplate} title=${data ? String(data.frontmatter['titulo'] ?? id) : id}>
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
