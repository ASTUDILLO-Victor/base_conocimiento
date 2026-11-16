import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { type Database, DatabaseError, openDatabase, retryWhileUnavailable } from '../src/access/db.ts';
import { holdTestDatabase, resetTestDatabase, TEST_MYSQL, testDatabase, WITHOUT_MYSQL } from './mysql-helpers.ts';

/** The accounts database when it does not answer, or stalls in the middle of a statement (ADR-023). */

const opened: Database[] = [];
let release: (() => Promise<void>) | undefined;

before(async () => {
  if (!TEST_MYSQL) return;
  release = await holdTestDatabase();
  await resetTestDatabase();
});

after(async () => {
  await Promise.all(opened.map((db) => db.close().catch(() => undefined)));
  await release?.();
});

/** The pools of these tests wait 2 seconds for a statement, and for a connection. */
const TIMEOUT_MS = 2000;

function connect(): Database {
  const { config, password } = testDatabase();
  const db = openDatabase(config, password, { statementTimeoutMs: TIMEOUT_MS });
  opened.push(db);
  return db;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** `count` transactions at once, each holding its connection until `release`, which says how each one ended. */
function holdConnections(db: Database, count: number): { release: () => Promise<PromiseSettledResult<void>[]> } {
  let open: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    open = resolve;
  });
  const held = Array.from({ length: count }, () =>
    db.transaction(async (sql) => {
      await sql.rows('SELECT 1 AS uno');
      await gate;
    }),
  );
  return {
    release: () => {
      open();
      return Promise.allSettled(held);
    },
  };
}

/**
 * The pool gives its five connections at the same time: none was lost. Quick statements one after the
 * other would not tell, since four connections serve five of them before any waits too long.
 */
async function allFiveFree(db: Database): Promise<void> {
  const five = holdConnections(db, 5);
  await pause(TIMEOUT_MS + 1000);
  const ended = await five.release();
  assert.deepEqual(
    ended.map((result) => result.status),
    ['fulfilled', 'fulfilled', 'fulfilled', 'fulfilled', 'fulfilled'],
    'el pool da sus cinco conexiones a la vez: ninguna quedó perdida',
  );
  const after = await Promise.all(Array.from({ length: 5 }, (_, i) => db.rows<{ n: number }>('SELECT ? AS n', [i])));
  assert.equal(after.length, 5, 'y las cinco volvieron al pool al terminar');
}

test('no responder pasa, y vale la pena volver a intentar; un rechazo de la base no pasa esperando', () => {
  for (const code of ['ETIMEDOUT', 'ECONNREFUSED', 'EHOSTUNREACH', 'PROTOCOL_CONNECTION_LOST']) {
    assert.equal(new DatabaseError('kb_usuarios en x:3306: no responde', code).unavailable, true, code);
  }
  for (const code of ['ER_ACCESS_DENIED_ERROR', 'ER_DUP_ENTRY', 'ER_BAD_DB_ERROR', undefined]) {
    assert.equal(new DatabaseError('kb_usuarios en x:3306: rechazado', code).unavailable, false, String(code));
  }
});

test('al arrancar, una base que no responde se espera con pausas crecientes y el motivo en la consola', async () => {
  const lines: string[] = [];
  const waits: number[] = [];
  let calls = 0;
  const opened = await retryWhileUnavailable(
    async () => {
      calls++;
      if (calls < 3) throw new DatabaseError('kb_usuarios en 10.0.0.1:3306: no responde (ETIMEDOUT)', 'ETIMEDOUT');
      return 'abierta';
    },
    { log: (line) => lines.push(line), sleep: async (ms) => void waits.push(ms) },
  );
  assert.equal(opened, 'abierta');
  assert.deepEqual(waits, [5000, 10_000]);
  assert.deepEqual(lines, [
    '[kb] kb_usuarios en 10.0.0.1:3306: no responde (ETIMEDOUT); vuelve a intentar en 5 s (intento 2 de 6)',
    '[kb] kb_usuarios en 10.0.0.1:3306: no responde (ETIMEDOUT); vuelve a intentar en 10 s (intento 3 de 6)',
  ]);
});

