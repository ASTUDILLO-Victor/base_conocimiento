// @ts-check

/**
 * The clients of Claude Code that ask the server for tokens with OAuth (ADR-023), as Sistema → Usuarios shows them
 * (SC-2026-026). The rules repeat the server's (`registerManualClient` in src/service/oauth.ts): it has the last word.
 *
 * @typedef {{ client_id: string, nombre: string, origen: string, registrado: string, ultimo_uso: string | null, vueltas: string[] }} OAuthClient
 * @typedef {{ client_id: string, nombre: string, vuelta: string, comando: string }} RegisteredClient
 */

/** The ports a person may give Claude Code for its callback: not the reserved ones (`CALLBACK_PORTS` of the server). */
export const CALLBACK_PORTS = { min: 1024, max: 65_535 };

/**
 * What is wrong with a client to register by hand, by field, if anything.
 * @param {string} nombre
 * @param {string} puerto
 * @returns {{ nombre?: string, puerto?: string }}
 */
export function clientProblems(nombre, puerto) {
  /** @type {{ nombre?: string, puerto?: string }} */
  const problems = {};
  if (!nombre.trim()) problems.nombre = 'Escriba un nombre que diga de quién es, por ejemplo «Claude Code de dfranco».';
  const port = Number(puerto);
  if (!/^\d+$/.test(puerto.trim()) || port < CALLBACK_PORTS.min || port > CALLBACK_PORTS.max) {
    problems.puerto = `Indique el puerto de vuelta que usará Claude Code, de ${CALLBACK_PORTS.min} a ${CALLBACK_PORTS.max}.`;
  }
  return problems;
}

/**
 * How a client came to be: Claude Code registers itself the first time someone signs in; an administrator registers
 * one by hand for a Claude Code that cannot.
 * @param {string} origin
 */
export function clientOrigin(origin) {
  return origin === 'manual' ? 'registrado a mano' : 'se registró solo';
}
