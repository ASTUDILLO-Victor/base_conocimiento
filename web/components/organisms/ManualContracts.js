// @ts-check
import { api } from '../../core/api.js';
import { describeError } from '../../core/errors.js';
import { html, useState } from '../../core/html.js';
import { manualProblems, RELATION_LABELS } from '../../core/wizard.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {import('../../core/types.js').ManualContract} ManualContract
 * @typedef {import('../../core/types.js').FoundNode} FoundNode
 * @typedef {{ repo: string, nodo: string, label?: string }} End
 */

/**
 * One end of a contract: the repository and a node of its graph, found by its name (only nodes that exist can be chosen).
 * @param {{ id: string, label: string, code: string, repos: string[], value: End | undefined, error?: string, onChange: (end: End | undefined) => void }} props
 */
function NodePicker({ id, label, code, repos, value, error, onChange }) {
  const [repo, setRepo] = useState(value?.repo ?? repos[0] ?? '');
  const [text, setText] = useState('');
  const [found, setFound] = useState(/** @type {FoundNode[]} */ ([]));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(/** @type {string | undefined} */ (undefined));
  const search = async () => {
    if (!text.trim()) return;
    setBusy(true);
    setProblem(undefined);
    try {
      const query = new URLSearchParams({ project: code, repo, q: text.trim() });
      const answer = /** @type {{ nodos: FoundNode[] }} */ (await api.get(`/graphs/nodes?${query}`));
      setFound(answer.nodos);
      if (!answer.nodos.length) setProblem('Ningún nodo de ese grafo coincide: pruebe con otro nombre.');
    } catch (failure) {
      setProblem(describeError(failure).detail ?? describeError(failure).title);
    } finally {
      setBusy(false);
    }
  };
  return html`<fieldset class="grid gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
    <legend class="text-sm font-semibold">${label}</legend>
    <div class="items-center flex flex-wrap gap-2">
      <label class="sr-only" for=${`${id}-repo`}>${label}: repositorio</label>
      <${Select}
        id=${`${id}-repo`}
        value=${repo}
        options=${repos.map((name) => ({ value: name, label: name }))}
        onChange=${(/** @type {string} */ name) => {
          setRepo(name);
          setFound([]);
          onChange(undefined);
        }}
      />
      <label class="sr-only" for=${`${id}-buscar`}>${label}: nombre del nodo</label>
      <${Input} id=${`${id}-buscar`} value=${text} onInput=${setText} placeholder="Nombre de una clase, función o archivo" />
      <${Button} variant="secondary" size="sm" busy=${busy} disabled=${!text.trim()} onClick=${search}>Buscar<//>
    </div>
    ${value ? html`<p>Elegido: <code>${value.repo}::${value.nodo}</code>${value.label ? html` <span class="text-ink-muted">(${value.label})</span>` : null}</p>` : null}
    ${error ? html`<p class="m-0 text-danger text-sm">${error}</p>` : null}
    ${problem ? html`<p class="text-ink-muted">${problem}</p>` : null}
    ${
      found.length
        ? html`<ul class="grid gap-1 m-0 p-0 list-none">
            ${found.map(
              (node) => html`<li key=${node.id}>
                <${Button} variant="ghost" size="sm" onClick=${() => onChange({ repo, nodo: node.id, label: node.label })}>${node.label}<//>
                <span class="block text-ink-muted text-(length:--kb-size-sm)">${node.archivo}${node.linea ? `:${node.linea.replace(/^L/, '')}` : ''}</span>
              </li>`,
            )}
          </ul>`
        : null
    }
  </fieldset>`;
}

/**
 * The contracts declared by hand (SC-2026-014): what the rules do not see between the repositories of a project, such
 * as a queue, an event or a shared table, each from a node of a graph to a node of another (or the same), with its
 * relation and a short note.
 * @param {{ code: string, repos: string[], manuales: ManualContract[], onChange: (manuales: ManualContract[]) => void }} props
 */
export function ManualContracts({ code, repos, manuales, onChange }) {
  const [desde, setDesde] = useState(/** @type {End | undefined} */ (undefined));
  const [hacia, setHacia] = useState(/** @type {End | undefined} */ (undefined));
  const [relacion, setRelacion] = useState('QUEUE');
  const [nota, setNota] = useState('');
  const [problems, setProblems] = useState(/** @type {Record<string, string>} */ ({}));
  const [round, setRound] = useState(0);
  const add = () => {
    const found = manualProblems({ ...(desde ? { desde } : {}), ...(hacia ? { hacia } : {}), relacion, nota });
    setProblems(found);
    if (Object.keys(found).length || !desde || !hacia) return;
    const contract = /** @type {ManualContract} */ ({
      desde: { repo: desde.repo, nodo: desde.nodo },
      hacia: { repo: hacia.repo, nodo: hacia.nodo },
      relacion,
      ...(nota.trim() ? { nota: nota.trim() } : {}),
    });
    onChange([...manuales, contract]);
    setDesde(undefined);
    setHacia(undefined);
    setNota('');
    // New pickers: the searches of the contract just added are done.
    setRound((value) => value + 1);
  };
  const options = Object.entries(RELATION_LABELS).map(([value, label]) => ({ value, label }));
  return html`<div class="grid gap-3 [:where(&>*)]:my-0">
    ${
      manuales.length
        ? html`<ul class="grid gap-1 m-0 p-0 list-none">
            ${manuales.map(
              (one, index) => html`<li key=${`${one.desde.repo}::${one.desde.nodo}->${one.hacia.repo}::${one.hacia.nodo}:${one.relacion}`}>
                <code>${one.desde.repo}::${one.desde.nodo}</code> → <code>${one.hacia.repo}::${one.hacia.nodo}</code>
                <span class="text-ink-muted"> (${RELATION_LABELS[one.relacion]}${one.nota ? `: ${one.nota}` : ''})</span>
                <${Button} variant="ghost" size="sm" onClick=${() => onChange(manuales.filter((_, at) => at !== index))}>Quitar<//>
              </li>`,
            )}
          </ul>`
        : html`<p class="text-ink-muted">Todavía no hay contratos a mano.</p>`
    }
    <div key=${round} class="items-start grid gap-6 grid-cols-[repeat(auto-fit,minmax(min(22rem,100%),1fr))]">
      <${NodePicker} id="contrato-desde" label="Desde" code=${code} repos=${repos} value=${desde} error=${problems['desde']} onChange=${setDesde} />
      <${NodePicker} id="contrato-hacia" label="Hacia" code=${code} repos=${repos} value=${hacia} error=${problems['hacia']} onChange=${setHacia} />
    </div>
    <div class="items-center flex flex-wrap gap-2">
      <${Field} id="contrato-relacion" label="Relación" error=${problems['relacion']}>
        <${Select} id="contrato-relacion" value=${relacion} options=${options} onChange=${setRelacion} />
      <//>
      <${Field} id="contrato-nota" label="Nota (opcional)" error=${problems['nota']}>
        <${Input} id="contrato-nota" value=${nota} onInput=${setNota} maxLength=${200} placeholder="por ejemplo: cola de pedidos" />
      <//>
    </div>
    <div class="items-center flex flex-wrap gap-2">
      <${Button} variant="secondary" onClick=${add}>Agregar el contrato<//>
    </div>
  </div>`;
}
