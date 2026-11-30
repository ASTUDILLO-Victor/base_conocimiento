import assert from 'node:assert/strict';
import { constants } from 'node:fs';
import { mkdtemp, open, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { JsonFile } from '../src/graph/json-file.ts';

/**
 * The JSON files next to the graphs (configuration, builder's state, credentials, the wizard's progress)
 * when someone else has them open (SC-2026-038). On Windows, renaming over a file that any descriptor holds
 * fails with EPERM, and reading one held without sharing fails with EBUSY: a change waits for the other to
 * let go instead of failing. Elsewhere nothing blocks, and the same changes just go through.
 */

interface Counter {
  cuenta: number;
}

const WINDOWS = process.platform === 'win32';
const ONLY_WINDOWS = WINDOWS ? {} : { skip: 'solo Windows bloquea un archivo abierto por otro' };
/** libuv's UV_FS_O_EXLOCK on Windows (no sharing at all); `fs.constants` does not name it. */
const EXCLUSIVE = 0x10000000;
const HELD_MS = 300;

let dir: string;

function counter(name: string): JsonFile<Counter> {
  const parse = (raw: unknown, file: string): Counter => {
    const cuenta = (raw as Counter | null)?.cuenta;
    if (!Number.isInteger(cuenta)) throw new Error(`${file}: «cuenta» debe ser un entero`);
    return { cuenta: cuenta as number };
  };
  return new JsonFile(path.join(dir, name), parse, () => ({ cuenta: 0 }));
}

const add = (current: Counter) => ({ next: { cuenta: current.cuenta + 1 }, result: current.cuenta + 1 });

async function leftovers(): Promise<string[]> {
  return (await readdir(dir)).filter((name) => name.endsWith('.tmp'));
}

before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-json-file-'));
});

after(async () => {
  await rm(dir, { recursive: true, force: true, maxRetries: 3 });
});

test('sin archivo se lee el contenido vacío; cada cambio parte del anterior y varios a la vez no se pisan', async () => {
  const file = counter('seguidos.json');
  assert.deepEqual(await file.read(), { cuenta: 0 });
  assert.deepEqual(await Promise.all([file.update(add), file.update(add), file.update(add)]), [1, 2, 3]);
  assert.deepEqual(JSON.parse(await readFile(file.file, 'utf8')), { cuenta: 3 });
  assert.deepEqual(await leftovers(), []);
});

test('lecturas y cambios cruzados sobre el mismo archivo terminan todos bien', async () => {
  // What three requests of the panel do at once: each one reads the file while another renames over it.
  const file = counter('cruzados.json');
  await file.update(add);
  const rounds = Array.from({ length: 40 }, (_, index) => (index % 2 ? file.update(add) : file.read()));
  await Promise.all(rounds);
  assert.deepEqual(await file.read(), { cuenta: 21 });
  assert.deepEqual(await leftovers(), []);
});

test('con el destino abierto por otro descriptor durante 300 ms, la escritura espera y termina bien', async () => {
  const file = counter('abierto.json');
  await file.update(add);
  const held = await open(file.file, 'r');
  const started = Date.now();
  const writing = file.update(add);
  await delay(HELD_MS);
  await held.close();
  assert.equal(await writing, 2);
  if (WINDOWS) assert.ok(Date.now() - started >= HELD_MS - 50, 'en Windows no pudo terminar antes de que el otro soltara el archivo');
  assert.deepEqual(JSON.parse(await readFile(file.file, 'utf8')), { cuenta: 2 });
  assert.deepEqual(await leftovers(), []);
});

test('con el destino bloqueado todo el tiempo, la escritura falla diciendo qué archivo y por qué, y no deja temporales', ONLY_WINDOWS, async () => {
  const file = counter('bloqueado.json');
  await file.update(add);
  const held = await open(file.file, 'r');
  try {
    await assert.rejects(file.update(add), (error: Error) => {
      assert.match(error.message, /No se pudo escribir .*bloqueado\.json: sigue ocupado tras 10 intentos \(EPERM\)/);
      assert.match(error.message, /Otro proceso lo tiene abierto/);
      assert.equal((error.cause as NodeJS.ErrnoException).code, 'EPERM', 'el error de Windows queda como causa');
      return true;
    });
  } finally {
    await held.close();
  }
  assert.deepEqual(await leftovers(), [], 'el temporal se borra');
  assert.deepEqual(JSON.parse(await readFile(file.file, 'utf8')), { cuenta: 1 }, 'el archivo queda como estaba');
  assert.equal(await file.update(add), 2, 'un cambio que falló no traba los siguientes');
});

test('con el archivo tomado sin compartir durante 300 ms, la lectura espera y termina bien', ONLY_WINDOWS, async () => {
  const file = counter('exclusivo.json');
  await file.update(add);
  const held = await open(file.file, constants.O_RDONLY | EXCLUSIVE);
  const reading = file.read();
  await delay(HELD_MS);
  await held.close();
  assert.deepEqual(await reading, { cuenta: 1 });
});

test('un error que no es de archivo ocupado no se reintenta: un JSON roto se dice de inmediato', async () => {
  const file = counter('roto.json');
  await file.update(add);
  await writeFile(file.file, '{ roto', 'utf8');
  const started = Date.now();
  await assert.rejects(file.read(), /roto\.json no es JSON válido/);
  await assert.rejects(file.update(add), /roto\.json no es JSON válido/);
  assert.ok(Date.now() - started < 500, 'sin esperas');
});
