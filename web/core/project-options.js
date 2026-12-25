// @ts-check

/**
 * @typedef {{ codigo: string, nombre: string }} ProjectOption
 */

/** How many codes one request asks for, as the server takes them. */
export const MAX_CHOSEN_CODES = 50;

/**
 * The projects chosen that the list the server sent leaves out (SC-2026-054), to ask for them by their code: a
 * selector shows the name of what is chosen even when it is not among the first 20. `*` (every project) is no code.
 * @param {ProjectOption[]} listed
 * @param {string[]} chosen
 * @returns {string[]}
 */
export function missingChoices(listed, chosen) {
  const codes = new Set(listed.map((option) => option.codigo));
  return [...new Set(chosen.filter((code) => code && code !== '*' && !codes.has(code)))].slice(0, MAX_CHOSEN_CODES);
}

/**
 * The options of a selector: the ones chosen that came apart first, then the list, each project once.
 * @param {ProjectOption[]} listed
 * @param {ProjectOption[]} extra
 * @returns {ProjectOption[]}
 */
export function withChosen(listed, extra) {
  const codes = new Set(listed.map((option) => option.codigo));
  return [...extra.filter((option) => !codes.has(option.codigo)), ...listed];
}
