// @ts-check

/**
 * The data the redesign adds to people, projects and documents (SC-2026-042), which the server keeps since SC-2026-049:
 * the choices each one offers, with the values the server takes. The areas come from the server's configuration
 * (`/config`), so they change from Sistema → Servidor without touching the panel.
 *
 * @typedef {{ value: string, label: string }} Option
 */

/** The areas when the server does not say (an older one): the six of the redesign, as `DEFAULT_AREAS` in src/config.ts. */
export const DEFAULT_AREAS = ['Desarrollo', 'Soporte', 'Calidad', 'Infraestructura', 'Producto', 'Proyectos'];

/**
 * A list of choices that starts with the one of nothing chosen.
 * @param {string} first
 * @param {Array<[string, string]>} pairs
 * @returns {Option[]}
 */
function withNone(first, pairs) {
  return [{ value: '', label: first }, ...pairs.map(([value, label]) => ({ value, label }))];
}

/**
 * The areas to choose from: those of the configuration, after the choice of none; a value already chosen that is no
 * longer one of them stays, so opening a form does not change it.
 * @param {string[] | undefined} areas
 * @param {string} [current]
 * @returns {Option[]}
 */
export function areaOptions(areas, current = '') {
  const list = areas?.length ? areas : DEFAULT_AREAS;
  return withNone(
    'Sin definir',
    [...(current && !list.includes(current) ? [current] : []), ...list].map((area) => [area, area]),
  );
}

/** How a person is tied to the company: who is not on its staff works until a day. @type {Option[]} */
export const ENGAGEMENTS = [
  { value: 'interno', label: 'Personal de la empresa' },
  { value: 'proveedor', label: 'Proveedor externo' },
  { value: 'temporal', label: 'Temporal o pasante' },
];

/** What happens when a project stops working: it orders what is reviewed first. */
export const CRITICALITY = withNone('Sin definir', [
  ['alta', 'Alta: detiene la operación'],
  ['media', 'Media: molesta, pero se sigue'],
  ['baja', 'Baja: puede esperar'],
]);

/** The stage of a project: its `estado_proyecto`. @type {Option[]} */
export const STAGES = [
  { value: 'activo', label: 'Activo' },
  { value: 'mantenimiento', label: 'En mantenimiento' },
  { value: 'retirado', label: 'Retirado' },
];

/** What a document is: the server's `clase` (policy/frontmatter.schema.json). */
export const DOCUMENT_KINDS = withNone('Sin definir', [
  ['manual', 'Manual'],
  ['contrato', 'Contrato'],
  ['tecnico', 'Documento técnico'],
  ['acta', 'Acta'],
  ['pruebas', 'Pruebas'],
]);

/**
 * Who may see a document: its `confidencialidad`, where `restringida` is «Confidencial». It changes only with a proposal
 * that a reviewer approves (SC-2026-041). @type {Option[]}
 */
export const CONFIDENTIALITY = [
  { value: 'interna', label: 'Interna: todo el equipo' },
  { value: 'restringida', label: 'Confidencial: solo el proyecto' },
];

/**
 * The people a choice offers (who keeps a project or a document up to date, whose access is copied): the active
 * ones, not the service accounts, after the choice of nobody.
 * @param {Array<{ user: string, name: string, active?: boolean, service?: boolean }> | undefined} users
 * @param {string} first
 * @returns {Option[]}
 */
export function personOptions(users, first) {
  return [
    { value: '', label: first },
    ...(users ?? []).filter((user) => user.active !== false && !user.service).map((user) => ({ value: user.user, label: `${user.name} (${user.user})` })),
  ];
}

/**
 * The label of the choice `value` among `options`; the value itself when it is not one of them, «—» without one.
 * @param {Option[]} options
 * @param {string | undefined} value
 */
export function labelOf(options, value) {
  return value ? (options.find((option) => option.value === value)?.label ?? String(value)) : '—';
}

/** The user of a link to a person (`[[USR-ana|Ana]]` → `ana`); empty when it is none. @param {unknown} link */
export function personOf(link) {
  return typeof link === 'string' ? (/^\[\[USR-([^\]|#]+)/.exec(link)?.[1] ?? '') : '';
}
