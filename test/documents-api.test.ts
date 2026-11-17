import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { UserStore } from '../src/access/users.ts';
import { createHttpApp } from '../src/http/app.ts';
import { actor, createFixture, type Fixture } from './helpers.ts';

/** The documents API (ADR-019) on the MCP endpoint's listener: a developer's script brings their own token. */

let fx: Fixture;
let base: string;
let server: Server;
const tokens: Record<string, string> = {};
const ids: Record<string, string> = {};
const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
const PDF = (text: string) => Buffer.from(`%PDF-1.7\n${text}\n%%EOF\n`);

interface Answer {
  status: number;
  headers: Headers;
  // biome-ignore lint/suspicious/noExplicitAny: each test reads the answer of a different route.
  body: any;
}

async function call(method: string, url: string, options: { token?: string | null; bytes?: Buffer; type?: string } = {}): Promise<Answer> {
  const headers: Record<string, string> = {};
  const token = options.token === undefined ? tokens['dev'] : options.token;
  if (token) headers['authorization'] = `Bearer ${token}`;
  let body: Uint8Array<ArrayBuffer> | undefined;
  if (options.bytes) {
    headers['content-type'] = options.type ?? 'application/octet-stream';
    body = new Uint8Array(options.bytes);
  }
  const response = await fetch(`${base}${url}`, { method, headers, body });
  const json = response.headers.get('content-type')?.includes('application/json');
  return { status: response.status, headers: response.headers, body: json ? await response.json() : await response.text() };
}

async function auditLines(): Promise<Array<Record<string, unknown>>> {
  const dir = path.join(fx.config.configDir, 'auditoria');
  const files = (await readdir(dir)).filter((name) => name.endsWith('.jsonl')).sort();
  return (await Promise.all(files.map((file) => readFile(path.join(dir, file), 'utf8'))))
    .join('')
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as Record<string, unknown>);
}

