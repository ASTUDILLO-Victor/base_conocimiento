// @ts-check
import { applySections, ENTRY_ID, fieldLabel, linkedId, MAX_SECTION } from './entries.js';
import { hasRole } from './roles.js';

/**
 * What the panel needs to review a proposal: what each kind of change does, whose it is, whether it still
 * applies to its entry, the content it proposes, and how that content differs from the current one.
 * The rules repeat the server's (src/service/proposals.ts): the server has the last word.
 */

/**
 * What a delicate change still needs (SC-2026-063): «Necesita dos aprobaciones», «Falta una aprobación», or nothing.
 * @param {{ delicada?: boolean, aprobaciones?: number | Array<unknown>, estado_propuesta?: unknown }} proposal
 * @returns {string | undefined}
 */
export function approvalsLeft(proposal) {
  if (!proposal.delicada || proposal.estado_propuesta !== 'pendiente') return undefined;
  const given = Array.isArray(proposal.aprobaciones) ? proposal.aprobaciones.length : (proposal.aprobaciones ?? 0);
  return given >= 1 ? 'Falta una aprobación' : 'Necesita dos aprobaciones';
}

/**
 * Whether the person already gave the first approval of a delicate change: then the second is someone else's.
 * @param {Array<{ por: string }> | undefined} approvals
 * @param {string} user
 */
export function approvedBy(approvals, user) {
  return (approvals ?? []).some((approval) => approval.por === user);
}

const CHANGE_LABELS = {
  crear: 'Crear una entrada',
  eliminar: 'Eliminar la entrada',
  archivar: 'Archivar la entrada',
  reemplazar_cuerpo: 'Reemplazar el contenido',
  renombrar: 'Renombrar',
  mover: 'Mover a otro módulo',
  cambiar_campos: 'Cambiar campos',
  retirar: 'Retirar la entrada',
  reactivar: 'Reactivar la entrada',
  marcar_restringida: 'Restringir o quitar la restricción',
  // Proposals of before (SC-2026-022): they are read, no longer made.
  otro: 'Otro cambio (de antes)',
};

/** The compliance flags a `marcar_restringida` proposal puts or takes off, with how the panel names them. */
export const COMPLIANCE_FLAGS = [
  { name: 'datos_personales', label: 'Datos personales' },
  { name: 'datos_pago', label: 'Datos de pago' },
  { name: 'toca_autenticacion', label: 'Toca la autenticación' },
  { name: 'toca_multitenencia', label: 'Toca la multitenencia' },
];
/** States out of the current reading: an entry in one is reactivated, not retired or archived. */
const INACTIVE = ['obsoleto', 'archivado'];

/** @param {unknown} kind */
export function changeLabel(kind) {
  return CHANGE_LABELS[/** @type {keyof typeof CHANGE_LABELS} */ (String(kind))] ?? String(kind ?? '—');
}

/** The proposed body travels in a four-backtick fence, so it may hold ``` blocks of its own. */
const PROPOSED_BLOCK = /````markdown\n([\s\S]*?)\n````/;
/** The entry a `crear` proposal asks for travels as JSON in a four-backtick fence, as the server wrote it. */
const PROPOSED_ENTRY = /````json\n([\s\S]*?)\n````/;
export const MIN_COMMENT = 3;
export const MAX_COMMENT = 2000;
export const MIN_REASON = 5;
export const MAX_REASON_PROPOSAL = 2000;
export const MIN_TITLE = 5;
export const MAX_TITLE = 120;

/**
 * The content a `reemplazar_cuerpo` proposal puts in place of the entry's body, as approving it writes it.
 * @param {string} body The body of the proposal.
 */
export function proposedContent(body) {
  const block = PROPOSED_BLOCK.exec(body);
  return block ? `${(block[1] ?? '').trim()}\n` : undefined;
}

/**
 * @typedef {{
 *   tipo: string,
 *   titulo: string,
 *   campos?: Record<string, unknown>,
 *   secciones?: Record<string, string>,
 *   modulo?: string,
 *   afecta?: string[],
 *   relacionados?: string[],
 *   estado?: string,
 *   allow_similar?: boolean,
 * }} ProposedEntry The entry a `crear` proposal asks for: what create_entry takes, without the project.
 */

/**
 * The entry a `crear` proposal would create, as its body keeps it; undefined when the block is missing
 * or is not an entry (the server refuses to apply it then).
 * @param {string} body The body of the proposal.
 * @returns {ProposedEntry | undefined}
 */
