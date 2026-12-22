import {
  type CipherGCM,
  createCipheriv,
  createDecipheriv,
  createHmac,
  type DecipherGCM,
  randomBytes,
  scrypt as scryptCallback,
  type ScryptOptions,
  timingSafeEqual,
} from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { rm } from 'node:fs/promises';
import { Transform, type TransformCallback } from 'node:stream';
import { pipeline } from 'node:stream/promises';

/** The passphrase comes from the environment only: on a command line it would stay in the shell history and the process list. */
export const PASSPHRASE_VARIABLE = 'KB_RESPALDO_CLAVE';
export const ENCRYPTED_SUFFIX = '.enc';

/**
 * File layout: `KBR1` · salt (16) · iv (12) · ciphertext · GCM tag (16). Each file carries its own salt
 * and iv, so one file restores on its own; the key is scrypt(passphrase, salt), AES-256-GCM.
 */
const MAGIC = Buffer.from('KBR1', 'ascii');
const SALT_BYTES = 16;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_BYTES = 32;
const HEADER_BYTES = MAGIC.length + SALT_BYTES + IV_BYTES;
/** 2^15 rounds and 32 MiB: a few hundred milliseconds per key, derived once per backup and once per salt on restore. */
const SCRYPT: ScryptOptions = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export class CipherError extends Error {}

/** The passphrase to encrypt with, or undefined when the variable is absent or empty: then there is no backup (SC-2026-025). */
export function passphraseFromEnvironment(env: NodeJS.ProcessEnv = process.env): string | undefined {
  return env[PASSPHRASE_VARIABLE] || undefined;
}

/**
 * The shortest passphrase a new backup is encrypted with (SC-2026-040): any file of a backup that leaves the machine
 * lets whoever holds it try passphrases offline, without limit.
 */
export const MIN_PASSPHRASE_LENGTH = 20;

/** Whether `passphrase` is too short to encrypt a new backup, counted in characters as typed. Restoring takes any. */
export function shortPassphrase(passphrase: string): boolean {
  return [...passphrase.normalize('NFC')].length < MIN_PASSPHRASE_LENGTH;
}

