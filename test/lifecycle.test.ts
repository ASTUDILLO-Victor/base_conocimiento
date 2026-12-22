import assert from 'node:assert/strict';
import { mkdir, readdir, readFile, utimes, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { ANCHORS_FILE, AuditLog } from '../src/access/audit.ts';
import { SecretBox } from '../src/access/crypto-box.ts';
import { UserStore } from '../src/access/users.ts';
import { onShutdownSignal, startServer } from '../src/http/lifecycle.ts';
import type { GitPort } from '../src/service/ports.ts';
import { actor, createFixture, openService, type Fixture } from './helpers.ts';

/** The server as `kb serve` runs it: started on a free port, stopped in order. The real Ctrl+C cannot be sent from a test on Windows. */

let fx: Fixture;
let users: UserStore;
let token: string;

before(async () => {
  fx = await createFixture();
  users = new UserStore(fx.config.configDir);
  await users.load();
  token = await users.create({ user: 'dev1', name: 'Dev Uno', email: 'dev1@test.local', role: 'contribuidor', projects: ['*'], validDays: 30 });
});

after(async () => {
  await fx.cleanup();
});

/** A git whose commits take a while, to catch the server stopping with a write in flight. */
function slowGit(real: GitPort, ms: number): GitPort {
  return {
    check: () => real.check(),
    isRepository: () => real.isRepository(),
    head: () => real.head(),
    changedPaths: () => real.changedPaths(),
    log: (options) => real.log(options),
    show: (commit, file) => real.show(commit, file),
    showBytes: (commit, file) => real.showBytes(commit, file),
    deletedPaths: (options) => real.deletedPaths(options),
    diff: (from, to, file, maxBytes) => real.diff(from, to, file, maxBytes),
    isCommit: (ref) => real.isCommit(ref),
    release: (now) => real.release(now),
    lastTimeout: () => real.lastTimeout(),
    commitPaths: async (...args) => {
      await delay(ms);
      return real.commitPaths(...args);
    },
  };
}

test('stop() deja terminar la escritura en curso con su línea de auditoría, corta las conexiones de los agentes y detiene el sondeo', async () => {
  const service = await openService(fx, { git: slowGit(fx.git, 300) });
  const running = await startServer(service, users, { ...fx.config, port: 0, watchIntervalSeconds: 0.05, quietSeconds: 0 });
  assert.match(running.mcpUrl, /^http:\/\/127\.0\.0\.1:\d+\/mcp$/);
  assert.equal(running.graphsUrl, running.mcpUrl.replace(/\/mcp$/, '/grafos/mcp'), 'los grafos, en el mismo puerto');
  assert.equal(running.panelUrl, undefined, 'el panel está apagado en la configuración de prueba');
  assert.equal((await fetch(new URL('/healthz', running.mcpUrl))).status, 200);

  const client = new Client({ name: 'kb-test', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(running.mcpUrl), { requestInit: { headers: { Authorization: `Bearer ${token}` } } }));
  assert.ok((await client.listTools()).tools.length > 0);
  await delay(120);
  const synced = service.status().ultima_sincronizacion;
  assert.ok(synced, 'el sondeo corre');

  let settled = false;
  const writing = service
    .create(actor('dev1', 'contribuidor'), { project: 'ERP', tipo: 'conocimiento', titulo: 'Nota que termina antes del apagado' })
    .then((result) => {
      settled = true;
      return result;
    });
  await delay(30);
  const started = Date.now();
  await running.stop();
  const took = Date.now() - started;
  assert.ok(settled, 'el apagado esperó la escritura en curso');
  // Under a full test run git is slow; what matters is that it waited for the commit and did not hang.
  assert.ok(took >= 200 && took < 30_000, `tardó ${took} ms`);
  const created = await writing;
  assert.equal((await service.history(actor('admin', 'admin'), { id: created.id, limit: 1 })).commits[0]?.sha, created.commit);
  const chain = await fx.audit.verify();
  assert.ok(chain.ok);
  assert.equal((await fx.audit.read(new Date().toISOString().slice(0, 7))).records[0]?.commit, created.commit, 'y su línea de auditoría está escrita');

  await assert.rejects(fetch(new URL('/healthz', running.mcpUrl)), 'el puerto ya no responde');
  const after = service.status().ultima_sincronizacion;
  await delay(150);
  assert.equal(service.status().ultima_sincronizacion, after, 'el sondeo no vuelve a correr');
  await client.close().catch(() => undefined);
});

test('onShutdownSignal corre el apagado una sola vez con la primera señal, y fuerza la salida si no termina a tiempo', async () => {
  const calls: string[] = [];
  const exits: number[] = [];
  const dispose = onShutdownSignal(
    async (signal) => {
      calls.push(signal);
    },
    { exit: (code) => exits.push(code), graceMs: 50 },
  );
  process.emit('SIGINT', 'SIGINT');
  await delay(10);
  process.emit('SIGINT', 'SIGINT');
  await delay(80);
  assert.deepEqual(calls, ['SIGINT'], 'la segunda señal ya no tiene quién la escuche');
  assert.equal(exits.length, 0, 'un apagado que termina a tiempo no fuerza nada');
  dispose();

  const stuck = onShutdownSignal(() => new Promise(() => undefined), { exit: (code) => exits.push(code), graceMs: 30 });
  process.emit('SIGTERM', 'SIGTERM');
  await delay(80);
  assert.deepEqual(exits, [1], 'un apagado colgado termina por la fuerza');
  stuck();
});

test('al arrancar, el servidor anota el ancla del día de la auditoría, una sola vez (SC-2026-032)', async () => {
  await SecretBox.open(fx.config.configDir);
  const service = await openService(fx);
  const running = await startServer(service, users, { ...fx.config, port: 0 });
  try {
    const file = path.join(fx.config.configDir, 'auditoria', ANCHORS_FILE);
    let text = '';
    for (let tries = 0; tries < 50 && !text; tries++) {
      text = await readFile(file, 'utf8').catch(() => '');
      if (!text) await delay(100);
    }
    assert.equal(text.trim().split('\n').length, 1, 'el ancla de hoy');
    assert.equal(await service.anchorAudit(), undefined, 'el mismo día no hay otra');
    assert.equal((await new AuditLog(fx.config.configDir).verify()).anclas, 1);
  } finally {
    await running.stop();
  }
});

test('al arrancar, el servidor borra las copias en claro de más de una hora que dejó un respaldo, una prueba o una restauración que murió; deja las nuevas y las que no son suyas (SC-2026-040, criterio 5)', async () => {
  const tmpdir = path.join(fx.root, 'temporales-barridos');
  const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000);
  const folders: Array<[string, Date]> = [
    ['kb-respaldo-a1b2c3', hoursAgo(2)],
    ['kb-prueba-respaldo-d4e5f6', hoursAgo(2)],
    ['kb-restaurar-g7h8i9', hoursAgo(1.1)],
    ['kb-restaurar-en-curso', hoursAgo(0.9)],
    ['kb-respaldo-20261201-1300', hoursAgo(48)],
    ['otra-cosa', hoursAgo(48)],
  ];
  for (const [name] of folders) {
    await mkdir(path.join(tmpdir, name, 'config'), { recursive: true });
    await writeFile(path.join(tmpdir, name, 'config', 'clave.key'), 'en claro');
    // The mark every clear copy holds (SC-2026-048); the names still decide which ones are copies.
    await writeFile(path.join(tmpdir, name, '.kb-copia-en-claro'), '');
  }
  for (const [name, when] of folders) await utimes(path.join(tmpdir, name), when, when);
  await writeFile(path.join(tmpdir, 'kb-respaldo-suelto'), 'un archivo, no una carpeta');
  await utimes(path.join(tmpdir, 'kb-respaldo-suelto'), hoursAgo(2), hoursAgo(2));

  const service = await openService(fx, { backups: { tmpdir } });
  const running = await startServer(service, users, { ...fx.config, port: 0 });
  try {
    assert.deepEqual((await readdir(tmpdir)).sort(), ['kb-respaldo-20261201-1300', 'kb-respaldo-suelto', 'kb-restaurar-en-curso', 'otra-cosa']);
  } finally {
    await running.stop();
  }
});