test('al arrancar se rinde tras el último intento, nunca espera más de 30 s, y un rechazo lo detiene a la primera', async () => {
  const waits: number[] = [];
  const quiet = { log: () => undefined, sleep: async (ms: number) => void waits.push(ms) };
  const down = new DatabaseError('no responde (ECONNREFUSED)', 'ECONNREFUSED');
  await assert.rejects(
    retryWhileUnavailable(() => Promise.reject(down), { ...quiet, attempts: 9 }),
    (error) => error === down,
  );
  assert.deepEqual(waits, [5000, 10_000, 15_000, 20_000, 25_000, 30_000, 30_000, 30_000]);

  let calls = 0;
  const denied = new DatabaseError('acceso denegado al usuario kb_app', 'ER_ACCESS_DENIED_ERROR');
  await assert.rejects(
    retryWhileUnavailable(() => {
      calls++;
      return Promise.reject(denied);
    }, quiet),
    (error) => error === denied,
  );
  assert.equal(calls, 1);
  const other = new Error('otra cosa');
  await assert.rejects(
    retryWhileUnavailable(() => Promise.reject(other), quiet),
    (error) => error === other,
  );
});

test('una sentencia que se traba se abandona a su plazo, y su conexión se descarta sin que el pool la pierda', { skip: WITHOUT_MYSQL }, async () => {
  const db = connect();
  const started = Date.now();
  await assert.rejects(db.rows('SELECT SLEEP(6) AS dormida'), (error) => {
    assert.ok(error instanceof DatabaseError);
    assert.equal(error.code, 'ETIMEDOUT');
    assert.equal(error.unavailable, true);
    assert.match(error.message, /no responde \(ETIMEDOUT\)/);
    return true;
  });
  assert.ok(Date.now() - started < 5000, `abandonada a tiempo, no a los 6 s (${Date.now() - started} ms)`);
  // Destroyed, it left the pool: the pool opens another in its place, and no request lands behind the SLEEP.
  await allFiveFree(db);
});

test('con las cinco conexiones ocupadas, un pedido más no espera en la cola para siempre, y la conexión que le llega tarde vuelve al pool', {
  skip: WITHOUT_MYSQL,
}, async () => {
  const db = connect();
  const busy = holdConnections(db, 5);
  await pause(1500);
  const started = Date.now();
  await assert.rejects(db.rows('SELECT 1 AS uno'), (error) => error instanceof DatabaseError && error.code === 'ETIMEDOUT');
  assert.ok(Date.now() - started < 5000, `no esperó para siempre (${Date.now() - started} ms)`);
  assert.ok((await busy.release()).every((result) => result.status === 'fulfilled'));
  await allFiveFree(db);
});

test('una transacción que se traba se abandona sin dejar nada a medias', { skip: WITHOUT_MYSQL }, async () => {
  const db = connect();
  await assert.rejects(
    db.transaction(async (sql) => {
      await sql.run("INSERT INTO evento_cuenta (tipo, en) VALUES ('prueba-plazo', '2026-11-16 12:00:00.000')");
      await sql.rows('SELECT SLEEP(6) AS dormida');
    }),
    (error) => error instanceof DatabaseError && error.code === 'ETIMEDOUT',
  );
  const [row] = await db.rows<{ n: number }>("SELECT COUNT(*) AS n FROM evento_cuenta WHERE tipo = 'prueba-plazo'");
  assert.equal(Number(row?.n), 0);
});

test('una transacción que falla se deshace entera, aunque su conexión vuelva al pool y la tome la siguiente', { skip: WITHOUT_MYSQL }, async () => {
  const db = connect();
  await assert.rejects(
    db.transaction(async (sql) => {
      await sql.run("INSERT INTO evento_cuenta (tipo, en) VALUES ('prueba-a-medias', '2026-11-16 12:00:00.000')");
      throw new Error('falla una regla después de escribir');
    }),
    /falla una regla/,
  );
  // The next transaction takes that same connection: START TRANSACTION would commit what was left open.
  await db.transaction(async (sql) => {
    await sql.run("INSERT INTO evento_cuenta (tipo, en) VALUES ('prueba-siguiente', '2026-11-16 12:00:00.000')");
  });
  const [row] = await db.rows<{ n: number }>("SELECT COUNT(*) AS n FROM evento_cuenta WHERE tipo = 'prueba-a-medias'");
  assert.equal(Number(row?.n), 0);
});