function deriveKey(passphrase: string, salt: Buffer): Promise<Buffer> {
  // The same passphrase typed on two machines may differ only in its Unicode form.
  return new Promise((resolve, reject) => {
    scryptCallback(passphrase.normalize('NFC'), salt, KEY_BYTES, SCRYPT, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

/** Writes the header before the first ciphertext byte and the tag after the last one, so the output is a stream. */
class Encrypting extends Transform {
  private readonly header: Buffer;
  private readonly cipher: CipherGCM;
  private headerSent = false;

  constructor(key: Buffer, salt: Buffer, iv: Buffer) {
    super();
    this.header = Buffer.concat([MAGIC, salt, iv]);
    this.cipher = createCipheriv('aes-256-gcm', key, iv);
  }

  private sendHeader(): void {
    if (this.headerSent) return;
    this.headerSent = true;
    this.push(this.header);
  }

  override _transform(chunk: Buffer, _encoding: BufferEncoding, callback: TransformCallback): void {
    this.sendHeader();
    this.push(this.cipher.update(chunk));
    callback();
  }

  override _flush(callback: TransformCallback): void {
    this.sendHeader();
    this.push(this.cipher.final());
    this.push(this.cipher.getAuthTag());
    callback();
  }
}

/**
 * Reads the header, derives the key, and decrypts everything but the last 16 bytes, which are the tag:
 * they are held back until the stream ends, because only then is it known that no more data follows.
 */
class Decrypting extends Transform {
  private readonly keyFor: (salt: Buffer) => Promise<Buffer>;
  private pending = Buffer.alloc(0);
  private decipher?: DecipherGCM;

  constructor(keyFor: (salt: Buffer) => Promise<Buffer>) {
    super();
    this.keyFor = keyFor;
  }

  private drain(): void {
    if (this.pending.length <= TAG_BYTES) return;
    const body = this.pending.subarray(0, this.pending.length - TAG_BYTES);
    this.push(this.decipher!.update(body));
    this.pending = Buffer.from(this.pending.subarray(this.pending.length - TAG_BYTES));
  }

  override _transform(chunk: Buffer, _encoding: BufferEncoding, callback: TransformCallback): void {
    this.pending = Buffer.concat([this.pending, chunk]);
    if (this.decipher) {
      this.drain();
      callback();
      return;
    }
    if (this.pending.length < HEADER_BYTES) {
      callback();
      return;
    }
    const header = this.pending.subarray(0, HEADER_BYTES);
    if (!header.subarray(0, MAGIC.length).equals(MAGIC)) {
      callback(new CipherError('no es un archivo cifrado por kb respaldo'));
      return;
    }
    const salt = Buffer.from(header.subarray(MAGIC.length, MAGIC.length + SALT_BYTES));
    const iv = Buffer.from(header.subarray(MAGIC.length + SALT_BYTES, HEADER_BYTES));
    this.pending = Buffer.from(this.pending.subarray(HEADER_BYTES));
    this.keyFor(salt).then((key) => {
      this.decipher = createDecipheriv('aes-256-gcm', key, iv);
      this.drain();
      callback();
    }, callback);
  }

  override _flush(callback: TransformCallback): void {
    if (!this.decipher || this.pending.length < TAG_BYTES) {
      callback(new CipherError('el archivo cifrado está cortado'));
      return;
    }
    try {
      this.decipher.setAuthTag(this.pending);
      this.push(this.decipher.final());
      callback();
    } catch {
      // GCM cannot tell a wrong key from a changed byte: both make the tag fail.
      callback(new CipherError('la clave no corresponde o el archivo fue alterado'));
    }
  }
}

/** Runs the pipeline into `target`; a target left half written is removed, so a failure leaves nothing behind. */
async function through(source: string, transform: Transform, target: string): Promise<void> {
  try {
    await pipeline(createReadStream(source), transform, createWriteStream(target));
  } catch (error) {
    await rm(target, { force: true }).catch(() => undefined);
    throw error;
  }
}

/**
 * One passphrase for a whole backup: the key is derived once with a fresh salt for everything written,
 * and once per salt found for everything read. Only `node:crypto`: no dependency, and the format is small
 * enough to describe in the guide for whoever has to open a backup by other means.
 */
export class BackupCipher {
  private readonly passphrase: string;
  private readonly keys = new Map<string, Promise<Buffer>>();
  private fresh?: Promise<{ key: Buffer; salt: Buffer }>;

  constructor(passphrase: string) {
    this.passphrase = passphrase;
  }

  private keyFor(salt: Buffer): Promise<Buffer> {
    const id = salt.toString('hex');
    let key = this.keys.get(id);
    if (!key) {
      key = deriveKey(this.passphrase, salt);
      this.keys.set(id, key);
    }
    return key;
  }

  private freshKey(): Promise<{ key: Buffer; salt: Buffer }> {
    if (!this.fresh) {
      const salt = randomBytes(SALT_BYTES);
      this.fresh = this.keyFor(salt).then((key) => ({ key, salt }));
    }
    return this.fresh;
  }

  /** Encrypts `source` into `target`, streaming; every file gets its own iv. */
  async encrypt(source: string, target: string): Promise<void> {
    const { key, salt } = await this.freshKey();
    await through(source, new Encrypting(key, salt, randomBytes(IV_BYTES)), target);
  }

  /** Decrypts `source` into `target`; a wrong passphrase, a changed byte or a cut file fail with a `CipherError` and no target. */
  async decrypt(source: string, target: string): Promise<void> {
    await through(source, new Decrypting((salt) => this.keyFor(salt)), target);
  }

  /**
   * The signature of a manifest (SC-2026-025): HMAC-SHA256 of its text under a key of its own, derived from the
   * passphrase with `salt` and kept apart from the one that encrypts. Without the passphrase nobody can change the
   * manifest, its list of files or their hashes, and sign it again.
   */
  async sign(content: string, salt: Buffer): Promise<string> {
    return signatureWith(await this.keyFor(salt), content);
  }

  /**
   * Whether `signature` is the one of `content` under this passphrase; compared in constant time. The key of a salt it
   * does not know yet is derived and dropped (SC-2026-048): the manifests of a destination may come from anyone, and
   * keeping a key per salt would let a folder full of them fill the memory.
   */
  async verify(content: string, salt: Buffer, signature: string): Promise<boolean> {
    const key = await (this.keys.get(salt.toString('hex')) ?? deriveKey(this.passphrase, salt));
    const expected = Buffer.from(signatureWith(key, content), 'hex');
    const given = Buffer.from(signature, 'hex');
    return given.length === expected.length && timingSafeEqual(given, expected);
  }

  /** How many derived keys it keeps: the fresh one and one per salt it decrypted or signed with, never one it only verified. */
  get keptKeys(): number {
    return this.keys.size;
  }
}

/** HMAC-SHA256 of `content` under the signing key that `key` gives: kept apart from the one that encrypts. */
function signatureWith(key: Buffer, content: string): string {
  const signing = createHmac('sha256', key).update(SIGNING_PURPOSE).digest();
  return createHmac('sha256', signing).update(content, 'utf8').digest('hex');
}

/** What the signing key is for: the same passphrase and salt never give the key that encrypts. */
const SIGNING_PURPOSE = 'kb-respaldo: firma del manifiesto';

/** A fresh salt for the signature of a manifest. */
export function signatureSalt(): Buffer {
  return randomBytes(SALT_BYTES);
}
