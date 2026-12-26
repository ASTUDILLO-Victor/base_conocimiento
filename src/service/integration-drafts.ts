import path from 'node:path';
import { z } from 'zod';
import type { Actor } from '../access/roles.ts';
import type { MergeFound } from '../builder/git.ts';
import { BuilderOffError } from '../builder/supervisor.ts';
import { JsonFile } from '../graph/json-file.ts';
import { recordId } from '../knowledge/ids.ts';
import { fileNameFor, folderFor, projectSlugOf } from '../knowledge/layout.ts';
import { linkTarget, noteName, serializeNote, type ParsedNote, wikilink } from '../knowledge/note.ts';
import { buildBody } from '../knowledge/templates.ts';
import { type Entry, type Frontmatter, isIntegrationDraft } from '../knowledge/types.ts';
import { assertValid, baseFrontmatter, now, requireRole, requireWholeServer, writeAndCommit, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import type { AskBuilder } from './evidence-check.ts';
import { underPath } from './graph-queries.ts';
import { notify } from './notices.ts';
import { isRetired } from './project-lifecycle.ts';
import { repositoryName } from './repositories.ts';
import { trackOperation } from './tracking.ts';

/**
 * The drafts from GitLab (SC-2026-060): every hour, the server asks the builder for the merges into the main branch of
 * each repository of each project since the last one it saw. A merge of a change branch (`fix/`, `feature/`…) whose
 * commits no entry declares becomes a draft `fix` or `funcionalidad` of the person who wrote it, with its repository,
 * branch, commits and modules already filled: the person writes only the cause and the solution. A merge whose author has
 * no account waits in Salud for an administrator to assign it or discard it. No webhooks (SC-2026-005 stays abandoned).
 */

export const INTEGRATIONS_FILE = 'integraciones.json';
/** How long the builder may take for a repository: it fetches the main branch's history with its trees first. */
const ROUND_MS = 10 * 60_000;
/** The merges discarded, remembered so a later round does not bring them back. */
const MAX_DISCARDED = 500;
/** The merges without an owner kept in Salud, at most. */
const MAX_WAITING = 200;

const SHA = /^[0-9a-f]{40}$/;
const mergeSchema = z.strictObject({
  merge: z.string().regex(SHA),
  proyecto: z.string().min(1).max(20),
  repositorio: z.string().min(1).max(500),
  rama_principal: z.string().min(1).max(250),
  rama_origen: z.string().max(250),
  commits: z.array(z.string().regex(SHA)).max(200),
  autor_correo: z.string().max(320),
  titulo: z.string().max(200),
  archivos: z.array(z.string().max(1000)).max(500),
  fecha: z.string().max(40),
  visto_en: z.iso.datetime(),
});
export type WaitingMerge = z.infer<typeof mergeSchema>;

const fileSchema = z.strictObject({
  version: z.literal(1),
  repos: z.record(
    z.string(),
    z.strictObject({
      ultimo: z.string().regex(SHA).optional(),
      revisado_en: z.iso.datetime().optional(),
      error: z.string().max(500).optional(),
      error_en: z.iso.datetime().optional(),
      proyecto: z.string().max(20).optional(),
    }),
  ),
  sin_entrada: z.array(mergeSchema),
  descartadas: z.array(z.string().regex(SHA)),
});
type IntegrationsFile = z.infer<typeof fileSchema>;

const files = new WeakMap<ServiceContext, JsonFile<IntegrationsFile>>();

function integrationsFile(ctx: ServiceContext): JsonFile<IntegrationsFile> {
  let file = files.get(ctx);
  if (!file) {
    file = new JsonFile(
      path.join(ctx.deps.config.configDir, INTEGRATIONS_FILE),
      (raw, where) => {
        const parsed = fileSchema.safeParse(raw);
        if (parsed.success) return parsed.data;
        throw new Error(`${where} no son las integraciones: ${parsed.error.issues[0]?.message ?? ''}`);
      },
      () => ({ version: 1, repos: {}, sin_entrada: [], descartadas: [] }),
    );
    files.set(ctx, file);
  }
  return file;
}

/** Which kind of change a source branch is, by its prefix (`integraciones.*`); undefined for one that is not a change. */
export function changeKindOf(ctx: ServiceContext, branch: string): 'fix' | 'funcionalidad' | undefined {
  const name = branch.toLowerCase();
  const { prefijosFix, prefijosFuncionalidad } = ctx.deps.config.integraciones;
  if (prefijosFuncionalidad.some((prefix) => prefix && name.startsWith(prefix.toLowerCase()))) return 'funcionalidad';
  if (prefijosFix.some((prefix) => prefix && name.startsWith(prefix.toLowerCase()))) return 'fix';
  return undefined;
}

/** Whether two hashes name the same commit: one is the beginning of the other, with at least seven characters. */
const sameCommit = (a: string, b: string) => {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  return Math.min(x.length, y.length) >= 7 && (x.startsWith(y) || y.startsWith(x));
};

/** The entry of the project that already declares one of the commits (a draft too), if any. */
function declaring(ctx: ServiceContext, code: string, commits: readonly string[]): Entry | undefined {
  return ctx.deps.index
    .list({ project: code, types: ['fix', 'funcionalidad'] })
    .find(
      (entry) =>
        Array.isArray(entry.frontmatter['commits']) && entry.frontmatter['commits'].some((one) => commits.some((commit) => sameCommit(String(one), commit))),
    );
}

/** The active account whose e-mail is the author's, if any (without case). */
function accountOf(ctx: ServiceContext, email: string) {
  const wanted = email.trim().toLowerCase();
  if (!wanted) return undefined;
  return ctx.deps.users.list().find((record) => record.active && record.email.trim().toLowerCase() === wanted);
}

/** The modules of the project whose code paths hold any of the files. */
function modulesOf(ctx: ServiceContext, code: string, files: readonly string[]): Entry[] {
  return ctx.deps.index.list({ project: code, types: ['modulo'], activeOnly: true }).filter((module) => {
    const routes = Array.isArray(module.frontmatter['rutas_codigo'])
      ? module.frontmatter['rutas_codigo'].filter((one): one is string => typeof one === 'string')
      : [];
    return routes.some((route) => files.some((file) => underPath(file, route)));
  });
}

/** The title of a draft: the merge's, between 5 and 120 characters. */
function draftTitle(merge: Pick<MergeFound, 'titulo' | 'rama_origen'>): string {
  const title = merge.titulo.replace(/\s+/g, ' ').trim().slice(0, 120);
  return title.length >= 5 ? title : `Integración de ${merge.rama_origen || 'una rama'}`.slice(0, 120);
}

/** What the draft says of where it comes from, in the section of the files. */
function filesSection(merge: MergeFound, main: string): string {
  const shown = merge.archivos.slice(0, 50).map((file) => `- \`${file}\``);
  const more = merge.archivos.length > shown.length ? [`- … y ${merge.archivos.length - shown.length} más`] : [];
  return [
    `Integrada en \`${main}\` el ${merge.fecha.slice(0, 10)} desde \`${merge.rama_origen || '(rama sin nombre)'}\` (merge \`${merge.merge.slice(0, 8)}\`, ${merge.commits.length} commits).`,
    '',
    ...shown,
    ...more,
  ].join('\n');
}

/** Writes the draft of a merge for `user`: never resolved, with what git knows already filled. */
async function writeDraft(ctx: ServiceContext, code: string, url: string, main: string, merge: MergeFound, user: string): Promise<string> {
  const record = ctx.deps.users.list().find((one) => one.user === user);
  if (!record) throw new KbError('NOT_FOUND', `No existe la cuenta ${user}`);
  const project = ctx.deps.index.projectEntry(code);
  if (!project) throw new KbError('NOT_FOUND', `No existe el proyecto ${code}`);
  const type = changeKindOf(ctx, merge.rama_origen) ?? 'fix';
  const id = recordId(type, code, now(ctx));
  const title = draftTitle(merge);
  // The server writes it on behalf of the person: the commit and the card name the person, who completes it.
  const actor: Actor = {
    user: record.user,
    name: record.name,
    email: record.email,
    role: record.role,
    projects: new Set([code]),
    authenticated: true,
    agent: false,
  };
  const modules = modulesOf(ctx, code, merge.archivos);
  const frontmatter: Frontmatter = {
    ...baseFrontmatter(ctx, actor, type, id, title, code, 'integracion'),
    estado: 'borrador',
    estado_cambio: 'en-analisis',
    afecta: modules.map((module) => wikilink(noteName(module.path), module.title)),
    responsable: wikilink(`USR-${record.user}`),
    repositorio: url,
    ...(/^\S{1,120}$/.test(merge.rama_origen) ? { rama: merge.rama_origen } : {}),
    commits: merge.commits.length ? merge.commits : [merge.merge],
  };
  const sections: Record<string, string> = { [type === 'fix' ? 'Archivos afectados' : 'Diseño e implementación']: filesSection(merge, main) };
  const note: ParsedNote = { frontmatter, body: buildBody(type, title, sections) };
  const notePath = `${folderFor({ type, projectSlug: projectSlugOf(project) })}/${fileNameFor(type, id, title)}`;
  assertValid(ctx, notePath, note);
  const raw = serializeNote(note.frontmatter, note.body);
  await ctx.mutex.run(() => writeAndCommit(ctx, actor, [{ path: notePath, raw }], `kb(integracion): ${id} ${title}`, 'integracion'));
  await notify(ctx, actor, [
    {
      para: record.user,
      tipo: 'borrador_para_completar',
      texto: `Se integró ${merge.rama_origen || 'una rama'} en ${main} (${repositoryName(url)}): escriba la causa y la solución de ${id}.`,
      entrada: id,
    },
  ]).catch((error: unknown) => console.error('[kb] aviso del borrador:', error));
  return id;
}

export interface RoundSummary {
  repositorios: number;
  borradores: string[];
  sin_entrada: number;
  sin_acceso: number;
}

/** The main branch of a repository: its own in the graphs, or its project's. */
function mainOf(project: Entry, repo: { rama?: string | undefined }): string | undefined {
  const branch = repo.rama ?? project.frontmatter['rama_principal'];
  return typeof branch === 'string' && branch.trim() ? branch.trim() : undefined;
}

/**
 * One round (every hour, and «Revisar ahora»): each active repository of each project not retired, from the last merge it
 * saw. A repository it cannot reach keeps where it was and is shown in Salud; the round never fails because of it.
 */
export async function integrationRound(ctx: ServiceContext, ask: AskBuilder): Promise<RoundSummary> {
  const summary: RoundSummary = { repositorios: 0, borradores: [], sin_entrada: 0, sin_acceso: 0 };
  const graphs = (await ctx.graphConfig.read()).proyectos;
  const store = integrationsFile(ctx);
  for (const project of ctx.deps.index.list({ types: ['proyecto'] })) {
    const code = project.projectCode;
    if (!code || isRetired(project)) continue;
    for (const [url, repo] of Object.entries(graphs[code]?.repos ?? {})) {
      if (!repo.activo) continue;
      const main = mainOf(project, repo);
      if (!main) continue;
      summary.repositorios++;
      const seen = (await store.read()).repos[url];
      let answer: { cabeza: string; integraciones: MergeFound[] };
      try {
        answer = (await ask({ tipo: 'integraciones', url, rama: main, ...(seen?.ultimo ? { desde: seen.ultimo } : {}) }, ROUND_MS)) as typeof answer;
      } catch (error) {
        const why = error instanceof BuilderOffError ? 'el constructor está detenido' : error instanceof Error ? error.message : String(error);
        summary.sin_acceso++;
        await store.update((current) => ({
          next: {
            ...current,
            repos: { ...current.repos, [url]: { ...current.repos[url], proyecto: code, error: why.slice(0, 500), error_en: now(ctx).toISOString() } },
          },
          result: undefined,
        }));
        continue;
      }
      for (const merge of answer.integraciones) {
        const taken = await takeMerge(ctx, code, url, main, merge);
        if (taken.borrador) summary.borradores.push(taken.borrador);
        if (taken.sin_entrada) summary.sin_entrada++;
      }
      await store.update((current) => ({
        next: { ...current, repos: { ...current.repos, [url]: { ultimo: answer.cabeza, revisado_en: now(ctx).toISOString(), proyecto: code } } },
        result: undefined,
      }));
    }
  }
  return summary;
}

/** What one merge becomes: nothing (not a change branch, or already declared), a draft, or a wait in Salud. */
async function takeMerge(
  ctx: ServiceContext,
  code: string,
  url: string,
  main: string,
  merge: MergeFound,
): Promise<{ borrador?: string; sin_entrada?: boolean }> {
  if (!changeKindOf(ctx, merge.rama_origen)) return {};
  if (declaring(ctx, code, merge.commits.length ? merge.commits : [merge.merge])) return {};
  const current = await integrationsFile(ctx).read();
  if (current.descartadas.includes(merge.merge) || current.sin_entrada.some((one) => one.merge === merge.merge)) return {};
  const account = accountOf(ctx, merge.autor_correo);
  if (account) return { borrador: await writeDraft(ctx, code, url, main, merge, account.user) };
  const waiting: WaitingMerge = { ...merge, proyecto: code, repositorio: url, rama_principal: main, visto_en: now(ctx).toISOString() };
  await integrationsFile(ctx).update((file) => ({
    next: { ...file, sin_entrada: [...file.sin_entrada.filter((one) => one.merge !== merge.merge), waiting].slice(-MAX_WAITING) },
    result: undefined,
  }));
  return { sin_entrada: true };
}

/** What Salud shows: the merges waiting for an owner, and the repositories the last round could not reach. */
export async function integrationFindings(ctx: ServiceContext): Promise<{
  sin_entrada: Array<Pick<WaitingMerge, 'merge' | 'proyecto' | 'rama_origen' | 'autor_correo' | 'titulo' | 'fecha'>>;
  sin_acceso: Array<{ repositorio: string; proyecto: string; motivo: string; desde: string }>;
}> {
  const file = await integrationsFile(ctx).read();
  return {
    sin_entrada: file.sin_entrada.map(({ merge, proyecto, rama_origen, autor_correo, titulo, fecha }) => ({
      merge,
      proyecto,
      rama_origen,
      autor_correo,
      titulo,
      fecha,
    })),
    sin_acceso: Object.entries(file.repos)
      .filter(([, repo]) => repo.error && repo.error_en)
      .map(([url, repo]) => ({ repositorio: url, proyecto: repo.proyecto ?? '', motivo: repo.error!, desde: repo.error_en! })),
  };
}

/** The integrations of the server for its administrator: what waits for an owner, and each repository's last round. */
export function listIntegrations(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_integraciones', 'read', async () => {
    requireWholeServer(actor);
    const file = await integrationsFile(ctx).read();
    return {
      value: {
        sin_entrada: file.sin_entrada,
        repositorios: Object.entries(file.repos).map(([url, repo]) => ({ repositorio: url, ...repo })),
      },
    };
  });
}

