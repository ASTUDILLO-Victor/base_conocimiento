// @ts-check

/**
 * The rules of projects and modules, checked in the panel before sending them. They repeat the
 * server's (`PROJECT_CODE` and `MODULE_CODE` in src/knowledge/ids.ts): the server has the last word.
 */

/** A project's code; only these go into an address of the API. */
export const PROJECT_CODE = /^[A-Z0-9]{2,8}$/;
