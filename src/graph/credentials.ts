import * as z from 'zod/v4';
import { JsonFile } from './json-file.ts';

/**
 * The GitLab credentials of the graph builder (SC-2026-011), loaded by the administrator in the panel: one per scope,
 * the address of a GitLab group (`https://gitlab.viamatica.com/murano1/muranov3-ia/`), which serves every repository
 * under it. Kept in `<configDir>/grafos/credenciales.json` with each token sealed with the server's key (`clave.key`,
 * the scope authenticated with it: a token moved to another scope does not open), never shown again and never in the
 * backup. Only the builder the server runs receives them, through its channel.
 */

export const CREDENTIALS_FILE = 'credenciales.json';
export const CREDENTIALS_VERSION = 1;
/** What GitLab did with a credential in the last cycle that used it. */
export const CREDENTIAL_STATES = ['aceptada', 'rechazada', 'sin_respuesta'] as const;
export type CredentialState = (typeof CREDENTIAL_STATES)[number];

/** A scope as it is kept: https, the host in lowercase, a path that ends in `/`, nothing else. */
export const scopeText = z
  .string()
  .max(300)
  .regex(/^https:\/\/[a-z0-9.-]+(?::\d+)?\/(?:[^\s/?#]+\/)*$/, 'una dirección https://<servidor>/<grupo>/');

const base64 = z
  .string()
  .max(2000)
  .regex(/^[A-Za-z0-9+/]+={0,2}$/);

const storedCredential = z.strictObject({
  id: z.string().regex(/^[a-z0-9]{12}$/),
  alcance: scopeText,
  usuario: z.string().min(1).max(100),
  sellado: z.strictObject({ texto: base64, iv: base64, etiqueta: base64 }),
  nota: z.string().max(200).optional(),
  vence_en: z.iso.date().optional(),
  cargada_por: z.string().min(1).max(100),
  cargada_en: z.iso.datetime(),
});

const fileSchema = z.strictObject({
  version: z.literal(CREDENTIALS_VERSION),
  credenciales: z.array(storedCredential).max(50),
});

export type StoredCredential = z.infer<typeof storedCredential>;
export type CredentialsData = z.infer<typeof fileSchema>;

/** What the builder receives for each scope: never stored like this, only sent through its channel. */
export interface GitCredential {
  alcance: string;
  usuario: string;
  token: string;
}

function parseCredentials(raw: unknown, file: string): CredentialsData {
  const parsed = fileSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  const issues = parsed.error.issues.map((issue) => `${issue.path.map(String).join('.') || '(raíz)'}: ${issue.message}`);
  throw new Error(`${file} no es un archivo de credenciales (versión ${CREDENTIALS_VERSION}): ${issues.slice(0, 5).join('; ')}`);
}

export class CredentialsFile extends JsonFile<CredentialsData> {
  constructor(file: string) {
    super(file, parseCredentials, () => ({ version: CREDENTIALS_VERSION, credenciales: [] }));
  }
}

/**
 * `text` as a scope: an https address of GitLab with the path of a group (or of the whole server), without a user,
 * a password, a query or a fragment; the host in lowercase and the path ending in `/`. Throws with the reason.
 */
export function normalizeScope(text: string): string {
  let url: URL;
  try {
    url = new URL(text.trim());
  } catch {
    throw new Error('El alcance es la dirección de un grupo de GitLab, como https://gitlab.viamatica.com/murano1/muranov3-ia/');
  }
  if (url.protocol !== 'https:') throw new Error('El alcance empieza con https://');
  if (url.username || url.password) throw new Error('El alcance no lleva usuario ni contraseña: van en sus propios campos');
  if (url.search || url.hash) throw new Error('El alcance no lleva consulta (?) ni fragmento (#)');
  const path = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
  const scope = `https://${url.host.toLowerCase()}${path}`;
  const checked = scopeText.safeParse(scope);
  if (!checked.success) throw new Error(`El alcance ${scope} no es válido: ${checked.error.issues[0]?.message ?? ''}`);
  return scope;
}

/** The credential of `url`: the one of the longest scope that contains it, ignoring case; none when no scope does. */
export function scopeFor<T extends { alcance: string }>(url: string, credentials: readonly T[]): T | undefined {
  const target = url.trim().toLowerCase();
  let best: T | undefined;
  for (const credential of credentials) {
    const scope = credential.alcance.toLowerCase();
    if (target.startsWith(scope) && (!best || scope.length > best.alcance.length)) best = credential;
  }
  return best;
}

/**
 * The group a repository most likely belongs to, to suggest as a scope: its server and the first two folders of its
 * path (`https://gitlab.viamatica.com/murano1/muranov3-ia/` for `…/murano1/muranov3-ia/backend/gateway.git`).
 */
export function suggestedScope(url: string): string | undefined {
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:') return undefined;
    const folders = parsed.pathname.split('/').filter(Boolean).slice(0, -1).slice(0, 2);
    return folders.length ? `https://${parsed.host.toLowerCase()}/${folders.join('/')}/` : undefined;
  } catch {
    return undefined;
  }
}
