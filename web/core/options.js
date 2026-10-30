// @ts-check
import { typeLabel } from './entries.js';

/**
 * The choices of the selects that several pages share.
 * @typedef {{ value: string, label: string }} Option
 * @typedef {import('./types.js').ProjectSummary} ProjectSummary
 */

/**
 * The projects to choose from, by code, after a first option with no value (`first`).
 * @param {ProjectSummary[] | undefined} projects
 * @param {string} first
 * @returns {Option[]}
 */
export function projectOptions(projects, first) {
  return [{ value: '', label: first }, ...(projects ?? []).map((project) => ({ value: project.codigo, label: `${project.codigo} · ${project.titulo}` }))];
}

/**
 * The types of entry, by their name, after a first option with no value (`first`).
 * @param {string[] | undefined} types
 * @param {string} first
 * @returns {Option[]}
 */
export function typeOptions(types, first) {
  return [{ value: '', label: first }, ...(types ?? []).map((type) => ({ value: type, label: typeLabel(type) }))];
}
