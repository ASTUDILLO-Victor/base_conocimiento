import { createHash, randomInt } from 'node:crypto';
import { ID_PREFIX, type EntryType } from './types.ts';

const SUFFIX_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const PROJECT_CODE = /^[A-Z0-9]{2,8}$/;
export const MODULE_CODE = /^[A-Z0-9]{2,8}$/;
export const USER_NAME = /^[a-z0-9][a-z0-9._-]{0,38}[a-z0-9]$/;

const RECORD_ID = /^(FIX|FUN|ONV|DEC|CON|DOC|PRP)-[A-Z0-9]{2,8}-\d{8}-[0-9A-Z]{4}$/;
const ENTITY_ID =
  /^(?:(?:PRY|IDX)-[A-Z0-9]{2,8}|MOD-[A-Z0-9]{2,8}-[A-Z0-9]{2,8}|OPC-[A-Z0-9]{2,8}-[A-Z0-9]{2,8}-[A-Z0-9-]{2,40}|ARQ-[A-Z0-9]{2,8}-[A-Z0-9-]{2,40}|USR-[a-z0-9._-]{2,40})$/;

export function randomSuffix(): string {
  let suffix = '';
  for (let i = 0; i < 4; i++) suffix += SUFFIX_ALPHABET[randomInt(SUFFIX_ALPHABET.length)];
  return suffix;
}

/** Stable suffix for migrated records, so re-running a migration yields the same IDs. */
export function deterministicSuffix(seed: string): string {
  const digest = createHash('sha256').update(seed).digest();
  let suffix = '';
  for (let i = 0; i < 4; i++) suffix += SUFFIX_ALPHABET[digest[i]! % SUFFIX_ALPHABET.length];
  return suffix;
}

export function compactDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

export function isoDate(date: Date): string {
  const compact = compactDate(date);
  return `${compact.slice(0, 4)}-${compact.slice(4, 6)}-${compact.slice(6, 8)}`;
}

export function recordId(type: EntryType, projectCode: string, date: Date, suffix = randomSuffix()): string {
  return `${ID_PREFIX[type]}-${projectCode}-${compactDate(date)}-${suffix}`;
}

function stripAccents(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

/** Lowercase kebab-case ASCII slug for file and folder names. */
export function slugify(text: string, max = 50): string {
  const slug = stripAccents(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug.slice(0, max).replace(/-+$/g, '') || 'sin-titulo';
}

/** Uppercase slug for the semantic part of entity IDs. */
export function codeSlug(text: string, max = 40): string {
  return slugify(text, max).toUpperCase();
}

export function isValidId(id: string): boolean {
  return RECORD_ID.test(id) || ENTITY_ID.test(id);
}

export function typeFromId(id: string): EntryType | undefined {
  const prefix = id.split('-', 1)[0];
  const match = Object.entries(ID_PREFIX).find(([, value]) => value === prefix);
  return match?.[0] as EntryType | undefined;
}

export function projectCodeFromId(id: string): string | undefined {
  if (id.startsWith('USR-')) return undefined;
  return id.split('-')[1];
}