export function proposedEntry(body) {
  const block = PROPOSED_ENTRY.exec(body);
  if (!block) return undefined;
  try {
    const parsed = JSON.parse(block[1] ?? '');
    return parsed && typeof parsed === 'object' && typeof parsed.tipo === 'string' && typeof parsed.titulo === 'string' ? parsed : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Whether `user` made the proposal: nobody reviews their own (ADR-007), the administrator neither.
 * @param {Record<string, unknown>} frontmatter
 * @param {string} user
 */
export function isOwnProposal(frontmatter, user) {
  return linkedId(frontmatter['solicitante']) === `USR-${user}`;
}

/**
 * The field operations a `cambiar_campos` proposal applies, as its body keeps them; undefined when the block is missing or
 * holds something else (the server refuses to apply it then).
 * @param {string} body The body of the proposal.
 * @returns {EntryOperation[] | undefined}
 */
export function proposedOperations(body) {
  const block = PROPOSED_ENTRY.exec(body);
  if (!block) return undefined;
  try {
    const parsed = JSON.parse(block[1] ?? '');
    const valid = Array.isArray(parsed) && parsed.length > 0 && parsed.every((operation) => operation?.op === 'set_field' || operation?.op === 'add_relation');
    return valid ? parsed : undefined;
  } catch {
    return undefined;
  }
}

/**
 * @typedef {{ campos: string[], cuerpo: boolean }} Difference What changed in the entry since the proposal.
 * @typedef {{ al_dia: boolean, version_actual: string, diferencia?: Difference | null }} Standing
 *   Whether a pending proposal still applies to its entry, as the server answers it with the proposal.
 */

/**
 * What changed in the entry since the proposal, in words: its content, its fields, or that the history no longer has the
 * version the proposal saw.
 * @param {Difference | null | undefined} difference
 */
export function differenceText(difference) {
  if (!difference) return 'La versión que vio la propuesta ya no está en el historial de la entrada.';
  const parts = [
    ...(difference.cuerpo ? ['el contenido'] : []),
    ...(difference.campos.length ? [`${difference.campos.length === 1 ? 'el campo' : 'los campos'} ${difference.campos.map(fieldLabel).join(', ')}`] : []),
  ];
  return parts.length ? `Cambió ${parts.join(' y ')}.` : 'Cambió el archivo de la entrada.';
}

/**
 * Whether the proposal no longer applies to its entry as it is: its content changed since (a change of its verification
 * alone does not count). Approving it would fail; updating it makes it again over the current version.
 * @param {{ vigencia?: Standing }} proposal
 */
export function isOutdated(proposal) {
  return proposal.vigencia?.al_dia === false;
}

/**
 * Whether `user`, with `role`, may update the proposal over the current version: a reviewer, or whoever made it.
 * @param {Record<string, unknown>} frontmatter
 * @param {{ user: string, role: string }} user
 */
export function mayRefresh(frontmatter, user) {
  return hasRole(user.role, 'revisor') || isOwnProposal(frontmatter, user.user);
}

/** What is wrong with the comment of a review, if anything. @param {string} text */
export function commentProblem(text) {
  const length = text.trim().length;
  return length >= MIN_COMMENT && length <= MAX_COMMENT
    ? undefined
    : `Explique la decisión en ${MIN_COMMENT} a ${MAX_COMMENT} caracteres: queda en la propuesta.`;
}

/** Beyond this many line pairs, the comparison shows everything as removed and added. */
const MAX_CELLS = 4_000_000;

/**
 * The lines that change from `before` to `after`, as a unified diff of one block (` ` kept, `-`
 * removed, `+` added), for `DiffView`. It follows the longest run of lines both texts share.
 * @param {string} before
 * @param {string} after
 */
export function lineDiff(before, after) {
  const a = before.replace(/\n$/, '').split('\n');
  const b = after.replace(/\n$/, '').split('\n');
  const header = '@@ contenido actual → contenido propuesto @@';
  if (a.length * b.length > MAX_CELLS) return [header, ...a.map((line) => `-${line}`), ...b.map((line) => `+${line}`)].join('\n');
  // common[i * width + j]: how many lines a[i..] and b[j..] share, in order.
  const width = b.length + 1;
  const common = new Uint32Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i * width + j] =
        a[i] === b[j] ? (common[(i + 1) * width + j + 1] ?? 0) + 1 : Math.max(common[(i + 1) * width + j] ?? 0, common[i * width + j + 1] ?? 0);
    }
  }
  const lines = [header];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      lines.push(` ${a[i++]}`);
      j++;
    } else if ((common[(i + 1) * width + j] ?? 0) >= (common[i * width + j + 1] ?? 0)) {
      lines.push(`-${a[i++]}`);
    } else {
      lines.push(`+${b[j++]}`);
    }
  }
  while (i < a.length) lines.push(`-${a[i++]}`);
  while (j < b.length) lines.push(`+${b[j++]}`);
  return lines.join('\n');
}

