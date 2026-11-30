import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import type { BuilderRequest } from '../src/builder/ipc.ts';
import { killTree } from '../src/builder/run.ts';
import { LOCK_FILE, lockOwner } from '../src/builder/state.ts';
import { BuilderSupervisor, builderEnv, type ProcessView, settingsProblem } from '../src/builder/supervisor.ts';
import { insideMirrors } from '../src/service/builder-process.ts';
import { KbError } from '../src/service/errors.ts';
import { ADMIN, actor, createFixture, type Fixture, installBuilder } from './helpers.ts';

/**
 * The builder the server runs itself (SC-2026-010): `kb constructor --gestionado` as a child of the service, with
 * local git repositories standing for GitLab (`url.insteadOf`, reached by the `file` transport the environment allows)
 * and the fake graphify of the builder's tests, named as the installation names one: KB_GRAPHIFY of the server's
 * environment (SC-2026-015).
 */

const run = promisify(execFile);
const R = 'https://gitlab.viamatica.com/murano1/muranov3-ia/';
const GATEWAY = `${R}backend/gateway.git`;
const ARCHIVO = `${R}backend/archivo.git`;
const FAKE_GRAPHIFY = fileURLToPath(new URL('./fixtures/graphify-falso.mjs', import.meta.url));
const ENV = [
  'GIT_CONFIG_COUNT',
  'GIT_CONFIG_KEY_0',
  'GIT_CONFIG_VALUE_0',
  'GRAPHIFY_FALSO_LOG',
  'GRAPHIFY_FALSO_ENTORNO',
  'GRAPHIFY_FALSO_PID',
  'GRAPHIFY_FALSO_ESPERA_MS',
  'KB_DB_PASSWORD',
  'KB_GIT',
  'GIT_ESPIA_LOG',
  'KB_GRAPHIFY',
  'GIT_ALLOW_PROTOCOL',
  'KB_GITLAB_TOKEN',
  'KB_GITLAB_USUARIO',
];
const saved = Object.fromEntries(ENV.map((name) => [name, process.env[name]]));

let fx: Fixture;
let dir: string;
let remotes: string;

async function git(cwd: string, ...args: string[]): Promise<string> {
  return (await run('git', args, { cwd, windowsHide: true })).stdout.trim();
}

async function commitTo(remote: string, branch: string, files: Record<string, string>): Promise<void> {
  const bare = path.join(remotes, remote);
  const work = path.join(dir, 'trabajo', remote);
  await mkdir(bare, { recursive: true });
  await git(bare, 'init', '--bare', '--quiet');
  await mkdir(work, { recursive: true });
  await git(work, 'init', '--quiet', '-b', branch);
  await git(work, 'config', 'user.email', 'prueba@test.local');
  await git(work, 'config', 'user.name', 'Prueba');
  for (const [file, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(work, file)), { recursive: true });
    await writeFile(path.join(work, file), text, 'utf8');
  }
  await git(work, 'add', '--all');
  await git(work, 'commit', '--quiet', '-m', 'cambio');
  await git(work, 'push', '--quiet', bare, `HEAD:refs/heads/${branch}`);
}

/** Waits for `check` to hold, asking every 100 ms, up to `ms`. */
async function until<T>(check: () => Promise<T | undefined | false> | T | undefined | false, ms: number, what: string): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const value = await check();
    if (value) return value;
    if (Date.now() > end) throw new Error(`no pasó a tiempo: ${what}`);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

const graphs = async () => (await fx.service.listGraphs(ADMIN, { project: 'MV3' })).grafos;
const code = (expected: string) => (error: unknown) => error instanceof KbError && error.code === expected;