function waitingOrThrow(file: IntegrationsFile, merge: string): WaitingMerge {
  const found = file.sin_entrada.find((one) => one.merge === merge.toLowerCase());
  if (!found) throw new KbError('NOT_FOUND', `La integración ${merge.slice(0, 8)} no espera dueño`);
  return found;
}

/** Gives a merge without an owner to a person: its draft is written for that person, and it leaves Salud. */
export function assignIntegration(ctx: ServiceContext, actor: Actor, merge: string, user: string) {
  return trackOperation(ctx, actor, 'asignar_integracion', 'write', async () => {
    requireWholeServer(actor);
    const waiting = waitingOrThrow(await integrationsFile(ctx).read(), merge);
    const record = ctx.deps.users.list().find((one) => one.user === user && one.active);
    if (!record) throw new KbError('NOT_FOUND', `No existe la cuenta activa ${user}`);
    if (!record.projects.includes('*') && !record.projects.includes(waiting.proyecto)) {
      throw new KbError('INVALID_ARGUMENT', `${user} no trabaja en ${waiting.proyecto}: dele el proyecto primero`);
    }
    const id = await writeDraft(ctx, waiting.proyecto, waiting.repositorio, waiting.rama_principal, waiting, record.user);
    await integrationsFile(ctx).update((file) => ({
      next: { ...file, sin_entrada: file.sin_entrada.filter((one) => one.merge !== waiting.merge) },
      result: undefined,
    }));
    return { value: { id, responsable: record.user }, ids: [id] };
  });
}

