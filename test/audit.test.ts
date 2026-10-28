import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { AuditLog } from '../src/access/audit.ts';

test('el servidor y la CLI escriben la misma auditoría sin romper la cadena', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-'));
  try {
    const server = new AuditLog(root);
    const cli = new AuditLog(root);
    await server.load();
    await cli.load();
    const event = (tool: string) => ({ user: 'admin', role: 'admin', authenticated: true, tool, ids: [], result: 'ok' as const });
    await server.record(event('search_knowledge'));
    await cli.record(event('importar_codigo'));
    await server.record(event('create_entry'));
    assert.deepEqual(await new AuditLog(root).verify(), { ok: true, records: 3 });
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});
