import path from 'node:path';
import * as z from 'zod/v4';
import type { Actor } from '../access/roles.ts';
import { DEFAULT_MIRRORS } from '../builder/builder.ts';
import { graphifyProgram } from '../builder/graphify.ts';
import type { BuilderRequest } from '../builder/ipc.ts';
import { BuilderLockedError, type BuilderSettings, BuilderSupervisor, type ProcessView } from '../builder/supervisor.ts';
import { builderStatus } from '../graph/builder-state.ts';
import type { BuilderConfig } from '../graph/config.ts';
import { managedBuilderActor } from './builder-actor.ts';
import { requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { graphPlan, reportBuilderStatus } from './graph-builder.ts';
import { unsealedCredentials } from './graph-credentials.ts';
import { uploadGraph } from './graphs.ts';
import { trackOperation } from './tracking.ts';

/**
 * The builder the server runs itself (SC-2026-010): what it answers through the channel of the child process,
 * which the administrator turns on, off or starts again from the panel, and the server starts with itself when
 * it was left on. Every action goes to the audit trail; a reviewer or more reads how it is doing.
 */

export const PROCESS_ACTIONS = ['encender', 'detener', 'reiniciar'] as const;
export type ProcessAction = (typeof PROCESS_ACTIONS)[number];

/** Where the builder logs: next to the graphs, out of the backup. */
export const BUILDER_LOG = 'constructor.log';

const uploadQuery = z.strictObject({
  project: z.string().min(1).max(20),
  repositorio: z.string().min(1).max(500),
  rama: z.string().min(1).max(250),
  commit: z.string().max(64),
  fecha_commit: z.string().max(40).optional(),
  graphify: z.string().max(40).optional(),
});

/** The settings of the builder in the configuration, with the defaults. */
export function builderSettingsOf(builder: BuilderConfig): BuilderSettings {
  return { espejos: builder.espejos ?? DEFAULT_MIRRORS, graphify: builder.graphify ?? graphifyProgram() };
}

/** A file the builder sends, only inside its mirrors' folder: never a path that leaves it. */
export function insideMirrors(root: string, file: string): string {
  const resolved = path.resolve(file);
  const relative = path.relative(path.resolve(root), resolved);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative) || !/\.json$/i.test(resolved)) {
    throw new KbError('INVALID_ARGUMENT', `El constructor solo sube los grafos de su carpeta de espejos (${root}), no ${file}`);
  }
  return resolved;
}

/** Answers what the builder asks through its channel, as `constructor-grafos`. */
function answerer(ctx: ServiceContext, supervisor: () => BuilderSupervisor) {
  return async (request: BuilderRequest): Promise<unknown> => {
    const actor = managedBuilderActor(await ctx.graphConfig.read());
    switch (request.tipo) {
      case 'plan':
        return graphPlan(ctx, actor);
      case 'estado':
        return reportBuilderStatus(ctx, actor, builderStatus.parse(request.cuerpo));
      case 'subir': {
        const root = supervisor().settings?.espejos ?? builderSettingsOf((await ctx.graphConfig.read()).constructor).espejos;
        return uploadGraph(ctx, actor, { ...uploadQuery.parse(request.consulta), file: insideMirrors(root, request.archivo) });
      }
    }
  };
}

export function createBuilderSupervisor(ctx: ServiceContext): BuilderSupervisor {
  let supervisor: BuilderSupervisor | undefined;
  supervisor = new BuilderSupervisor({
    handle: answerer(ctx, () => supervisor!),
    credentials: () => unsealedCredentials(ctx),
    logFile: path.join(ctx.graphs.root, BUILDER_LOG),
  });
  return supervisor;
}

async function turn(ctx: ServiceContext, on: boolean): Promise<void> {
  await ctx.graphConfig.update((current) =>
    current.constructor.encendido === on
      ? { next: current, result: undefined }
      : { next: { ...current, constructor: { ...current.constructor, encendido: on } }, result: undefined },
  );
}

/** How the builder the server runs is doing, with its last lines. */
export function builderProcess(ctx: ServiceContext, actor: Actor, supervisor: BuilderSupervisor) {
  return trackOperation(ctx, actor, 'ver_proceso_constructor', 'read', async () => {
    requireRole(actor, 'revisor');
    const config = await ctx.graphConfig.read();
    return { value: supervisor.view(builderSettingsOf(config.constructor)) };
  });
}

/**
 * «Encender», «Detener» or «Reiniciar». Turning it on is kept in the configuration, so the server starts it with
 * itself; another builder on the same mirrors' folder refuses it, and nothing is kept.
 */
export function builderProcessAction(ctx: ServiceContext, actor: Actor, supervisor: BuilderSupervisor, action: ProcessAction) {
  return trackOperation(ctx, actor, `${action}_constructor`, 'write', async () => {
    requireRole(actor, 'admin');
    const settings = builderSettingsOf((await ctx.graphConfig.read()).constructor);
    if (action === 'detener') {
      await turn(ctx, false);
      await supervisor.stop();
    } else {
      if (action === 'reiniciar') await supervisor.stop();
      try {
        await supervisor.start(settings);
      } catch (error) {
        if (error instanceof BuilderLockedError) throw new KbError('BUILDER_LOCKED', error.message);
        throw error;
      }
      await turn(ctx, true);
    }
    return { value: supervisor.view(settings) };
  });
}

/** The server starting: the builder too, if it was left on; another one on its folder means trying later. */
export async function startManagedBuilder(ctx: ServiceContext, supervisor: BuilderSupervisor): Promise<ProcessView | undefined> {
  const builder = (await ctx.graphConfig.read()).constructor;
  if (!builder.encendido) return undefined;
  const settings = builderSettingsOf(builder);
  await supervisor.start(settings, { retry: true });
  return supervisor.view(settings);
}

/** The settings changed: a builder running with others starts again with the new ones. */
export async function applyBuilderSettings(ctx: ServiceContext, supervisor: BuilderSupervisor): Promise<void> {
  const settings = builderSettingsOf((await ctx.graphConfig.read()).constructor);
  const current = supervisor.settings;
  if (!supervisor.running || !current || (current.espejos === settings.espejos && current.graphify === settings.graphify)) return;
  await supervisor.stop();
  await supervisor.start(settings, { retry: true });
}
