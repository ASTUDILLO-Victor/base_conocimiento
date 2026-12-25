import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { canAccessProject, type Actor } from '../access/roles.ts';
import { isoDate } from '../knowledge/ids.ts';
import { resolveRules } from '../graph/contracts/rules.ts';
import {
  CREDENTIALS_FILE,
  CredentialsFile,
  type GitCredential,
  normalizeScope,
  scopeFor,
  type StoredCredential,
  suggestedScope,
} from '../graph/credentials.ts';
import { now, type ServiceContext, requireWholeServer } from './context.ts';
import { KbError } from './errors.ts';
import { requireConfirmation } from './high-risk.ts';
import { normalizeRepoUrl, repositoryName, shownRepoUrl } from './repositories.ts';
import { secretsOf } from './secret-box.ts';
import { repositoriesOf } from './summaries.ts';
import { trackOperation } from './tracking.ts';

/**
 * The GitLab credentials of the graph builder, loaded from the panel (SC-2026-011): only the administrator loads,
 * replaces or removes them, each action goes to the audit trail with its scope, and the token is sealed on arrival
 * and never shown again, by any route. The builder the server runs receives them unsealed through its channel.
 */

export interface NewCredentialInput {
  alcance: string;
  usuario?: string;
  token: string;
  nota?: string;
  vence_en?: string;
}

export interface CredentialChange {
  usuario?: string;
  token?: string;
  /** Empty or null removes it. */
  nota?: string | null;
  /** Null removes it. */
  vence_en?: string | null;
}

/** How many days before it expires a credential is a warning. */
export const EXPIRY_WARNING_DAYS = 14;
const USER = /^[^\s:]{1,100}$/;
const TOKEN = /^[^\s\p{Cc}]{1,500}$/u;

const files = new WeakMap<ServiceContext, CredentialsFile>();

function credentialsFile(ctx: ServiceContext): CredentialsFile {
  let file = files.get(ctx);
  if (!file) {
    file = new CredentialsFile(path.join(ctx.graphs.root, CREDENTIALS_FILE));
    files.set(ctx, file);
  }
  return file;
}

/** What authenticates a sealed token: its scope. A token moved to another scope does not open. */
const sealContext = (scope: string) => `gitlab:${scope}`;

function checkScope(text: string): string {
  try {
    return normalizeScope(text);
  } catch (error) {
    throw new KbError('INVALID_ARGUMENT', (error as Error).message);
  }
}

function checkToken(token: string): string {
  const clean = token.trim();
  if (!TOKEN.test(clean)) throw new KbError('INVALID_ARGUMENT', 'El token de GitLab no puede estar vacío, llevar espacios ni pasar de 500 caracteres');
  return clean;
}

function checkUser(user: string | undefined): string {
  const clean = user?.trim() || 'oauth2';
  if (!USER.test(clean)) throw new KbError('INVALID_ARGUMENT', 'El usuario de GitLab no lleva espacios ni dos puntos (con un token de acceso sirve oauth2)');
  return clean;
}

function checkDate(date: string): string {
  // A day of the calendar, compared in UTC: the local clock (UTC−5) would move midnight to the day before.
  const parsed = Date.parse(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed) || new Date(parsed).toISOString().slice(0, 10) !== date) {
    throw new KbError('INVALID_ARGUMENT', `Vencimiento inválido: ${date} (AAAA-MM-DD)`);
  }
  return date;
}

function checkNote(note: string): string {
  const clean = note.trim();
  if (clean.length > 200 || /\p{Cc}/u.test(clean)) throw new KbError('INVALID_ARGUMENT', 'La nota tiene hasta 200 caracteres, sin saltos de línea');
  return clean;
}

function newId(): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  return [...randomBytes(12)].map((byte) => alphabet[byte % alphabet.length]).join('');
}

async function seal(ctx: ServiceContext, scope: string, token: string): Promise<StoredCredential['sellado']> {
  const sealed = (await secretsOf(ctx)).seal(Buffer.from(token, 'utf8'), sealContext(scope));
  return { texto: sealed.ciphertext.toString('base64'), iv: sealed.iv.toString('base64'), etiqueta: sealed.tag.toString('base64') };
}

/**
 * The repositories the builder reaches in GitLab, by their URL as the card writes it: the active ones, and in a
 * project of several the repository of the variables files, which it mirrors for the contracts.
 */
async function reposToReach(ctx: ServiceContext, actor: Actor): Promise<string[]> {
  const config = await ctx.graphConfig.read();
  const urls: string[] = [];
  for (const [code, settings] of Object.entries(config.proyectos)) {
    const project = ctx.deps.index.projectEntry(code);
    if (!project || !canAccessProject(actor, code)) continue;
    const card = repositoriesOf(project);
    const active = Object.entries(settings.repos)
      .filter(([url, repo]) => repo.activo && card.some((listed) => normalizeRepoUrl(listed) === normalizeRepoUrl(url)))
      .map(([url]) => shownRepoUrl(url));
    urls.push(...active);
    if (active.length >= 2) {
      const variables = resolveRules(settings.contratos ?? {}).variables.repo;
      const source = card.find((url) => repositoryName(url) === variables);
      if (source && !active.some((url) => repositoryName(url) === variables)) urls.push(shownRepoUrl(source));
    }
  }
  return urls;
}

