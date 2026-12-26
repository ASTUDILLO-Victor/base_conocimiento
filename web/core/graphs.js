// @ts-check

/**
 * The rules of the code graphs' screens (SC-2026-006) that need no browser: what each state is called, when
 * the page refreshes on its own, what Inicio shows, and the forms of a project's repositories and of its
 * contracts' rules with the bodies the API takes. They repeat the server's (`checkBranch` in
 * src/service/graphs.ts, `repoGraphConfig` in src/graph/config.ts, `contractRules` in
 * src/graph/contracts/rules.ts): the server has the last word.
 *
 * @typedef {import('./types.js').GraphState} GraphState
 * @typedef {import('./types.js').GraphRow} GraphRow
 * @typedef {import('./types.js').GraphsOverview} GraphsOverview
 * @typedef {import('./types.js').BuilderOverview} BuilderOverview
 * @typedef {import('./types.js').GraphProfile} GraphProfile
 * @typedef {import('./types.js').RepoGraphView} RepoGraphView
 * @typedef {import('./types.js').RepoGraphSettings} RepoGraphSettings
 * @typedef {import('./types.js').ContractRules} ContractRules
 * @typedef {import('./types.js').BuilderSettings} BuilderSettings
 * @typedef {import('./types.js').ProjectRevision} ProjectRevision
 * @typedef {import('./types.js').RunningWork} RunningWork
 * @typedef {import('../components/atoms/Badge.js').Tone} Tone
 * @typedef {{ repositorio: string, configurado: boolean, activo: boolean, rama: string, rama_efectiva: string | null, perfil: GraphProfile, excluir: string }} RepoValues
 * @typedef {{ rama?: string, excluir?: string }} RepoErrors
 * @typedef {{ key: string, label: string, value: string, detail: string, to: string, tone: Tone }} GraphTile
 * @typedef {import('./types.js').ContractsPreview} ContractsPreview
 * @typedef {{ project: string, reglas?: ContractRules }} PreviewRequest
 * @typedef {{ preview: ContractsPreview | undefined, failure: unknown, asking: boolean }} PreviewState The last preview that arrived, why the last request failed (`null` when it did not) and whether one is on its way.
 */

/** How often a page with something queued or being built asks again. */
export const REFRESH_MS = 15_000;

/** Each state's word and tone, in the order the list sorts them by urgency: the dot and the word say it together. */
export const GRAPH_STATES = /** @type {const} */ ({
  fallido: { label: 'Falló', tone: 'danger' },
  sin_enviar: { label: 'Sin enviar', tone: 'warn' },
  construyendo: { label: 'Construyendo', tone: 'info' },
  en_cola: { label: 'En cola', tone: 'info' },
  construido: { label: 'Al día', tone: 'ok' },
});

/** @param {string} state @returns {{ label: string, tone: Tone }} */
export function graphState(state) {
  return Object.hasOwn(GRAPH_STATES, state) ? GRAPH_STATES[/** @type {GraphState} */ (state)] : { label: state, tone: 'neutral' };
}

/**
 * Whether the page asks again on its own: while a request waits or something is being built, and only then.
 * @param {GraphsOverview | undefined} overview
 * @param {BuilderOverview | undefined} builder
 */
export function shouldRefresh(overview, builder) {
  const busy = overview?.grafos.some((row) => row.estado === 'en_cola' || row.estado === 'construyendo') ?? false;
  const building = builder?.en_curso?.some((one) => one.fase === 'construir') ?? false;
  return busy || building || (builder?.cola.length ?? 0) > 0;
}

/** The state of the builder the server runs (SC-2026-010): its word and its tone. */
export const PROCESS_STATES = /** @type {const} */ ({
  encendido: { label: 'Encendido', tone: 'ok' },
  reiniciando: { label: 'Reiniciándose', tone: 'warn' },
  fallo: { label: 'No arrancó', tone: 'danger' },
  detenido: { label: 'Detenido', tone: 'neutral' },
});

/** @param {string} state @returns {{ label: string, tone: Tone }} */
export function processState(state) {
  return Object.hasOwn(PROCESS_STATES, state) ? PROCESS_STATES[/** @type {keyof typeof PROCESS_STATES} */ (state)] : { label: state, tone: 'neutral' };
}

/**
 * Whether the builder's section asks again on its own: while it runs or waits to start again, so its lines and its
 * state stay current; a builder stopped or that could not start changes only when someone acts.
 * @param {import('./types.js').BuilderProcess | undefined} process
 */
export function shouldRefreshProcess(process) {
  return process?.estado === 'encendido' || process?.estado === 'reiniciando';
}

const MINUTE = 60_000;

