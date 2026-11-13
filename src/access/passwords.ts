import { randomBytes, randomInt, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';

/** Length in characters (NIST SP 800-63B): long beats complicated, so there are no composition rules. */
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export interface ScryptParams {
  N: number;
  r: number;
  p: number;
  keylen: number;
}

/**
 * 2^15 rounds, 32 MiB and three lanes: about a third of a second per password. The parameters are stored
 * with each hash, so raising them later rehashes every password the next time its owner signs in.
 */
export const SCRYPT_PARAMS: ScryptParams = { N: 2 ** 15, r: 8, p: 3, keylen: 64 };
const SCRYPT_MAXMEM = 64 * 1024 * 1024;
const SALT_BYTES = 16;

export interface PasswordHash {
  algorithm: 'scrypt';
  params: ScryptParams;
  salt: Buffer;
  hash: Buffer;
}

/** Too many passwords being checked at once: the caller answers 503 and the client tries again. */
export class PasswordBusyError extends Error {}

/**
 * Words every list of leaked passwords starts with, and the ones of this company. A password is refused
 * when it is one of them, alone or with digits and symbols around it (`Viamatica2026!`).
 */
const COMMON_WORDS = new Set([
  'password',
  'passw0rd',
  'contraseña',
  'contrasena',
  'contrasenia',
  'clave',
  'secreto',
  'secret',
  'qwerty',
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  'admin',
  'administrador',
  'administrator',
  'root',
  'usuario',
  'user',
  'welcome',
  'bienvenido',
  'bienvenida',
  'letmein',
  'iloveyou',
  'teamo',
  'monkey',
  'dragon',
  'master',
  'superman',
  'batman',
  'football',
  'futbol',
  'sunshine',
  'princess',
  'shadow',
  'changeme',
  'cambiame',
  'default',
  'temporal',
  'ecuador',
  'guayaquil',
  'quito',
  'barcelona',
  'emelec',
  'viamatica',
  'murano',
  'muranov2',
  'muranov3',
  'kbmurano',
  'kb-murano',
  'conocimiento',
  'baseconocimiento',
  'basedeconocimiento',
  'soporte',
  'sistemas',
  'desarrollo',
  'servidor',
]);

/** Whole passwords of twelve or more characters that lead the leaked lists and are no word nor sequence. */
const COMMON_PASSWORDS = new Set(['1q2w3e4r5t6y', '1qaz2wsx3edc', 'zaq12wsxcde3', 'q1w2e3r4t5y6', '1q2w3e4r5t6y7u8i', 'qazwsxedcrfv', 'qweasdzxc123']);

/** Rows of characters typed in order: a password that is a piece of one, forwards or backwards, is a sequence. */
const SEQUENCES = ['0123456789'.repeat(4), 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiopasdfghjklzxcvbnm', '1234567890qwertyuiop'];

/** Digits, symbols and spaces at either end, which people add to a word to make it "strong". */
const DECORATION = /^[\d\p{P}\p{S}\s]+|[\d\p{P}\p{S}\s]+$/gu;

function isSequence(text: string): boolean {
  return SEQUENCES.some((row) => row.includes(text) || [...row].reverse().join('').includes(text));
}

/**
 * Why a password cannot be used, said to its owner, or undefined when it can. Long enough, not repeated
 * nor a sequence, not one of the most used, and without the name of the account: the first things an
 * attacker tries.
 */
export function passwordProblem(password: string, user: string, minLength = PASSWORD_MIN_LENGTH): string | undefined {
  const normalized = password.normalize('NFC');
  const length = [...normalized].length;
  if (length < minLength) return `la contraseña debe tener al menos ${minLength} caracteres`;
  if (length > PASSWORD_MAX_LENGTH) return `la contraseña puede tener hasta ${PASSWORD_MAX_LENGTH} caracteres`;
  const lower = normalized.toLowerCase();
  if (user.length >= 3 && lower.includes(user.toLowerCase())) return 'la contraseña no puede contener el nombre de usuario';
  if (new Set(lower).size < 5) return 'la contraseña repite muy pocos caracteres distintos';
  if (isSequence(lower)) return 'la contraseña es una secuencia de teclas o de números';
  if (COMMON_PASSWORDS.has(lower) || COMMON_WORDS.has(lower.replace(DECORATION, ''))) return 'la contraseña está entre las más usadas: elija otra';
  return undefined;
}

function derive(password: string, salt: Buffer, { N, r, p, keylen }: ScryptParams): Promise<Buffer> {
  // The same password typed on two machines may differ only in its Unicode form.
  return new Promise((resolve, reject) => {
    scryptCallback(password.normalize('NFC'), salt, keylen, { N, r, p, maxmem: SCRYPT_MAXMEM }, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

/** A hash no password matches: checking against it takes as long as checking a real one. */
const NO_ACCOUNT: PasswordHash = { algorithm: 'scrypt', params: SCRYPT_PARAMS, salt: randomBytes(SALT_BYTES), hash: randomBytes(SCRYPT_PARAMS.keylen) };

/**
 * Hashes and checks passwords, at most `concurrency` at a time: each one takes 32 MiB and a third of a
 * second, and a burst of sign-ins must not take the server down (D2). One over the limit is refused at
 * once with `PasswordBusyError`, never queued.
 */
export class PasswordHasher {
  private readonly concurrency: number;
  private readonly params: ScryptParams;
  private active = 0;

  constructor(concurrency = 4, params = SCRYPT_PARAMS) {
    this.concurrency = concurrency;
    this.params = params;
  }

  async hash(password: string): Promise<PasswordHash> {
    const salt = randomBytes(SALT_BYTES);
    return { algorithm: 'scrypt', params: { ...this.params }, salt, hash: await this.run(() => derive(password, salt, this.params)) };
  }

  /**
   * Whether `password` is the stored one. Without a stored hash it does the same work on one nobody
   * matches: an account that does not exist answers as late as one that does (S6).
   */
  async verify(password: string, stored: PasswordHash | undefined): Promise<boolean> {
    const target = stored ?? NO_ACCOUNT;
    const derived = await this.run(() => derive(password, target.salt, target.params));
    return stored !== undefined && derived.length === target.hash.length && timingSafeEqual(derived, target.hash);
  }

  /** The stored hash was made with other parameters: hash the password again now that it is at hand. */
  needsRehash(stored: PasswordHash): boolean {
    const { N, r, p, keylen } = stored.params;
    return stored.algorithm !== 'scrypt' || N !== this.params.N || r !== this.params.r || p !== this.params.p || keylen !== this.params.keylen;
  }

  private async run<T>(work: () => Promise<T>): Promise<T> {
    if (this.active >= this.concurrency) throw new PasswordBusyError('hay demasiadas contraseñas en verificación: intente de nuevo en unos segundos');
    this.active++;
    try {
      return await work();
    } finally {
      this.active--;
    }
  }
}

/** Letters and digits nobody confuses when reading them aloud or copying them by hand (no 0/O, 1/l/I). */
const TEMPORARY_ALPHABET = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** A password the administrator hands over once, to be changed at the first sign-in: 16 characters in four groups. */
export function temporaryPassword(): string {
  const groups: string[] = [];
  for (let group = 0; group < 4; group++) {
    let text = '';
    for (let index = 0; index < 4; index++) text += TEMPORARY_ALPHABET[randomInt(TEMPORARY_ALPHABET.length)];
    groups.push(text);
  }
  return groups.join('-');
}