/**
 * @typedef {import('./entries.js').EntryOperation} EntryOperation
 * @typedef {{
 *   tipo: string,
 *   nuevo_titulo: string,
 *   destino_modulo: string,
 *   contenido_propuesto: string,
 *   operaciones: EntryOperation[],
 *   reemplazada_por: string,
 *   restringida: boolean,
 *   cumplimiento: string[],
 *   motivo: string,
 * }} ProposalValues What the form to propose a change holds.
 * @typedef {{ id: string, version: string, title: string, module?: string, body: string, frontmatter: Record<string, unknown> }} ProposalTarget
 *   The entry the proposal is about.
 */

/**
 * What a person proposes from an entry, in the order the form offers it; `crear` starts from a new entry, and
 * `cambiar_campos` from the fields form, with the changes typed there.
 */
export const PROPOSABLE_KINDS = [
  'renombrar',
  'mover',
  'retirar',
  'reactivar',
  'archivar',
  'marcar_restringida',
  'eliminar',
  'reemplazar_cuerpo',
  'cambiar_campos',
];
/** Only the administrator proposes changes on these notes (`NOT_PROPOSABLE` in src/service/proposals.ts). */
const ADMIN_ONLY = ['proyecto', 'indice', 'usuario', 'propuesta', 'solicitud'];
/** Only the administrator edits the fields of these (`NOT_AGENT_EDITABLE` in src/service/entries.ts). */
const ADMIN_EDITS = ['indice', 'usuario', 'propuesta', 'documento', 'solicitud'];

/**
 * The kinds of change a person with `role` may propose on an entry, as the server takes them: none on
 * the notes only the administrator manages; «retirar» and «archivar» on what is current, «reactivar» on
 * what is not; no «mover» for a module (it is not moved to another module), no «reemplazar_cuerpo»
 * while the body arrived cut, since the proposal would start from part of it, and «cambiar_campos» only
 * where the person may edit fields. A project or a module that still holds entries is archived, not removed
 * (SC-2026-027): «eliminar» is not offered.
 * @param {Record<string, unknown>} frontmatter
 * @param {string} role
 * @param {boolean} [truncated]
 * @param {number} [holds] How many entries it holds, for a project or a module.
 * @returns {string[]}
 */
export function allowedKinds(frontmatter, role, truncated = false, holds = 0) {
  const type = String(frontmatter['tipo'] ?? '');
  if (ADMIN_ONLY.includes(type) && !hasRole(role, 'admin')) return [];
  const inactive = INACTIVE.includes(String(frontmatter['estado'] ?? ''));
  return PROPOSABLE_KINDS.filter((kind) => {
    if (kind === 'archivar' || kind === 'retirar') return !inactive;
    if (kind === 'reactivar') return inactive;
    if (kind === 'mover') return type !== 'modulo' && !ADMIN_ONLY.includes(type);
    if (kind === 'reemplazar_cuerpo') return !truncated;
    if (kind === 'eliminar') return holds === 0;
    if (kind === 'cambiar_campos') return !ADMIN_EDITS.includes(type) || hasRole(role, 'admin');
    return true;
  });
}

/**
 * Whether every edit of the entry's fields needs a proposal, as the server judges it: it is restricted or carries a
 * compliance flag. That is where «Proponer un cambio de campos» is offered.
 * @param {Record<string, unknown>} frontmatter
 */
export function isSensitiveNote(frontmatter) {
  const confidentiality = frontmatter['confidencialidad'];
  return (confidentiality !== undefined && confidentiality !== 'interna') || COMPLIANCE_FLAGS.some((flag) => frontmatter[flag.name] === true);
}

/**
 * The proposal that takes the place of a change the server refused as sensitive, from what it
 * suggested (`sugerencia`): renaming, moving, archiving, retiring, reactivating and restricting have their own; any
 * other sensitive change replaces the body if it touched the sections, and otherwise proposes the same
 * changes of fields, which approving it applies.
 * @param {string | undefined} suggestion
 * @param {EntryOperation[]} operations
 * @returns {string | undefined}
 */
