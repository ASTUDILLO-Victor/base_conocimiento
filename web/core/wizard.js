// @ts-check
import { durationText } from './graphs.js';

/**
 * The rules of the graphs' wizard (SC-2026-014) that need no browser: its steps, when each one lets the administrator go
 * on, what GitLab's answer for a repository means, what a preview warns about, when it is asked again, what saving
 * changes, and the bodies the API takes for each step. They repeat the server's (src/service/graph-wizard.ts): the
 * server has the last word.
 *
 * @typedef {import('./types.js').WizardView} WizardView
 * @typedef {import('./types.js').WizardProbe} WizardProbe
 * @typedef {import('./types.js').WizardBranches} WizardBranches
 * @typedef {import('./types.js').WizardPreview} WizardPreview
 * @typedef {import('./types.js').GraphProfile} GraphProfile
 * @typedef {import('./types.js').ManualContract} ManualContract
 * @typedef {import('./types.js').ContractRules} ContractRules
 * @typedef {import('./types.js').ProjectRevision} ProjectRevision
 * @typedef {import('../components/atoms/Badge.js').Tone} Tone
 * @typedef {{
 *   repositorio: string, nombre: string, nuevo: boolean, configurado: boolean, marcado: boolean,
 *   rama: string, perfil: GraphProfile, excluir: string, credencial: string | null,
 *   grafo?: { rama: string, commit: string, nodos: number },
 *   probe?: WizardProbe, ramas?: WizardBranches, preview?: WizardPreview,
 *   preview_de?: string, pedido_de?: string,
 * }} WizardRow A repository as the wizard holds it while the administrator goes through the steps; `preview_de` and
 * `pedido_de`, the values (`previewKey`) of the preview it shows and of the last one asked.
 */

/** The six steps, in order. */
export const WIZARD_STEPS = /** @type {const} */ ([
  { paso: 1, label: 'Repositorios' },
  { paso: 2, label: 'Rama' },
  { paso: 3, label: 'Qué entra en el grafo' },
  { paso: 4, label: 'Revisar y construir' },
  { paso: 5, label: 'Contratos' },
  { paso: 6, label: 'Probar' },
]);

