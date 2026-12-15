// @ts-check

/**
 * @typedef {'secciones' | 'campos' | 'proponer' | 'proponer-campos' | 'validar' | 'auditoria' | 'retirar'} EntryAction
 * @typedef {{ main?: EntryAction, beside: EntryAction[], more: EntryAction[] }} ActionPlan
 */

/**
 * Where each action of an entry goes (SC-2026-039): one main action, the frequent ones beside it, and what is rare
 * or takes the entry away in «Más acciones». The main one is editing the content; without sections to edit there,
 * editing the fields; a note the panel does not edit has none. No action the page offered before is lost: each one
 * the entry allows is in one of the three places, and only once.
 * @param {{
 *   editable: boolean,
 *   editsSections: boolean,
 *   proposes: boolean,
 *   proposesFields: boolean,
 *   retires: boolean,
 *   admin: boolean,
 * }} entry
 * @returns {ActionPlan}
 */
export function entryActionPlan({ editable, editsSections, proposes, proposesFields, retires, admin }) {
  /** @type {EntryAction | undefined} */
  const main = editable ? (editsSections ? 'secciones' : 'campos') : undefined;
  /** @type {EntryAction[]} */
  const beside = [];
  if (proposes) beside.push('proponer');
  if (proposesFields) beside.push('proponer-campos');
  if (editable && main !== 'campos') beside.push('campos');
  /** @type {EntryAction[]} */
  const more = ['validar'];
  if (admin) more.push('auditoria');
  if (retires) more.push('retirar');
  return main ? { main, beside, more } : { beside, more };
}