/** Whole days from `today` to `date` (AAAA-MM-DD), by the calendar. */
function daysUntil(date: string, today: string): number {
  return Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
}

/** A credential as anyone sees it: everything but the token. */
function shown(credential: StoredCredential, today: string) {
  const { sellado: _sealed, ...rest } = credential;
  return { ...rest, ...(credential.vence_en ? { dias_para_vencer: daysUntil(credential.vence_en, today) } : {}) };
}

/**
 * The credentials with what each one covers and what GitLab did with it, the repositories none covers and the
 * scopes that would; never a token. Without credentials, the builder uses the account's own (`modo: cuenta`); with
 * one or more, a repository none covers is not reached (`modo: panel`).
 */
export function listCredentials(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_credenciales_gitlab', 'audited', async () => {
    requireWholeServer(actor);
    const [data, state, repos] = await Promise.all([credentialsFile(ctx).read(), ctx.builderState.read(), reposToReach(ctx, actor)]);
    const today = isoDate(now(ctx));
    const covered = new Map<string, string[]>();
    const missing: string[] = [];
    for (const url of repos) {
      const credential = scopeFor(url, data.credenciales);
      if (credential) covered.set(credential.id, [...(covered.get(credential.id) ?? []), url]);
      else missing.push(url);
    }
    const credenciales = data.credenciales.map((credential) => {
      const gitlab = state.credenciales?.[credential.alcance];
      return { ...shown(credential, today), repos: covered.get(credential.id) ?? [], ...(gitlab ? { gitlab } : {}) };
    });
    const sugeridos = [...new Set(missing.map(suggestedScope).filter((scope): scope is string => scope !== undefined))].sort();
    return { value: { modo: data.credenciales.length ? 'panel' : 'cuenta', credenciales, sin_credencial: missing, sugeridos } };
  });
}

/** The GitLab credentials with when each one expires, if it says so (SC-2026-057): what the calendar of expiries lists. */
export async function credentialExpiries(ctx: ServiceContext): Promise<Array<{ id: string; alcance: string; vence_en: string }>> {
  const data = await credentialsFile(ctx).read();
  return data.credenciales.flatMap((credential) =>
    credential.vence_en ? [{ id: credential.id, alcance: credential.alcance, vence_en: credential.vence_en }] : [],
  );
}

/** Loads the credential of a scope; another one for the same scope is a conflict: replace that one instead. */
export function addCredential(ctx: ServiceContext, actor: Actor, input: NewCredentialInput) {
  return trackOperation(ctx, actor, 'cargar_credencial_gitlab', 'write', async () => {
    requireWholeServer(actor);
    const confirmed = requireConfirmation(ctx, actor);
    const scope = checkScope(input.alcance);
    const token = checkToken(input.token);
    const credential: StoredCredential = {
      id: newId(),
      alcance: scope,
      usuario: checkUser(input.usuario),
      sellado: await seal(ctx, scope, token),
      ...(input.nota?.trim() ? { nota: checkNote(input.nota) } : {}),
      ...(input.vence_en ? { vence_en: checkDate(input.vence_en) } : {}),
      cargada_por: actor.user,
      cargada_en: now(ctx).toISOString(),
    };
    await credentialsFile(ctx).update((current) => {
      if (current.credenciales.some((one) => one.alcance === scope)) {
        throw new KbError('POSSIBLE_DUPLICATE', `Ya hay una credencial para ${scope}: reemplácela en lugar de cargar otra`);
      }
      return { next: { ...current, credenciales: [...current.credenciales, credential] }, result: undefined };
    });
    return { value: shown(credential, isoDate(now(ctx))), ids: [scope], confirmed };
  });
}

/** Replaces the user, the token, the note or the expiry of a credential; what is not given stays. */
export function replaceCredential(ctx: ServiceContext, actor: Actor, id: string, change: CredentialChange) {
  return trackOperation(ctx, actor, 'reemplazar_credencial_gitlab', 'write', async () => {
    requireWholeServer(actor);
    const confirmed = requireConfirmation(ctx, actor);
    if (Object.values(change).every((value) => value === undefined)) {
      throw new KbError('INVALID_ARGUMENT', 'Indique qué cambia: el usuario, el token, la nota o el vencimiento');
    }
    const current = (await credentialsFile(ctx).read()).credenciales.find((one) => one.id === id);
    if (!current) throw new KbError('NOT_FOUND', `No hay una credencial ${id}`);
    const sealed = change.token === undefined ? undefined : await seal(ctx, current.alcance, checkToken(change.token));
    const user = change.usuario === undefined ? undefined : checkUser(change.usuario);
    const note = change.nota === undefined || change.nota === null ? change.nota : checkNote(change.nota);
    const expiry = change.vence_en === undefined || change.vence_en === null ? change.vence_en : checkDate(change.vence_en);
    const updated = await credentialsFile(ctx).update((data) => {
      const found = data.credenciales.find((one) => one.id === id);
      if (!found) throw new KbError('NOT_FOUND', `No hay una credencial ${id}`);
      const next: StoredCredential = { ...found };
      if (user !== undefined) next.usuario = user;
      if (sealed) next.sellado = sealed;
      if (note === null || note === '') delete next.nota;
      else if (note !== undefined) next.nota = note;
      if (expiry === null) delete next.vence_en;
      else if (expiry !== undefined) next.vence_en = expiry;
      if (sealed || user !== undefined) {
        next.cargada_por = actor.user;
        next.cargada_en = now(ctx).toISOString();
      }
      return { next: { ...data, credenciales: data.credenciales.map((one) => (one.id === id ? next : one)) }, result: next };
    });
    return { value: shown(updated, isoDate(now(ctx))), ids: [updated.alcance], confirmed };
  });
}

