import type { Actor } from '../access/roles.ts';
import type { GitProblem } from '../vault/git.ts';
import { serializeNote } from '../knowledge/note.ts';
import { VERIFIABLE_TYPES } from '../knowledge/types.ts';
import { isEntryPath, readNote, type LoadProblem } from '../vault/repository.ts';
import { now, parseStoredNote, type ServiceContext, requireWholeServer } from './context.ts';
import { KbError } from './errors.ts';
import { status } from './health.ts';
import { withRequest, type RequestContext } from './request-context.ts';
import { trackOperation } from './tracking.ts';

/** Manual edits on the server that are not committed yet. */
export interface PendingEdits {
  paths: string[];
  /** Changes whenever one of those files changes (path, size, modification time); empty when nothing is pending. */
  fingerprint: string;
}

export interface StartOptions {
  /** Commit the manual edits pending since the last run (the server does); a one-shot process (the CLI) leaves them to the server. */
  sync?: boolean;
}

export interface Started {
  entries: number;
  problems: LoadProblem[];
  /** Why git refuses commits, when it does; the vault is served for reading anyway. */
  vaultProblem?: GitProblem;
  /** Temporary files of writes a dead process never finished, removed now. */
  temporariesRemoved: number;
}

/**
 * Loads the vault: commits the manual edits pending since the last run, then builds the index. A vault
 * git refuses to commit in (a merge half done, a stale lock) is served anyway, for reading, and reported.
 */
export async function start(ctx: ServiceContext, options: StartOptions = {}): Promise<Started> {
  const problem = await ctx.deps.git.check();
  if (problem?.kind === 'no-repo') {
    throw new KbError('VAULT_NOT_INITIALIZED', `El vault ${ctx.deps.config.vaultDir} no está inicializado`, undefined, 'inicializar_vault');
  }
  await noteVaultProblem(ctx, problem);
  // What was found of the evidence before (SC-2026-020): the summaries read it at once.
  await ctx.evidence.load().catch((error: unknown) => console.error('[kb] no se pudo leer evidencia.json:', error));
  await ctx.integration.load().catch((error: unknown) => console.error('[kb] no se pudo leer integracion.json:', error));
  const temporariesRemoved = await ctx.deps.repo.removeStaleTemporaries();
  if (!problem && options.sync !== false) await syncManualChanges(ctx);
  await reload(ctx);
  if (!problem && options.sync !== false) {
    // Once, after SC-2026-018: what nobody verifies stops waiting in the queue. A failure is told, and the server serves anyway.
    await settleUnverifiable(ctx).catch((error) => console.error('[kb] no se pudo pasar a no-verificable lo que nadie verifica:', failureOf(error)));
  }
  ctx.state.startedAt = now(ctx).toISOString();
  return { entries: ctx.deps.index.size(), problems: ctx.state.problems, ...(problem ? { vaultProblem: problem } : {}), temporariesRemoved };
}

/**
 * The notes nobody verifies (users, indexes, proposals, the map of the database) wait for no verdict (SC-2026-018):
 * those still `pendiente` from before become `no-verificable`, all in one commit, and nothing else in them changes.
 * Returns how many changed.
 */
export async function settleUnverifiable(ctx: ServiceContext): Promise<number> {
  const { repo, git, index, config } = ctx.deps;
  const stale = index.all().filter((entry) => !VERIFIABLE_TYPES.includes(entry.type) && entry.frontmatter['verificacion'] === 'pendiente');
  if (!stale.length) return 0;
  return ctx.mutex.run(() =>
    withRequest({ client: 'scheduler' }, async (request) => {
      const written: Array<{ path: string; before: string }> = [];
      for (const entry of stale) {
        const raw = await repo.read(entry.path);
        if (raw === undefined) continue;
        const note = parseStoredNote(entry.id, raw);
        if (note.frontmatter['verificacion'] !== 'pendiente') continue;
        note.frontmatter['verificacion'] = 'no-verificable';
        await repo.writeAtomic(entry.path, serializeNote(note.frontmatter, note.body));
        written.push({ path: entry.path, before: raw });
      }
      if (!written.length) return 0;
      try {
        const message = `kb(verificacion): ${written.length} nota(s) que nadie verifica pasan a no-verificable (SC-2026-018)`;
        ctx.state.head = await git.commitPaths(
          written.map((file) => file.path),
          message,
          config.manualAuthor,
          { 'KB-Operation': 'migracion', 'KB-Request-Id': request.requestId },
        );
      } catch (error) {
        for (const file of written) await repo.writeAtomic(file.path, file.before);
        throw error;
      }
      await index.batch(async () => {
        for (const file of written) {
          const raw = await repo.read(file.path);
          const note = raw === undefined ? undefined : readNote(file.path, raw);
          if (note && 'entry' in note) index.upsert(note.entry);
        }
      });
      return written.length;
    }),
  );
}

