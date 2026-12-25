// @ts-check
import { Badge } from '../components/atoms/Badge.js';
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { Textarea } from '../components/atoms/Textarea.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Tabs } from '../components/molecules/Tabs.js';
import { VerificationBadge } from '../components/molecules/VerificationBadge.js';
import { DiffView } from '../components/organisms/DiffView.js';
import { EntryBody } from '../components/organisms/EntryBody.js';
import { EntryFacts } from '../components/organisms/EntryFacts.js';
import { EntryLinks } from '../components/organisms/EntryLinks.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { ENTRY_ID, typeLabel } from '../core/entries.js';
import { formatDay } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/types.js').EntryDetail} EntryDetail
 * @typedef {{ id: string, verificada: boolean, commit?: string, actual?: string, fecha_verificacion?: string, verificado_por?: string, sin_cambios?: boolean, diff?: { diff: string, truncated: boolean } }} VerifiedChange
 */

/** The three answers of whoever used an entry (SC-2026-034), as `report_entry` takes them. */
const ANSWERS = /** @type {const} */ ([
  { value: 'util', label: 'Me sirvió' },
  { value: 'incorrecta', label: 'Está mal' },
  { value: 'desactualizada', label: 'Ya no vale' },
]);

/**
 * An entry to read (SC-2026-053), for every role: its content, its card and its links, the date of its last
 * verification, «Qué cambió desde que se verificó», and «Me sirvió / Está mal / Ya no vale» (the note is required for the
 * last two, as by MCP). Nothing here edits: a reviewer edits from Entradas.
 * @param {{ params: Record<string, string> }} props
 */
export function ConsultEntryPage({ params }) {
  const id = params['id'] ?? '';
  const known = ENTRY_ID.test(id);
  /** @type {import('../hooks/useApi.js').ApiState<EntryDetail>} */
  const entry = useApi(known ? `/entries/${id}` : null);
  const [tab, setTab] = useState('contenido');
  const [compare, setCompare] = useState(false);
  /** @type {import('../hooks/useApi.js').ApiState<VerifiedChange>} */
  const change = useApi(known && compare ? `/entries/${id}/verificada` : null);
  const [answer, setAnswer] = useState(/** @type {'util' | 'incorrecta' | 'desactualizada' | ''} */ (''));
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');
  const report = useAction(async (/** @type {'util' | 'incorrecta' | 'desactualizada'} */ resultado) => {
    if (resultado !== 'util' && note.trim().length < 20) {
      setNoteError('Diga qué está mal o qué cambió, en al menos 20 caracteres.');
      return;
    }
    await api.post(`/entries/${id}/report`, resultado === 'util' ? { resultado } : { resultado, nota: note.trim() });
    showToast({ kind: 'ok', title: 'Gracias', detail: resultado === 'util' ? 'Quedó anotado que le sirvió.' : 'Un revisor la vuelve a mirar.' });
    setAnswer('');
    setNote('');
  });
  const data = entry.data;
  const title = data ? String(data.frontmatter['titulo'] ?? data.id) : id;
  const verified = data?.frontmatter['fecha_verificacion'];

  let content = entry.loading ? html`<${Spinner} label="Cargando la entrada" />` : null;
  if (data) {
    let panel = html`<${EntryBody} body=${data.body} title=${title} truncated=${data.truncated} raw=${false} onRaw=${() => {}} known=${[...data.links.out, data.id]} viewLink=${() => undefined} />`;
    if (tab === 'ficha') panel = html`<${EntryFacts} frontmatter=${data.frontmatter} path=${data.ruta} />`;
    if (tab === 'enlaces') panel = html`<${EntryLinks} outgoing=${data.links.out} incoming=${data.links.in} />`;
    content = html`<${Tabs}
        id="consulta-entrada"
        label="Partes de la entrada"
        tabs=${[{ key: 'contenido', label: 'Contenido' }, { key: 'ficha', label: 'Ficha' }, { key: 'enlaces', label: 'Enlaces' }]}
        current=${tab}
        onChange=${setTab}
        >${panel}<//
      >
      <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="consulta-verificada">
        <${Heading} level=${2} id="consulta-verificada">Desde que se verificó<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${typeof verified === 'string' ? `Una persona la verificó el ${formatDay(verified)}.` : 'Ninguna persona la verificó todavía: tómela como una hipótesis.'}
        </p>
        ${
          compare
            ? change.data
              ? !change.data.verificada
                ? html`<p>No hay una versión verificada con la cual comparar.</p>`
                : change.data.sin_cambios
                  ? html`<p>No cambió nada desde que ${change.data.verificado_por ?? 'una persona'} la verificó.</p>`
                  : html`<${DiffView} title=${`Lo que cambió desde la versión que verificó ${change.data.verificado_por ?? 'una persona'}`} diff=${change.data.diff?.diff ?? ''} truncated=${Boolean(change.data.diff?.truncated)} />`
              : change.error
                ? html`<${ErrorBanner} ...${change.error} onRetry=${change.reload} />`
                : html`<${Spinner} label="Comparando" />`
            : html`<span><${Button} variant="secondary" size="sm" onClick=${() => setCompare(true)}>Qué cambió desde que se verificó<//></span>`
        }
      </section>
      <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="consulta-sirvio">
        <${Heading} level=${2} id="consulta-sirvio">¿Le sirvió?<//>
        <span class="group/actions flex flex-wrap items-center gap-2">
          ${ANSWERS.map(
            (one) => html`<${Button}
              key=${one.value}
              variant=${answer === one.value ? 'primary' : 'secondary'}
              size="sm"
              busy=${report.busy && answer === one.value}
              onClick=${() => {
                setAnswer(one.value);
                setNoteError('');
                if (one.value === 'util') void report.run('util');
              }}
              >${one.label}<//
            >`,
          )}
        </span>
        ${
          answer && answer !== 'util'
            ? html`<${Field} id="consulta-nota" label=${answer === 'incorrecta' ? 'Qué está mal' : 'Qué cambió'} error=${noteError}>
                <${Textarea} id="consulta-nota" value=${note} onInput=${(/** @type {string} */ value) => {
                  setNote(value);
                  setNoteError('');
                }} rows=${3} maxLength=${1000} invalid=${Boolean(noteError)} describedBy=${noteError ? 'consulta-nota-error' : undefined} required />
              <//>
              <span><${Button} size="sm" busy=${report.busy} onClick=${() => report.run(answer)}>Enviar<//></span>`
            : null
        }
      </section>`;
  }
  const badges = data
    ? html`<${Badge}>${typeLabel(String(data.frontmatter['tipo'] ?? ''))}<//>
        ${data.frontmatter['verificacion'] ? html`<${VerificationBadge} value=${data.frontmatter['verificacion']} />` : null}`
    : null;
  return html`<${PageTemplate} title=${title} badges=${badges} meta=${data ? html`<code class="text-nota text-suave">${data.id}</code>` : null} actions=${html`<${Link} to="/consulta" variant="secondary">Volver a la consulta<//>`}>
    ${entry.error ? html`<${ErrorBanner} ...${entry.error} onRetry=${entry.reload} />` : null}
    ${content}
  <//>`;
}
