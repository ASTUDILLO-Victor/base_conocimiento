// @ts-check
import { Badge } from '../components/atoms/Badge.js';
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Input } from '../components/atoms/Input.js';
import { Link } from '../components/atoms/Link.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { CopyField } from '../components/molecules/CopyField.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { BranchPicker } from '../components/organisms/BranchPicker.js';
import { ContractPreview } from '../components/organisms/ContractPreview.js';
import { GraphsOverview } from '../components/organisms/GraphsOverview.js';
import { IgnorePreview } from '../components/organisms/IgnorePreview.js';
import { ManualContracts } from '../components/organisms/ManualContracts.js';
import { RepoPicker } from '../components/organisms/RepoPicker.js';
import { WizardSteps } from '../components/organisms/WizardSteps.js';
import { api } from '../core/api.js';
import { describeError } from '../core/errors.js';
import { REFRESH_MS, REVISION_LABELS, revisionValues, shouldRefresh, toRevision, validateRevision } from '../core/graphs.js';
import { html, useEffect, useState } from '../core/html.js';
import {
  buildEstimate,
  CLAUDE_COMMAND,
  cannotLeaveBranches,
  cannotLeaveIgnores,
  cannotLeaveRepos,
  changesOf,
  defaultBuild,
  extraExclusions,
  hasContractsStep,
  lines,
  megabytes,
  normalizeUrl,
  PREVIEW_DELAY_MS,
  pathToTry,
  previewKey,
  previewToRefresh,
  toContractsSave,
  toWizardSave,
  wizardRows,
} from '../core/wizard.js';
import { useApi } from '../hooks/useApi.js';
import { useAutoRefresh } from '../hooks/useAutoRefresh.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/types.js').WizardView} WizardView
 * @typedef {import('../core/types.js').WizardProbe} WizardProbe
 * @typedef {import('../core/types.js').WizardBranches} WizardBranches
 * @typedef {import('../core/types.js').WizardPreview} WizardPreview
 * @typedef {import('../core/types.js').ContractsPreview} ContractsPreview
 * @typedef {import('../core/types.js').GraphsOverview} GraphsData
 * @typedef {import('../core/types.js').ManualContract} ManualContract
 * @typedef {import('../core/wizard.js').WizardRow} WizardRow
 * @typedef {{ title: string, detail?: string, problems?: string[], requestId?: string }} Failure
 */

/**
 * How long the page waits for what the server asks the builder (SC-2026-041), a little past the server's own wait
 * (src/service/graph-wizard.ts): whether GitLab answers and the branches, a minute; a preview, ten.
 */
const PROBE_WAIT_MS = 75_000;
const PREVIEW_WAIT_MS = 11 * 60_000;

/** A failure as the banners show it. @param {unknown} failure @returns {Failure} */
function failureOf(failure) {
  const { title, detail, problems, requestId } = describeError(failure);
  return { title, ...(detail ? { detail } : {}), ...(problems?.length ? { problems } : {}), ...(requestId ? { requestId } : {}) };
}

/**
 * The graphs' wizard of a project (SC-2026-014), in its «Grafos» tab: six steps that configure what the builder graphs
 * without writing a branch or a path by hand. Each step checks what it needs before letting the administrator go on;
 * saving notes the step reached, which the wizard opens again. The builder answers what only it can (GitLab and the
 * branch's files): with it off, those steps say where to turn it on.
 * @param {{ code: string, onClose: () => void, onOpenContracts?: () => void }} props
 */
