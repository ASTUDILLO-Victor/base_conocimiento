import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { UserStore } from '../src/access/users.ts';
import { createHttpApp } from '../src/http/app.ts';
import { actor, createFixture, type Fixture } from './helpers.ts';

/** `kb-subir.mjs`, the developer's upload script that `/kb:doc` runs: as a module, and as a process against a real server. */

const run = promisify(execFile);
const SCRIPT = fileURLToPath(new URL('../kit/plugins/kb/skills/doc/kb-subir.mjs', import.meta.url));
const PDF = (text: string) => Buffer.from(`%PDF-1.7\n${text}\n%%EOF\n`);
const ENV = { KB_URL: 'https://kb.interno:8787/mcp', KB_TOKEN: 'kb_prueba' };

// biome-ignore lint/suspicious/noExplicitAny: the script is plain JavaScript, imported at run time.
let script: any;
let fx: Fixture;
let server: Server;
let base: string;
let dir: string;
const tokens: Record<string, string> = {};

before(async () => {
  script = await import(pathToFileURL(SCRIPT).href);
  fx = await createFixture();
  const users = new UserStore(fx.config.configDir);
  await users.load();
  tokens['dev'] = await users.create({ user: 'dev', name: 'Dev Uno', email: 'dev@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 });
  tokens['lector'] = await users.create({ user: 'lee', name: 'Lee Tora', email: 'lee@test.local', role: 'lector', projects: ['ERP'], validDays: 30 });
  server = createHttpApp(fx.service, users, { ...fx.config, port: 8787 }).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-subir-'));
  await writeFile(path.join(dir, 'Manual de cobranza.pdf'), PDF('cobranza'));
  await writeFile(path.join(dir, 'Manual de cobranza v2.pdf'), PDF('cobranza v2'));
  await writeFile(path.join(dir, 'Plan de pagos.pdf'), PDF('pagos'));
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await rm(dir, { recursive: true, force: true });
  await fx.cleanup();
});

test('arma la solicitud con los metadatos en la query y el token en la cabecera', () => {
  const request = script.buildRequest(
    {
      file: 'C:\\docs\\Plan de pruebas.xlsx',
      proyecto: 'erp',
      modulo: 'afi',
      titulo: 'Plan',
      resumen: 'Casos.',
      fecha: '2026-11-01',
      repositorio: 'git@gitlab.viamatica.com:murano1/x.git',
    },
    ENV,
  );
  assert.equal(request.method, 'POST');
  const url = new URL(request.url);
  assert.equal(`${url.origin}${url.pathname}`, 'https://kb.interno:8787/api/documents', 'KB_URL puede ser la misma del MCP');
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    project: 'ERP',
    fileName: 'Plan de pruebas.xlsx',
    modulo: 'MOD-ERP-AFI',
    titulo: 'Plan',
    resumen: 'Casos.',
    fecha_documento: '2026-11-01',
    repositorio: 'git@gitlab.viamatica.com:murano1/x.git',
  });
  assert.deepEqual(request.headers, { Authorization: 'Bearer kb_prueba', 'Content-Type': 'application/octet-stream' });

  const version = script.buildRequest(
    { file: 'docs/plan v2.xlsx', 'version-de': 'doc-erp-20261028-7k3q', notas: 'Suma casos' },
    { ...ENV, KB_URL: 'https://kb.interno:8787/' },
  );
  assert.equal(version.url, 'https://kb.interno:8787/api/documents/DOC-ERP-20261028-7K3Q/versions?fileName=plan+v2.xlsx&notas=Suma+casos');
  assert.equal(script.moduleId('ERP', 'mod-erp-cxc'), 'MOD-ERP-CXC');
  assert.equal(script.moduleId('ERP', undefined), undefined);

  const ticketed = script.buildRequest({ file: 'x.pdf', proyecto: 'ERP', ticket: 'kbu_abc', servidor: 'https://kb.otro:8787/mcp' }, ENV);
  assert.equal(new URL(ticketed.url).origin, 'https://kb.otro:8787', 'el servidor de request_upload manda sobre KB_URL');
  assert.equal(ticketed.headers.Authorization, 'Bearer kbu_abc', 'y el ticket sobre KB_TOKEN');
  assert.equal(
    script.buildRequest({ file: 'x.pdf', proyecto: 'ERP', ticket: 'kbu_abc', servidor: 'https://kb.otro:8787' }, {}).method,
    'POST',
    'sin variables',
  );
  assert.throws(() => script.buildRequest({ file: 'x.pdf', proyecto: 'ERP' }, { KB_URL: 'http://x' }), /--ticket.*KB_TOKEN/);
  assert.throws(() => script.buildRequest({ file: 'x.pdf', proyecto: 'ERP' }, { KB_TOKEN: 'kb_x' }), /KB_URL/);
  assert.throws(() => script.buildRequest({ file: 'x.pdf' }, ENV), /--proyecto/);
  assert.throws(() => script.buildRequest({}, ENV), /archivo/);
  assert.deepEqual(script.parse(['Manual.pdf', '--proyecto', 'ERP', '--modulo', 'CXC', '-h']), {
    file: 'Manual.pdf',
    proyecto: 'ERP',
    modulo: 'CXC',
    ayuda: true,
  });
});