before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-constructor-gestionado-'));
  remotes = path.join(dir, 'gitlab');
  process.env['GIT_CONFIG_COUNT'] = '1';
  process.env['GIT_CONFIG_KEY_0'] = `url.${pathToFileURL(remotes).href}/.insteadOf`;
  process.env['GIT_CONFIG_VALUE_0'] = R;
  process.env['GIT_ALLOW_PROTOCOL'] = 'https:file';
  process.env['KB_GRAPHIFY'] = FAKE_GRAPHIFY;
  process.env['GRAPHIFY_FALSO_LOG'] = path.join(dir, 'graphify.log');
  await commitTo('backend/gateway.git', 'master', { 'server.js': 'export {};\n' });
  await commitTo('backend/archivo.git', 'development', { 'src/routes/index.ts': 'export {};\n' });
  fx = await createFixture();
  await fx.service.createProject(ADMIN, {
    codigo: 'MV3',
    nombre: 'Murano V3',
    descripcion: 'ERP Murano V3 en microservicios',
    tecnologias: ['Node.js'],
    repositorios: [GATEWAY, ARCHIVO],
    rama_principal: 'development',
  });
  await fx.service.create(ADMIN, {
    project: 'MV3',
    tipo: 'modulo',
    titulo: 'Gateway',
    campos: { codigo_modulo: 'GW', repositorio: GATEWAY, rama_principal: 'master' },
    origen: 'humano',
  });
  await fx.service.configureProjectGraphs(ADMIN, 'MV3', {
    repos: { [GATEWAY]: { activo: true, perfil: 'gateway' }, [ARCHIVO]: { activo: true, perfil: 'node-ts-vendor' } },
  });
});

after(async () => {
  await fx.service.stopManagedBuilder();
  for (const [name, value] of Object.entries(saved)) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
  await rm(dir, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined);
  await fx.cleanup();
});

test('«Encender» arranca el constructor como hijo del servidor: sube por el canal, sin token, a nombre de constructor-grafos, y el hijo no ve los secretos del servidor ni su cuenta de GitLab', {
  timeout: 180_000,
}, async (t) => {
  const seen = path.join(dir, 'entorno.json');
  const spy = path.join(dir, 'git-espia.log');
  process.env['KB_DB_PASSWORD'] = 'secreto-de-la-base';
  // The account of a builder run apart (SC-2026-015): the one the server runs never gets it.
  process.env['KB_GITLAB_TOKEN'] = 'glpat-del-entorno-7777';
  process.env['KB_GITLAB_USUARIO'] = 'cuenta-del-entorno';
  process.env['GRAPHIFY_FALSO_ENTORNO'] = seen;
  // The git of the builder notes the token it gets (SC-2026-011): the panel's, through the channel.
  process.env['KB_GIT'] = fileURLToPath(new URL('./fixtures/git-espia.mjs', import.meta.url));
  process.env['GIT_ESPIA_LOG'] = spy;
  // Also if it fails: the next tests run with the real git and without the account.
  t.after(() => {
    delete process.env['KB_GIT'];
    delete process.env['KB_GITLAB_TOKEN'];
    delete process.env['KB_GITLAB_USUARIO'];
  });
  const credential = await fx.service.addGitlabCredential(ADMIN, { alcance: R, token: 'tok-del-panel-9999' });
  await installBuilder(fx, { espejos: path.join(dir, 'espejos') });
  // Both repositories build at once, as before the lanes (SC-2026-013): their first builds would count as heavy and go
  // one after the other, and this test is about the process, not about the lanes (test/builder-queue.test.ts).
  await fx.service.configureGraphBuilder(ADMIN, { pesados: 4 });

  const started = await fx.service.builderProcessAction(ADMIN, 'encender');
  assert.equal(started.estado, 'encendido');
  assert.ok(Number.isInteger(started.pid) && alive(started.pid!), 'corre como un proceso aparte');
  assert.equal((await fx.service.graphConfig(ADMIN)).constructor.encendido, true, 'queda encendido para el próximo arranque');

  const uploaded = await until(
    async () => {
      const list = await graphs();
      return list.some((graph) => graph.repo === 'gateway') && list.some((graph) => graph.repo === 'archivo') ? list : undefined;
    },
    120_000,
    'los dos grafos suben',
  );
  assert.ok(
    uploaded.every((graph) => graph.subido_por === 'constructor-grafos'),
    'a nombre de la cuenta del constructor',
  );
  assert.deepEqual(JSON.parse(await readFile(seen, 'utf8')), {
    KB_DB_PASSWORD: false,
    KB_TOKEN: false,
    KB_RESPALDO_CLAVE: false,
    KB_GITLAB_TOKEN: false,
    KB_GITLAB_USUARIO: false,
  });

  const view = await fx.service.builderProcess(ADMIN);
  assert.equal(view.pid, started.pid);
  assert.ok(
    view.registro.some((line) => line.includes('gestionado por el servidor')),
    'el panel ve sus líneas',
  );
  const remote = (await readFile(spy, 'utf8')).split('\n').filter((line) => line.includes('ls-remote'));
  assert.ok(remote.length && remote.every((line) => line.startsWith('tok-del-panel-9999\t')), 'cada git que va a GitLab lleva la credencial del panel');

  // Replaced in the panel: the builder that runs gets the new one at once.
  const sent = () => supervisorLines().filter((line) => line.includes('credenciales de GitLab del panel')).length;
  const supervisorLines = () => view.registro;
  const before = sent();
  await fx.service.replaceGitlabCredential(ADMIN, credential.id, { token: 'tok-nuevo-8888' });
  await until(
    async () => (await fx.service.builderProcess(ADMIN)).registro.filter((line) => line.includes('credenciales de GitLab del panel')).length > before,
    30_000,
    'el constructor recibe la credencial nueva',
  );

  const log = await readFile(path.join(fx.config.configDir, 'grafos', 'constructor.log'), 'utf8');
  assert.match(log, /gestionado por el servidor/);
  assert.doesNotMatch(log, /secreto-de-la-base|tok-del-panel|tok-nuevo/);
  assert.doesNotMatch((await fx.service.builderProcess(ADMIN)).registro.join('\n'), /tok-del-panel|tok-nuevo/);
  delete process.env['KB_GIT'];

  const apart = { ...actor('otro-constructor', 'contribuidor'), service: true };
  await assert.rejects(fx.service.graphPlan(apart), code('BUILDER_MANAGED'), 'un constructor aparte no recibe plan');
  await assert.rejects(
    fx.service.reportBuilderStatus(apart, { graphify: '0.1.0', espejos_bytes: 0, disco_libre_bytes: 0, trabajos: [] }),
    code('BUILDER_MANAGED'),
  );
});

