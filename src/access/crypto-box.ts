import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * The key of this server (`clave.key`, 32 random bytes in the configuration folder, 0o600): it encrypts
 * the second-factor secrets and signs the backup codes kept in the accounts database (ADR-023), and seals the
 * GitLab credentials of the graph builder (SC-2026-011). It never
 * goes to the database, so a dump of the database is not enough to make codes. It travels in the backup,
 * which is why the backup is encrypted.
 */
export const KEY_FILE = 'clave.key';
const KEY_BYTES = 32;
const IV_BYTES = 12;

export interface Sealed {
  ciphertext: Buffer;
  iv: Buffer;
  tag: Buffer;
}

export class SecretBoxError extends Error {}

export class SecretBox {
  private readonly key: Buffer;

  private constructor(key: Buffer) {
    this.key = key;
  }

  /** The key of `configDir`, created the first time; one that is not 32 bytes stops everything that needs it. */
  static async open(configDir: string): Promise<SecretBox> {
    const file = path.join(configDir, KEY_FILE);
    try {
      return SecretBox.of(await readFile(file), file);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
    try {
      // `wx`: two processes starting at once keep the same key, the one written first.
      await writeFile(file, randomBytes(KEY_BYTES), { flag: 'wx', mode: 0o600 });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    }
    return SecretBox.of(await readFile(file), file);
  }

  private static of(key: Buffer, file: string): SecretBox {
    if (key.length !== KEY_BYTES) throw new SecretBoxError(`${file} está dañada: debe tener ${KEY_BYTES} bytes y tiene ${key.length}`);
    return new SecretBox(key);
  }

  /** AES-256-GCM; `context` (the user it belongs to) is authenticated with it: a secret moved to another user does not open. */
  seal(plain: Buffer, context: string): Sealed {
    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv('aes-256-gcm', this.key, iv).setAAD(Buffer.from(context, 'utf8'));
    const ciphertext = Buffer.concat([cipher.update(plain), cipher.final()]);
    return { ciphertext, iv, tag: cipher.getAuthTag() };
  }

  open(sealed: Sealed, context: string): Buffer {
    try {
      const decipher = createDecipheriv('aes-256-gcm', this.key, sealed.iv).setAAD(Buffer.from(context, 'utf8'));
      decipher.setAuthTag(sealed.tag);
      return Buffer.concat([decipher.update(sealed.ciphertext), decipher.final()]);
    } catch {
      throw new SecretBoxError('el secreto no se puede descifrar con la clave de este servidor (clave.key distinta, dato alterado o guardado para otro uso)');
    }
  }

  /** HMAC-SHA256 under the key: what the database keeps of a backup code. */
  mac(text: string): Buffer {
    return createHmac('sha256', this.key).update(text, 'utf8').digest();
  }
}

/** The context the key of the audit trail is derived for: never the key itself, which signs the backup codes. */
const AUDIT_KEY_CONTEXT = 'auditoria';

/**
 * The key that chains the audit trail (SC-2026-032): HKDF-SHA256 of `clave.key` in `dir`, for `auditoria` only.
 * Undefined while that folder has no key: the audit trail never creates one (the server does, on start).
 */
export async function auditKeyOf(dir: string): Promise<Buffer | undefined> {
  const file = path.join(dir, KEY_FILE);
  let key: Buffer;
  try {
    key = await readFile(file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
  if (key.length !== KEY_BYTES) throw new SecretBoxError(`${file} está dañada: debe tener ${KEY_BYTES} bytes y tiene ${key.length}`);
  return Buffer.from(hkdfSync('sha256', key, Buffer.alloc(0), AUDIT_KEY_CONTEXT, KEY_BYTES));
}