/** Resolves once no operation runs, the write lock is free and the audit trail is on disk: the moment a server can stop. */
export async function idle(ctx: ServiceContext): Promise<void> {
  await ctx.inflight.idle();
  await ctx.mutex.run(async () => undefined);
  await ctx.deps.audit.flush();
  // The usage counted since the last write (SC-2026-034), before the server stops.
  await ctx.usage.flush(now(ctx));
}

/** Looks at the vault again, as the scheduler does, after a person freed it from Salud (SC-2026-031). */
export async function recheckVault(ctx: ServiceContext): Promise<GitProblem | undefined> {
  const problem = await ctx.deps.git.check();
  await noteVaultProblem(ctx, problem);
  return problem;
}

/** Keeps the state in step with what git says; the trail records when the vault gets blocked and when it is free again. */
async function noteVaultProblem(ctx: ServiceContext, problem: GitProblem | undefined): Promise<void> {
  const before = ctx.state.vaultProblem;
  if (before?.code === problem?.code && before?.detail === problem?.detail) return;
  ctx.state.vaultProblem = problem;
  await withRequest({ client: 'scheduler' }, (request) =>
    ctx.deps.audit.record({
      user: 'servidor',
      role: 'admin',
      authenticated: true,
      client: request.client,
      request_id: request.requestId,
      tool: 'vault',
      ids: [],
      result: problem ? 'error' : 'ok',
      ...(problem ? { code: 'VAULT_BLOQUEADO' } : {}),
      served: ctx.state.head,
    }),
  );
}

/** Rebuilds the index from the files on disk and records the commit it was built from. */
export async function reload(ctx: ServiceContext): Promise<void> {
  const { entries, problems } = await ctx.deps.repo.loadAll();
  ctx.deps.index.rebuild(entries);
  ctx.state.problems = problems;
  ctx.state.head = await ctx.deps.git.head();
}

/** Commits made by another process (the CLI) while the server runs: serve them. */
async function followExternalCommits(ctx: ServiceContext): Promise<void> {
  if (ctx.state.head && (await ctx.deps.git.head()) !== ctx.state.head) await reload(ctx);
}

/**
 * Serves the commits another process made and reports the manual edits still pending, without
 * committing them. It runs under the write lock, so a write of the service itself is never seen half done.
 */
export function pendingManualChanges(ctx: ServiceContext): Promise<PendingEdits> {
  return ctx.mutex.run(async () => {
    // Blocked is not an error: nothing is pending until a person frees the vault, and the probe says why.
    const problem = await ctx.deps.git.check();
    await noteVaultProblem(ctx, problem);
    if (problem) return { paths: [], fingerprint: '' };
    await followExternalCommits(ctx);
    const paths = await ctx.deps.git.changedPaths();
    const marks = await Promise.all(
      paths.map(async (path) => {
        const info = await ctx.deps.repo.stat(path).catch(() => undefined);
        return info ? `${path}|${info.size}|${info.mtimeMs}` : `${path}|-`;
      }),
    );
    ctx.state.lastSync = now(ctx).toISOString();
    return { paths, fingerprint: marks.sort().join('\n') };
  });
}