test('el asistente de grafos pregunta por el canal al constructor que corre (SC-2026-014): GitLab responde, las ramas y la vista previa de un repositorio', {
  timeout: 150_000,
}, async () => {
  assert.equal((await fx.service.builderProcess(ADMIN)).estado, 'encendido');
  const probe = await fx.service.probeWizardRepos(ADMIN, 'MV3', { repositorios: [GATEWAY] });
  assert.deepEqual(
    probe.resultados.map((one) => [one.repositorio, one.estado, one.rama]),
    [[GATEWAY, 'responde', 'master']],
  );
  const branches = await fx.service.wizardBranches(ADMIN, 'MV3', { repositorio: ARCHIVO });
  // Its HEAD names a branch it does not have (master): no default branch, and the wizard proposes development.
  assert.deepEqual([branches.ramas, branches.por_omision, branches.sugerida], [['development'], null, 'development']);
  const preview = await fx.service.wizardPreview(ADMIN, 'MV3', { repositorio: ARCHIVO, rama: 'development', perfil: 'node-ts-vendor' });
  assert.deepEqual([preview.archivos, preview.codigo, preview.entran, preview.perfil_detectado], [1, 1, 1, 'personalizado']);
  assert.ok(preview.lineas_perfil.includes('node_modules/'), 'con las líneas del perfil, para mostrarlas');
});

