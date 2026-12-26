import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { AuditLog, type AuditEvent } from '../src/access/audit.ts';
import { actor, ADMIN, createFixture, type Fixture } from './helpers.ts';

/** What the administration panel reads and asks for: documents, proposals, vault status, sync, reload and the audit trail. */

const run = promisify(execFile);
let fx: Fixture;
const dev = actor('dev1', 'contribuidor', ['ERP']);
const outsider = actor('otro', 'contribuidor', ['ASM']);
const reviewer = actor('rev1', 'revisor');
const ids: Record<string, string> = {};

function pdf(text: string): Buffer {
  return Buffer.from(`%PDF-1.7\n${text}\n%%EOF\n`);
}

async function auditLines(): Promise<Array<Record<string, unknown>>> {
  const dir = path.join(fx.config.configDir, 'auditoria');
  const files = (await readdir(dir)).filter((name) => name.endsWith('.jsonl')).sort();
  const texts = await Promise.all(files.map((file) => readFile(path.join(dir, file), 'utf8')));
  return texts
    .join('')
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as Record<string, unknown>);
}

before(async () => {
  fx = await createFixture();
  ids['module'] = (await fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Cuentas por Cobrar', campos: { codigo_modulo: 'CXC' } })).id;
  for (const [key, fileName, modulo] of [
    ['manual', 'Manual de usuario.pdf', undefined],
    ['plan', 'Plan de pruebas.pdf', undefined],
    ['cxc', 'Manual de cobranza.pdf', ids['module']],
  ] as const) {
    ids[key] = (await fx.service.registerDocument(ADMIN, { project: 'ERP', ...(modulo ? { modulo } : {}), fileName, bytes: pdf(fileName) })).id;
  }
  ids['glossary'] = (await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Glosario de cobranza' })).id;
  ids['pending'] = (
    await fx.service.propose(dev, {
      id: ids['glossary'],
      tipo_cambio: 'renombrar',
      nuevo_titulo: 'Glosario de los módulos de cobranza',
      motivo: 'Unificar los nombres de los módulos de cobranza',
    })
  ).id;
  ids['approved'] = (
    await fx.service.propose(dev, {
      id: ids['glossary'],
      tipo_cambio: 'renombrar',
      nuevo_titulo: 'Glosario de cobranza y cartera',
      motivo: 'Agregar el glosario de cobranza',
    })
  ).id;
  await fx.service.review(reviewer, { id: ids['approved']!, decision: 'aprobar', comentario: 'De acuerdo.' });
});

after(async () => {
  await fx.cleanup();
});

test('los documentos se listan por proyecto o por módulo, paginados, y solo los del proyecto permitido', async () => {
  const all = await fx.service.listDocuments(dev, { project: 'erp', limit: 2 });
  assert.equal(all.total, 3);
  assert.equal(all.documentos.length, 2);
  assert.equal(all.next_cursor, '2');
  const first = all.documentos[0]!;
  assert.deepEqual([first.formato, first.version_documento, typeof first.tamano_bytes], ['pdf', '1', 'number']);
  assert.match(String(first.archivo), /^doc\/.+\.pdf$/);

  const ofModule = await fx.service.listDocuments(dev, { modulo: ids['module'], limit: 10 });
  assert.deepEqual(
    ofModule.documentos.map((document) => document.id),
    [ids['cxc']],
  );
  assert.equal((await fx.service.listDocuments(outsider, { limit: 10 })).total, 0);
  await assert.rejects(fx.service.listDocuments(outsider, { project: 'ERP', limit: 10 }), { code: 'FORBIDDEN' });
});

test('el administrador descarga el original de un documento, auditado; si el archivo cambió, integro es false', async () => {
  const download = await fx.service.readDocument(ADMIN, { id: ids['manual']! });
  assert.deepEqual(Buffer.from(download.bytes), pdf('Manual de usuario.pdf'));
  assert.deepEqual([download.archivo, download.formato, download.integro], ['Manual de usuario.pdf', 'pdf', true]);
  const line = (await auditLines()).at(-1)!;
  assert.deepEqual([line['tool'], line['ids'], line['result']], ['descargar_documento', [ids['manual']], 'ok']);

  const { ruta } = await fx.service.get(ADMIN, { id: ids['plan']! });
  // The DOC note lives in doc/, next to its file.
  const file = path.join(fx.config.vaultDir, ...path.posix.dirname(ruta).split('/'), 'Plan de pruebas.pdf');
  await writeFile(file, pdf('alterado'));
  assert.equal((await fx.service.readDocument(ADMIN, { id: ids['plan']! })).integro, false);

  // Whoever reads the project downloads its documents (SC-2026-053).
  assert.equal((await fx.service.readDocument(dev, { id: ids['manual']! })).integro, true);
  await assert.rejects(fx.service.readDocument(ADMIN, { id: ids['module']! }), { code: 'INVALID_ARGUMENT' });
});

test('las propuestas se listan por estado', async () => {
  const pending = await fx.service.listProposals(reviewer, { estado: 'pendiente', limit: 10 });
  assert.deepEqual(
    pending.propuestas.map((proposal) => [proposal.id, proposal.estado_propuesta, proposal.tipo_cambio]),
    [[ids['pending'], 'pendiente', 'renombrar']],
  );
  assert.equal(pending.propuestas[0]!.solicitante, '[[USR-dev1]]');
  const approved = await fx.service.listProposals(reviewer, { estado: 'aprobada', limit: 10 });
  assert.equal(approved.propuestas[0]!.revisado_por, '[[USR-rev1]]');
  assert.equal((await fx.service.listProposals(reviewer, { limit: 10 })).total, 2);
});

test('el estado para el administrador suma el trabajo pendiente, los cambios sin confirmar y cuándo arrancó', async () => {
  await assert.rejects(fx.service.vaultStatus(dev), { code: 'FORBIDDEN' });
  const report = await fx.service.vaultStatus(ADMIN);
  assert.equal(report.served_commit, await fx.git.head());
  assert.equal(report.entradas, (await fx.service.list(ADMIN, { limit: 200, incluir_inactivas: true })).total, 'cuenta todo, también lo resuelto o archivado');
  assert.equal(report.propuestas_pendientes, 1);
  assert.ok(report.pendientes_de_verificacion > 0);
  assert.equal(report.vault_dir, fx.config.vaultDir);
  assert.ok(report.iniciado && !Number.isNaN(Date.parse(report.iniciado)));
  assert.equal(report.cambios_sin_commit, 1, 'el PDF alterado en la prueba anterior');
});

test('sincronizar a pedido confirma las ediciones sin esperar la calma, y la auditoría dice quién lo pidió', async () => {
  await assert.rejects(fx.service.sync(dev), { code: 'FORBIDDEN' });
  const result = await fx.service.sync(ADMIN);
  assert.equal(result.confirmados.length, 1);
  assert.equal(result.commit, await fx.git.head());
  const [manual, requested] = (await auditLines()).slice(-2);
  assert.deepEqual([manual!['tool'], manual!['user'], requested!['tool'], requested!['user']], ['edicion_manual', 'servidor', 'sincronizar', 'admin']);
  assert.equal(manual!['request_id'], requested!['request_id']);
  assert.equal((await fx.service.vaultStatus(ADMIN)).cambios_sin_commit, 0);

  assert.deepEqual(await fx.service.sync(ADMIN), { confirmados: [], commit: undefined });
});

test('recargar el índice sirve un commit que otro proceso hizo, y queda en la auditoría', async () => {
  const { ruta } = await fx.service.get(ADMIN, { id: ids['module']! });
  const file = path.join(fx.config.vaultDir, ...ruta.split('/'));
  await writeFile(file, (await readFile(file, 'utf8')).replace('titulo: Cuentas por Cobrar', 'titulo: Cartera y cobranza'));
  await run('git', ['-c', 'user.name=Otro proceso', '-c', 'user.email=otro@test.local', 'commit', '-qam', 'cambio externo'], {
    cwd: fx.config.vaultDir,
    windowsHide: true,
  });
  assert.equal((await fx.service.get(ADMIN, { id: ids['module']! })).frontmatter['titulo'], 'Cuentas por Cobrar', 'el índice todavía no lo vio');

  await assert.rejects(fx.service.reloadIndex(dev), { code: 'FORBIDDEN' });
  const status = await fx.service.reloadIndex(ADMIN);
  assert.equal(status.served_commit, await fx.git.head());
  assert.equal((await fx.service.get(ADMIN, { id: ids['module']! })).frontmatter['titulo'], 'Cartera y cobranza');
  assert.equal((await auditLines()).at(-1)!['tool'], 'recargar_indice');
});

test('la auditoría se lee por mes, de lo más reciente a lo más viejo, con filtros y páginas', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-audit-read-'));
  try {
    const log = new AuditLog(root);
    await log.load();
    const event = (user: string, tool: string, result: 'ok' | 'error' = 'ok'): AuditEvent => ({
      user,
      role: 'admin',
      authenticated: true,
      tool,
      ids: [],
      result,
    });
    await log.record(event('ana', 'create_entry'), new Date('2026-09-30T10:00:00Z'));
    await log.record(event('ana', 'create_entry'), new Date('2026-10-01T10:00:00Z'));
    await log.record(event('beto', 'update_entry', 'error'), new Date('2026-10-02T10:00:00Z'));
    await log.record(event('ana', 'update_entry'), new Date('2026-10-03T10:00:00Z'));

    assert.deepEqual(await log.months(), ['2026-10', '2026-09']);
    const october = await log.read('2026-10');
    assert.deepEqual(
      october.records.map((record) => record.ts.slice(0, 10)),
      ['2026-10-03', '2026-10-02', '2026-10-01'],
    );
    assert.equal((await log.read('2026-10', { user: 'ana' })).total, 2);
    assert.equal((await log.read('2026-10', { tool: 'update_entry', result: 'error' })).records[0]?.user, 'beto');
    assert.deepEqual(
      (await log.read('2026-10', { offset: 1, limit: 1 })).records.map((record) => record.ts.slice(0, 10)),
      ['2026-10-02'],
    );
    assert.deepEqual(await log.read('2026-08'), { total: 0, records: [] });
    await assert.rejects(log.read('../config'), /Mes inválido/);
    assert.deepEqual(await log.verify(), { ok: true, records: 4, saltadas: [], anclas: 0 });
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('solo el administrador lee y verifica la auditoría; un mes mal escrito es INVALID_ARGUMENT', async () => {
  const month = new Date().toISOString().slice(0, 7);
  await assert.rejects(fx.service.auditEvents(dev, { month, limit: 10 }), { code: 'FORBIDDEN' });
  await assert.rejects(fx.service.verifyAudit(reviewer), { code: 'FORBIDDEN' });
  for (const wrong of ['2026-13', '26-10', '../config']) {
    await assert.rejects(fx.service.auditEvents(ADMIN, { month: wrong, limit: 10 }), { code: 'INVALID_ARGUMENT' }, wrong);
  }

  assert.ok((await fx.service.auditMonths(ADMIN)).includes(month));
  const first = await fx.service.auditEvents(ADMIN, { month, limit: 2 });
  assert.equal(first.registros.length, 2);
  assert.equal(first.next_cursor, '2');
  const second = await fx.service.auditEvents(ADMIN, { month, limit: 2, cursor: first.next_cursor });
  assert.notEqual(second.registros[0]?.hash, first.registros[0]?.hash);
  assert.ok(first.registros[0]!.ts >= second.registros[0]!.ts, 'lo más reciente primero');
  assert.equal((await fx.service.verifyAudit(ADMIN)).ok, true);
});
