import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFile, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { AuditLog, localDay } from '../src/access/audit.ts';
import { KEY_FILE, SecretBox } from '../src/access/crypto-box.ts';
import { csvCell } from '../src/service/audit-trail.ts';
import { currentRequestId, withRequest } from '../src/service/request-context.ts';
import { ADMIN, actor, createFixture } from './helpers.ts';

const run = promisify(execFile);

async function lastAuditLine(configDir: string): Promise<Record<string, unknown>> {
  const dir = path.join(configDir, 'auditoria');
  const files = (await readdir(dir)).filter((name) => name.endsWith('.jsonl')).sort();
  const text = await readFile(path.join(dir, files.at(-1)!), 'utf8');
  return JSON.parse(text.trimEnd().split('\n').at(-1)!) as Record<string, unknown>;
}

async function headTrailer(cwd: string, key: string): Promise<string> {
  const { stdout } = await run('git', ['log', '-1', `--format=%(trailers:key=${key},valueonly)`], { cwd });
  return stdout.trim();
}

test('verificar la cadena señala la primera línea alterada, y también una línea borrada', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-'));
  try {
    const log = new AuditLog(root);
    await log.load();
    for (const tool of ['crear_usuario', 'create_entry', 'update_entry'])
      await log.record({ user: 'jefa', role: 'admin', authenticated: true, tool, ids: [], result: 'ok' });
    const dir = path.join(root, 'auditoria');
    const [name] = await readdir(dir);
    const file = path.join(dir, name!);
    const lines = (await readFile(file, 'utf8')).trimEnd().split('\n');
    assert.deepEqual(await log.verify(), { ok: true, records: 3, saltadas: [], anclas: 0 });

    await writeFile(file, `${[lines[0], lines[1]!.replace('"user":"jefa"', '"user":"otra"'), lines[2]].join('\n')}\n`);
    const altered = { ok: false, records: 1, brokenAt: `${name}:2`, motivo: 'un registro alterado o borrado', saltadas: [], anclas: 0 };
    assert.deepEqual(await log.verify(), altered);

    await writeFile(file, `${[lines[0], lines[2]].join('\n')}\n`);
    assert.deepEqual(await log.verify(), altered);
    const reloaded = new AuditLog(root);
    await reloaded.load();
    assert.deepEqual(
      reloaded.problems(),
      [`auditoría: la cadena está rota en ${name}:2 (un registro alterado o borrado)`],
      'y el servidor lo sabe al arrancar',
    );
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('una línea cortada por una caída no es un registro: al final rompe la cadena hasta el próximo registro (SC-2026-032); en el medio se salta y se informa, y el servidor escribe después de ella', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-'));
  try {
    const log = new AuditLog(root);
    await log.load();
    const at = new Date('2026-10-30T12:00:00.000Z');
    const event = (tool: string) => ({ user: 'jefa', role: 'admin', authenticated: true, tool, ids: [], result: 'ok' as const });
    for (const tool of ['crear_usuario', 'create_entry']) await log.record(event(tool), at);
    const file = path.join(root, 'auditoria', '2026-10.jsonl');
    const intact = await readFile(file, 'utf8');
    const lastGood = JSON.parse(intact.trimEnd().split('\n').at(-1)!) as { hash: string };

    await appendFile(file, '{"ts":"2026-10-30T12:00:01.000Z","user":"jef\n');
    const lastLine = 'la última línea es ilegible: una escritura cortada o un final recortado';
    assert.deepEqual(await log.verify(), { ok: false, records: 2, brokenAt: '2026-10.jsonl:3', motivo: lastLine, saltadas: ['2026-10.jsonl:3'], anclas: 0 });
    const { total, records } = await log.read('2026-10');
    assert.deepEqual([total, records.map((record) => record.tool)], [2, ['create_entry', 'crear_usuario']]);

    // A server starting after the crash: it loads, says what it found, and the next record chains from the last readable one;
    // from then on the cut line is no longer the last one, and the chain holds.
    const restarted = new AuditLog(root);
    await restarted.load();
    assert.deepEqual(restarted.problems(), [`auditoría: la cadena está rota en 2026-10.jsonl:3 (${lastLine})`]);
    assert.deepEqual(restarted.warnings(), ['auditoría: 2026-10.jsonl:3 es una línea cortada o ilegible; la cadena sigue desde la última legible']);
    await restarted.record(event('update_entry'), at);
    assert.deepEqual(restarted.problems(), [], 'el próximo registro la deja en el medio');
    const appended = JSON.parse((await readFile(file, 'utf8')).trimEnd().split('\n').at(-1)!) as { prev: string; tool: string };
    assert.deepEqual([appended.tool, appended.prev], ['update_entry', lastGood.hash]);
    assert.deepEqual(await restarted.verify(), { ok: true, records: 3, saltadas: ['2026-10.jsonl:3'], anclas: 0 });

    // The usual shape of a crash: the cut line has no newline. The next record must not stick to it.
    await writeFile(file, `${intact}{"ts":"2026-10-30T12:00:02.000Z","user":"jef`);
    const again = new AuditLog(root);
    await again.load();
    await again.record(event('propose_change'), at);
    assert.deepEqual(await again.verify(), { ok: true, records: 3, saltadas: ['2026-10.jsonl:3'], anclas: 0 });
    assert.equal((await again.read('2026-10')).records[0]?.tool, 'propose_change');

    await writeFile(file, `42\n${intact}`);
    assert.deepEqual(
      await log.verify(),
      { ok: true, records: 2, saltadas: ['2026-10.jsonl:1'], anclas: 0 },
      'un valor JSON que no es un objeto tampoco es un registro',
    );
    assert.equal((await log.read('2026-10')).total, 2, 'ni se muestra como uno');
    await writeFile(file, `${intact}{"ts":"x","hash":"no-es-una-huella"}\n`);
    assert.deepEqual((await log.verify()).saltadas, ['2026-10.jsonl:3'], 'un objeto sin huella válida tampoco ancla la cadena');
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('con un archivo de mes que solo tiene una línea cortada, o está vacío, la cadena sigue desde el mes anterior', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-'));
  try {
    const log = new AuditLog(root);
    await log.load();
    const event = (tool: string) => ({ user: 'jefa', role: 'admin', authenticated: true, tool, ids: [], result: 'ok' as const });
    await log.record(event('crear_usuario'), new Date('2026-10-30T12:00:00.000Z'));
    const dir = path.join(root, 'auditoria');
    await writeFile(path.join(dir, '2026-11.jsonl'), '{"ts":"2026-11-01T08:00:00.000Z","user":"jef\n');

    const november = new AuditLog(root);
    await november.load();
    await november.record(event('create_entry'), new Date('2026-11-02T09:00:00.000Z'));
    assert.deepEqual(await november.verify(), { ok: true, records: 2, saltadas: ['2026-11.jsonl:1'], anclas: 0 });

    await writeFile(path.join(dir, '2026-12.jsonl'), '');
    const december = new AuditLog(root);
    await december.load();
    await december.record(event('update_entry'), new Date('2026-12-01T09:00:00.000Z'));
    assert.deepEqual(await december.verify(), { ok: true, records: 3, saltadas: ['2026-11.jsonl:1'], anclas: 0 });
    assert.deepEqual(await december.months(), ['2026-12', '2026-11', '2026-10']);
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('si una escritura en la auditoría falla, falla solo esa: las siguientes se registran y la cadena sigue íntegra', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-'));
  try {
    const log = new AuditLog(root);
    await log.load();
    const at = new Date('2026-10-30T12:00:00.000Z');
    const event = (tool: string) => ({ user: 'jefa', role: 'admin', authenticated: true, tool, ids: [], result: 'ok' as const });
    await log.record(event('crear_usuario'), at);
    const file = path.join(root, 'auditoria', '2026-10.jsonl');
    const saved = await readFile(file, 'utf8');

    // For a moment the monthly file cannot be written (here it is a folder), as when another program holds it.
    await rm(file);
    await mkdir(file);
    await assert.rejects(log.record(event('renovar_token'), at));
    await rm(file, { recursive: true });
    await writeFile(file, saved);

    await log.record(event('revocar_usuario'), at);
    assert.deepEqual(await log.verify(), { ok: true, records: 2, saltadas: [], anclas: 0 });
    const { records } = await log.read('2026-10');
    assert.deepEqual(
      records.map((record) => record.tool),
      ['revocar_usuario', 'crear_usuario'],
    );
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('el servidor y la CLI escriben la misma auditoría sin romper la cadena', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-'));
  try {
    const server = new AuditLog(root);
    const cli = new AuditLog(root);
    await server.load();
    await cli.load();
    const event = (tool: string) => ({ user: 'admin', role: 'admin', authenticated: true, tool, ids: [], result: 'ok' as const });
    await server.record(event('search_knowledge'));
    await cli.record(event('crear_proyecto'));
    await server.record(event('create_entry'));
    assert.deepEqual(await new AuditLog(root).verify(), { ok: true, records: 3, saltadas: [], anclas: 0 });
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('el contexto de solicitud se comparte con las llamadas anidadas y no se filtra fuera', async () => {
  assert.equal(currentRequestId(), undefined);
  const seen = await withRequest({ client: 'cli' }, async (outer) => {
    const inner = await withRequest({ client: 'otro' }, async (nested) => nested);
    return { outer, inner, insideId: currentRequestId() };
  });
  assert.equal(seen.inner.requestId, seen.outer.requestId, 'una operación anidada hereda el id');
  assert.equal(seen.inner.client, 'cli', 'y el canal de la solicitud externa');
  assert.equal(seen.insideId, seen.outer.requestId);
  assert.equal(currentRequestId(), undefined, 'fuera del contexto no hay id');
  const first = await withRequest({}, async (request) => request.requestId);
  const second = await withRequest({}, async (request) => request.requestId);
  assert.notEqual(first, second, 'cada solicitud recibe su propio id');
});

test('la línea de auditoría y el commit de una operación llevan el mismo request_id', async () => {
  const fx = await createFixture();
  try {
    const dev = actor('dev1', 'contribuidor');
    const created = await fx.service.create({ ...dev, client: 'http' }, { project: 'ERP', tipo: 'conocimiento', titulo: 'Reintentos del servicio SOAP' });
    const line = await lastAuditLine(fx.config.configDir);
    assert.equal(line['tool'], 'create_entry');
    assert.equal(line['client'], 'http');
    assert.equal(line['commit'], created.commit);
    assert.match(String(line['request_id']), /^[0-9a-f-]{36}$/);
    assert.equal(await headTrailer(fx.config.vaultDir, 'KB-Request-Id'), line['request_id']);

    // Manual edits are committed by the scheduler, and that commit carries the id of its audit line too.
    const project = await fx.service.get(dev, { id: 'PRY-ERP' });
    await appendFile(path.join(fx.config.vaultDir, ...project.ruta.split('/')), '\nEditado en Obsidian.\n', 'utf8');
    await fx.service.syncManualChanges();
    const manual = await lastAuditLine(fx.config.configDir);
    assert.equal(manual['tool'], 'edicion_manual');
    assert.equal(manual['client'], 'scheduler');
    assert.equal(await headTrailer(fx.config.vaultDir, 'KB-Request-Id'), manual['request_id']);

    assert.equal((await fx.audit.verify()).ok, true);
  } finally {
    await fx.cleanup();
  }
});

test('head() es la huella del último registro legible en disco, y el valor génesis mientras no hay ninguno', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-head-'));
  try {
    const log = new AuditLog(root);
    await log.load();
    assert.equal(await log.head(), '0'.repeat(64));
    await log.record({ user: 'ana', role: 'admin', authenticated: true, tool: 'crear_usuario', ids: ['USR-ana'], result: 'ok' });
    await log.record({ user: 'ana', role: 'admin', authenticated: true, tool: 'create_entry', ids: ['MOD-ERP-CXC'], result: 'ok' });
    const [file] = (await readdir(path.join(root, 'auditoria'))).sort();
    const lines = (await readFile(path.join(root, 'auditoria', file!), 'utf8')).trimEnd().split('\n');
    const last = JSON.parse(lines.at(-1)!) as { hash: string };
    assert.equal(await log.head(), last.hash);
    await appendFile(path.join(root, 'auditoria', file!), '{"user":"ana","tool":"cor', 'utf8');
    assert.equal(await log.head(), last.hash, 'una línea cortada no mueve la cabeza');
    assert.equal(await new AuditLog(root).head(), last.hash, 'otro proceso lee la misma cabeza');
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('read() filtra también por canal y por referencia, por su valor exacto', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-filtros-'));
  try {
    const log = new AuditLog(root);
    await log.load();
    const at = new Date('2026-10-15T12:00:00.000Z');
    const request = '5f0c2a1e-0000-4000-8000-000000000001';
    const event = (tool: string, client: string, request_id: string) => ({
      user: 'jefa',
      role: 'admin',
      authenticated: true,
      client,
      request_id,
      tool,
      ids: [],
      result: 'ok' as const,
    });
    await log.record(event('sincronizar', 'panel', request), at);
    await log.record(event('edicion_manual', 'scheduler', request), at);
    await log.record(event('create_entry', 'http', '5f0c2a1e-0000-4000-8000-000000000002'), at);

    const byRequest = await log.read('2026-10', { request_id: request });
    assert.deepEqual([byRequest.total, byRequest.records.map((record) => record.tool)], [2, ['edicion_manual', 'sincronizar']]);
    assert.deepEqual(
      (await log.read('2026-10', { client: 'panel' })).records.map((record) => record.tool),
      ['sincronizar'],
    );
    assert.equal((await log.read('2026-10', { request_id: request.slice(0, 8) })).total, 0, 'una parte de la referencia no alcanza');
    assert.equal((await log.read('2026-10', { client: 'pan' })).total, 0);
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('una referencia se busca en todos los meses; la exportación da las líneas del archivo, de la más antigua a la más nueva, y queda registrada', async () => {
  const fx = await createFixture();
  try {
    const request = '5f0c2a1e-0000-4000-8000-0000000000aa';
    const event = (tool: string, client: string, request_id: string) => ({
      user: 'jefa',
      role: 'admin',
      authenticated: true,
      client,
      request_id,
      tool,
      ids: [],
      result: 'ok' as const,
    });
    await fx.audit.record(event('sincronizar', 'panel', request), new Date('2026-09-30T23:59:59.000Z'));
    await fx.audit.record(event('edicion_manual', 'scheduler', request), new Date('2026-10-01T00:00:01.000Z'));
    await fx.audit.record(event('create_entry', 'http', '5f0c2a1e-0000-4000-8000-0000000000bb'), new Date('2026-10-01T00:00:02.000Z'));

    const found = await fx.service.auditEvents(ADMIN, { request_id: request, limit: 10 });
    assert.deepEqual([found.total, found.registros.map((record) => record.tool), found.meses], [2, ['edicion_manual', 'sincronizar'], ['2026-10', '2026-09']]);
    const firstPage = await fx.service.auditEvents(ADMIN, { request_id: request, limit: 1 });
    assert.deepEqual([firstPage.registros.map((record) => record.tool), firstPage.next_cursor], [['edicion_manual'], '1']);
    const secondPage = await fx.service.auditEvents(ADMIN, { request_id: request, limit: 1, cursor: '1' });
    assert.deepEqual([secondPage.registros.map((record) => record.tool), secondPage.next_cursor], [['sincronizar'], undefined]);
    assert.equal((await fx.service.auditEvents(ADMIN, { month: '2026-10', request_id: request, limit: 10 })).total, 1, 'con el mes, solo en ese mes');
    await assert.rejects(fx.service.auditEvents(ADMIN, { limit: 10 }), {
      code: 'INVALID_ARGUMENT',
      message: 'Indique el mes, la referencia, la entrada o las fechas',
    });

    const file = (await readFile(path.join(fx.config.configDir, 'auditoria', '2026-10.jsonl'), 'utf8')).split('\n').filter(Boolean);
    const whole = await fx.service.auditExport(ADMIN, { month: '2026-10' });
    assert.deepEqual([whole.archivo, whole.lineas], ['auditoria-2026-10.jsonl', file], 'sin filtros, las mismas líneas y en el mismo orden que el archivo');
    const filtered = await fx.service.auditExport(ADMIN, { month: '2026-10', client: 'scheduler' });
    assert.deepEqual([filtered.archivo, filtered.lineas], ['auditoria-2026-10-filtrada.jsonl', [file[0]]]);
    const ofRequest = await fx.service.auditExport(ADMIN, { request_id: request });
    assert.equal(ofRequest.archivo, `auditoria-${request}.jsonl`);
    assert.deepEqual(
      ofRequest.lineas.map((line) => (JSON.parse(line) as { tool: string }).tool),
      ['sincronizar', 'edicion_manual'],
      'de la más antigua a la más nueva',
    );
    const exported = await lastAuditLine(fx.config.configDir);
    assert.deepEqual([exported['tool'], exported['result']], ['exportar_auditoria', 'ok'], 'una exportación se registra siempre');

    await assert.rejects(fx.service.auditExport(actor('rev1', 'revisor'), { month: '2026-10' }), { code: 'FORBIDDEN' });
    await assert.rejects(fx.service.auditExport(ADMIN, { month: '2026-13' }), { code: 'INVALID_ARGUMENT' });
  } finally {
    await fx.cleanup();
  }
});

// ---------------------------------------------------------------- the chain with the key and its anchors (SC-2026-032)

const ALTERED = 'un registro alterado o borrado';
const keyedEvent = (tool: string, ids: string[] = []) => ({ user: 'jefa', role: 'admin', authenticated: true, tool, ids, result: 'ok' as const });

/** A trail with the server's key next to it, as `kb serve` leaves the configuration folder. */
async function keyedLog(root: string): Promise<AuditLog> {
  await SecretBox.open(root);
  const log = new AuditLog(root);
  await log.load();
  return log;
}

async function recordsOf(file: string): Promise<Array<Record<string, unknown>>> {
  return (await readFile(file, 'utf8'))
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as Record<string, unknown>);
}

/**
 * What someone with the files and without the key can do: change records from `from` on and make again, with
 * SHA-256, the hash of each and the `prev` of the next, so every link matches. `keepMark` keeps the key's mark.
 */
function remade(records: Array<Record<string, unknown>>, from: number, change: (record: Record<string, unknown>) => void, keepMark: boolean): string {
  let prev = from === 0 ? '0'.repeat(64) : String(records[from - 1]!['hash']);
  const out = records.map((record, index) => {
    if (index < from) return record;
    const { prev: _prev, hash: _hash, v, ...entry } = record;
    const body = { ...entry, ...(keepMark && v !== undefined ? { v } : {}) };
    change(body);
    const hash = createHash('sha256').update(prev).update(JSON.stringify(body)).digest('hex');
    const line = { ...body, prev, hash };
    prev = hash;
    return line;
  });
  return `${out.map((record) => JSON.stringify(record)).join('\n')}\n`;
}

test('con la clave del servidor, cambiar un registro y rehacer los SHA-256 que le siguen se detecta: con la marca de la clave no coincide, sin ella rige la clave desde antes, y la cadena entera rehecha no coincide con su ancla (SC-2026-032)', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-clave-'));
  try {
    const log = await keyedLog(root);
    const at = new Date('2026-10-30T12:00:00.000Z');
    for (const tool of ['crear_usuario', 'create_entry', 'update_entry', 'propose_change']) await log.record(keyedEvent(tool), at);
    const file = path.join(root, 'auditoria', '2026-10.jsonl');
    const intact = await readFile(file, 'utf8');
    const records = await recordsOf(file);
    assert.ok(
      records.every((record) => record['v'] === 2),
      'cada registro nuevo lleva la marca de la clave',
    );
    assert.deepEqual(await log.verify(), { ok: true, records: 4, saltadas: [], con_clave_desde: '2026-10.jsonl:1', anclas: 0 });
    const someoneElse = (record: Record<string, unknown>) => {
      if (record['tool'] === 'create_entry') record['user'] = 'otra';
    };

    await writeFile(file, remade(records, 1, someoneElse, true));
    assert.deepEqual(await log.verify(), {
      ok: false,
      records: 1,
      brokenAt: '2026-10.jsonl:2',
      motivo: ALTERED,
      saltadas: [],
      con_clave_desde: '2026-10.jsonl:1',
      anclas: 0,
    });

    await writeFile(file, remade(records, 1, someoneElse, false));
    const downgraded = await log.verify();
    assert.deepEqual([downgraded.ok, downgraded.brokenAt, downgraded.motivo], [false, '2026-10.jsonl:2', 'un registro sin clave después de que rige la clave']);

    // Remade from the first record, without the key's mark, the chain looks like one of before the key: the anchor says otherwise.
    await writeFile(file, intact);
    const anchor = await log.anchor(new Date('2026-10-30T18:00:00.000Z'));
    assert.deepEqual([anchor?.fecha, anchor?.registros, anchor?.cabeza], ['2026-10-30', 4, records[3]!['hash']]);
    await writeFile(file, remade(records, 0, someoneElse, false));
    const remadeWhole = await log.verify();
    assert.deepEqual([remadeWhole.ok, remadeWhole.brokenAt, remadeWhole.anclas], [false, '2026-10.jsonl:4', 1]);
    assert.match(remadeWhole.motivo ?? '', /no coincide con el ancla del 2026-10-30/);
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('cortar los últimos 10 registros después de un ancla se detecta; un ancla por día, que no se lee como un mes; un ancla alterada o sin la clave rompe la cadena (SC-2026-032)', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-anclas-'));
  try {
    const log = await keyedLog(root);
    const at = new Date('2026-10-30T12:00:00.000Z');
    for (let index = 0; index < 15; index++) await log.record(keyedEvent('search_knowledge', [`FIX-ERP-2026103${index % 10}-AAAA`]), at);
    const day = new Date('2026-10-30T20:00:00.000Z');
    const first = await log.anchor(day);
    assert.equal(first?.registros, 15);
    assert.equal(await log.anchor(day), undefined, 'una sola por día');
    const file = path.join(root, 'auditoria', '2026-10.jsonl');
    const records = await recordsOf(file);
    assert.deepEqual(await log.months(), ['2026-10'], 'el archivo de anclas no es un mes');
    assert.equal(await log.head(), records.at(-1)!['hash'], 'ni la cabeza de la cadena');
    assert.deepEqual(await log.verify(), { ok: true, records: 15, saltadas: [], con_clave_desde: '2026-10.jsonl:1', anclas: 1 });
    await log.record(keyedEvent('create_entry'), at);
    assert.equal((await recordsOf(file)).length, 16, 'el registro siguiente va al mes, no a las anclas');

    const intact = await readFile(file, 'utf8');
    await writeFile(file, `${intact.trimEnd().split('\n').slice(0, 5).join('\n')}\n`);
    const cut = await log.verify();
    assert.deepEqual([cut.ok, cut.brokenAt, cut.records], [false, '2026-10.jsonl:5', 5]);
    assert.match(cut.motivo ?? '', /el ancla del \d{4}-\d{2}-\d{2} cuenta 15 registros y la auditoría tiene 5: le cortaron el final/);
    await writeFile(file, intact);

    assert.ok(await log.anchor(new Date('2026-10-31T20:00:00.000Z')), 'otro día, otra');
    assert.equal((await log.verify()).anclas, 2);
    const anchors = path.join(root, 'auditoria', 'anclas.jsonl');
    const saved = await readFile(anchors, 'utf8');
    await writeFile(anchors, saved.replace('"registros":15', '"registros":3'));
    const forged = await log.verify();
    assert.deepEqual([forged.ok, forged.brokenAt, forged.motivo], [false, 'anclas.jsonl:1', 'un ancla alterada']);
    await writeFile(anchors, saved);

    // Without `clave.key` nothing signed can be checked: neither the records nor the anchors.
    await rm(path.join(root, KEY_FILE));
    const keyless = await new AuditLog(root).verify();
    assert.deepEqual([keyless.ok, keyless.motivo], [false, 'hay anclas y falta la clave del servidor (clave.key) para comprobarlas']);
    await rm(anchors);
    const unsigned = await new AuditLog(root).verify();
    assert.deepEqual(
      [unsigned.ok, unsigned.brokenAt, unsigned.motivo],
      [false, '2026-10.jsonl:1', 'un registro con clave y falta la clave del servidor (clave.key) para comprobarlo'],
    );
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('los registros de antes de la clave siguen pasando y la comprobación dice desde cuál rige; sin la clave no hay anclas (SC-2026-032)', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-antes-'));
  try {
    const before = new AuditLog(root);
    await before.load();
    const at = new Date('2026-10-30T12:00:00.000Z');
    for (const tool of ['crear_usuario', 'create_entry']) await before.record(keyedEvent(tool), at);
    assert.equal(await before.anchor(at), undefined, 'sin la clave no se ancla');
    assert.deepEqual(await before.verify(), { ok: true, records: 2, saltadas: [], anclas: 0 });

    const after = await keyedLog(root);
    for (const tool of ['update_entry', 'propose_change']) await after.record(keyedEvent(tool), new Date('2026-11-02T09:00:00.000Z'));
    const records = [...(await recordsOf(path.join(root, 'auditoria', '2026-10.jsonl'))), ...(await recordsOf(path.join(root, 'auditoria', '2026-11.jsonl')))];
    assert.deepEqual(
      records.map((record) => record['v']),
      [undefined, undefined, 2, 2],
    );
    assert.deepEqual(await after.verify(), { ok: true, records: 4, saltadas: [], con_clave_desde: '2026-11.jsonl:1', anclas: 0 });
    assert.deepEqual(await new AuditLog(root).verify(), await after.verify(), 'otro proceso con la misma carpeta, la misma respuesta');
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('read() filtra por entrada, por dirección (también vista por IPv6) y por días locales (SC-2026-032)', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-filtros-032-'));
  try {
    const log = new AuditLog(root);
    await log.load();
    const record = (tool: string, ids: string[], address: string | undefined, at: Date) =>
      log.record({ ...keyedEvent(tool, ids), ...(address ? { address } : {}) }, at);
    // Noon UTC: the same local day in any time zone of the Americas or Europe.
    await record('create_entry', ['FIX-ERP-20261010-AAAA'], '::ffff:10.0.0.5', new Date('2026-10-10T12:00:00.000Z'));
    await record('update_entry', ['FIX-ERP-20261010-AAAA', 'PRY-ERP'], '10.0.0.6', new Date('2026-10-20T12:00:00.000Z'));
    await record('search_knowledge', [], undefined, new Date('2026-10-25T12:00:00.000Z'));
    const tools = async (filter: Parameters<AuditLog['read']>[1]) => (await log.read('2026-10', filter)).records.map((line) => line.tool);
    assert.deepEqual(await tools({ entry: 'FIX-ERP-20261010-AAAA' }), ['update_entry', 'create_entry']);
    assert.deepEqual(await tools({ entry: 'PRY-ERP' }), ['update_entry']);
    assert.deepEqual(await tools({ entry: 'FIX-ERP' }), [], 'una parte del ID no alcanza');
    assert.deepEqual(await tools({ address: '10.0.0.5' }), ['create_entry'], 'la dirección IPv4 vista por IPv6 es la misma');
    assert.deepEqual(await tools({ address: '::FFFF:10.0.0.6' }), ['update_entry']);
    assert.deepEqual(await tools({ from: '2026-10-15' }), ['search_knowledge', 'update_entry']);
    assert.deepEqual(await tools({ to: '2026-10-20' }), ['update_entry', 'create_entry'], 'los dos días incluidos');
    assert.deepEqual(await tools({ from: '2026-10-11', to: '2026-10-24' }), ['update_entry']);
    assert.deepEqual(await tools({ from: '2026-10-25' }), ['search_knowledge'], 'el día de «desde» incluido');
    assert.equal(localDay(new Date(2026, 0, 5, 23, 30)), '2026-01-05', 'el día local, no el UTC');
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('la búsqueda por entrada y por días recorre los meses que pueden tenerlos, y la exportación en CSV da una fila por registro sin fórmulas (SC-2026-032)', async () => {
  const fx = await createFixture();
  try {
    const log = new AuditLog(fx.config.configDir);
    await log.load();
    const write = (tool: string, ids: string[], at: string) =>
      log.record({ ...keyedEvent(tool, ids), ...(tool === 'update_entry' ? { code: '=HIPERVINCULO("x")' } : {}) }, new Date(at));
    await write('create_entry', ['DEC-ERP-20260910-BBBB'], '2026-09-10T12:00:00.000Z');
    await write('search_knowledge', [], '2026-10-01T12:00:00.000Z');
    await write('update_entry', ['DEC-ERP-20260910-BBBB'], '2026-11-03T12:00:00.000Z');
    const byEntry = await fx.service.auditEvents(ADMIN, { entry: 'DEC-ERP-20260910-BBBB', limit: 10 });
    assert.deepEqual([byEntry.total, byEntry.meses], [2, ['2026-11', '2026-09']]);
    const october = await fx.service.auditEvents(ADMIN, { from: '2026-10-01', to: '2026-10-31', limit: 10 });
    assert.deepEqual([october.registros.map((line) => line.tool), october.meses], [['search_knowledge'], ['2026-10']]);
    // A record near midnight: its file is that of its UTC month, its day the local one, and the search finds it either way.
    const lateNight = new Date('2026-12-01T03:00:00.000Z');
    await write('create_entry', ['FIX-ERP-20261130-CCCC'], lateNight.toISOString());
    const day = localDay(lateNight);
    const ofThatDay = await fx.service.auditEvents(ADMIN, { from: day, to: day, limit: 10 });
    assert.deepEqual(
      ofThatDay.registros.map((line) => line.ids[0]),
      ['FIX-ERP-20261130-CCCC'],
      `el ${day}, en el archivo de 2026-12`,
    );
    await assert.rejects(fx.service.auditEvents(ADMIN, { from: '2026-10-32', limit: 10 }), { code: 'INVALID_ARGUMENT' });
    await assert.rejects(fx.service.auditEvents(ADMIN, { from: '2026-11-01', to: '2026-10-01', limit: 10 }), { code: 'INVALID_ARGUMENT' });

    const csv = await fx.service.auditExport(ADMIN, { entry: 'DEC-ERP-20260910-BBBB', format: 'csv' });
    assert.equal(csv.archivo, 'auditoria-DEC-ERP-20260910-BBBB.csv');
    assert.equal(csv.lineas.length, 3, 'la fila de los títulos y una por registro');
    assert.match(csv.lineas[1]!, /^2026-09-10T12:00:00\.000Z,jefa,admin,,,create_entry,Creó una entrada,DEC-ERP-20260910-BBBB,ok,/);
    assert.ok(csv.lineas[2]!.includes(`"'=HIPERVINCULO(""x"")"`), 'una celda que una planilla correría empieza con un apóstrofo, y sus comillas se duplican');
    assert.equal(csvCell('a,b'), '"a,b"');
    assert.equal(csvCell('+1'), "'+1");
    assert.equal(csvCell(undefined), '');
  } finally {
    await fx.cleanup();
  }
});
