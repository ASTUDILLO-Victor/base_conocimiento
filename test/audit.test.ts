import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { appendFile, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { AuditLog } from '../src/access/audit.ts';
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
    assert.deepEqual(await log.verify(), { ok: true, records: 3, saltadas: [] });

    await writeFile(file, `${[lines[0], lines[1]!.replace('"user":"jefa"', '"user":"otra"'), lines[2]].join('\n')}\n`);
    assert.deepEqual(await log.verify(), { ok: false, records: 1, brokenAt: `${name}:2`, saltadas: [] });

    await writeFile(file, `${[lines[0], lines[2]].join('\n')}\n`);
    assert.deepEqual(await log.verify(), { ok: false, records: 1, brokenAt: `${name}:2`, saltadas: [] });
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

test('una línea cortada por una caída no es un registro: se salta y se informa, la cadena sigue, y el servidor arranca y escribe después de ella', async () => {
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
    assert.deepEqual(await log.verify(), { ok: true, records: 2, saltadas: ['2026-10.jsonl:3'] });
    const { total, records } = await log.read('2026-10');
    assert.deepEqual([total, records.map((record) => record.tool)], [2, ['create_entry', 'crear_usuario']]);

    // A server starting after the crash: it loads, says what it found, and the next record chains from the last readable one.
    const restarted = new AuditLog(root);
    await restarted.load();
    assert.deepEqual(restarted.problems(), []);
    assert.deepEqual(restarted.warnings(), ['auditoría: 2026-10.jsonl:3 es una línea cortada o ilegible; la cadena sigue desde la última legible']);
    await restarted.record(event('update_entry'), at);
    const appended = JSON.parse((await readFile(file, 'utf8')).trimEnd().split('\n').at(-1)!) as { prev: string; tool: string };
    assert.deepEqual([appended.tool, appended.prev], ['update_entry', lastGood.hash]);
    assert.deepEqual(await restarted.verify(), { ok: true, records: 3, saltadas: ['2026-10.jsonl:3'] });

    // The usual shape of a crash: the cut line has no newline. The next record must not stick to it.
    await writeFile(file, `${intact}{"ts":"2026-10-30T12:00:02.000Z","user":"jef`);
    const again = new AuditLog(root);
    await again.load();
    await again.record(event('propose_change'), at);
    assert.deepEqual(await again.verify(), { ok: true, records: 3, saltadas: ['2026-10.jsonl:3'] });
    assert.equal((await again.read('2026-10')).records[0]?.tool, 'propose_change');

    await writeFile(file, `42\n${intact}`);
    assert.deepEqual(await log.verify(), { ok: true, records: 2, saltadas: ['2026-10.jsonl:1'] }, 'un valor JSON que no es un objeto tampoco es un registro');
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
    assert.deepEqual(await november.verify(), { ok: true, records: 2, saltadas: ['2026-11.jsonl:1'] });

    await writeFile(path.join(dir, '2026-12.jsonl'), '');
    const december = new AuditLog(root);
    await december.load();
    await december.record(event('update_entry'), new Date('2026-12-01T09:00:00.000Z'));
    assert.deepEqual(await december.verify(), { ok: true, records: 3, saltadas: ['2026-11.jsonl:1'] });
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
    assert.deepEqual(await log.verify(), { ok: true, records: 2, saltadas: [] });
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
    assert.deepEqual(await new AuditLog(root).verify(), { ok: true, records: 3, saltadas: [] });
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
    await assert.rejects(fx.service.auditEvents(ADMIN, { limit: 10 }), { code: 'INVALID_ARGUMENT', message: 'Indique el mes o la referencia' });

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