/** Discards a merge without an owner: it leaves Salud and no round brings it back. */
export function discardIntegration(ctx: ServiceContext, actor: Actor, merge: string) {
  return trackOperation(ctx, actor, 'descartar_integracion', 'write', async () => {
    requireWholeServer(actor);
    const waiting = waitingOrThrow(await integrationsFile(ctx).read(), merge);
    await integrationsFile(ctx).update((file) => ({
      next: {
        ...file,
        sin_entrada: file.sin_entrada.filter((one) => one.merge !== waiting.merge),
        descartadas: [...file.descartadas, waiting.merge].slice(-MAX_DISCARDED),
      },
      result: undefined,
    }));
    return { value: { merge: waiting.merge, descartada: true } };
  });
}

/** The drafts the person has to complete (Mi cuenta, Inicio), the oldest first. */
export function myDrafts(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_mis_borradores', 'read', async () => {
    requireRole(actor, 'lector');
    const mine = ctx.deps.index
      .list({ projects: actor.projects, types: ['fix', 'funcionalidad'] })
      .filter((entry) => isIntegrationDraft(entry.frontmatter) && linkTarget(entry.frontmatter['responsable']) === `USR-${actor.user}`)
      .sort((a, b) => String(a.frontmatter['creado']).localeCompare(String(b.frontmatter['creado'])) || a.id.localeCompare(b.id));
    return {
      value: {
        borradores: mine.map((entry) => ({
          id: entry.id,
          titulo: entry.title,
          tipo: entry.type,
          proyecto: entry.projectCode ?? '',
          rama: typeof entry.frontmatter['rama'] === 'string' ? entry.frontmatter['rama'] : '',
          commits: Array.isArray(entry.frontmatter['commits']) ? entry.frontmatter['commits'].map(String) : [],
          creado: String(entry.frontmatter['creado'] ?? ''),
          version: entry.version,
        })),
      },
    };
  });
}
