import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { killTree } from '../src/builder/run.ts';
import { secretEnv } from '../src/supervisor/link.ts';
import type { Restart, SecretName, Secrets } from '../src/supervisor/protocol.ts';
import { DpapiSecretStore, type Protector, type SecretStore } from '../src/supervisor/secrets.ts';
import { GOOD_CONFIG_FILE, LOG_FILE, REJECTED_CONFIG_FILE, ServerSupervisor } from '../src/supervisor/supervisor.ts';

const FAKE = fileURLToPath(new URL('./fixtures/servidor-falso.ts', import.meta.url));
const folders: string[] = [];
const running: ServerSupervisor[] = [];

after(async () => {
  for (const supervisor of running) await supervisor.stop().catch(() => undefined);
  for (const folder of folders) await rm(folder, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined);
});

/** Secrets in memory: the supervisor's logic, without DPAPI. */
class MemoryStore implements SecretStore {
  values: Secrets;
  constructor(values: Secrets) {
    this.values = { ...values };
  }
  async read(): Promise<Secrets> {
    return { ...this.values };
  }
  async write(name: SecretName, value: string): Promise<void> {
    this.values[name] = value;
  }
}

const SECRETS = { db: 'clave-de-la-base-7f3k', respaldo: 'clave-del-respaldo-9q2m' };

async function until<T>(what: string, probe: () => Promise<T | undefined> | T | undefined, timeoutMs = 60_000): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const value = await probe();
    if (value !== undefined && value !== false) return value;
    if (Date.now() > deadline) throw new Error(`No pasó a tiempo: ${what}`);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

async function readJson<T>(file: string): Promise<T | undefined> {
  return JSON.parse(await readFile(file, 'utf8').catch(() => 'null')) ?? undefined;
}

/** A supervisor over the fake server, in a folder of its own, with fast waits. */
async function supervise(config: Record<string, unknown> = { puerto: 1 }, options: { readyTimeoutMs?: number; store?: SecretStore } = {}) {
  const folder = await mkdtemp(path.join(os.tmpdir(), 'kb-supervisor-'));
  folders.push(folder);
  await writeFile(path.join(folder, 'kb.config.json'), JSON.stringify(config), 'utf8');
  const store = options.store ?? new MemoryStore(SECRETS);
  const supervisor = new ServerSupervisor({
    configDir: folder,
    secrets: store,
    entry: FAKE,
    args: [],
    env: { ...process.env, KB_PRUEBA: folder, KB_DB_PASSWORD: 'la-del-entorno-no-viaja', KB_RESPALDO_CLAVE: 'tampoco-esta' },
    backoffMs: () => 100,
    stopGraceMs: 5000,
    ...(options.readyTimeoutMs ? { readyTimeoutMs: options.readyTimeoutMs } : {}),
  });
  running.push(supervisor);
  const order = (accion: string, extra: Record<string, unknown> = {}) =>
    writeFile(path.join(folder, 'orden.json'), JSON.stringify({ accion, ...extra }), 'utf8');
  const started = async (pid: number) => readJson<{ secretos: Secrets; causa: Restart | null }>(path.join(folder, `arranque-${pid}.json`));
  return { folder, supervisor, store, order, started };
}

test('al matar al servidor, el supervisor lo arranca otra vez y anota la caída', async () => {
  const { supervisor, started } = await supervise();
  await supervisor.start();
  const first = await until('el primer servidor', () => supervisor.pid);
  await until('el primer servidor listo', () => started(first));
  killTree(first);
  const second = await until('otro servidor', () => (supervisor.pid && supervisor.pid !== first ? supervisor.pid : undefined));
  const why = await until('el segundo arrancó', () => started(second));
  assert.equal(why.causa?.causa, 'caida', 'el servidor nuevo sabe por qué arrancó');
  const restarts = await supervisor.restarts();
  assert.deepEqual(
    restarts.map((one) => one.causa),
    ['caida'],
  );
});

test('un pedido de reinicio detiene al servidor en orden y arranca otro', async () => {
  const { folder, supervisor, order, started } = await supervise();
  await supervisor.start();
  const first = await until('el servidor', () => supervisor.pid);
  await until('listo', () => started(first));
  await order('reiniciar');
  const second = await until('otro servidor', () => (supervisor.pid && supervisor.pid !== first ? supervisor.pid : undefined));
  assert.equal(await readFile(path.join(folder, `salida-${first}.txt`), 'utf8'), 'detenido en orden', 'se detuvo él, no se lo mató');
  assert.equal((await until('arrancó', () => started(second))).causa?.causa, 'pedido');
  assert.deepEqual(
    (await supervisor.restarts()).map((one) => [one.causa, one.detalle]),
    [['pedido', 'pedido en la prueba']],
  );
});

