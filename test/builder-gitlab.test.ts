import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { GraphBuilder } from '../src/builder/builder.ts';
import type { BuilderPlan, BuilderServer } from '../src/builder/server.ts';
import type { BuilderStatus } from '../src/graph/builder-state.ts';

/**
 * Whether the builder reached GitLab (SC-2026-006, for the panel): a `git ls-remote` that answered, even
 * without the branch asked for, means the credential works; when none answered, GitLab fails. A server that
 * only notes what it receives stands for the real one; git stops before graphify would run.
 */

const run = promisify(execFile);
const FAKE_GRAPHIFY = fileURLToPath(new URL('./fixtures/graphify-falso.mjs', import.meta.url));

let dir: string;
let bare: string;

/** A builder over its own mirrors and a server that keeps each report. */
async function builderWith(): Promise<{ builder: GraphBuilder; reports: BuilderStatus[] }> {
  const reports: BuilderStatus[] = [];
  const server = {
    plan: async () => assert.fail('la prueba pasa el plan'),
    report: async (status: BuilderStatus) => {
      reports.push(status);
    },
    upload: async () => assert.fail('nada llega a subirse'),
  } as unknown as BuilderServer;
  const root = await mkdtemp(path.join(dir, 'espejos-'));
  return { builder: new GraphBuilder({ server, root, graphify: FAKE_GRAPHIFY }), reports };
}

function planOf(url: string, rama: string | null): BuilderPlan {
  return {
    intervaloMinutos: 5,
    paralelo: 1,
    reconstruirCadaDias: 7,
    horaReconstruccion: 2,
    proyectos: [{ proyecto: 'MV3', repos: [{ url, repo: 'gateway', rama, perfil: 'gateway', excluir: [] }] }],
  };
}

before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-constructor-gitlab-'));
  bare = path.join(dir, 'gateway.git');
  await mkdir(bare, { recursive: true });
  await run('git', ['init', '--bare', '--quiet', bare], { windowsHide: true });
});

after(async () => {
  await rm(dir, { recursive: true, force: true, maxRetries: 3 });
});

test('GitLab respondió aunque la rama no exista: la credencial funciona y el trabajo falla por la configuración', async () => {
  const { builder, reports } = await builderWith();
  const jobs = await builder.cycle(planOf(pathToFileURL(bare).href, 'no-existe'));
  assert.equal(jobs[0]?.resultado, 'error');
  assert.match(jobs[0]?.error ?? '', /no existe/);
  assert.equal(reports.at(-1)?.gitlab, 'ok');
});

test('ningún repositorio respondió: GitLab falla; un ciclo que no le preguntó nada no dice nada', async () => {
  const { builder, reports } = await builderWith();
  await builder.cycle(planOf(pathToFileURL(path.join(dir, 'no-existe.git')).href, 'master'));
  assert.equal(reports.at(-1)?.gitlab, 'falla');
  await builder.cycle(planOf(pathToFileURL(bare).href, 'master'), false);
  assert.equal(reports.length, 2);
  assert.equal('gitlab' in reports[1]!, false, 'sin sondeo ni pedido, no preguntó');
});
