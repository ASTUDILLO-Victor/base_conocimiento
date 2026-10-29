import { isEntryPath, toEntry, type LoadProblem } from '../vault/repository.ts';
import { now, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { withRequest, type RequestContext } from './request-context.ts';

/** Loads the vault: commits the manual edits pending since the last run, then builds the index. */
export async function start(ctx: ServiceContext): Promise<{ entries: number; problems: LoadProblem[] }> {
  if (!(await ctx.deps.git.isRepository())) {
    throw new KbError('VAULT_NOT_INITIALIZED', `El vault ${ctx.deps.config.vaultDir} no está inicializado`);
  }
  await syncManualChanges(ctx);
  await reload(ctx);
  return { entries: ctx.deps.index.size(), problems: ctx.state.problems };
}

/** Rebuilds the index from the files on disk and records the commit it was built from. */
export async function reload(ctx: ServiceContext): Promise<void> {
  const { entries, problems } = await ctx.deps.repo.loadAll();
  ctx.deps.index.rebuild(entries);
  ctx.state.problems = problems;
  ctx.state.head = await ctx.deps.git.head();
}

/** Commits edits made directly on the server (Obsidian) and refreshes the index for those files. */
export function syncManualChanges(ctx: ServiceContext): Promise<string[]> {
  return withRequest({ client: 'scheduler' }, (request) =>
    ctx.mutex.run(async () => {
      // Commits made by another process (the CLI) while the server runs: reload what is served.
      if (ctx.state.head && (await ctx.deps.git.head()) !== ctx.state.head) await reload(ctx);
      const changed = await ctx.deps.git.changedPaths();
      if (changed.length) await commitManualChanges(ctx, changed, request);
      ctx.state.lastSync = now(ctx).toISOString();
      return changed;
    }),
  );
}

async function commitManualChanges(ctx: ServiceContext, changed: string[], request: RequestContext): Promise<void> {
  const { git, repo, index, audit, config } = ctx.deps;
  const { state } = ctx;
  const message = `kb(manual): ${changed.length} archivo(s) editados en el servidor`;
  state.head = await git.commitPaths(changed, message, config.manualAuthor, { 'KB-Operation': 'manual', 'KB-Request-Id': request.requestId });
  // Each changed file is evaluated again, so a problem it had before (now fixed or deleted) is dropped.
  state.problems = state.problems.filter((problem) => !changed.includes(problem.path));
  const ids: string[] = [];
  for (const path of changed.filter(isEntryPath)) {
    const raw = await repo.read(path).catch(() => undefined);
    if (raw === undefined || !raw.startsWith('---')) {
      index.removePath(path);
      continue;
    }
    try {
      const entry = toEntry(path, raw);
      index.upsert(entry);
      ids.push(entry.id);
    } catch (error) {
      state.problems.push({ path, message: (error as Error).message });
    }
  }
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