test('con una configuración que no deja arrancar vuelve a la anterior, la deja aparte y anota configuracion_revertida', async () => {
  const { folder, supervisor, order, started } = await supervise({ puerto: 1 });
  await supervisor.start();
  const first = await until('el servidor', () => supervisor.pid);
  await until('listo', () => started(first));
  assert.equal(await readFile(path.join(folder, GOOD_CONFIG_FILE), 'utf8'), JSON.stringify({ puerto: 1 }), 'la que arrancó queda como buena');

  await writeFile(path.join(folder, 'kb.config.json'), JSON.stringify({ puerto: 1, romper: true }), 'utf8');
  await order('reiniciar');
  const restored = await until('volvió la anterior', async () => {
    const pid = supervisor.pid;
    const why = pid && pid !== first ? await started(pid) : undefined;
    return why?.causa?.causa === 'configuracion_revertida' ? why : undefined;
  });
  assert.match(String(restored.causa?.detalle), /no dejó arrancar el servidor \(terminó con el código 1\)/);
  assert.equal(await readFile(path.join(folder, 'kb.config.json'), 'utf8'), JSON.stringify({ puerto: 1 }));
  assert.equal(await readFile(path.join(folder, REJECTED_CONFIG_FILE), 'utf8'), JSON.stringify({ puerto: 1, romper: true }));
  assert.deepEqual(
    (await supervisor.restarts()).map((one) => one.causa),
    ['pedido', 'configuracion_revertida'],
  );
});

test('una configuración con la que el servidor no dice que está listo en el tiempo dado también vuelve a la anterior', async () => {
  const { folder, supervisor, order, started } = await supervise({ puerto: 2 }, { readyTimeoutMs: 3000 });
  await supervisor.start();
  const first = await until('el servidor', () => supervisor.pid);
  await until('listo', () => started(first));
  await writeFile(path.join(folder, 'kb.config.json'), JSON.stringify({ puerto: 2, colgar: true }), 'utf8');
  await order('reiniciar');
  const reverted = await until('revertida', async () => (await supervisor.restarts()).find((one) => one.causa === 'configuracion_revertida'));
  assert.match(String(reverted.detalle), /no dijo que estaba listo en 3 s/);
  await until('arrancó con la anterior', async () => {
    const pid = supervisor.pid;
    return pid && pid !== first && (await started(pid))?.causa?.causa === 'configuracion_revertida';
  });
  assert.equal(await readFile(path.join(folder, 'kb.config.json'), 'utf8'), JSON.stringify({ puerto: 2 }));
});

test('los secretos llegan por el canal: ni en el entorno del servidor ni en el registro; uno reemplazado llega al próximo arranque', async () => {
  const { folder, supervisor, store, order, started } = await supervise();
  await supervisor.start();
  const pid = await until('el servidor', () => supervisor.pid);
  const start = await until('listo', () => started(pid));
  assert.deepEqual(start.secretos, SECRETS, 'los recibe por el canal');
  const env = await until('su entorno', () => readJson<Record<string, string | null>>(path.join(folder, `entorno-${pid}.json`)));
  assert.deepEqual(env, { KB_DB_PASSWORD: null, KB_RESPALDO_CLAVE: null, KB_SUPERVISADO: '1' }, 'ni los del supervisor ni los suyos van en el entorno');

  // The line the server printed with the password reaches the log hidden.
  const line = await until('la línea con la clave', () =>
    supervisor.status().then((state) => state.registro.find((one) => one.includes('conectando a la base'))),
  );
  assert.match(line, /con la clave \*\*\*/);
  await supervisor.flushed();
  const log = await readFile(path.join(folder, LOG_FILE), 'utf8');
  for (const value of Object.values(SECRETS)) assert.ok(!log.includes(value), 'el registro no tiene el secreto');

  await order('estado');
  const state = await until('el estado', () => readJson<{ desde: string; registro: string[] }>(path.join(folder, 'estado.json')));
  assert.ok(state.desde && state.registro.length > 0, 'el servidor pregunta el estado por el canal');

  await order('secreto', { nombre: 'db', valor: 'clave-nueva-de-la-base' });
  assert.deepEqual(await until('guardado', () => readJson<{ ok: boolean }>(path.join(folder, 'secreto.json'))), { ok: true });
  assert.equal((store as MemoryStore).values.db, 'clave-nueva-de-la-base');
  await order('reiniciar');
  const next = await until('otro servidor', () => (supervisor.pid && supervisor.pid !== pid ? supervisor.pid : undefined));
  assert.equal((await until('arrancó', () => started(next))).secretos.db, 'clave-nueva-de-la-base', 'arranca con el nuevo');
  await supervisor.flushed();
  assert.ok(!(await readFile(path.join(folder, LOG_FILE), 'utf8')).includes('clave-nueva-de-la-base'));
});

test('un secreto nuevo con el que el servidor no arranca vuelve al anterior, como la configuración', async () => {
  const { supervisor, store, order, started } = await supervise();
  await supervisor.start();
  const first = await until('el servidor', () => supervisor.pid);
  await until('listo', () => started(first));
  await order('secreto', { nombre: 'db', valor: 'clave-mala' });
  await until('guardado', () => ((store as MemoryStore).values.db === 'clave-mala' ? true : undefined));
  await order('reiniciar');
  const reverted = await until('revertido', async () => (await supervisor.restarts()).find((one) => one.causa === 'configuracion_revertida'));
  assert.equal(reverted.detalle, 'el secreto reemplazado no dejó arrancar el servidor (terminó con el código 1): volvieron los secretos anteriores');
  assert.equal((store as MemoryStore).values.db, SECRETS.db, 'vuelve el que funcionaba');
  const pid = await until('arrancó con el anterior', async () => {
    const now = supervisor.pid;
    return now && now !== first && (await started(now))?.causa?.causa === 'configuracion_revertida' ? now : undefined;
  });
  assert.equal((await started(pid))?.secretos.db, SECRETS.db);
});

