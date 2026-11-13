import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * One-time codes of the second factor (RFC 6238 over RFC 4226), as every authenticator app makes them:
 * HMAC-SHA1, 6 digits, a new code every 30 seconds. No dependency: the algorithm is a few lines of
 * `node:crypto`, checked against the RFC's own test vectors.
 */
export const TOTP = { digits: 6, period: 30, secretBytes: 20, issuer: 'KB Viamatica' } as const;
/** Codes one step before or after the current one are accepted: the phone's clock may be a few seconds off. */
export const TOTP_WINDOW = 1;

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/** RFC 4648 base32 without padding: what an authenticator app takes as the key typed by hand. */
export function base32Encode(bytes: Buffer): string {
  let bits = 0;
  let value = 0;
  let text = '';
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      text += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) text += BASE32[(value << (5 - bits)) & 31];
  return text;
}

/** The bytes of a base32 key; spaces, hyphens, padding and case do not matter. */
export function base32Decode(text: string): Buffer {
  const clean = text.replace(/[\s=-]/g, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of clean) {
    const index = BASE32.indexOf(char);
    if (index < 0) throw new Error(`carácter inválido en la clave base32: ${char}`);
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/** The code of a counter (RFC 4226): HMAC-SHA1 of the counter as 8 bytes, dynamically truncated. */
export function hotp(secret: Buffer, counter: number, digits: number = TOTP.digits): string {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac('sha1', secret).update(message).digest();
  const offset = digest[digest.length - 1]! & 15;
  const binary = digest.readUInt32BE(offset) & 0x7fffffff;
  return String(binary % 10 ** digits).padStart(digits, '0');
}

/** The 30-second step a moment falls in: the counter of its code. */
export function totpStep(at: Date, period: number = TOTP.period): number {
  return Math.floor(at.getTime() / 1000 / period);
}

/** The code of a moment (RFC 6238). */
export function totpAt(secret: Buffer, at: Date, digits: number = TOTP.digits): string {
  return hotp(secret, totpStep(at), digits);
}

/**
 * The step whose code is `code`, within one step of `at` and later than `lastUsed`, or undefined. A code
 * already used (its step is not after the last one used) never counts twice, even inside its window.
 */
export function matchingStep(secret: Buffer, code: string, at: Date, lastUsed?: number | null): number | undefined {
  const typed = code.replace(/\s/g, '');
  if (!/^\d+$/.test(typed) || typed.length !== TOTP.digits) return undefined;
  const now = totpStep(at);
  for (let step = now - TOTP_WINDOW; step <= now + TOTP_WINDOW; step++) {
    if (lastUsed !== undefined && lastUsed !== null && step <= lastUsed) continue;
    if (timingSafeEqual(Buffer.from(hotp(secret, step)), Buffer.from(typed))) return step;
  }
  return undefined;
}

/** What an authenticator app reads from a QR or a link: `otpauth://totp/KB%20Viamatica:user?secret=…`. */
export function otpauthUri(secret: Buffer, account: string, issuer: string = TOTP.issuer): string {
  // Spaces as %20, never "+": some apps would show the plus sign in the name.
  const label = encodeURIComponent(`${issuer}:${account}`);
  return `otpauth://totp/${label}?secret=${base32Encode(secret)}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=${TOTP.digits}&period=${TOTP.period}`;
}
