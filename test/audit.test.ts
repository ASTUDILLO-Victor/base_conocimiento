import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { appendFile, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { AuditLog } from '../src/access/audit.ts';
import { currentRequestId, withRequest } from '../src/service/request-context.ts';
import { actor, createFixture } from './helpers.ts';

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
    assert.deepEqual(await log.verify(), { ok: true, records: 3 });

    await writeFile(file, `${[lines[0], lines[1]!.replace('"user":"jefa"', '"user":"otra"'), lines[2]].join('\n')}\n`);
    assert.deepEqual(await log.verify(), { ok: false, records: 1, brokenAt: `${name}:2` });

    await writeFile(file, `${[lines[0], lines[2]].join('\n')}\n`);
    assert.deepEqual(await log.verify(), { ok: false, records: 1, brokenAt: `${name}:2` });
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
    assert.deepEqual(await new AuditLog(root).verify(), { ok: true, records: 3 });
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