test('«Detener» corta lo que se está construyendo: el hijo sale en 5 s o menos, no deja graphify vivo y libera la carpeta', { timeout: 150_000 }, async () => {
  assert.equal((await fx.service.builderProcessAction(ADMIN, 'detener')).estado, 'detenido');
  assert.equal((await fx.service.graphConfig(ADMIN)).constructor.encendido, false);

  const pidFile = path.join(dir, 'graphify.pid');
  const mirrors = path.join(dir, 'espejos-lentos');
  process.env['GRAPHIFY_FALSO_PID'] = pidFile;
  process.env['GRAPHIFY_FALSO_ESPERA_MS'] = '120000';
  try {
    await installBuilder(fx, { espejos: mirrors });
    await fx.service.builderProcessAction(ADMIN, 'encender');
    const graphify = await until(async () => Number(await readFile(pidFile, 'utf8').catch(() => '')) || undefined, 90_000, 'graphify empieza a construir');
    assert.ok(alive(graphify));

    const begun = Date.now();
    const stopped = await fx.service.builderProcessAction(ADMIN, 'detener');
    assert.equal(stopped.estado, 'detenido');
    // 5 s de gracia, y pasados, el árbol muere con taskkill; el resto es la escritura de la configuración y de la auditoría,
    // que con la batería entera en paralelo tarda más.
    assert.ok(Date.now() - begun <= 15_000, `se detuvo en ${Date.now() - begun} ms`);
    await until(() => !alive(graphify), 3000, 'graphify ya no corre');
    // Free means what the next builder checks: no lock, or one left by a process that no longer runs. With the whole
    // suite running, the child may outlast its grace period and die by taskkill before removing its own lock.
    assert.equal(await lockOwner(mirrors), undefined, 'la carpeta de espejos queda libre');
    await assert.rejects(
      fx.service.wizardBranches(ADMIN, 'MV3', { repositorio: GATEWAY }),
      code('BUILDER_OFF'),
      'detenido, el asistente no tiene a quién preguntar',
    );
  } finally {
    delete process.env['GRAPHIFY_FALSO_PID'];
    delete process.env['GRAPHIFY_FALSO_ESPERA_MS'];
    // Also if it fails: the next tests start with the builder stopped.
    if ((await fx.service.builderProcess(ADMIN)).estado !== 'detenido') await fx.service.builderProcessAction(ADMIN, 'detener');
  }
});

test('con otra carpeta de espejos tomada por otro constructor, «Encender» responde BUILDER_LOCKED y no queda encendido', { timeout: 60_000 }, async () => {
  const mirrors = path.join(dir, 'espejos-tomados');
  await mkdir(mirrors, { recursive: true });
  await writeFile(path.join(mirrors, LOCK_FILE), String(process.pid));
  await installBuilder(fx, { espejos: mirrors });
  await assert.rejects(fx.service.builderProcessAction(ADMIN, 'encender'), code('BUILDER_LOCKED'));
  assert.equal((await fx.service.graphConfig(ADMIN)).constructor.encendido, false);
  assert.equal((await fx.service.builderProcess(ADMIN)).estado, 'detenido');
});

test('«Encender» no ejecuta un graphify que no es «graphify» ni un .exe de esta máquina, ni usa espejos que se cruzan con el vault o la configuración: queda en «fallo» con el motivo (SC-2026-015)', {
  timeout: 60_000,
}, async () => {
  const witness = path.join(dir, 'el-script-corrio.txt');
  const script = path.join(dir, 'graphify-ajeno.js');
  await writeFile(script, `require('node:fs').writeFileSync(${JSON.stringify(witness)}, 'corrió');\n`, 'utf8');
  const cases: Array<[{ espejos?: string; graphify?: string }, RegExp]> = [
    [{ graphify: script }, /no es un programa \.exe/],
    [{ graphify: '\\\\servidor-de-otro\\comparte\\graphify.exe' }, /no es «graphify» ni una ruta absoluta de esta máquina/],
    [{ graphify: path.join(dir, 'no-existe-graphify.exe') }, /no existe/],
    [{ espejos: path.join(fx.config.vaultDir, 'espejos') }, /se cruza con/],
    [{ espejos: fx.root }, /se cruza con/],
  ];
  try {
    for (const [values, why] of cases) {
      await installBuilder(fx, { espejos: path.join(dir, 'espejos-revisados'), graphify: undefined, ...values });
      const view = await fx.service.builderProcessAction(ADMIN, 'encender');
      assert.deepEqual([view.estado, view.pid], ['fallo', undefined], JSON.stringify(values));
      assert.match(view.mensaje ?? '', why, JSON.stringify(values));
      await fx.service.builderProcessAction(ADMIN, 'detener');
    }
    assert.equal(existsSync(witness), false, 'el script nunca corrió, ni con --version');
  } finally {
    await installBuilder(fx, { espejos: undefined, graphify: undefined });
  }
});