export function kindFor(suggestion, operations) {
  if (suggestion === 'proponer_renombrar') return 'renombrar';
  if (suggestion === 'proponer_mover') return 'mover';
  if (suggestion === 'proponer_archivar') return 'archivar';
  if (suggestion === 'proponer_retirar') return 'retirar';
  if (suggestion === 'proponer_reactivar') return 'reactivar';
  if (suggestion === 'proponer_restringir') return 'marcar_restringida';
  if (suggestion === 'proponer') {
    return operations.some((operation) => operation.op === 'replace_section') ? 'reemplazar_cuerpo' : 'cambiar_campos';
  }
  return undefined;
}

/** @type {ProposalValues} */
export const NO_PROPOSAL = {
  tipo: '',
  nuevo_titulo: '',
  destino_modulo: '',
  contenido_propuesto: '',
  operaciones: [],
  reemplazada_por: '',
  restringida: false,
  cumplimiento: [],
  motivo: '',
};

/**
 * What the form starts with to propose `kind` on `target`: a restriction starts from the entry's current one, so the
 * person changes only what they mean to.
 * @param {string} kind
 * @param {Record<string, unknown>} frontmatter The entry's fields.
 * @returns {ProposalValues}
 */
export function proposalStart(kind, frontmatter) {
  return { ...NO_PROPOSAL, tipo: kind, ...restrictionOf(frontmatter) };
}

/**
 * The proposal to retire an entry in favour of another, as «Entradas que se parecen» of Salud opens it (SC-2026-035).
 * @param {Record<string, unknown>} frontmatter
 * @param {string} replacement
 * @returns {ProposalValues}
 */
export function retireInFavourOf(frontmatter, replacement) {
  return { ...proposalStart('retirar', frontmatter), reemplazada_por: replacement };
}

/** The entry's restriction and compliance flags, as the form of «marcar_restringida» holds them. @param {Record<string, unknown>} frontmatter */
export function restrictionOf(frontmatter) {
  return {
    restringida: frontmatter['confidencialidad'] === 'restringida',
    cumplimiento: COMPLIANCE_FLAGS.filter((flag) => frontmatter[flag.name] === true).map((flag) => flag.name),
  };
}

/**
 * What the form starts with when a change could not be saved because it needs a proposal: the kind and
 * what was being changed, so nothing is typed twice. A body replacement carries the body as the server
 * would have left it; a change of fields carries its operations, which approving it applies.
 * @param {string} kind
 * @param {{ operaciones: EntryOperation[], motivo: string }} change
 * @param {string} body The entry's body.
 * @param {Record<string, unknown>} [frontmatter] The entry's fields.
 * @returns {ProposalValues}
 */
export function proposalFromChange(kind, change, body, frontmatter = {}) {
  /** @type {ProposalValues} */
  const values = { ...proposalStart(kind, frontmatter), motivo: change.motivo };
  for (const operation of change.operaciones) {
    if (operation.op !== 'set_field') continue;
    if (operation.campo === 'titulo' && typeof operation.valor === 'string') values.nuevo_titulo = operation.valor;
    if (operation.campo === 'modulo' && typeof operation.valor === 'string') {
      const destination = linkedId(operation.valor) ?? operation.valor;
      if (ENTRY_ID.test(destination)) values.destino_modulo = destination;
    }
    // The restriction starts from the entry's and takes what the person changed (SC-2026-041).
    if (kind === 'marcar_restringida' && operation.campo === 'confidencialidad') values.restringida = operation.valor === 'restringida';
    const flag = COMPLIANCE_FLAGS.find((item) => item.name === operation.campo);
    if (kind === 'marcar_restringida' && flag) {
      values.cumplimiento = [...values.cumplimiento.filter((name) => name !== flag.name), ...(operation.valor === true ? [flag.name] : [])];
    }
  }
  if (kind === 'reemplazar_cuerpo') values.contenido_propuesto = applySections(body, change.operaciones);
  if (kind === 'cambiar_campos') values.operaciones = change.operaciones.filter((operation) => operation.op === 'set_field' || operation.op === 'add_relation');
  return values;
}

/** A value of a field, as the reviewer reads it. @param {unknown} value */
export function shownValue(value) {
  if (value === null || value === undefined || value === '') return '(sin valor)';
  return Array.isArray(value) ? value.map((item) => linkedId(item) ?? String(item)).join(', ') : (linkedId(value) ?? String(value));
}

/**
 * The changes of fields a proposal applies, each with the field's current value beside the new one: what the reviewer and
 * the person who proposes them read.
 * @param {EntryOperation[]} operations
 * @param {Record<string, unknown> | undefined} current The entry's fields now, when the entry is in view.
 * @returns {Array<{ field: string, before?: string, after: string }>}
 */