/** Removes a credential: the builder the server runs does not reach its repositories until another covers them (SC-2026-015). */
export function removeCredential(ctx: ServiceContext, actor: Actor, id: string) {
  return trackOperation(ctx, actor, 'quitar_credencial_gitlab', 'write', async () => {
    requireWholeServer(actor);
    const confirmed = requireConfirmation(ctx, actor);
    const removed = await credentialsFile(ctx).update((data) => {
      const found = data.credenciales.find((one) => one.id === id);
      if (!found) throw new KbError('NOT_FOUND', `No hay una credencial ${id}`);
      return { next: { ...data, credenciales: data.credenciales.filter((one) => one.id !== id) }, result: found };
    });
    return { value: { quitada: true, alcance: removed.alcance }, ids: [removed.alcance], confirmed };
  });
}

/**
 * The credentials unsealed, for the builder the server runs and nobody else: no actor, no route. One that does not
 * open (another `clave.key`, or a file changed by hand) is left out: its repositories fail until it is loaded again.
 */
/** The scopes of the credentials loaded, never a token (SC-2026-014: the wizard says which one covers each repository). */
export async function credentialScopes(ctx: ServiceContext): Promise<string[]> {
  return (await credentialsFile(ctx).read()).credenciales.map((credential) => credential.alcance);
}

/**
 * The GitLab servers the builder talks to (SC-2026-041), lowercase: those of `graphs.allowedRepoHosts`, read on every
 * request (it applies at once); without it, those of the credentials loaded. Undefined when there is neither: then the
 * builder itself refuses each repository without a credential, and says so.
 */
export async function allowedRepoHosts(ctx: ServiceContext): Promise<Set<string> | undefined> {
  const configured = ctx.deps.config.graphs.allowedRepoHosts;
  if (configured?.length) return new Set(configured.map((host) => host.toLowerCase()));
  const scopes = await credentialScopes(ctx);
  return scopes.length ? new Set(scopes.map((scope) => new URL(scope).host.toLowerCase())) : undefined;
}

/** Whether the builder may talk to the server of `url`. */
export function hostAllowed(hosts: Set<string> | undefined, url: string): boolean {
  if (!hosts) return true;
  try {
    return hosts.has(new URL(url).host.toLowerCase());
  } catch {
    return false;
  }
}

/** A repository whose server is not allowed: the wizard does not ask the builder about it (SC-2026-041). */
export async function requireAllowedHost(ctx: ServiceContext, url: string): Promise<void> {
  if (hostAllowed(await allowedRepoHosts(ctx), url)) return;
  throw new KbError(
    'INVALID_ARGUMENT',
    `El servidor de ${url} no está entre los permitidos para el constructor: agréguelo en "graphs.allowedRepoHosts" o cargue su credencial`,
  );
}

export async function unsealedCredentials(ctx: ServiceContext): Promise<GitCredential[]> {
  const [data, box] = await Promise.all([credentialsFile(ctx).read(), secretsOf(ctx)]);
  const opened: GitCredential[] = [];
  for (const credential of data.credenciales) {
    try {
      const token = box
        .open(
          {
            ciphertext: Buffer.from(credential.sellado.texto, 'base64'),
            iv: Buffer.from(credential.sellado.iv, 'base64'),
            tag: Buffer.from(credential.sellado.etiqueta, 'base64'),
          },
          sealContext(credential.alcance),
        )
        .toString('utf8');
      opened.push({ alcance: credential.alcance, usuario: credential.usuario, token });
    } catch {
      // Left out: the panel shows it without an answer from GitLab.
    }
  }
  return opened;
}

/** How the credentials stand, without a token nor a scope, for the reviewers' summary of the builder. */
export async function credentialsSummary(ctx: ServiceContext): Promise<{ cargadas: number; rechazadas: number; por_vencer: number }> {
  const [data, state] = await Promise.all([credentialsFile(ctx).read(), ctx.builderState.read()]);
  const today = isoDate(now(ctx));
  return {
    cargadas: data.credenciales.length,
    rechazadas: data.credenciales.filter((one) => state.credenciales?.[one.alcance]?.estado === 'rechazada').length,
    por_vencer: data.credenciales.filter((one) => one.vence_en !== undefined && daysUntil(one.vence_en, today) <= EXPIRY_WARNING_DAYS).length,
  };
}