test('lo que el supervisor acepta y el entorno con que arranca el hijo (SC-2026-015)', async () => {
  const mirrors = path.join(dir, 'espejos-x');
  const script = path.join(dir, 'graphify-ajeno.js');
  const ok = (graphify: string, env: NodeJS.ProcessEnv = {}) => settingsProblem({ espejos: mirrors, graphify }, [fx.config.vaultDir], env);
  assert.equal(await ok('graphify'), undefined, 'el del PATH');
  assert.equal(await ok(script, { KB_GRAPHIFY: script }), undefined, 'el que nombra el entorno del servidor, como el PATH');
  assert.match((await ok(script, { KB_GRAPHIFY: 'otro' })) ?? '', /no es un programa \.exe/);
  assert.match((await ok('graphify.exe')) ?? '', /ni una ruta absoluta/, 'una ruta relativa');
  assert.match((await ok('//servidor/comparte/graphify.exe')) ?? '', /ni una ruta absoluta/);
  assert.match((await ok(path.join(dir, 'graphify.cmd'))) ?? '', /no es un programa \.exe/);
  assert.match((await settingsProblem({ espejos: 'espejos', graphify: 'graphify' }, [], {})) ?? '', /no es una ruta absoluta/);
  assert.equal(await settingsProblem({ espejos: path.join(fx.config.vaultDir, '..', 'vecina'), graphify: 'graphify' }, [fx.config.vaultDir], {}), undefined);

  const env = builderEnv(
    { PATH: 'C:\\bin', KB_DB_PASSWORD: 'p', KB_TOKEN: 't', KB_RESPALDO_CLAVE: 'r', KB_BD_PASSWORD: 'b', KB_GITLAB_TOKEN: 'glpat-x', KB_GITLAB_USUARIO: 'u' },
    { espejos: 'C:\\kb-grafos\\espejos', graphify: 'graphify' },
  );
  assert.deepEqual(env, { PATH: 'C:\\bin', KB_GRAPHIFY: 'graphify', KB_ESPEJOS: 'C:\\kb-grafos\\espejos' });
});

test('el revisor ve el estado y el registro sin poder encender; un contribuidor no ve nada', async () => {
  const reviewer = actor('revisora', 'revisor');
  assert.ok((await fx.service.builderProcess(reviewer)).estado);
  await assert.rejects(fx.service.builderProcessAction(reviewer, 'encender'), code('FORBIDDEN'));
  await assert.rejects(fx.service.builderProcess(actor('dev', 'contribuidor')), code('FORBIDDEN'));
});

test('el servidor solo lee los grafos que el constructor sube desde su carpeta de espejos', () => {
  const root = path.join(dir, 'espejos');
  const inside = path.join(root, 'MV3', 'gateway', 'graphify-out', 'graph.json');
  assert.equal(insideMirrors(root, inside), path.resolve(inside));
  assert.equal(insideMirrors(root, path.join(root, 'MV3', '_contratos.json')), path.resolve(root, 'MV3', '_contratos.json'));
  for (const outside of [path.join(dir, 'otro', 'graph.json'), path.join(root, '..', 'graph.json'), path.join(root, 'MV3', 'x.txt'), root]) {
    assert.throws(() => insideMirrors(root, outside), code('INVALID_ARGUMENT'), outside);
  }
});