test('describe lo que respondió el servidor, con el código de salida', () => {
  const registered = { ok: true, data: { id: 'DOC-ERP-1', ruta: 'a/DOC.md', archivo: 'a/doc/x.pdf', commit: 'abcdef1234' } };
  assert.deepEqual(script.describe({ status: 201, body: registered, text: '' }), {
    code: 0,
    lines: ['Documento DOC-ERP-1 registrado: a/doc/x.pdf (commit abcdef12)'],
  });
  const versioned = { ok: true, data: { id: 'DOC-ERP-1', version: '2', archivo: 'a/doc/x v2.pdf', commit: 'abcdef1234' } };
  assert.deepEqual(script.describe({ status: 200, body: versioned, text: '' }), {
    code: 0,
    lines: ['Documento DOC-ERP-1 actualizado a la versión 2: a/doc/x v2.pdf (commit abcdef12)'],
  });
  assert.deepEqual(script.describe({ status: 401, body: { error: 'invalid_token', error_description: 'Token inválido, vencido o revocado' }, text: '' }), {
    code: 1,
    lines: ['invalid_token: Token inválido, vencido o revocado. Pida otro ticket con request_upload, o revise KB_TOKEN.'],
  });
  const duplicate = {
    ok: false,
    error: {
      code: 'POSSIBLE_DUPLICATE',
      message: 'Ese archivo ya está registrado como DOC-ERP-1',
      details: { similar: [{ id: 'DOC-ERP-1', titulo: 'Manual', similitud: 1 }] },
      sugerencia: 'nueva_version_documento',
      request_id: 'r-1',
    },
  };
  assert.deepEqual(script.describe({ status: 409, body: duplicate, text: '' }), {
    code: 1,
    lines: [
      'POSSIBLE_DUPLICATE: Ese archivo ya está registrado como DOC-ERP-1 (sugerencia: nueva_version_documento)',
      '- ya existe DOC-ERP-1: Manual',
      'Referencia: r-1',
    ],
  });
  const invalid = {
    ok: false,
    error: { code: 'INVALID_ARGUMENT', message: 'Los datos enviados no son válidos', details: { problemas: [{ campo: 'fileName', mensaje: 'Obligatorio' }] } },
  };
  assert.deepEqual(script.describe({ status: 400, body: invalid, text: '' }), {
    code: 1,
    lines: ['INVALID_ARGUMENT: Los datos enviados no son válidos', '- fileName: Obligatorio'],
  });
  assert.deepEqual(script.describe({ status: 502, body: undefined, text: '<html>puerta de enlace</html>' }), {
    code: 1,
    lines: ['El servidor respondió 502: <html>puerta de enlace</html>'],
  });
});

