// @ts-check

/**
 * The kit of Claude Code in the panel (SC-2026-033): what «Mi cuenta» says before the download and what
 * Usuarios shows of each person. The server builds the archive; this only words it.
 * @typedef {{ version: string, archivo: string, servidor: string | null, modo: 'oauth' | 'token' }} KitInfo
 * @typedef {{ usuario: string, kit?: string, ultima_actividad?: string, entradas_30d: number, servicio?: boolean, desactualizado: boolean, sin_actividad: boolean }} KitUser
 * @typedef {{ version: string, dias_sin_actividad: number, usuarios: KitUser[] }} KitUsage
 */

/** An IPv4 address, the form a panel reached without DNS shows in the address bar. */
const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

/**
 * The line the `hosts` file of a PC without DNS needs: when the panel was opened by the server's address
 * (no name resolved it) and the kit connects by name. Undefined when the name already works or is unknown.
 * @param {string | null} server the kit's server, `publicUrl`
 * @param {string} openedAt the host the panel was opened at (`location.hostname`)
 * @returns {string | undefined}
 */
export function hostsLineFor(server, openedAt) {
  if (!server || !IPV4.test(openedAt)) return undefined;
  let name;
  try {
    name = new URL(server).hostname;
  } catch {
    return undefined;
  }
  return IPV4.test(name) ? undefined : `${openedAt} ${name}`;
}

/**
 * The steps after the download, in the order the person follows them.
 * @param {'oauth' | 'token'} modo
 * @returns {string[]}
 */
export function kitSteps(modo) {
  return [
    'Extraiga el archivo en C:\\ con «Extraer todo»: queda la carpeta C:\\kb-kit.',
    'Haga doble clic en C:\\kb-kit\\instalar.cmd y siga lo que pide.',
    modo === 'oauth'
      ? 'Cierre y vuelva a abrir Claude Code; escriba /mcp, elija kb y entre con su usuario y su contraseña.'
      : 'Cierre y vuelva a abrir Claude Code: el instalador le pide su token de la base, que le entrega el administrador.',
  ];
}

/**
 * The users of the panel with their kit, by name; a user the server sent no kit data for has none.
 * @template {{ user: string }} U
 * @param {U[]} users
 * @param {KitUsage | null | undefined} usage
 * @returns {Array<U & { kitUsage?: KitUser }>}
 */
export function withKitUsage(users, usage) {
  const byName = new Map((usage?.usuarios ?? []).map((row) => [row.usuario, row]));
  return users.map((user) => {
    const row = byName.get(user.user);
    return row ? { ...user, kitUsage: row } : { ...user };
  });
}

/**
 * The users the filters of Usuarios leave: without MCP activity in the window, or with an older kit.
 * @template {{ kitUsage?: KitUser }} U
 * @param {U[]} users
 * @param {{ idle: boolean, outdated: boolean }} filters
 * @returns {U[]}
 */
export function filterByKit(users, filters) {
  return users.filter((user) => (!filters.idle || Boolean(user.kitUsage?.sin_actividad)) && (!filters.outdated || Boolean(user.kitUsage?.desactualizado)));
}

/**
 * The kit of a person in a cell: its version, «sin kit», or nothing for a service account.
 * @param {KitUser | undefined} row
 * @param {string} current the server's kit
 */
export function kitLabel(row, current) {
  if (!row || row.servicio) return '—';
  if (!row.kit) return 'sin kit';
  return row.desactualizado ? `${row.kit} (hay ${current})` : row.kit;
}