test('un constructor que termina solo vuelve a arrancar después de esperar y lo anota; un graphify que no responde deja el estado en «fallo»', {
  timeout: 60_000,
}, async () => {
  const plan = { intervaloMinutos: 5, paralelo: 1, reconstruirCadaDias: 7, horaReconstruccion: 2, proyectos: [] };
  const handle = async (request: BuilderRequest) => (request.tipo === 'plan' ? plan : { recibido: true });
  const settings = { espejos: path.join(dir, 'espejos-solos'), graphify: FAKE_GRAPHIFY };
  const logFile = path.join(dir, 'solo.log');
  const supervisor = new BuilderSupervisor({ handle, logFile, backoffMs: () => 1500 });
  try {
    await supervisor.start(settings);
    const first = supervisor.view(settings);
    assert.equal(first.estado, 'encendido');
    killTree(first.pid!);
    const waiting = await until<ProcessView>(
      () => {
        const view = supervisor.view(settings);
        return view.estado === 'reiniciando' ? view : undefined;
      },
      10_000,
      'espera para arrancar otra vez',
    );
    assert.equal(waiting.intento, 1);
    assert.match(waiting.mensaje ?? '', /terminó/);
    assert.ok(waiting.proximo_intento);
    const again = await until<ProcessView>(
      () => {
        const view = supervisor.view(settings);
        return view.estado === 'encendido' && view.pid !== first.pid ? view : undefined;
      },
      20_000,
      'arranca otra vez',
    );
    assert.ok(alive(again.pid!));
    await until(
      () => supervisor.view(settings).registro.some((line) => line.includes('gestionado por el servidor')),
      20_000,
      'el hijo nuevo escribe su primera línea',
    );
    killTree(again.pid!);
    const second = await until<ProcessView>(
      () => {
        const view = supervisor.view(settings);
        return view.estado === 'reiniciando' ? view : undefined;
      },
      10_000,
      'espera otra vez',
    );
    assert.equal(second.intento, 2, 'antes de una hora sin caerse, las caídas se cuentan seguidas');
  } finally {
    await supervisor.stop();
  }
  assert.equal(supervisor.view(settings).estado, 'detenido');
  assert.match(await readFile(logFile, 'utf8'), /gestionado por el servidor/);

  // A graphify the installation chose (KB_GRAPHIFY of the server's environment) that does not say its version.
  const mute = path.join(dir, 'graphify-mudo.mjs');
  await writeFile(mute, 'process.exit(3);\n', 'utf8');
  const broken = new BuilderSupervisor({ handle, logFile, env: { ...process.env, KB_GRAPHIFY: mute } });
  await broken.start({ ...settings, graphify: mute });
  const failed = broken.view(settings);
  assert.equal(failed.estado, 'fallo');
  assert.match(failed.mensaje ?? '', /graphify no responde/);
  assert.equal(failed.pid, undefined);
});

test('el constructor del servidor no trae un repositorio sin credencial del panel, aunque el servidor tenga KB_GITLAB_TOKEN (SC-2026-015)', {
  timeout: 90_000,
}, async () => {
  const reports: Array<{ trabajos?: Array<{ repo: string; resultado: string; error?: string }> }> = [];
  const plan = {
    intervaloMinutos: 5,
    paralelo: 1,
    reconstruirCadaDias: 7,
    horaReconstruccion: 2,
    proyectos: [{ proyecto: 'MV3', repos: [{ url: GATEWAY, repo: 'gateway', rama: 'master', perfil: 'gateway', excluir: [] }] }],
  };
  const handle = async (request: BuilderRequest) => {
    if (request.tipo === 'plan') return plan;
    if (request.tipo === 'estado') reports.push(request.cuerpo as (typeof reports)[number]);
    return { recibido: true };
  };
  // No credentials of the panel (the server sends an empty list) and the account of a builder run apart in the environment.
  const supervisor = new BuilderSupervisor({
    handle,
    logFile: path.join(dir, 'sin-credencial.log'),
    env: { ...process.env, KB_GITLAB_TOKEN: 'glpat-del-entorno-5555', KB_GITLAB_USUARIO: 'cuenta-del-entorno' },
  });
  try {
    await supervisor.start({ espejos: path.join(dir, 'espejos-sin-credencial'), graphify: FAKE_GRAPHIFY });
    const job = await until(
      () => reports.flatMap((report) => report.trabajos ?? []).find((one) => one.repo === 'gateway'),
      60_000,
      'informa el trabajo de gateway',
    );
    assert.equal(job.resultado, 'error');
    assert.match(job.error ?? '', /Sin credencial de GitLab para .*gateway\.git/);
  } finally {
    await supervisor.stop();
  }
});