test('como proceso, sube un documento real y una versión nueva, y explica un rechazo', async () => {
  const env = { ...process.env, KB_URL: `${base}/mcp`, KB_TOKEN: tokens['dev'] };
  const options = { env, cwd: dir, windowsHide: true };
  const first = await run(process.execPath, [SCRIPT, path.join(dir, 'Manual de cobranza.pdf'), '--proyecto', 'erp', '--resumen', 'Cobranza mensual.'], options);
  assert.match(
    first.stdout,
    /^Documento DOC-ERP-\d{8}-[0-9A-Z]{4} registrado: Proyectos\/muranov2-erp\/doc\/Manual de cobranza\.pdf \(commit [0-9a-f]{8}\)\s*$/,
  );
  const id = /DOC-ERP-\d{8}-[0-9A-Z]{4}/.exec(first.stdout)![0];
  const entry = await fx.service.get(actor('dev', 'contribuidor', ['ERP']), { id });
  assert.match(String(entry.frontmatter['creado_por']), /^\[\[USR-dev/);
  assert.match(String(entry.body), /## Resumen\n\nCobranza mensual\./);

  const second = await run(process.execPath, [SCRIPT, path.join(dir, 'Manual de cobranza v2.pdf'), '--version-de', id, '--notas', 'Suma el cierre'], options);
  assert.match(second.stdout, new RegExp(`^Documento ${id} actualizado a la versión 2: Proyectos/muranov2-erp/doc/Manual de cobranza v2\\.pdf`));

  await assert.rejects(
    run(process.execPath, [SCRIPT, path.join(dir, 'Manual de cobranza.pdf'), '--proyecto', 'ERP'], { ...options, env: { ...env, KB_TOKEN: tokens['lector'] } }),
    (error: { code: number; stderr: string }) => {
      assert.equal(error.code, 1);
      assert.match(error.stderr, /^FORBIDDEN: /);
      return true;
    },
  );
  await assert.rejects(
    run(process.execPath, [SCRIPT, 'x.pdf', '--proyecto', 'ERP'], { ...options, env: { ...env, KB_TOKEN: '' } }),
    (error: { code: number; stderr: string }) => {
      assert.equal(error.code, 2);
      assert.match(error.stderr, /KB_TOKEN/);
      return true;
    },
  );
  // With OAuth there is no KB_TOKEN nor KB_URL: the agent passes what request_upload answered.
  const { KB_TOKEN: _token, KB_URL: _url, ...bare } = env;
  const { ticket } = await fx.service.requestUpload(actor('dev', 'contribuidor', ['ERP']));
  const withTicket = [SCRIPT, path.join(dir, 'Plan de pagos.pdf'), '--proyecto', 'ERP', '--ticket', ticket, '--servidor', base];
  const third = await run(process.execPath, withTicket, { ...options, env: bare });
  assert.match(third.stdout, /^Documento DOC-ERP-\d{8}-[0-9A-Z]{4} registrado: Proyectos\/muranov2-erp\/doc\/Plan de pagos\.pdf/);
  const thirdId = /DOC-ERP-\d{8}-[0-9A-Z]{4}/.exec(third.stdout)![0];
  const uploaded = await fx.service.get(actor('dev', 'contribuidor', ['ERP']), { id: thirdId });
  assert.match(String(uploaded.frontmatter['creado_por']), /^\[\[USR-dev/, 'a nombre de quien pidió el ticket');
  await assert.rejects(run(process.execPath, withTicket, { ...options, env: bare }), (error: { code: number; stderr: string }) => {
    assert.equal(error.code, 1);
    assert.match(error.stderr, /^invalid_token: .*ya usado.*Pida otro ticket con request_upload/);
    return true;
  });

  const help = await run(process.execPath, [SCRIPT, '--ayuda'], options);
  assert.match(help.stdout, /^Uso: node kb-subir\.mjs/);
});
