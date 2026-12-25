// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Input } from '../components/atoms/Input.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { Textarea } from '../components/atoms/Textarea.js';
import { ConfidenceBadge } from '../components/molecules/ConfidenceBadge.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { ProjectSelect } from '../components/molecules/ProjectSelect.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { typeLabel } from '../core/entries.js';
import { formatDay } from '../core/format.js';
import { helpFor } from '../core/help.js';
import { html, useState } from '../core/html.js';
import { askPath, requestProblem } from '../core/requests.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { showToast } from '../hooks/useToast.js';

/** @typedef {import('../core/requests.js').Answer} Answer */

/** One answer: its confidence, its title with the link, its fragment and the day of its verdict. @param {{ answer: Answer }} props */
function AnswerItem({ answer }) {
  return html`<li class="grid gap-1 px-3 py-2 rounded-lg bg-hundido">
    <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <${ConfidenceBadge} value=${answer.confianza} />
      <${Link} to=${answer.enlace}>${answer.titulo}<//>
      <span class="text-nota text-suave">${typeLabel(answer.tipo)}${answer.proyecto ? ` · ${answer.proyecto}` : ''}${answer.fecha_verificacion ? ` · verificada el ${formatDay(answer.fecha_verificacion)}` : ''}</span>
    </div>
    <p class="text-nota wrap-anywhere">${answer.fragmento}</p>
  </li>`;
}

/**
 * «Preguntar a la base» (SC-2026-058), for every role: the three verified entries that answer best, each with its
 * fragment and its link; the answer is its sources. Without one, it says so, shows apart what is not verified, and
 * offers to ask for the topic. The question is not kept: what is kept is what the person decides to ask for.
 */
export function AskPage() {
  const [typed, setTyped] = useState('');
  const [question, setQuestion] = useState('');
  const [project, setProject] = useState('');
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/requests.js').AskResult>} */
  const result = useApi(askPath(question, project));
  const [asking, setAsking] = useState(false);
  const [draft, setDraft] = useState({ proyecto: '', titulo: '', detalle: '' });
  const [problem, setProblem] = useState(/** @type {string | undefined} */ (undefined));
  const send = useAction(async () => {
    const why = requestProblem(draft);
    if (why) {
      setProblem(why);
      return;
    }
    const made = /** @type {{ id: string }} */ (
      await api.post('/requests', { proyecto: draft.proyecto, titulo: draft.titulo.trim(), ...(draft.detalle.trim() ? { detalle: draft.detalle.trim() } : {}) })
    );
    showToast({ kind: 'ok', title: 'Tema pedido', detail: `${made.id}: alguien del proyecto lo toma y le avisa.` });
    setAsking(false);
    setDraft({ proyecto: '', titulo: '', detalle: '' });
  });
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    setQuestion(typed);
  };
  const data = result.data;
  return html`<${PageTemplate} help=${helpFor('/preguntar')} title="Preguntar" description="La respuesta son las entradas verificadas que mejor la responden, con su fuente.">
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>button]:min-h-8.5" role="search" onSubmit=${submit}>
      <${Field} id="preguntar-texto" label="Su pregunta">
        <${Input} id="preguntar-texto" type="search" value=${typed} onInput=${setTyped} placeholder="¿Cómo se concilian los cheques?" maxLength=${200} autocomplete="off" />
      <//>
      <${Field} id="preguntar-proyecto" label="Proyecto">
        <${ProjectSelect} id="preguntar-proyecto" value=${project} onChange=${setProject} first="Todos" />
      <//>
      <${Button} type="submit">Preguntar<//>
    </form>
    ${result.error ? html`<${ErrorBanner} ...${result.error} onRetry=${result.reload} />` : null}
    ${result.loading ? html`<${Spinner} label="Buscando la respuesta" />` : null}
    ${
      data
        ? html`<section class="grid gap-2" aria-label="Respuesta">
            ${
              data.verificadas.length
                ? html`<ul class="grid gap-1 p-0 list-none">${data.verificadas.map((answer) => html`<${AnswerItem} key=${answer.id} answer=${answer} />`)}</ul>`
                : html`<p class="font-medium" role="status">${data.aviso ?? 'No hay una entrada verificada sobre esto.'}</p>`
            }
            ${
              data.sin_verificar.length
                ? html`<details class="[&>summary]:text-nota [&>summary]:text-suave" open=${!data.verificadas.length}>
                    <summary>Sin verificar (${data.sin_verificar.length}): nadie las comprobó todavía</summary>
                    <ul class="grid gap-1 p-0 mt-2 list-none">${data.sin_verificar.map((answer) => html`<${AnswerItem} key=${answer.id} answer=${answer} />`)}</ul>
                  </details>`
                : null
            }
            ${data.puede_pedir && !asking ? html`<div><${Button} variant="secondary" onClick=${() => setAsking(true)}>Pedir este tema<//></div>` : null}
          </section>`
        : null
    }
    ${
      asking
        ? html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave" aria-labelledby="pedir-tema">
            <h2 id="pedir-tema" class="text-cuerpo font-semibold">Pedir el tema</h2>
            <p class="text-nota text-suave">Diga qué necesita que se documente. Su búsqueda no se guarda: se guarda lo que escriba aquí, con su nombre.</p>
            <${Field} id="pedir-proyecto" label="Proyecto">
              <${ProjectSelect} id="pedir-proyecto" value=${draft.proyecto} onChange=${(/** @type {string} */ proyecto) => setDraft({ ...draft, proyecto })} first="Elija uno" />
            <//>
            <${Field} id="pedir-titulo" label="Qué necesita" error=${problem}>
              <${Input} id="pedir-titulo" value=${draft.titulo} onInput=${(/** @type {string} */ titulo) => setDraft({ ...draft, titulo })} maxLength=${120} invalid=${Boolean(problem)} />
            <//>
            <${Field} id="pedir-detalle" label="Para qué (opcional)">
              <${Textarea} id="pedir-detalle" value=${draft.detalle} onInput=${(/** @type {string} */ detalle) => setDraft({ ...draft, detalle })} rows=${3} maxLength=${4000} />
            <//>
            <div class="flex flex-wrap gap-2">
              <${Button} busy=${send.busy} onClick=${() => send.run()}>Pedir<//>
              <${Button} variant="secondary" onClick=${() => setAsking(false)}>Cancelar<//>
            </div>
          </section>`
        : null
    }
  <//>`;
}