/** Commits edits made directly on the server (Obsidian) and refreshes the index for those files. */
export function syncManualChanges(ctx: ServiceContext): Promise<string[]> {
  return withRequest({ client: 'scheduler' }, (request) =>
    ctx.mutex.run(async () => {
      await followExternalCommits(ctx);
      const changed = await ctx.deps.git.changedPaths();
      if (changed.length) {
        try {
          await commitManualChanges(ctx, changed, request);
        } catch (error) {
          // One line per streak of failures, and only for the scheduler: a sync asked for by a person is audited as that person's operation.
          if (request.client === 'scheduler' && !ctx.state.syncError) {
            await ctx.deps.audit.record({
              user: 'servidor',
              role: 'admin',
              authenticated: true,
              client: request.client,
              request_id: request.requestId,
              tool: 'edicion_manual',
              ids: [],
              result: 'error',
              code: 'WRITE_FAILED',
              served: ctx.state.head,
            });
          }
          ctx.state.syncError = failureOf(error);
          throw error;
        }
      }
      ctx.state.syncError = undefined;
      ctx.state.lastSync = now(ctx).toISOString();
      return changed;
    }),
  );
}

/** What git said, in one line: its stderr explains the failure; the message alone repeats the command. */
function failureOf(error: unknown): string {
  const stderr = String((error as { stderr?: unknown }).stderr ?? '').trim();
  return (stderr || (error instanceof Error ? error.message : String(error))).split('\n').slice(0, 3).join(' | ');
}

async function commitManualChanges(ctx: ServiceContext, changed: string[], request: RequestContext): Promise<void> {
  const { git, repo, index, audit, config } = ctx.deps;
  const { state } = ctx;
  const message = `kb(manual): ${changed.length} archivo(s) editados en el servidor`;
  state.head = await git.commitPaths(changed, message, config.manualAuthor, { 'KB-Operation': 'manual', 'KB-Request-Id': request.requestId });
  // Each changed file is evaluated again, so a problem it had before (now fixed or deleted) is dropped.
  state.problems = state.problems.filter((problem) => !changed.includes(problem.path));
  // The index keeps one note per ID and takes a new path for a known ID as a move. Two files with the
  // same ID (a copy made in Obsidian, or a change to one of two copies) need every file read again.
  const copies = new Set(index.duplicates().flatMap((duplicate) => duplicate.paths));
  let reloadAll = changed.some((path) => copies.has(path));
  const ids: string[] = [];
  // One rebuild of the links for every note the edit touched (SC-2026-041).
  await index.batch(async () => {
    for (const path of changed.filter(isEntryPath)) {
      const raw = await repo.read(path).catch(() => undefined);
      const note = raw === undefined ? undefined : readNote(path, raw);
      if (note && 'entry' in note) {
        const known = index.get(note.entry.id);
        if (known && known.path !== path && (await repo.stat(known.path))) reloadAll = true;
        index.upsert(note.entry);
        ids.push(note.entry.id);
        continue;
      }
      // Deleted, broken or not an entry: the index stops serving it, exactly as after a restart.
      index.removePath(path);
      if (note) state.problems.push(note.problem);
    }
  });
  if (reloadAll) await reload(ctx);
  await audit.record({
    user: 'servidor',
    role: 'admin',
    authenticated: true,
    client: request.client,
    request_id: request.requestId,
    tool: 'edicion_manual',
    ids,
    result: 'ok',
    commit: state.head,
  });
}

/**
 * Commits the manual edits pending right now, without waiting for them to settle: the administrator
 * asked for it. The manual commit shares this request's id, so the audit shows who asked.
 */
export function syncNow(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'sincronizar', 'write', async () => {
    requireWholeServer(actor);
    const committed = await syncManualChanges(ctx);
    const commit = committed.length ? ctx.state.head : undefined;
    return { value: { confirmados: committed, commit }, commit };
  });
}

/** Reads every file of the vault again, as a restart would, under the write lock. */
export function reloadIndex(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'recargar_indice', 'audited', async () => {
    requireWholeServer(actor);
    await ctx.mutex.run(() => reload(ctx));
    return { value: status(ctx) };
  });
}