export function operationRows(operations, current) {
  return operations.flatMap((operation) => {
    if (operation.op === 'set_field') {
      return [{ field: fieldLabel(operation.campo), ...(current ? { before: shownValue(current[operation.campo]) } : {}), after: shownValue(operation.valor) }];
    }
    if (operation.op === 'add_relation') {
      return [
        { field: fieldLabel(operation.campo), ...(current ? { before: shownValue(current[operation.campo]) } : {}), after: `agregar ${operation.destino_id}` },
      ];
    }
    return [];
  });
}

/**
 * What is wrong with a proposal before it is sent, by field: the same limits the API checks, and a
 * change that would leave the entry as it is.
 * @param {ProposalValues} values
 * @param {ProposalTarget} target
 * @returns {Partial<Record<keyof ProposalValues, string>>}
 */
export function validateProposal(values, target) {
  /** @type {Partial<Record<keyof ProposalValues, string>>} */
  const problems = {};
  const reason = values.motivo.trim();
  if (reason.length < MIN_REASON || reason.length > MAX_REASON_PROPOSAL) {
    problems.motivo = `Explique el motivo en ${MIN_REASON} a ${MAX_REASON_PROPOSAL} caracteres: lo lee quien revisa la propuesta.`;
  }
  if (!PROPOSABLE_KINDS.includes(values.tipo)) problems.tipo = 'Elija el tipo de cambio.';
  if (values.tipo === 'renombrar') {
    const title = values.nuevo_titulo.trim();
    if (title.length < MIN_TITLE || title.length > MAX_TITLE) problems.nuevo_titulo = `Escriba el título nuevo, de ${MIN_TITLE} a ${MAX_TITLE} caracteres.`;
    else if (title === target.title) problems.nuevo_titulo = 'Es el título actual: escriba el nuevo.';
  }
  if (values.tipo === 'mover') {
    if (!values.destino_modulo) problems.destino_modulo = 'Elija el módulo de destino.';
    else if (values.destino_modulo === target.module) problems.destino_modulo = 'La entrada ya está en ese módulo.';
  }
  if (values.tipo === 'reemplazar_cuerpo') {
    const content = values.contenido_propuesto.trim();
    if (!content) problems.contenido_propuesto = 'Escriba el contenido que propone.';
    else if (values.contenido_propuesto.length > MAX_SECTION) problems.contenido_propuesto = `Supera ${MAX_SECTION.toLocaleString('es')} caracteres.`;
    else if (content === target.body.trim()) problems.contenido_propuesto = 'Es el contenido actual: cámbielo antes de proponerlo.';
  }
  if (values.tipo === 'cambiar_campos' && values.operaciones.length === 0) {
    problems.operaciones = 'No hay cambios de campos: hágalos con «Proponer un cambio de campos», en la entrada.';
  }
  if (values.tipo === 'retirar' && values.reemplazada_por) {
    if (!ENTRY_ID.test(values.reemplazada_por)) problems.reemplazada_por = 'Elija la entrada que la reemplaza, o deje el campo vacío.';
    else if (values.reemplazada_por === target.id) problems.reemplazada_por = 'Una entrada no se reemplaza a sí misma.';
  }
  if (values.tipo === 'marcar_restringida') {
    const current = restrictionOf(target.frontmatter);
    const same = current.restringida === values.restringida && [...current.cumplimiento].sort().join() === [...values.cumplimiento].sort().join();
    if (same) problems.restringida = 'La entrada ya está así: cambie la restricción o las banderas antes de proponerlo.';
  }
  return problems;
}

/**
 * The body of `POST /proposals` for a change on `target`, with only what its kind takes, against the
 * version that was read: approving it applies it over the current version, unless its content changed.
 * @param {ProposalValues} values
 * @param {ProposalTarget} target
 */
export function proposalBody(values, target) {
  return {
    id: target.id,
    tipo_cambio: values.tipo,
    expected_version: target.version,
    motivo: values.motivo.trim(),
    ...(values.tipo === 'renombrar' ? { nuevo_titulo: values.nuevo_titulo.trim() } : {}),
    ...(values.tipo === 'mover' ? { destino_modulo: values.destino_modulo } : {}),
    ...(values.tipo === 'reemplazar_cuerpo' ? { contenido_propuesto: values.contenido_propuesto } : {}),
    ...(values.tipo === 'cambiar_campos' ? { operaciones: values.operaciones } : {}),
    ...(values.tipo === 'retirar' && values.reemplazada_por ? { reemplazada_por: values.reemplazada_por } : {}),
    ...(values.tipo === 'marcar_restringida' ? { restringida: values.restringida, cumplimiento: values.cumplimiento } : {}),
  };
}