before(async () => {
  fx = await createFixture();
  const users = new UserStore(fx.config.configDir);
  await users.load();
  tokens['dev'] = await users.create({ user: 'dev', name: 'Dev Uno', email: 'dev@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 });
  tokens['lector'] = await users.create({ user: 'lee', name: 'Lee Tora', email: 'lee@test.local', role: 'lector', projects: ['ERP'], validDays: 30 });
  tokens['otro'] = await users.create({ user: 'otro', name: 'Otro Equipo', email: 'otro@test.local', role: 'contribuidor', projects: ['ASM'], validDays: 30 });
  server = createHttpApp(fx.service, users, { ...fx.config, port: 8787 }).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await fx.cleanup();
});

test('un contribuidor sube un documento con su token desde el puerto del MCP; la auditoría lo atribuye al canal api', async () => {
  const query = new URLSearchParams({
    project: 'ERP',
    fileName: 'Manual de cobranza.pdf',
    resumen: 'Pasos de la cobranza mensual.',
    fecha_documento: '2026-11-01',
    repositorio: ERP_REPO,
  });
  const created = await call('POST', `/api/documents?${query}`, { bytes: PDF('cobranza') });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  assert.equal(created.body.ok, true);
  assert.ok(created.body.served_commit, 'trae el commit servido, como el MCP');
  assert.match(created.body.data.id, /^DOC-ERP-\d{8}-[0-9A-Z]{4}$/);
  assert.equal(created.body.data.archivo, 'Proyectos/muranov2-erp/doc/Manual de cobranza.pdf');
  ids['manual'] = created.body.data.id;

  const requestId = created.headers.get('x-request-id');
  assert.ok(requestId, 'la respuesta trae el id de la solicitud');
  const line = (await auditLines()).findLast((record) => record['tool'] === 'registrar_documento')!;
  assert.deepEqual([line['user'], line['client'], line['request_id'], line['ids']], ['dev', 'api', requestId, [ids['manual']]]);

  const listed = await call('GET', '/api/documents?project=ERP');
  assert.equal(listed.status, 200);
  assert.deepEqual(
    listed.body.data.documentos.map((document: { id: string }) => document.id),
    [ids['manual']],
  );
  // The other team lists only its own projects: nothing here.
  assert.equal((await call('GET', '/api/documents', { token: tokens['otro'] })).body.data.total, 0);
});

test('una versión nueva reemplaza el archivo; el mismo archivo otra vez es un duplicado', async () => {
  const duplicate = await call('POST', '/api/documents?project=ERP&fileName=Copia.pdf', { bytes: PDF('cobranza') });
  assert.deepEqual([duplicate.status, duplicate.body.error.code], [409, 'POSSIBLE_DUPLICATE']);

  const versioned = await call('POST', `/api/documents/${ids['manual']}/versions?fileName=Manual%20de%20cobranza%20v2.pdf&notas=Suma%20el%20cierre`, {
    bytes: PDF('cobranza v2'),
  });
  assert.equal(versioned.status, 200, JSON.stringify(versioned.body));
  assert.deepEqual([versioned.body.data.version, versioned.body.data.archivo], ['2', 'Proyectos/muranov2-erp/doc/Manual de cobranza v2.pdf']);
});

test('sin token, con un rol o un proyecto que no alcanzan, con un repositorio ajeno o con datos inválidos, la API responde como el panel', async () => {
  const anonymous = await call('POST', '/api/documents?project=ERP&fileName=Nadie.pdf', { token: null, bytes: PDF('nadie') });
  assert.equal(anonymous.status, 401);
  assert.match(anonymous.headers.get('www-authenticate') ?? '', /^Bearer/);

  const reader = await call('POST', '/api/documents?project=ERP&fileName=Lector.pdf', { token: tokens['lector'], bytes: PDF('lector') });
  assert.deepEqual([reader.status, reader.body.error.code], [403, 'FORBIDDEN']);
  const outsider = await call('POST', '/api/documents?project=ERP&fileName=Ajeno.pdf', { token: tokens['otro'], bytes: PDF('ajeno') });
  assert.deepEqual([outsider.status, outsider.body.error.code], [403, 'FORBIDDEN']);

  const unknownRepo = await call(
    'POST',
    `/api/documents?project=ERP&fileName=Otro%20repo.pdf&repositorio=${encodeURIComponent('https://gitlab.viamatica.com/otro/repo.git')}`,
    {
      bytes: PDF('otro repo'),
    },
  );
  assert.deepEqual([unknownRepo.status, unknownRepo.body.error.code, unknownRepo.body.error.sugerencia], [404, 'NOT_FOUND', 'registrar_repositorio']);

  const noName = await call('POST', '/api/documents?project=ERP', { bytes: PDF('sin nombre') });
  assert.deepEqual([noName.status, noName.body.error.code], [400, 'INVALID_ARGUMENT']);
  assert.ok(noName.body.error.details.problemas.some((problem: { campo: string }) => problem.campo === 'fileName'));
  const empty = await call('POST', '/api/documents?project=ERP&fileName=Vacio.pdf', { bytes: Buffer.alloc(0) });
  assert.deepEqual([empty.status, empty.body.error.code], [400, 'INVALID_ARGUMENT']);
  const executable = await call('POST', '/api/documents?project=ERP&fileName=Programa.pdf', { bytes: Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00]) });
  assert.deepEqual([executable.status, executable.body.error.code], [400, 'INVALID_ARGUMENT']);

  const tooLarge = await call('POST', '/api/documents?project=ERP&fileName=Grande.pdf', {
    bytes: Buffer.concat([PDF('grande'), Buffer.alloc(fx.config.limits.maxDocumentBytes)]),
  });
  assert.deepEqual([tooLarge.status, tooLarge.body.error.code], [413, 'TOO_LARGE']);
  assert.ok(tooLarge.body.error.request_id, 'también los errores llevan el id de la solicitud');

  const missing = await call('GET', '/api/documents/no/existe');
  assert.deepEqual([missing.status, missing.body.error.code], [404, 'NOT_FOUND']);
});

test('un ticket de /kb:doc sube un documento una sola vez, a nombre de quien lo pidió, y no sirve para otra cosa', async () => {
  const { ticket } = await fx.service.requestUpload(actor('dev', 'contribuidor', ['ERP']));
  const listed = await call('GET', '/api/documents?project=ERP', { token: ticket });
  assert.deepEqual([listed.status, listed.body.error.code], [403, 'FORBIDDEN'], 'listar no es subir');
  const mcp = await fetch(`${base}/mcp`, {
    method: 'POST',
    headers: { authorization: `Bearer ${ticket}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: '{}',
  });
  assert.equal(mcp.status, 401, 'ni abre el MCP');

  const query = new URLSearchParams({ project: 'ERP', fileName: 'Plan de pagos.pdf', repositorio: ERP_REPO });
  const created = await call('POST', `/api/documents?${query}`, { token: ticket, bytes: PDF('pagos') });
  assert.equal(created.status, 201, `lo de antes no lo gastó: ${JSON.stringify(created.body)}`);
  const line = (await auditLines()).findLast((record) => record['tool'] === 'registrar_documento')!;
  assert.deepEqual([line['user'], line['client'], line['ids']], ['dev', 'api', [created.body.data.id]]);

  const again = await call('POST', `/api/documents?${new URLSearchParams({ project: 'ERP', fileName: 'Otro.pdf' })}`, { token: ticket, bytes: PDF('otro') });
  assert.deepEqual([again.status, again.body.error], [401, 'invalid_token']);
  assert.match(again.body.error_description, /ya usado: pida otro/);
});