/** A new repository's address as the server takes it: https, without a user, ending in its name. */
const NEW_REPOSITORY = /^https:\/\/[^\s/?#@]+(?:\/[^\s/?#@]+)+$/i;
/** A repository's name as a folder: what the server keeps its graph under. */
const REPO_NAME = /^[a-z0-9][a-z0-9._-]{0,99}$/;

/** A repository's URL as git prints it in any of its forms, reduced to compare two. @param {string} url */
export function normalizeUrl(url) {
  return url
    .trim()
    .toLowerCase()
    .replace(/^[a-z+]+:\/\//, '')
    .replace(/^[^@/]+@/, '')
    .replace(/\/+$/, '')
    .replace(/\.git$/, '')
    .replace(/^([^/:]+):\d+\//, '$1/')
    .replace(':', '/');
}

/** `…/backend/gateway.git` → `gateway`. @param {string} url */
export function repositoryName(url) {
  return normalizeUrl(url).split('/').pop() ?? '';
}

/**
 * The rows of the wizard from what the server shows: the active repositories marked; when none is configured yet,
 * every repository of the card, which is what a new project of microservices wants.
 * @param {WizardView} view
 * @returns {WizardRow[]}
 */
export function wizardRows(view) {
  const fresh = !view.repos.some((repo) => repo.configurado);
  return view.repos.map((repo) => ({
    repositorio: repo.repositorio,
    nombre: repo.nombre,
    nuevo: false,
    configurado: repo.configurado,
    marcado: fresh || repo.activo,
    rama: repo.rama ?? repo.rama_efectiva ?? '',
    perfil: repo.perfil,
    excluir: (repo.excluir ?? []).join('\n'),
    credencial: repo.credencial,
    ...(repo.grafo ? { grafo: repo.grafo } : {}),
  }));
}

/**
 * A new repository added by its address, marked; or why it cannot be: not an https address of a repository, a name that
 * cannot be a folder, or one already in the list.
 * @param {WizardRow[]} rows
 * @param {string} text
 * @returns {{ rows: WizardRow[] } | { error: string }}
 */
export function addRepository(rows, text) {
  const url = text.trim();
  if (!NEW_REPOSITORY.test(url)) return { error: 'Pegue la dirección https del repositorio, como https://gitlab.viamatica.com/grupo/repositorio.git' };
  const nombre = repositoryName(url);
  if (!REPO_NAME.test(nombre)) return { error: `El nombre ${nombre} no sirve: use minúsculas, números, puntos, guiones o guiones bajos.` };
  if (rows.some((row) => normalizeUrl(row.repositorio) === normalizeUrl(url))) return { error: 'Ese repositorio ya está en la lista.' };
  return {
    rows: [...rows, { repositorio: url, nombre, nuevo: true, configurado: false, marcado: true, rama: '', perfil: 'node-ts', excluir: '', credencial: null }],
  };
}

/** What GitLab's answer for a repository means: its word and its tone. */
export const PROBE_STATES = /** @type {const} */ ({
  responde: { label: 'GitLab responde', tone: 'ok' },
  sin_rama: { label: 'GitLab responde; la rama no existe: elíjala en el paso 2', tone: 'info' },
  sin_credencial: { label: 'Sin credencial para su grupo', tone: 'danger' },
  rechazada: { label: 'GitLab rechazó la credencial', tone: 'danger' },
  sin_respuesta: { label: 'GitLab no responde', tone: 'warn' },
});

/** @param {string} state @returns {{ label: string, tone: Tone }} */
export function probeState(state) {
  return Object.hasOwn(PROBE_STATES, state) ? PROBE_STATES[/** @type {keyof typeof PROBE_STATES} */ (state)] : { label: state, tone: 'neutral' };
}

/** GitLab answered for it: on the branch asked for, or without it (the branch is chosen in the next step). @param {WizardRow} row */
function reached(row) {
  return row.probe?.estado === 'responde' || row.probe?.estado === 'sin_rama';
}

/**
 * Why the first step does not let the administrator go on, or undefined when it does: a repository marked, and GitLab
 * answering for each one marked.
 * @param {WizardRow[]} rows
 * @returns {string | undefined}
 */
export function cannotLeaveRepos(rows) {
  const marked = rows.filter((row) => row.marcado);
  if (!marked.length) return 'Marque al menos un repositorio.';
  const untested = marked.filter((row) => !row.probe);
  if (untested.length) return `Toque «Probar GitLab» para comprobar que el servidor llega a ${untested.map((row) => row.nombre).join(', ')}.`;
  const failing = marked.find((row) => !reached(row));
  return failing ? `${failing.nombre}: ${probeState(failing.probe?.estado ?? '').label}.` : undefined;
}

/** Why the second step does not let the administrator go on: each marked repository needs one of its branches. @param {WizardRow[]} rows */
export function cannotLeaveBranches(rows) {
  const missing = rows.filter((row) => row.marcado && !(row.ramas?.ramas.includes(row.rama) ?? false));
  return missing.length ? `Elija la rama de ${missing.map((row) => row.nombre).join(', ')}.` : undefined;
}

/** The lines of a list, without blanks. @param {string} text */
export function lines(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

const MAX_EXCLUDE = 200;

/** What is wrong with a repository's exclusions, as the server checks them: up to 200 lines of up to 300 characters. @param {string} text */
export function exclusionProblem(text) {
  const found = lines(text);
  if (found.length > MAX_EXCLUDE) return `Hasta ${MAX_EXCLUDE} líneas.`;
  if (found.some((line) => line.length > 300)) return 'Cada línea, hasta 300 caracteres.';
  // biome-ignore lint/suspicious/noControlCharactersInRegex: the control characters are what is refused.
  if (found.some((line) => /[\u0000-\u001f\u007f]/.test(line))) return 'Sin caracteres de control.';
  return undefined;
}

/** How long after the last change of a profile or of the exclusions the preview is asked again. */
export const PREVIEW_DELAY_MS = 1200;

/** What a repository's preview depends on: its branch, its profile and its exclusions. @param {WizardRow} row */
export function previewKey(row) {
  return JSON.stringify([row.rama, row.perfil, lines(row.excluir)]);
}

/**
 * The marked repository whose preview to ask again: it has one, its values changed since the last one asked (whatever
 * that one answered, so a failure is not asked over and over) and its exclusions are valid.
 * @param {WizardRow[]} rows
 * @returns {WizardRow | undefined}
 */
export function previewToRefresh(rows) {
  return rows.find((row) => row.marcado && row.preview && row.pedido_de !== previewKey(row) && !exclusionProblem(row.excluir));
}

/** Why the third step does not let the administrator go on: valid exclusions in each marked repository. @param {WizardRow[]} rows */
export function cannotLeaveIgnores(rows) {
  const wrong = rows.find((row) => row.marcado && exclusionProblem(row.excluir));
  return wrong ? `${wrong.nombre}: ${exclusionProblem(wrong.excluir)}` : undefined;
}

/** `bytes` in MB, with one decimal. @param {number} bytes */
export function megabytes(bytes) {
  return `${new Intl.NumberFormat('es', { maximumFractionDigits: 1 }).format(bytes / 1024 / 1024)} MB`;
}

/**
 * What a preview warns about: other people's code left in, a graph near the limit, or nothing left in.
 * @param {WizardPreview} preview
 * @returns {string[]}
 */
export function previewWarnings(preview) {
  const warnings = preview.terceros.map((found) => `Entrarían ${found.archivos} archivos de ${found.patron}: casi siempre es código de terceros.`);
  if (preview.bytes_estimados >= preview.tope_bytes * 0.8) {
    warnings.push(`El grafo pesaría unos ${megabytes(preview.bytes_estimados)}, cerca del tope de ${megabytes(preview.tope_bytes)}: sume exclusiones.`);
  }
  if (!preview.entran) warnings.push('No entra ningún archivo de código: revise el perfil y las exclusiones.');
  return warnings;
}

/** «1 exclusión extra», «3 exclusiones extra». @param {number} count */
export function extraExclusions(count) {
  return `${count} ${count === 1 ? 'exclusión extra' : 'exclusiones extra'}`;
}

/**
 * What saving changes in a repository, in words, against the configuration it has: new on the card, starts or stops
 * being graphed, or its branch, profile and exclusions that differ.
 * @param {WizardRow} row
 * @param {import('./types.js').WizardRepo | undefined} saved the repository as the wizard found it
 * @returns {string[]}
 */
export function changesOf(row, saved) {
  if (row.nuevo) return ['nuevo en la ficha'];
  if (!saved?.configurado) return row.marcado ? ['empieza a graficarse'] : [];
  if (!row.marcado) return saved.activo ? ['deja de graficarse'] : [];
  const changes = saved.activo ? [] : ['vuelve a graficarse'];
  const branch = saved.rama ?? saved.rama_efectiva ?? '';
  if (row.rama !== branch) changes.push(`rama: ${branch || 'la de GitLab por omisión'} → ${row.rama}`);
  if (row.perfil !== saved.perfil) changes.push(`perfil: ${saved.perfil} → ${row.perfil}`);
  const before = saved.excluir ?? [];
  const after = lines(row.excluir);
  if (before.join('\n') !== after.join('\n')) changes.push(`exclusiones extra: ${before.length} → ${after.length}`);
  return changes.length ? changes : ['sin cambios'];
}

/**
 * How long building a repository may take: its last build, or for a first one, a range with the code files its preview
 * counted.
 * @param {number | undefined} lastMs
 * @param {number | undefined} files
 */
export function buildEstimate(lastMs, files) {
  if (lastMs !== undefined) return `La última construcción tardó ${durationText(lastMs)}.`;
  const counted = files === undefined ? '' : `, con ${files} archivos de código`;
  return `Primera construcción${counted}: de unos minutos a casi una hora en un repositorio grande.`;
}

/**
 * When the wizard builds unless the administrator chooses: tonight if a marked repository has no graph yet, since its
 * first build is from scratch and may take almost an hour while the team works; now otherwise, since an update with
 * nothing new takes seconds.
 * @param {WizardRow[]} rows
 * @returns {'ahora' | 'esta_noche'}
 */
export function defaultBuild(rows) {
  return rows.some((row) => row.marcado && !row.grafo) ? 'esta_noche' : 'ahora';
}

/** Whether the contracts' step applies: two or more repositories marked. @param {WizardRow[]} rows */
export function hasContractsStep(rows) {
  return rows.filter((row) => row.marcado).length >= 2;
}

/**
 * The body of the fourth step (`PUT /graphs/wizard/:codigo`): the new repositories for the card, the project's whole
 * configuration (the marked ones active; one configured before and now unmarked, inactive), its revision and the build.
 * @param {WizardRow[]} rows
 * @param {ProjectRevision} revision
 * @param {'ahora' | 'esta_noche'} construir
 */
export function toWizardSave(rows, revision, construir) {
  /** @type {Record<string, { activo: boolean, rama?: string, perfil: GraphProfile, excluir?: string[] }>} */
  const repos = {};
  for (const row of rows) {
    if (!row.marcado && !row.configurado) continue;
    const excluded = lines(row.excluir);
    repos[row.repositorio] = {
      activo: row.marcado,
      ...(row.rama ? { rama: row.rama } : {}),
      perfil: row.perfil,
      ...(excluded.length ? { excluir: excluded } : {}),
    };
  }
  const nuevos = rows.filter((row) => row.nuevo && row.marcado).map((row) => row.repositorio);
  return { paso: 4, ...(nuevos.length ? { nuevos } : {}), repos, revision, construir };
}

/** The relations a contract declared by hand can have, by name, as the server lists them (`MANUAL_RELATIONS`). */
export const RELATION_LABELS = /** @type {const} */ ({
  HTTP_CALL: 'Llamada HTTP',
  EVENT: 'Evento',
  QUEUE: 'Cola de mensajes',
  SHARED_DB: 'Tabla compartida',
});

/**
 * What is wrong with a contract declared by hand before it is added: both ends chosen, a relation, a short note.
 * @param {{ desde?: { repo: string, nodo: string }, hacia?: { repo: string, nodo: string }, relacion: string, nota: string }} values
 * @returns {Record<string, string>}
 */
export function manualProblems(values) {
  /** @type {Record<string, string>} */
  const problems = {};
  if (!values.desde?.nodo) problems['desde'] = 'Elija el nodo de origen entre los que encuentra la búsqueda.';
  if (!values.hacia?.nodo) problems['hacia'] = 'Elija el nodo de destino entre los que encuentra la búsqueda.';
  if (!Object.hasOwn(RELATION_LABELS, values.relacion)) problems['relacion'] = 'Elija la relación.';
  if (values.nota.trim().length > 200) problems['nota'] = 'Hasta 200 caracteres.';
  if (!problems['desde'] && !problems['hacia'] && values.desde?.repo === values.hacia?.repo && values.desde?.nodo === values.hacia?.nodo) {
    problems['hacia'] = 'El destino es el mismo nodo que el origen.';
  }
  return problems;
}

/**
 * The body of the contracts' step: the project's rules as they are, with the contracts declared by hand.
 * @param {ContractRules | undefined} rules
 * @param {ManualContract[]} manuales
 */
export function toContractsSave(rules, manuales) {
  return { paso: 5, contratos: { ...(rules ?? {}), manuales } };
}

/** A path across two repositories to try in the last step: the first contract declared by hand, end to end. @param {ManualContract[]} manuales */
export function pathToTry(manuales) {
  const [first] = manuales;
  return first ? { source: `${first.desde.repo}::${first.desde.nodo}`, target: `${first.hacia.repo}::${first.hacia.nodo}` } : undefined;
}

/** What to type in Claude Code, inside a repository of the project, to work with its graph. */
export const CLAUDE_COMMAND = '/kb:contexto <la tarea>';