export function GraphWizard({ code, onClose, onOpenContracts }) {
  /** @type {import('../hooks/useApi.js').ApiState<WizardView>} */
  const view = useApi(`/graphs/wizard/${code}`);
  if (view.error) {
    return html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ErrorBanner} ...${view.error} onRetry=${view.reload} />
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Button} variant="ghost" onClick=${onClose}>Cerrar el asistente<//></div>
    </section>`;
  }
  if (!view.data) return html`<${Spinner} label="Abriendo el asistente" />`;
  return html`<${WizardBody} code=${code} view=${view.data} onClose=${onClose} onOpenContracts=${onOpenContracts} />`;
}

/** @param {{ code: string, view: WizardView, onClose: () => void, onOpenContracts?: (() => void) | undefined }} props */
function WizardBody({ code, view, onClose, onOpenContracts }) {
  const [rows, setRows] = useState(() => wizardRows(view));
  const [step, setStep] = useState(() => Math.min(Math.max(view.paso, 1), 6));
  const [reached, setReached] = useState(view.paso);
  const [busy, setBusy] = useState(/** @type {string | undefined} */ (undefined));
  const [failure, setFailure] = useState(/** @type {Failure | null} */ (null));
  const [blocked, setBlocked] = useState(/** @type {string | undefined} */ (undefined));
  const [revision, setRevision] = useState(() => revisionValues(view.revision));
  // Until the administrator chooses, tonight when a marked repository has no graph yet, now otherwise.
  const [chosen, setChosen] = useState(/** @type {'ahora' | 'esta_noche' | undefined} */ (undefined));
  const construir = chosen ?? defaultBuild(rows);
  const [saved, setSaved] = useState(view.paso >= 4);
  const [manuales, setManuales] = useState(/** @type {ManualContract[]} */ (view.contratos?.manuales ?? []));
  const [contracts, setContracts] = useState(/** @type {ContractsPreview | undefined} */ (undefined));
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState(/** @type {string | undefined} */ (undefined));
  const [ends, setEnds] = useState(() => pathToTry(view.contratos?.manuales ?? []) ?? { source: '', target: '' });
  const [path, setPath] = useState(/** @type {string | undefined} */ (undefined));
  const builderOn = view.constructor.corre;
  const marked = rows.filter((row) => row.marcado);
  /** Each repository of the card as the wizard found it, to say what saving changes. */
  const savedRepos = new Map(view.repos.map((repo) => [repo.repositorio, repo]));
  const contractsStep = hasContractsStep(rows);
  /** @type {import('../hooks/useApi.js').ApiState<GraphsData>} */
  const graphs = useApi(step >= 4 ? '/graphs' : null);
  const projectGraphs = graphs.data?.grafos.filter((row) => row.proyecto === code) ?? [];
  useAutoRefresh(step === 4 && saved && shouldRefresh(graphs.data && { ...graphs.data, grafos: projectGraphs }, undefined), graphs.reload, REFRESH_MS);
  const graphed = [...new Set(projectGraphs.filter((row) => row.grafo && row.repo !== '_contratos').map((row) => row.repo))];

  /** Runs `work` with `name` busy, and shows what failed. @param {string} name @param {() => Promise<void>} work */
  const run = async (name, work) => {
    setBusy(name);
    setFailure(null);
    try {
      await work();
    } catch (error) {
      setFailure(failureOf(error));
    } finally {
      setBusy(undefined);
    }
  };

  /** @param {WizardRow[]} next */
  const changeRows = (next) => {
    setRows(next);
    setBlocked(undefined);
  };

  const probe = () =>
    run('probar', async () => {
      const result = /** @type {{ resultados: WizardProbe[] }} */ (
        await api.post(`/graphs/wizard/${code}/repos/test`, { repositorios: marked.map((row) => row.repositorio) }, { timeoutMs: PROBE_WAIT_MS })
      );
      const byUrl = new Map(result.resultados.map((one) => [normalizeUrl(one.repositorio), one]));
      changeRows(rows.map((row) => (byUrl.has(normalizeUrl(row.repositorio)) ? { ...row, probe: byUrl.get(normalizeUrl(row.repositorio)) } : row)));
    });

  // The branches, when the second step opens, for the marked repositories that do not have them yet.
  useEffect(() => {
    if (step !== 2 || !builderOn) return;
    const missing = rows.filter((row) => row.marcado && !row.ramas);
    if (!missing.length) return;
    void run('ramas', async () => {
      const found = await Promise.all(
        missing.map(async (row) => {
          const query = new URLSearchParams({ repositorio: row.repositorio });
          return /** @type {WizardBranches} */ (await api.get(`/graphs/wizard/${code}/branches?${query}`, { timeoutMs: PROBE_WAIT_MS }));
        }),
      );
      const byUrl = new Map(found.map((one) => [normalizeUrl(one.repositorio), one]));
      setRows((current) =>
        current.map((row) => {
          const ramas = byUrl.get(normalizeUrl(row.repositorio));
          if (!ramas) return row;
          return { ...row, ramas, rama: ramas.ramas.includes(row.rama) ? row.rama : (ramas.sugerida ?? '') };
        }),
      );
    });
  }, [step]);

  /** The preview of `row` with its values now, which the row notes: asked, and once it answers, shown. @param {WizardRow} row */
  const preview = (row) => {
    const key = previewKey(row);
    setRows((current) => current.map((one) => (one.repositorio === row.repositorio ? { ...one, pedido_de: key } : one)));
    return run(`vista:${row.repositorio}`, async () => {
      const result = /** @type {WizardPreview} */ (
        await api.post(
          `/graphs/wizard/${code}/preview`,
          { repositorio: row.repositorio, rama: row.rama, perfil: row.perfil, excluir: lines(row.excluir) },
          { timeoutMs: PREVIEW_WAIT_MS },
        )
      );
      setRows((current) => current.map((one) => (one.repositorio === row.repositorio ? { ...one, preview: result, preview_de: key } : one)));
    });
  };

  // The preview again, a moment after the profile or the exclusions of a repository that has one change.
  useEffect(() => {
    if (step !== 3 || !builderOn || busy) return undefined;
    const stale = previewToRefresh(rows);
    if (!stale) return undefined;
    const timer = setTimeout(() => void preview(stale), PREVIEW_DELAY_MS);
    return () => clearTimeout(timer);
  }, [step, rows, busy]);

  const save = () =>
    run('guardar', async () => {
      await api.put(`/graphs/wizard/${code}`, toWizardSave(rows, toRevision(revision), construir));
      setSaved(true);
      setReached((value) => Math.max(value, 4));
      setRows((current) => current.map((row) => ({ ...row, nuevo: false, configurado: row.configurado || row.marcado })));
      showToast({
        kind: 'ok',
        title: 'Configuración guardada',
        detail:
          construir === 'ahora' ? 'El constructor empieza en su próximo minuto.' : `El constructor construye de ${view.ventana.desde} a ${view.ventana.hasta}.`,
      });
      graphs.reload();
    });

  // What the contracts' rules find today, when the fifth step opens.
  useEffect(() => {
    if (step !== 5) return;
    void run('contratos', async () => {
      setContracts(/** @type {ContractsPreview} */ (await api.post('/graphs/contracts/preview', { project: code })));
    });
  }, [step]);

  const saveContracts = () =>
    run('guardar-contratos', async () => {
      await api.put(`/graphs/wizard/${code}`, toContractsSave(view.contratos, manuales));
      showToast({ kind: 'ok', title: 'Contratos guardados', detail: 'El constructor rearma la capa en su próximo minuto.' });
      // The path to try in the last step: the first contract declared by hand, unless one is already written.
      setEnds((current) => (current.source.trim() || current.target.trim() ? current : (pathToTry(manuales) ?? current)));
      setReached((value) => Math.max(value, 5));
      setStep(6);
    });

  const ask = () =>
    run('consultar', async () => {
      const result = /** @type {{ texto: string }} */ (await api.post('/graphs/query', { project: code, query: query.trim() }));
      setAnswer(result.texto);
    });

  const walk = () =>
    run('camino', async () => {
      const result = /** @type {{ texto: string }} */ (
        await api.post('/graphs/path', { project: code, source: ends.source.trim(), target: ends.target.trim() })
      );
      setPath(result.texto);
    });

  const finish = () =>
    run('terminar', async () => {
      await api.put(`/graphs/wizard/${code}`, { paso: 6 });
      onClose();
    });

  /** The step after `paso`, leaving out the contracts with a single repository. @param {number} paso */
  const after = (paso) => (paso + 1 === 5 && !contractsStep ? 6 : paso + 1);
  const before = (/** @type {number} */ paso) => (paso - 1 === 5 && !contractsStep ? 4 : paso - 1);
  const next = () => {
    const reason = step === 1 ? cannotLeaveRepos(rows) : step === 2 ? cannotLeaveBranches(rows) : step === 3 ? cannotLeaveIgnores(rows) : undefined;
    setBlocked(reason);
    if (reason) return;
    const target = after(step);
    setReached((value) => Math.max(value, target));
    setStep(target);
  };
  /** @param {number} paso */
  const open = (paso) => {
    setBlocked(undefined);
    setStep(paso);
  };
  const revisionProblem = validateRevision(revision);

  return html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="asistente-titulo">
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Heading} level=${2} id="asistente-titulo">Configurar paso a paso<//>
      <${Button} variant="ghost" size="sm" onClick=${onClose}>Cerrar el asistente<//>
    </div>
    <${WizardSteps} current=${step} reached=${reached} skip=${contractsStep ? [] : [5]} onOpen=${open} />
    ${
      builderOn
        ? null
        : html`<p class="text-nota">
            <${Badge} tone="warn" dot>Constructor apagado<//> El asistente le pregunta a GitLab a través del constructor: enciéndalo en <${Link} to="/grafos?pestana=constructor">Sistema → Grafos<//> para probar los repositorios, ver sus ramas y la vista previa.
          </p>`
    }
    ${failure ? html`<${ErrorBanner} ...${failure} />` : null}

    ${step === 1 ? html`<${RepoPicker} rows=${rows} busy=${busy === 'probar'} builderOn=${builderOn} onChange=${changeRows} onProbe=${probe} />` : null}
    ${step === 2 ? html`<${BranchPicker} rows=${rows} loading=${busy === 'ramas'} onChange=${changeRows} />` : null}
    ${
      step === 3
        ? html`<${IgnorePreview}
            rows=${rows}
            busy=${busy?.startsWith('vista:') ?? false}
            builderOn=${builderOn}
            error=${null}
            onChange=${changeRows}
            onPreview=${preview}
          />`
        : null
    }
    ${
      step === 4
        ? html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <ul class="grid gap-1 p-0 list-none" aria-label="Lo que se guarda">
              ${rows
                .filter((row) => row.marcado || row.configurado)
                .map((row) => {
                  const last = projectGraphs.find((graph) => graph.repo === row.nombre)?.ultima_construccion_ms;
                  return html`<li key=${row.repositorio}>
                    <strong>${row.nombre}</strong>
                    ${
                      row.marcado
                        ? html`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> · rama ${row.rama} · perfil ${row.perfil} · ${extraExclusions(lines(row.excluir).length)}${
                            row.preview ? ` · unos ${megabytes(row.preview.bytes_estimados)}` : ''
                          }</span>`
                        : null
                    }
                    <span class="block text-nota text-tenue">${changesOf(row, savedRepos.get(row.repositorio)).join(' · ')}</span>
                    ${row.marcado ? html`<span class="block text-nota text-tenue">${buildEstimate(last, row.preview?.entran)}</span>` : null}
                  </li>`;
                })}
            </ul>
            <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
              <${Field} id="asistente-revision" label="Cuándo se revisa" hint="Cada cierto tiempo, el constructor pregunta a GitLab y construye solo lo que cambió.">
                <${Select}
                  id="asistente-revision"
                  value=${revision.modo}
                  options=${Object.entries(REVISION_LABELS).map(([value, label]) => ({ value, label }))}
                  onChange=${(/** @type {string} */ modo) => setRevision((current) => ({ ...current, modo: /** @type {'periodica' | 'a_pedido'} */ (modo) }))}
                  describedBy="asistente-revision-hint"
                />
              <//>
              ${
                revision.modo === 'periodica'
                  ? html`<${Field} id="asistente-minutos" label="Cada cuántos minutos" hint="Vacío: los del constructor." error=${revisionProblem}>
                      <${Input}
                        id="asistente-minutos"
                        type="number"
                        min="1"
                        max="1440"
                        value=${revision.minutos}
                        onInput=${(/** @type {string} */ minutos) => setRevision((current) => ({ ...current, minutos }))}
                        invalid=${Boolean(revisionProblem)}
                        describedBy="asistente-minutos-hint"
                      />
                    <//>`
                  : null
              }
              <${Field}
                id="asistente-construir"
                label="Cuándo construir"
                hint="Con un repositorio que todavía no tiene grafo, esta noche por omisión: la primera construcción de uno grande puede tardar casi una hora."
              >
                <${Select}
                  id="asistente-construir"
                  value=${construir}
                  options=${[
                    { value: 'ahora', label: 'Ahora' },
                    { value: 'esta_noche', label: `Esta noche (de ${view.ventana.desde} a ${view.ventana.hasta})` },
                  ]}
                  onChange=${(/** @type {string} */ value) => setChosen(value === 'esta_noche' ? 'esta_noche' : 'ahora')}
                  describedBy="asistente-construir-hint"
                />
              <//>
            </div>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${Button} busy=${busy === 'guardar'} disabled=${Boolean(revisionProblem)} onClick=${save}>${saved ? 'Guardar de nuevo' : 'Guardar y construir'}<//>
            </div>
            ${
              saved
                ? html`<${Heading} level=${3}>Avance<//>
                    ${
                      graphs.data
                        ? html`<${GraphsOverview} rows=${projectGraphs} now=${Date.now()} showProject=${false} empty="Todavía no hay grafos: el constructor los trae en su próximo minuto." />`
                        : html`<${Spinner} label="Cargando el avance" />`
                    }`
                : null
            }
          </div>`
        : null
    }
    ${
      step === 5
        ? html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Las reglas automáticas unen los repositorios por las variables con la URL de cada servicio, las rutas del gateway y el proxy del
              front. Esto es lo que encuentran hoy, con lo último que leyó el constructor:
            </p>
            <${ContractPreview} preview=${contracts} loading=${busy === 'contratos'} now=${Date.now()} />
            ${onOpenContracts ? html`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Button} variant="ghost" size="sm" onClick=${onOpenContracts}>Editar las reglas en la pestaña Contratos<//></div>` : null}
            <${Heading} level=${3}>Contratos a mano<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Lo que las reglas no ven, como una cola, un evento o una tabla que dos repositorios usan, se declara aquí, entre nodos que existen en los grafos.</p>
            ${
              graphed.length
                ? html`<${ManualContracts} code=${code} repos=${graphed} manuales=${manuales} onChange=${setManuales} />`
                : html`<p class="text-nota">Los contratos a mano se declaran cuando los repositorios tienen su grafo: vuelva cuando termine la construcción.</p>`
            }
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${Button} busy=${busy === 'guardar-contratos'} onClick=${saveContracts}>Guardar los contratos y seguir<//>
            </div>
          </div>`
        : null
    }
    ${
      step === 6
        ? html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${Field} id="asistente-consulta" label="Una pregunta al grafo" hint="Nombres de clases, funciones o archivos del proyecto, como los usaría un agente.">
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                <${Input} id="asistente-consulta" value=${query} onInput=${setQuery} placeholder=${marked[0]?.nombre ?? ''} describedBy="asistente-consulta-hint" />
                <${Button} variant="secondary" busy=${busy === 'consultar'} disabled=${query.trim().length < 2} onClick=${ask}>Consultar el grafo<//>
              </div>
            <//>
            ${answer ? html`<pre class="max-h-80 overflow-y-auto"><code>${answer}</code></pre>` : null}
            ${
              graphed.length >= 2
                ? html`<${Field} id="asistente-desde" label="Un camino entre dos repositorios" hint="Ids exactos (repositorio::nodo) o nombres; cruza por los contratos.">
                      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                        <${Input} id="asistente-desde" value=${ends.source} onInput=${(/** @type {string} */ source) => setEnds((current) => ({ ...current, source }))} placeholder="desde" describedBy="asistente-desde-hint" />
                        <label class="sr-only" for="asistente-hacia">Hacia</label>
                        <${Input} id="asistente-hacia" value=${ends.target} onInput=${(/** @type {string} */ target) => setEnds((current) => ({ ...current, target }))} placeholder="hacia" />
                        <${Button} variant="secondary" busy=${busy === 'camino'} disabled=${!ends.source.trim() || !ends.target.trim()} onClick=${walk}>Buscar el camino<//>
                      </div>
                    <//>
                    ${path ? html`<pre class="max-h-80 overflow-y-auto"><code>${path}</code></pre>` : null}`
                : null
            }
            <p>En Claude Code, dentro de un repositorio del proyecto, el contexto de una tarea ya consulta este grafo (MCP kb-grafos):</p>
            <${CopyField} id="asistente-comando" label="Comando" value=${CLAUDE_COMMAND} />
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${Button} busy=${busy === 'terminar'} onClick=${finish}>Terminar<//>
            </div>
          </div>`
        : null
    }

    ${blocked ? html`<p class="text-nota font-medium text-error animate-cae" role="alert">${blocked}</p>` : null}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${step > 1 ? html`<${Button} variant="secondary" onClick=${() => open(before(step))}>Atrás<//>` : html`<span></span>`}
      ${step <= 3 || (step === 4 && saved) ? html`<${Button} onClick=${next}>Siguiente<//>` : null}
    </div>
  </section>`;
}
