// @ts-check

/**
 * The data the redesign adds to people, projects and documents (SC-2026-042), which the server does not keep yet:
 * SC-2026-049 is the change that stores them. Until then the panel shows where each one goes, marked «Nuevo»: a page
 * shows «—» for it and a form shows its field disabled, so nobody writes what would be lost. These are the choices
 * each one offers.
 *
 * @typedef {{ value: string, label: string }} Option
 */

/** Why the fields of the data the server does not keep yet are disabled: once, over them. */
export const NOT_STORED_YET = 'Los campos deshabilitados todavía no se guardan: el servidor los recibirá en una próxima versión.';

/** The areas of the company a person works in or a project serves. */
export const AREAS = ['Desarrollo', 'Soporte', 'Calidad', 'Infraestructura', 'Producto', 'Proyectos'];

/**
 * A list of choices that starts with the one of nothing chosen.
 * @param {string} first
 * @param {Array<[string, string]>} pairs
 * @returns {Option[]}
 */
function withNone(first, pairs) {
  return [{ value: '', label: first }, ...pairs.map(([value, label]) => ({ value, label }))];
}

export const AREA_OPTIONS = withNone(
  'Sin definir',
  AREAS.map((area) => [area, area]),
);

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

/** @type {Option[]} */
export const STAGES = [
  { value: 'activo', label: 'Activo' },
  { value: 'mantenimiento', label: 'En mantenimiento' },
  { value: 'retirado', label: 'Retirado' },
];

export const DOCUMENT_KINDS = withNone('Sin definir', [
  ['Manual', 'Manual'],
  ['Contrato', 'Contrato'],
  ['Técnico', 'Documento técnico'],
  ['Acta', 'Acta'],
  ['Pruebas', 'Pruebas'],
]);

/** Who may see a document. @type {Option[]} */
export const CONFIDENTIALITY = [
  { value: 'interna', label: 'Interna: todo el equipo' },
  { value: 'confidencial', label: 'Confidencial: solo el proyecto' },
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