/**
 * How long ago, in words: «hace un momento», «hace 5 min», «hace 3 h», «hace 2 días».
 * @param {string | undefined} iso
 * @param {number} [now]
 */
export function ago(iso, now = Date.now()) {
  if (!iso) return 'nunca';
  const minutes = Math.floor((now - Date.parse(iso)) / MINUTE);
  if (minutes < 1) return 'hace un momento';
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return `hace ${days} ${days === 1 ? 'día' : 'días'}`;
}

/**
 * A duration in words: «40 s», «12 min», «2 h 5 min».
 * @param {number} ms
 */
export function durationText(ms) {
  const totalSeconds = Math.round(ms / 1000);
  if (totalSeconds < 60) return `${totalSeconds} s`;
  const minutes = Math.round(totalSeconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/**
 * What the builder does with a repository now (SC-2026-013), in words: «construyendo de cero hace 23 min (la última
 * vez tardó 45 min)», or «revisando GitLab».
 * @param {RunningWork} work
 * @param {number} [now]
 * @param {number} [lastMs] how long its last build took, when the work does not say
 */
export function runningText(work, now = Date.now(), lastMs) {
  if (work.fase === 'revisar') return 'revisando GitLab';
  const since = Math.max(0, now - Date.parse(work.desde));
  const took = work.estimado_ms ?? lastMs;
  const notes = [];
  if (took !== undefined) notes.push(`la última vez tardó ${durationText(took)}`);
  if (work.carril === 'pesado') notes.push('pesado');
  return `construyendo${work.de_cero ? ' de cero' : ''} desde hace ${durationText(since)}${notes.length ? ` (${notes.join(', ')})` : ''}`;
}

/** Why a repository waits in the builder's queue, in words. */
export const QUEUE_REASONS = /** @type {const} */ ({
  pedido: 'pedido del panel',
  cambio: 'cambió en GitLab',
  revision: 'le toca revisar',
  programada: 'reconstrucción de cero programada',
});

/** @param {string} reason */
export function queueReason(reason) {
  return Object.hasOwn(QUEUE_REASONS, reason) ? QUEUE_REASONS[/** @type {keyof typeof QUEUE_REASONS} */ (reason)] : reason;
}

/**
 * How the builder works, in one line: how often, how many at once and how many heavy, and its rebuilds from scratch.
 * @param {BuilderSettings} settings
 */
export function builderFrequency(settings) {
  const heavy = Math.min(settings.pesados ?? settings.paralelo, settings.paralelo);
  const window =
    settings.ventana && settings.ventana.desde !== settings.ventana.hasta ? `, las pesadas solo de ${settings.ventana.desde} a ${settings.ventana.hasta}` : '';
  return (
    `revisa cada repositorio cada ${settings.intervaloMinutos} min; ${settings.paralelo} a la vez, ${heavy} ${heavy === 1 ? 'pesado' : 'pesados'} ` +
    `(más de ${settings.umbralPesadoMinutos ?? 10} min); de cero cada ${settings.reconstruirCadaDias} días desde las ${settings.horaReconstruccion} h${window}`
  );
}

/** `1234567` as «1,2 MB». @param {number | undefined} bytes */
export function formatBytes(bytes) {
  if (bytes === undefined) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${new Intl.NumberFormat('es', { maximumFractionDigits: unit ? 1 : 0 }).format(value)} ${units[unit]}`;
}

/**
 * Whether the builder reached GitLab, as its last report said: never the credential itself.
 * @param {BuilderOverview['gitlab']} gitlab
 * @param {number} [now]
 * @returns {{ label: string, tone: Tone, detail: string }}
 */
export function gitlabState(gitlab, now = Date.now()) {
  if (!gitlab) return { label: 'Sin datos', tone: 'neutral', detail: 'El constructor todavía no preguntó a GitLab.' };
  return gitlab.estado === 'ok'
    ? { label: 'Funciona', tone: 'ok', detail: `GitLab respondió ${ago(gitlab.en, now)}.` }
    : { label: 'Falla', tone: 'danger', detail: `Ningún repositorio respondió ${ago(gitlab.en, now)}: revise la credencial o la red.` };
}

/**
 * Whether a project shows «Contratos»: with two or more repositories that have a graph.
 * @param {GraphRow[]} rows
 * @param {string} code
 */
export function hasContracts(rows, code) {
  return new Set(rows.filter((row) => row.proyecto === code && row.repo !== '_contratos' && row.grafo).map((row) => row.repo)).size >= 2;
}

/**
 * What Inicio shows of the graphs: how many and the oldest, even when all is well; and a notice for the
 * graphs not sent (Salud names them), the failed builds and a silent builder (both in Grafos).
 * @param {GraphsOverview} overview
 * @param {BuilderOverview | undefined} builder
 * @param {number} [now]
 * @returns {GraphTile[]}
 */
export function graphTiles(overview, builder, now = Date.now()) {
  const { resumen } = overview;
  /** @type {GraphTile[]} */
  const tiles = [
    {
      key: 'grafos',
      label: 'Grafos de código',
      value: String(resumen.grafos),
      detail: resumen.mas_viejo ? `el más viejo, enviado ${ago(resumen.mas_viejo.enviado_en, now)}` : 'ninguno todavía',
      to: '/grafos',
      tone: 'neutral',
    },
  ];
  if (resumen.sin_enviar) {
    tiles.push({
      key: 'sin_enviar',
      label: 'Grafos sin enviar',
      value: String(resumen.sin_enviar),
      detail: 'su constructor no los envía',
      to: '/salud',
      tone: 'warn',
    });
  }
  if (resumen.fallidos) {
    tiles.push({
      key: 'fallidos',
      label: 'Construcciones fallidas',
      value: String(resumen.fallidos),
      detail: 'vea el error de cada una',
      to: '/grafos',
      tone: 'danger',
    });
  }
  if (builder?.sin_latido) {
    tiles.push({
      key: 'sin_latido',
      label: 'Constructor sin latido',
      value: builder.latido ? ago(builder.latido, now) : 'nunca',
      detail: `sin informes en más de ${builder.minutos_sin_latido} min`,
      to: '/grafos?pestana=constructor',
      tone: 'danger',
    });
  }
  if (builder?.credenciales?.rechazadas) {
    tiles.push({
      key: 'credenciales_rechazadas',
      label: 'Credenciales de GitLab rechazadas',
      value: String(builder.credenciales.rechazadas),
      detail: 'reemplace su token en Grafos',
      to: '/grafos?pestana=credenciales',
      tone: 'danger',
    });
  }
  if (builder?.credenciales?.por_vencer) {
    tiles.push({
      key: 'credenciales_por_vencer',
      label: 'Credenciales de GitLab por vencer',
      value: String(builder.credenciales.por_vencer),
      detail: 'vencen en 14 días o menos',
      to: '/grafos?pestana=credenciales',
      tone: 'warn',
    });
  }
  return tiles;
}

/**
 * The tabs of Sistema → Grafos (SC-2026-042, D7), as in Servidor: the graphs, the builder and, for whoever administers
 * the whole server, the GitLab credentials. `requested` (`?pestana=` of a link, such as a tile of Inicio) opens its tab
 * when the person has it; otherwise, the graphs.
 * @param {boolean} wholeServer
 * @param {string} [requested]
 * @returns {{ tabs: Array<{ key: string, label: string }>, opening: string }}
 */
export function graphTabs(wholeServer, requested = '') {
  const tabs = [
    { key: 'grafos', label: 'Grafos' },
    // Who depends on a node (SC-2026-065).
    { key: 'impacto', label: 'Impacto' },
    { key: 'constructor', label: 'Constructor' },
    ...(wholeServer ? [{ key: 'credenciales', label: 'Credenciales' }] : []),
  ];
  return { tabs, opening: tabs.some((tab) => tab.key === requested) ? requested : 'grafos' };
}

/** The body of `POST /graphs/impact` (SC-2026-065). @param {{ project: string, node: string, depth: string }} form */
export function impactBody(form) {
  return { project: form.project, node: form.node.trim(), depth: Math.min(Math.max(Number(form.depth) || 1, 1), 3) };
}

/**
 * The levels of an impact grouped by relation, to read: «Nivel 1 (3)», then «calls» and its nodes.
 * @param {Array<Array<{ label: string, id: string, file: string, line: string, relation: string }>>} levels
 */
export function impactRows(levels) {
  return levels.map((items, index) => {
    /** @type {Map<string, typeof items>} */
    const groups = new Map();
    for (const item of items) groups.set(item.relation, [...(groups.get(item.relation) ?? []), item]);
    return { nivel: index + 1, cuantos: items.length, grupos: [...groups].map(([relation, grouped]) => ({ relation, items: grouped })) };
  });
}

/** Where «Impacto» opens with a module's first code path loaded. @param {string} project @param {string} node */
export function impactLink(project, node) {
  return `/grafos?${new URLSearchParams({ pestana: 'impacto', proyecto: project, nodo: node })}`;
}

/** What GitLab did with a credential of the panel in the last cycle that used it (SC-2026-011). */
export const CREDENTIAL_STATES = /** @type {const} */ ({
  rechazada: { label: 'Rechazada', tone: 'danger' },
  sin_respuesta: { label: 'Sin respuesta', tone: 'warn' },
  aceptada: { label: 'Aceptada', tone: 'ok' },
});

/** @param {string | undefined} state @returns {{ label: string, tone: Tone }} */
export function credentialState(state) {
  if (state === undefined) return { label: 'Sin usar todavía', tone: 'neutral' };
  return Object.hasOwn(CREDENTIAL_STATES, state) ? CREDENTIAL_STATES[/** @type {keyof typeof CREDENTIAL_STATES} */ (state)] : { label: state, tone: 'neutral' };
}

/**
 * A credential as its form holds it.
 * @typedef {{ alcance: string, usuario: string, token: string, nota: string, vence_en: string }} CredentialValues
 * @typedef {Partial<Record<keyof CredentialValues, string>>} CredentialErrors
 */

/** @type {CredentialValues} */
export const EMPTY_CREDENTIAL = { alcance: '', usuario: 'oauth2', token: '', nota: '', vence_en: '' };

const SCOPE = /^https:\/\/[^\s/?#@]+\/(?:[^\s/?#]+\/?)*$/i;

/**
 * The same checks the server makes, before sending: the scope (only for a new credential) is the https address of a
 * GitLab group, the token goes without spaces, the user without spaces nor a colon, the expiry is a date.
 * @param {CredentialValues} values
 * @param {{ replacing?: boolean }} [options]
 * @returns {CredentialErrors}
 */
export function validateCredential(values, { replacing = false } = {}) {
  /** @type {CredentialErrors} */
  const errors = {};
  if (!replacing && !SCOPE.test(values.alcance.trim()))
    errors.alcance = 'La dirección de un grupo de GitLab, como https://gitlab.viamatica.com/murano1/muranov3-ia/';
  if (!/^[^\s]{1,500}$/.test(values.token.trim())) errors.token = 'Pegue el token, sin espacios (hasta 500 caracteres).';
  if (values.usuario.trim() && !/^[^\s:]{1,100}$/.test(values.usuario.trim()))
    errors.usuario = 'Sin espacios ni dos puntos; con un token de acceso sirve oauth2.';
  if (values.vence_en && !/^\d{4}-\d{2}-\d{2}$/.test(values.vence_en)) errors.vence_en = 'Una fecha (AAAA-MM-DD).';
  if (values.nota.trim().length > 200) errors.nota = 'Hasta 200 caracteres.';
  return errors;
}

/** What the panel sends to load a credential. @param {CredentialValues} values */
export function toCredentialBody(values) {
  return {
    alcance: values.alcance.trim(),
    token: values.token.trim(),
    ...(values.usuario.trim() ? { usuario: values.usuario.trim() } : {}),
    ...(values.nota.trim() ? { nota: values.nota.trim() } : {}),
    ...(values.vence_en ? { vence_en: values.vence_en } : {}),
  };
}

/** What the panel sends to replace a credential's token: the rest as the form left it, empty ones cleared. @param {CredentialValues} values */
export function toCredentialChange(values) {
  return {
    token: values.token.trim(),
    usuario: values.usuario.trim() || 'oauth2',
    nota: values.nota.trim() || null,
    vence_en: values.vence_en || null,
  };
}

// ---------------------------------------------------------------- a project's repositories

/** The profiles graphify runs with, by name, in the order the server lists them (`PROFILES`). */
export const PROFILE_LABELS = /** @type {const} */ ({
  'node-ts': 'Node y TypeScript',
  'node-ts-vendor': 'Node y TypeScript, con vendor propio',
  angular: 'Angular',
  gateway: 'Gateway',
  php: 'PHP con Zend Framework 1 (Murano V2 y V1)',
  personalizado: 'Personalizado: solo las exclusiones extra',
});

/** A branch name git accepts, as the server checks it (`checkBranch`). */
const BRANCH = /^(?!\/)(?!.*(?:\.\.|\/\/|@\{))(?!.*[/.]$)[^\s~^:?*[\\\p{Cc}]{1,250}$/u;
const MAX_EXCLUDE = 200;

/** The lines of a list, without blanks. @param {string} text */
function lines(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * The form of a project's repositories, one row per repository of its card: an unconfigured one comes
 * inactive with the profile it most likely needs; an empty branch means the module's or the project's.
 * @param {RepoGraphView[]} repos
 * @returns {RepoValues[]}
 */
export function repoValues(repos) {
  return repos.map((repo) => ({
    repositorio: repo.repositorio,
    configurado: repo.configurado,
    activo: repo.activo,
    rama: repo.rama ?? '',
    rama_efectiva: repo.rama_efectiva,
    perfil: repo.perfil ?? repo.perfil_sugerido ?? 'node-ts',
    excluir: (repo.excluir ?? []).join('\n'),
  }));
}

/**
 * What is wrong in each row, by its position: a branch git would not accept, or too many or too long exclusions.
 * @param {RepoValues[]} rows
 * @returns {Record<number, RepoErrors>}
 */
export function validateRepos(rows) {
  /** @type {Record<number, RepoErrors>} */
  const errors = {};
  rows.forEach((row, index) => {
    /** @type {RepoErrors} */
    const found = {};
    const branch = row.rama.trim();
    if (branch && !BRANCH.test(branch)) found.rama = 'Escriba una rama válida para git, sin espacios ni «..», como development.';
    const excluded = lines(row.excluir);
    if (excluded.length > MAX_EXCLUDE || excluded.some((line) => line.length > 300)) {
      found.excluir = `Hasta ${MAX_EXCLUDE} líneas de hasta 300 caracteres.`;
    }
    if (Object.keys(found).length) errors[index] = found;
  });
  return errors;
}

/** One repository's settings as the API takes them. @param {RepoValues} row @returns {RepoGraphSettings} */
function settingsOf(row) {
  const branch = row.rama.trim();
  const excluded = lines(row.excluir);
  return { activo: row.activo, ...(branch ? { rama: branch } : {}), perfil: row.perfil, ...(excluded.length ? { excluir: excluded } : {}) };
}

/**
 * The body of `PUT /graphs/config/proyectos/:codigo` from the repositories' form: the configured ones and
 * those made active (one left as it came stays unconfigured), with the project's contracts as they are, which
 * the body replaces whole, and when the builder looks at it (SC-2026-013; the server keeps the one it had when absent).
 * @param {RepoValues[]} rows
 * @param {ContractRules | undefined} contracts
 * @param {ProjectRevision} [revision]
 */
export function toProjectGraphs(rows, contracts, revision) {
  /** @type {Record<string, RepoGraphSettings>} */
  const repos = {};
  for (const row of rows) if (row.configurado || row.activo) repos[row.repositorio] = settingsOf(row);
  return { repos, ...(contracts ? { contratos: contracts } : {}), ...(revision ? { revision } : {}) };
}

// ---------------------------------------------------------------- when the builder looks at a project (SC-2026-013)

/** Each way of looking at a project, by name. */
export const REVISION_LABELS = /** @type {const} */ ({
  periodica: 'Cada cierto tiempo',
  a_pedido: 'Solo cuando se pide desde el panel',
});

/**
 * The form of a project's revision: periodic at the builder's interval when it has none; the minutes as text,
 * empty for the builder's.
 * @typedef {{ modo: 'periodica' | 'a_pedido', minutos: string }} RevisionValues
 * @param {ProjectRevision | undefined} revision
 * @returns {RevisionValues}
 */
export function revisionValues(revision) {
  return { modo: revision?.modo ?? 'periodica', minutos: revision?.minutos !== undefined ? String(revision.minutos) : '' };
}

/** What is wrong in the revision's form: minutes between 1 and 1440, or empty. @param {RevisionValues} values @returns {string | undefined} */
export function validateRevision(values) {
  const minutes = values.minutos.trim();
  if (values.modo === 'periodica' && minutes && !/^\d{1,4}$/.test(minutes)) return 'Un número de minutos, de 1 a 1440, o vacío para el del constructor.';
  if (values.modo === 'periodica' && minutes && (Number(minutes) < 1 || Number(minutes) > 1440)) return 'De 1 a 1440 minutos.';
  return undefined;
}

/** The revision as the API takes it. @param {RevisionValues} values @returns {ProjectRevision} */
export function toRevision(values) {
  const minutes = values.minutos.trim();
  return values.modo === 'periodica' && minutes ? { modo: 'periodica', minutos: Number(minutes) } : { modo: values.modo };
}

// ---------------------------------------------------------------- the builder's settings (SC-2026-013)

/**
 * @typedef {{
 *   intervaloMinutos: string, paralelo: string, pesados: string, umbralPesadoMinutos: string,
 *   ventana_desde: string, ventana_hasta: string, reconstruirCadaDias: string, horaReconstruccion: string,
 * }} BuilderValues The builder's settings as their form holds them.
 * @typedef {Partial<Record<keyof BuilderValues, string>>} BuilderErrors
 */

/** @param {BuilderSettings} settings @returns {BuilderValues} */
export function builderValues(settings) {
  return {
    intervaloMinutos: String(settings.intervaloMinutos),
    paralelo: String(settings.paralelo),
    pesados: String(settings.pesados ?? 1),
    umbralPesadoMinutos: String(settings.umbralPesadoMinutos ?? 10),
    ventana_desde: settings.ventana?.desde ?? '20:00',
    ventana_hasta: settings.ventana?.hasta ?? '06:00',
    reconstruirCadaDias: String(settings.reconstruirCadaDias),
    horaReconstruccion: String(settings.horaReconstruccion),
  };
}

/** The ranges the server accepts (`builderConfig` in src/graph/config.ts). */
const BUILDER_RANGES = /** @type {const} */ ({
  intervaloMinutos: [1, 1440, 'Cada cuántos minutos, de 1 a 1440.'],
  paralelo: [1, 16, 'Cuántos a la vez, de 1 a 16.'],
  pesados: [1, 16, 'Cuántos pesados a la vez, de 1 a 16.'],
  umbralPesadoMinutos: [1, 600, 'Minutos, de 1 a 600.'],
  reconstruirCadaDias: [1, 365, 'Días, de 1 a 365.'],
  horaReconstruccion: [0, 23, 'Una hora, de 0 a 23.'],
});

const CLOCK = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

/**
 * What is wrong in the builder's settings, by field: whole numbers in their range, the heavy ones no more than the
 * workers, and the window as two hours HH:MM.
 * @param {BuilderValues} values
 * @returns {BuilderErrors}
 */
export function validateBuilder(values) {
  /** @type {BuilderErrors} */
  const errors = {};
  for (const [field, [min, max, message]] of Object.entries(BUILDER_RANGES)) {
    const text = values[/** @type {keyof typeof BUILDER_RANGES} */ (field)].trim();
    if (!/^\d{1,4}$/.test(text) || Number(text) < min || Number(text) > max) errors[/** @type {keyof BuilderValues} */ (field)] = message;
  }
  if (!errors.pesados && !errors.paralelo && Number(values.pesados) > Number(values.paralelo)) errors.pesados = 'No más que los que trabajan a la vez.';
  if (!CLOCK.test(values.ventana_desde)) errors.ventana_desde = 'Una hora HH:MM, como 20:00.';
  if (!CLOCK.test(values.ventana_hasta)) errors.ventana_hasta = 'Una hora HH:MM, como 06:00.';
  return errors;
}

/** The body of `PUT /graphs/config/constructor`. Check the values with `validateBuilder` first. @param {BuilderValues} values */
export function toBuilderBody(values) {
  return {
    intervaloMinutos: Number(values.intervaloMinutos),
    paralelo: Number(values.paralelo),
    pesados: Number(values.pesados),
    umbralPesadoMinutos: Number(values.umbralPesadoMinutos),
    ventana: { desde: values.ventana_desde, hasta: values.ventana_hasta },
    reconstruirCadaDias: Number(values.reconstruirCadaDias),
    horaReconstruccion: Number(values.horaReconstruccion),
  };
}

/**
 * The same body from the contracts' tab: the project's repositories as they are configured, and the rules.
 * @param {RepoGraphView[]} repos
 * @param {ContractRules} contracts
 */
export function toProjectContracts(repos, contracts) {
  /** @type {Record<string, RepoGraphSettings>} */
  const configured = {};
  for (const repo of repos) {
    if (!repo.configurado || !repo.perfil) continue;
    configured[repo.repositorio] = {
      activo: repo.activo,
      ...(repo.rama ? { rama: repo.rama } : {}),
      perfil: repo.perfil,
      ...(repo.excluir?.length ? { excluir: repo.excluir } : {}),
    };
  }
  return { repos: configured, contratos: contracts };
}

// ---------------------------------------------------------------- a project's contracts

/**
 * @typedef {{
 *   servicios: string, anclas: string,
 *   variables_repo: string, variables_archivo: string, variables_patron: string,
 *   consumidores_carpeta: string, consumidores_extensiones: string, consumidores_excluir: string,
 *   gateway_repo: string, gateway_archivo: string, gateway_ruta: string, gateway_entrada: string,
 *   proxy_repo: string, proxy_archivo: string, proxy_claves: string,
 * }} RuleValues Every rule as text; empty takes the detected value.
 * @typedef {Partial<Record<keyof RuleValues, string>>} RuleErrors
 */

/** `{ a: 'b' }` as «a = b», one per line. @param {Record<string, string> | undefined} map */
function mapText(map) {
  return Object.entries(map ?? {})
    .map(([key, value]) => `${key} = ${value}`)
    .join('\n');
}

/** @param {string[] | undefined} list */
const listText = (list) => (list ?? []).join(', ');

/** The rules' form from the saved rules: only what was given; the rest shows the detected value. @param {ContractRules} rules @returns {RuleValues} */
export function ruleValues(rules) {
  return {
    servicios: mapText(rules.servicios),
    anclas: mapText(rules.anclas),
    variables_repo: rules.variables?.repo ?? '',
    variables_archivo: rules.variables?.archivo ?? '',
    variables_patron: rules.variables?.patron ?? '',
    consumidores_carpeta: rules.consumidores?.carpeta ?? '',
    consumidores_extensiones: listText(rules.consumidores?.extensiones),
    consumidores_excluir: listText(rules.consumidores?.excluir),
    gateway_repo: rules.gateway?.repo ?? '',
    gateway_archivo: rules.gateway?.archivo ?? '',
    gateway_ruta: rules.gateway?.ruta ?? '',
    gateway_entrada: rules.gateway?.entrada ?? '',
    proxy_repo: rules.proxy?.repo ?? '',
    proxy_archivo: rules.proxy?.archivo ?? '',
    proxy_claves: mapText(rules.proxy?.claves),
  };
}

const REPO = /^[a-z0-9][a-z0-9._-]{0,99}$/;
const SERVICE = /^[a-z0-9][a-z0-9-]{0,99}$/;
const PROXY_KEY = /^\/[A-Za-z0-9._~/-]{0,99}$/;
const EXTENSION = /^\.[a-z0-9]{1,10}$/;

/** A relative path inside a repository, with «/» and never «..». @param {string} file */
function isRepoFile(file) {
  return (
    file.length <= 300 && !file.startsWith('/') && !/[\\:\p{Cc}]/u.test(file) && file.split('/').every((part) => part !== '' && part !== '.' && part !== '..')
  );
}

/**
 * «a = b» lines as a map, or the first line that is not one.
 * @param {string} text
 * @param {(key: string) => boolean} keyOk
 * @param {(value: string) => boolean} valueOk
 * @returns {{ map: Record<string, string> } | { problem: string }}
 */
function parseMap(text, keyOk, valueOk) {
  /** @type {Record<string, string>} */
  const map = {};
  for (const line of lines(text)) {
    const at = line.indexOf('=');
    const key = line.slice(0, at).trim();
    const value = line.slice(at + 1).trim();
    if (at < 1 || !keyOk(key) || !valueOk(value)) return { problem: line };
    map[key] = value;
  }
  return { map };
}

/** @param {string} text */
function commaList(text) {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * What is wrong in the rules' form, by field, with the server's rules.
 * @param {RuleValues} values
 * @returns {RuleErrors}
 */
export function validateRules(values) {
  /** @type {RuleErrors} */
  const errors = {};
  const services = parseMap(
    values.servicios,
    (key) => SERVICE.test(key),
    (value) => REPO.test(value),
  );
  if ('problem' in services) errors.servicios = `«${services.problem}»: escriba servicio = repositorio, en minúsculas.`;
  const anchors = parseMap(values.anclas, (key) => REPO.test(key), isRepoFile);
  if ('problem' in anchors) errors.anclas = `«${anchors.problem}»: escriba repositorio = ruta/del/archivo.ts, dentro del repositorio.`;
  const keys = parseMap(
    values.proxy_claves,
    (key) => PROXY_KEY.test(key),
    (value) => REPO.test(value),
  );
  if ('problem' in keys) errors.proxy_claves = `«${keys.problem}»: escriba /ruta = repositorio.`;
  for (const field of /** @type {const} */ (['variables_repo', 'gateway_repo', 'proxy_repo'])) {
    if (values[field].trim() && !REPO.test(values[field].trim())) errors[field] = 'El nombre del repositorio, en minúsculas.';
  }
  for (const field of /** @type {const} */ (['variables_archivo', 'consumidores_carpeta', 'gateway_archivo', 'gateway_entrada', 'proxy_archivo'])) {
    if (values[field].trim() && !isRepoFile(values[field].trim())) errors[field] = 'Una ruta relativa dentro del repositorio, con «/», sin «..».';
  }
  if (values.variables_archivo.trim() && !values.variables_archivo.includes('<repo>')) errors.variables_archivo = 'Debe incluir <repo>, como ms-<repo>.env.';
  const pattern = values.variables_patron.trim();
  if (pattern) {
    try {
      if (!('servicio' in (new RegExp(`${pattern}|`).exec('')?.groups ?? {}))) errors.variables_patron = 'Debe tener el grupo (?<servicio>…).';
    } catch {
      errors.variables_patron = 'Una expresión regular válida, con el grupo (?<servicio>…).';
    }
  }
  const route = values.gateway_ruta.trim();
  if (route && route.split('<servicio>').length !== 2) errors.gateway_ruta = 'Debe incluir <servicio> una vez, como /api/<servicio>/*.';
  const extensions = commaList(values.consumidores_extensiones);
  if (values.consumidores_extensiones.trim() && (extensions.length > 10 || !extensions.every((item) => EXTENSION.test(item)))) {
    errors.consumidores_extensiones = 'Hasta 10 extensiones separadas por comas, como .ts, .js.';
  }
  const excluded = commaList(values.consumidores_excluir);
  if (excluded.length > 20 || excluded.some((item) => item.length > 60)) errors.consumidores_excluir = 'Hasta 20 patrones separados por comas.';
  return errors;
}

/**
 * The rules from the form, without what was left empty (it takes the detected value). Check them with
 * `validateRules` first: a line that is not «a = b» is left out here.
 * @param {RuleValues} values
 * @returns {ContractRules}
 */
export function toContractRules(values) {
  const map = (/** @type {string} */ text) => {
    const parsed = parseMap(
      text,
      () => true,
      () => true,
    );
    return 'map' in parsed && Object.keys(parsed.map).length ? parsed.map : undefined;
  };
  /** @param {Record<string, string | string[] | Record<string, string> | undefined>} group */
  const given = (group) => {
    const kept = Object.fromEntries(Object.entries(group).filter(([, value]) => (Array.isArray(value) ? value.length : value)));
    return Object.keys(kept).length ? kept : undefined;
  };
  const text = (/** @type {string} */ value) => value.trim() || undefined;
  /** @type {Record<string, unknown>} */
  const rules = {
    servicios: map(values.servicios),
    variables: given({ repo: text(values.variables_repo), archivo: text(values.variables_archivo), patron: text(values.variables_patron) }),
    consumidores: given({
      carpeta: text(values.consumidores_carpeta),
      extensiones: commaList(values.consumidores_extensiones),
      excluir: commaList(values.consumidores_excluir),
    }),
    anclas: map(values.anclas),
    gateway: given({
      repo: text(values.gateway_repo),
      archivo: text(values.gateway_archivo),
      ruta: text(values.gateway_ruta),
      entrada: text(values.gateway_entrada),
    }),
    proxy: given({ repo: text(values.proxy_repo), archivo: text(values.proxy_archivo), claves: map(values.proxy_claves) }),
  };
  return /** @type {ContractRules} */ (Object.fromEntries(Object.entries(rules).filter(([, value]) => value !== undefined)));
}

/** What each group of rules is called when the builder has to read again for it. */
export const SOURCE_GROUPS = /** @type {const} */ ({
  variables: 'los archivos de variables',
  consumidores: 'el código que usa las variables',
  gateway: 'las rutas del gateway',
  proxy: 'el proxy del front',
});

/** Where the panel asks for the preview of a project's contracts. */
export const PREVIEW_PATH = '/graphs/contracts/preview';

/**
 * The preview of a project's contracts as the «Contratos» tab asks for it. `ask` sends a request after
 * `delay` ms and drops one that had not left yet; only the answer to the last request counts; `retry`
 * sends the last request again, at once; `stop` drops what is pending. «Reintentar» after a failed
 * preview has to reach the server with the preview: reading the configuration again does not ask for it.
 * @param {(path: string, body: PreviewRequest) => Promise<unknown>} post
 * @param {(state: PreviewState) => void} onChange Called with every new state.
 */
export function createPreviewer(post, onChange) {
  /** @type {PreviewState} */
  let state = { preview: undefined, failure: null, asking: false };
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  /** @type {PreviewRequest | undefined} */
  let last;
  let turn = 0;
  const set = (/** @type {Partial<PreviewState>} */ patch) => {
    state = { ...state, ...patch };
    onChange(state);
  };
  const send = (/** @type {PreviewRequest} */ request) => {
    const mine = ++turn;
    set({ asking: true });
    post(PREVIEW_PATH, request).then(
      (answer) => {
        if (mine === turn) set({ preview: /** @type {ContractsPreview} */ (answer), failure: null, asking: false });
      },
      (failure) => {
        if (mine === turn) set({ failure, asking: false });
      },
    );
  };
  const drop = () => {
    clearTimeout(timer);
    turn++;
  };
  return {
    /** @param {PreviewRequest} request @param {number} delay */
    ask(request, delay) {
      drop();
      last = request;
      timer = setTimeout(() => send(request), delay);
    },
    retry() {
      if (!last) return;
      drop();
      send(last);
    },
    stop() {
      drop();
      if (state.asking) set({ asking: false });
    },
  };
}

/** The note under the preview when a rule changes what the builder reads. @param {string[]} groups */
export function sourcesNote(groups) {
  if (!groups.length) return undefined;
  const named = groups.map((group) => SOURCE_GROUPS[/** @type {keyof typeof SOURCE_GROUPS} */ (group)] ?? group).join(', ');
  return `Cambió de dónde se leen ${named}: la vista previa usa lo que el constructor leyó antes, y el resultado nuevo llega con su próximo ciclo después de guardar.`;
}
