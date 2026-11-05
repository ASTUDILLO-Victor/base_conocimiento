import os from 'node:os';
import type { Actor, Role } from '../access/roles.ts';
import { UserStore, type PublicUser } from '../access/users.ts';

/**
 * Who runs a CLI command. The CLI never guesses: the name comes from `--usuario`, from the `KB_USER`
 * variable or from the operating system account, in that order, and it must be an active
 * administrator in `usuarios.json`. The token plays no part here, nor does its expiry: what guards
 * the CLI is the server account that can reach the vault and the configuration folder.
 */

/** Where the name of the person running the command can come from, in order of precedence. */
export interface IdentitySources {
  /** `--usuario` */
  option?: string;
  /** The `KB_USER` variable. */
  variable?: string;
  /** The operating system account running the command. */
  account?: string;
}

const ORIGINS = {
  option: 'la opción --usuario',
  variable: 'la variable KB_USER',
  account: 'la cuenta del sistema operativo',
} as const;

const HOW_TO_CHOOSE = 'Indique un administrador activo con --usuario <usuario> o con la variable KB_USER.';

/** The sources of the running process. */
export function identitySources(option: string | undefined): IdentitySources {
  return { option, variable: process.env['KB_USER'], account: systemAccount() };
}

/** Some environments have no account name for the process, and `os.userInfo` throws there. */
function systemAccount(): string | undefined {
  try {
    return os.userInfo().username;
  } catch {
    return undefined;
  }
}

/** The first name given, in lower case: user names are lower case, and Windows accounts ignore case. */
export function claimedUser(sources: IdentitySources): { user: string; origin: string } | undefined {
  for (const source of ['option', 'variable', 'account'] as const) {
    const name = sources[source]?.trim();
    if (name) return { user: name.toLowerCase(), origin: ORIGINS[source] };
  }
  return undefined;
}

function isActiveAdmin(user: PublicUser): boolean {
  return user.active && user.role === 'admin';
}

/** True while there is no active administrator: the only moment the CLI acts without an identity. */
export function needsFirstAdmin(users: Pick<UserStore, 'list'>): boolean {
  return !users.list().some(isActiveAdmin);
}

/** The administrator running the command, as the actor of its operations. */
export function cliOperator(users: Pick<UserStore, 'list'>, sources: IdentitySources): Actor {
  if (needsFirstAdmin(users)) {
    throw new Error(
      'Todavía no hay ningún administrador. Cree el primero con "kb usuarios crear <usuario> --rol admin --nombre <nombre> --email <correo> --proyectos *".',
    );
  }
  const claim = claimedUser(sources);
  if (!claim) throw new Error(`No se pudo saber quién ejecuta el comando. ${HOW_TO_CHOOSE}`);
  const record = users.list().find((user) => user.user === claim.user);
  const who = `El usuario "${claim.user}", tomado de ${claim.origin},`;
  if (!record) throw new Error(`${who} no está registrado en la base de conocimiento. ${HOW_TO_CHOOSE}`);
  if (!record.active) throw new Error(`${who} está revocado. ${HOW_TO_CHOOSE}`);
  if (record.role !== 'admin') throw new Error(`${who} tiene el rol "${record.role}" y la CLI la usa solo un administrador. ${HOW_TO_CHOOSE}`);
  return UserStore.toActor(record, true, 'cli', false);
}

/**
 * The actor that creates the first administrator: that administrator itself. Nobody can vouch for it
 * yet, so the operation is recorded as not authenticated.
 */
export function firstAdmin(input: { user: string; name: string; email: string; role: Role }): Actor {
  if (input.role !== 'admin') {
    throw new Error('Todavía no hay ningún administrador: el primer usuario debe crearse con --rol admin, porque es quien usa la CLI.');
  }
  return { user: input.user, name: input.name, email: input.email, role: 'admin', projects: 'all', authenticated: false, client: 'cli', agent: false };
}