/** Seals by reversing and marking whose it is: what the store does with the seal, without DPAPI. */
const fakeProtector: Protector = {
  protect: async (plain, scope) => `${scope}:${[...plain].reverse().join('')}`,
  unprotect: async (sealed, scope) => {
    if (!sealed.startsWith(`${scope}:`)) throw new Error(`sellado para otro alcance que ${scope}`);
    return [...sealed.slice(scope.length + 1)].reverse().join('');
  },
};

test('lo que el instalador selló para la máquina, el supervisor lo vuelve a sellar para su cuenta al leerlo', async () => {
  const folder = await mkdtemp(path.join(os.tmpdir(), 'kb-secretos-'));
  folders.push(folder);
  const file = path.join(folder, 'secretos-servidor.json');
  await writeFile(file, JSON.stringify({ version: 1, alcance: 'maquina', valores: { db: 'maquina:esab-al-ed-evalc' } }), 'utf8');
  const store = new DpapiSecretStore(file, fakeProtector);
  assert.deepEqual(await store.read(), { db: 'clave-de-la-base' });
  const stored = JSON.parse(await readFile(file, 'utf8')) as { alcance: string; valores: Record<string, string> };
  assert.deepEqual(stored, { version: 1, alcance: 'usuario', valores: { db: 'usuario:esab-al-ed-evalc' } });
  await store.write('respaldo', 'clave-del-respaldo');
  assert.deepEqual(await store.read(), { db: 'clave-de-la-base', respaldo: 'clave-del-respaldo' }, 'reemplazar uno deja el otro');
  await writeFile(path.join(folder, 'otro.json'), '{"version":2,"alcance":"usuario","valores":{}}', 'utf8');
  await assert.rejects(new DpapiSecretStore(path.join(folder, 'otro.json'), fakeProtector).read(), /no son los secretos del servidor/);
});

test('DPAPI de verdad: el archivo no tiene el secreto en claro y solo esta cuenta lo abre', { skip: process.platform !== 'win32' }, async () => {
  const folder = await mkdtemp(path.join(os.tmpdir(), 'kb-dpapi-'));
  folders.push(folder);
  const file = path.join(folder, 'secretos-servidor.json');
  const store = new DpapiSecretStore(file);
  await store.write('db', 'contraseña ñ de la base');
  const raw = await readFile(file, 'utf8');
  assert.ok(!raw.includes('contraseña') && JSON.parse(raw).alcance === 'usuario', 'sellado para el usuario, sin el texto en claro');
  assert.deepEqual(await new DpapiSecretStore(file).read(), { db: 'contraseña ñ de la base' });
  assert.ok(existsSync(file));
  assert.ok(
    (await readdir(folder)).every((name) => !name.endsWith('.tmp')),
    'sin archivos temporales',
  );
});

test('el instalador es PowerShell válido, se niega con las carpetas en un perfil y deja los secretos fuera de la línea de comandos', {
  skip: process.platform !== 'win32',
}, async () => {
  const script = fileURLToPath(new URL('../scripts/instalar-servidor.ps1', import.meta.url));
  const parse =
    '$t = $null; $e = $null; [System.Management.Automation.Language.Parser]::ParseFile($env:KB_SCRIPT, [ref]$t, [ref]$e) | Out-Null; $e | ForEach-Object { $_.Extent.StartLineNumber.ToString() + ": " + $_.Message }';
  const errors = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', parse], {
    env: { ...process.env, KB_SCRIPT: script },
    encoding: 'utf8',
    windowsHide: true,
  }).trim();
  assert.equal(errors, '', 'sin errores de sintaxis');
  const text = await readFile(script, 'utf8');
  assert.ok(text.startsWith('﻿'), 'con BOM: PowerShell 5.1 lee así los acentos');
  assert.match(text, /InProfile/);
  assert.match(text, /-AsSecureString/, 'los secretos se piden sin mostrarlos');
  assert.match(text, /\.RedirectStandardInput = \$true/, 'y viajan por la entrada estándar');
  assert.match(text, /SeDenyInteractiveLogonRight/);
  assert.match(text, /New-ScheduledTaskTrigger -AtStartup/);
});

test('el servidor convierte los secretos del canal en las variables que leería a mano, solo en su memoria', () => {
  assert.deepEqual(secretEnv({ db: 'clave-de-la-base', respaldo: 'clave-del-respaldo' }), {
    KB_DB_PASSWORD: 'clave-de-la-base',
    KB_RESPALDO_CLAVE: 'clave-del-respaldo',
  });
  assert.deepEqual(secretEnv({ respaldo: '' }), {}, 'uno vacío no se pasa');
});
