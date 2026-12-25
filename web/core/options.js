// @ts-check
import { typeLabel } from './entries.js';

/**
 * The choices of the selects that several pages share.
 * @typedef {{ value: string, label: string }} Option
 */

/**
 * The types of entry, by their name, after a first option with no value (`first`).
 * @param {string[] | undefined} types
 * @param {string} first
 * @returns {Option[]}
 */
export function typeOptions(types, first) {
  return [{ value: '', label: first }, ...(types ?? []).map((type) => ({ value: type, label: typeLabel(type) }))];
}
