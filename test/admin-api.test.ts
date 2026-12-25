import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { request as httpRequest, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { AuditLog, type AuditRecord, localDay } from '../src/access/audit.ts';
import { PasswordHasher } from '../src/access/passwords.ts';
import { base32Decode, totpAt } from '../src/access/totp.ts';
import { UserStore } from '../src/access/users.ts';
import type { KbConfig } from '../src/config.ts';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { actor, createFixture, type Fixture, openService } from './helpers.ts';
import { sampleModel } from './schema-models.ts';
import { MemoryAccounts } from './memory-accounts.ts';
import { MemoryOAuth } from './memory-oauth.ts';

/** A creation alike to others of the test on purpose (SC-2026-035): it says why it is not the same. */
const OTHER_CASE = { distinta_porque: 'Otro caso de la prueba, distinto de los parecidos' };

/** The administration API (ADR-015) over its own listener, with a real vault, users and audit trail. */

let fx: Fixture;
let users: UserStore;
let panel: string;
let mcp: string;
let webDir: string;
const servers: Server[] = [];
const tokens: Record<string, string> = {};

const IMPORT_MAP = '{ "imports": { "preact": "./vendor/preact/dist/preact.module.js" } }';
const PDF = (text: string) => Buffer.from(`%PDF-1.7\n${text}\n%%EOF\n`);

interface Answer {
  status: number;
  headers: Headers;
  // biome-ignore lint/suspicious/noExplicitAny: each test reads the answer of a different route.
  body: any;
  raw: Buffer;
}

function configWith(extra: Partial<KbConfig> = {}): KbConfig {
  return { ...fx.config, port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 }, ...extra };
}

async function open(server: Server | undefined): Promise<string> {
  assert.ok(server);
  servers.push(server);
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function call(
  method: string,
  url: string,
  options: { token?: string | null; json?: unknown; bytes?: Buffer; type?: string; base?: string } = {},
): Promise<Answer> {
  const headers: Record<string, string> = {};
  const token = options.token === undefined ? tokens['admin'] : options.token;
  if (token) headers['authorization'] = `Bearer ${token}`;
  let body: string | Uint8Array<ArrayBuffer> | undefined;
  if (options.json !== undefined) {
    headers['content-type'] = 'application/json';
    body = JSON.stringify(options.json);
  }
  if (options.bytes) {
    headers['content-type'] = options.type ?? 'application/octet-stream';
    body = new Uint8Array(options.bytes);
  }
  const response = await fetch(`${options.base ?? panel}${url}`, { method, headers, body, redirect: 'manual' });
  const raw = Buffer.from(await response.arrayBuffer());
  const json = response.headers.get('content-type')?.includes('application/json');
  return { status: response.status, headers: response.headers, body: json ? JSON.parse(raw.toString('utf8')) : undefined, raw };
}

/** A request with the path exactly as written: fetch would resolve the dots before sending it. */
function rawGet(base: string, pathAsWritten: string): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const { hostname, port } = new URL(base);
    httpRequest({ hostname, port, path: pathAsWritten, method: 'GET' }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk: string) => {
        body += chunk;
      });
      res.on('end', () => resolve({ status: res.statusCode ?? 0, body }));
    })
      .on('error', reject)
      .end();
  });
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
  // A line of last month about Ana's account, before what the fixture wrote (SC-2026-032): the trail is written
  // again in that order, so the chain holds and the filter by entry finds lines of two months.
  const lastMonth = new Date();
  lastMonth.setUTCDate(1);
  lastMonth.setUTCHours(15);
  lastMonth.setUTCMonth(lastMonth.getUTCMonth() - 1);
  const auditDir = path.join(fx.config.configDir, 'auditoria');
  const written: AuditRecord[] = [];
  for (const name of (await readdir(auditDir)).filter((file) => /^\d{4}-\d{2}\.jsonl$/.test(file)).sort()) {
    const text = await readFile(path.join(auditDir, name), 'utf8');
    written.push(
      ...text
        .split('\n')
        .filter(Boolean)
        .map((line) => JSON.parse(line) as AuditRecord),
    );
    await rm(path.join(auditDir, name));
  }
  const trail = new AuditLog(fx.config.configDir);
  await trail.record({ user: 'jefa', role: 'admin', authenticated: true, client: 'cli', tool: 'editar_usuario', ids: ['USR-ana'], result: 'ok' }, lastMonth);
  for (const { ts, prev: _prev, hash: _hash, v: _v, ...event } of written) await trail.record(event, new Date(ts));
  users = new UserStore(fx.config.configDir);
  await users.load();
  tokens['admin'] = await users.create({ user: 'jefa', name: 'Jefa de Sistemas', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  webDir = await mkdtemp(path.join(os.tmpdir(), 'kb-web-'));
  await writeFile(
    path.join(webDir, 'index.html'),
    `<!doctype html><script type="importmap">${IMPORT_MAP}</script><script type="module" src="./app.js"></script>`,
  );
  await writeFile(path.join(webDir, 'app.js'), 'export {};\n');
  await writeFile(path.join(webDir, '.env'), 'SECRETO=1\n');
  await mkdir(path.join(webDir, 'fonts'));
  await copyFile(new URL('../web/fonts/plus-jakarta-sans-latin-wght.woff2', import.meta.url), path.join(webDir, 'fonts', 'plus-jakarta-sans-latin-wght.woff2'));
  const config = configWith();
  const app = createHttpApp(fx.service, users, config, { webDir });
  panel = await open(listenPanel(app, config));
  mcp = await open(app.listen(0, '127.0.0.1'));
});

after(async () => {
  await Promise.all(servers.map((server) => new Promise<void>((resolve) => server.close(() => resolve()))));
  await rm(webDir, { recursive: true, force: true });
  await fx.cleanup();
});

test('crear un usuario devuelve su token una sola vez; la auditoría lo atribuye al panel con el request_id de la respuesta', async () => {
  const created = await call('POST', '/api/admin/users', {
    json: { usuario: 'ana', nombre: 'Ana Pérez', email: 'ana@test.local', rol: 'contribuidor', proyectos: ['ERP'], dias: 30 },
  });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const { token, usuario } = created.body.data;
  assert.match(token, /^kb_[\w-]{43}$/);
  assert.deepEqual([usuario.user, usuario.role, usuario.projects], ['ana', 'contribuidor', ['ERP']]);
  tokens['ana'] = token;

  const line = (await auditLines()).findLast((record) => record['tool'] === 'crear_usuario')!;
  assert.deepEqual([line['user'], line['client'], line['request_id']], ['jefa', 'panel', created.headers.get('x-request-id')]);
  assert.ok(!JSON.stringify(await auditLines()).includes(token), 'el token nunca llega a la auditoría');
  const shown = await call('GET', '/api/admin/users/ana');
  assert.equal(JSON.stringify(shown.body).includes(token), false, 'ni vuelve a mostrarse');

  const duplicate = await call('POST', '/api/admin/users', {
    json: { usuario: 'ana', nombre: 'Ana Pérez', email: 'ana@test.local', rol: 'lector', proyectos: ['*'] },
  });
  assert.deepEqual([duplicate.status, duplicate.body.error.code], [409, 'POSSIBLE_DUPLICATE']);
  const noProjects = await call('POST', '/api/admin/users', {
    json: { usuario: 'beto', nombre: 'Beto Ruiz', email: 'beto@test.local', rol: 'lector', dias: 30 },
  });
  assert.deepEqual([noProjects.status, noProjects.body.error.code], [400, 'INVALID_ARGUMENT']);
  assert.ok(
    noProjects.body.error.details.problemas.some((problem: { campo: string }) => problem.campo === 'proyectos'),
    'sin proyectos no se crea nadie',
  );
  const unknown = await call('POST', '/api/admin/users', {
    json: { usuario: 'beto', nombre: 'Beto Ruiz', email: 'beto@test.local', rol: 'lector', proyectos: ['ZZZ'], dias: 30 },
  });
  assert.deepEqual([unknown.status, unknown.body.error.details.problemas], [400, [{ campo: 'proyectos', mensaje: 'No hay un proyecto ZZZ.' }]]);
  const tooLong = await call('POST', '/api/admin/users', {
    json: { usuario: 'beto', nombre: 'Beto Ruiz', email: 'beto@test.local', rol: 'lector', proyectos: ['ERP'], dias: 3650 },
  });
  assert.equal(tooLong.status, 400);
  assert.ok(
    tooLong.body.error.details.problemas.some((problem: { campo: string }) => problem.campo === 'dias'),
    'un token dura un año como mucho',
  );
  const invalid = await call('POST', '/api/admin/users', { json: { usuario: 'beto', rol: 'superusuario' } });
  assert.deepEqual([invalid.status, invalid.body.error.code], [400, 'INVALID_ARGUMENT']);
  assert.ok(invalid.body.error.details.problemas.some((problem: { campo: string }) => problem.campo === 'rol'));
  assert.ok(invalid.body.error.request_id, 'el error trae el request_id');
});

test('editar, renovar el token y revocar un usuario', async () => {
  const edited = await call('PATCH', '/api/admin/users/ana', { json: { rol: 'revisor', nombre: 'Ana María Pérez' } });
  assert.deepEqual([edited.status, edited.body.data.role, edited.body.data.name], [200, 'revisor', 'Ana María Pérez']);
  assert.equal((await call('PATCH', '/api/admin/users/ana', { json: { inventado: 1 } })).status, 400);
  const past = await call('PATCH', '/api/admin/users/ana', { json: { vence: '2020-01-01' } });
  assert.deepEqual([past.status, past.body.error.details.problemas[0].campo], [400, 'vence'], 'el servidor rechaza una fecha pasada, no solo el panel');
  assert.equal((await call('POST', '/api/admin/users/ana/renew', { json: { dias: 400 } })).status, 400);

  const renewed = await call('POST', '/api/admin/users/ana/renew', { json: { dias: 10 } });
  assert.equal(renewed.status, 200);
  assert.notEqual(renewed.body.data.token, tokens['ana']);
  await users.refresh();
  assert.equal(users.verify(tokens['ana']!), undefined, 'el token anterior ya no sirve');

  const revoked = await call('DELETE', '/api/admin/users/ana');
  assert.deepEqual([revoked.status, revoked.body.data.active], [200, false]);
  assert.ok((await auditLines()).findLast((record) => record['tool'] === 'revocar_usuario')?.['commit'], 'revocar archiva la ficha en un commit');
  assert.equal((await call('DELETE', '/api/admin/users/jefa')).status, 403, 'un administrador no se revoca a sí mismo');
});

test('proyectos y módulos: lo que crea una persona en el panel queda como humano y a su nombre; un código repetido es 409', async () => {
  const project = await call('POST', '/api/admin/projects', {
    json: { codigo: 'ASM', nombre: 'muranov2_erp_asm', descripcion: 'ERP de ASM', repositorios: ['https://gitlab.test/asm.git'] },
  });
  assert.equal(project.status, 201, JSON.stringify(project.body));
  assert.equal((await call('POST', '/api/admin/projects', { json: { codigo: 'ASM', nombre: 'otro', descripcion: 'otro' } })).status, 409);
  const listed = await call('GET', '/api/admin/projects');
  assert.deepEqual(listed.body.data.proyectos.map((item: { codigo: string }) => item.codigo).sort(), ['ASM', 'ERP']);

  const module = await call('POST', '/api/admin/projects/ERP/modules', {
    json: { codigo: 'CXC', titulo: 'Cuentas por Cobrar', descripcion: 'Cartera de clientes.' },
  });
  assert.equal(module.status, 201, JSON.stringify(module.body));
  const entry = await call('GET', `/api/admin/entries/${module.body.data.id}`);
  assert.deepEqual([entry.body.data.frontmatter.origen, entry.body.data.frontmatter.creado_por], ['humano', '[[USR-jefa]]']);
  assert.equal((await call('GET', '/api/admin/projects/ERP/modules')).body.data.length, 1);
  assert.equal((await call('GET', '/api/admin/projects/ERP')).body.data.ficha.id, 'PRY-ERP');

  // The history of a project is that of its folder: the project and the module above, newest first.
  const history = await call('GET', '/api/admin/projects/ERP/history?limit=10');
  assert.equal(history.status, 200, JSON.stringify(history.body));
  assert.equal(history.body.data.ruta, 'Proyectos/muranov2-erp/');
  assert.deepEqual(
    history.body.data.commits.map((commit: { operation: string }) => commit.operation),
    ['crear', 'crear-proyecto'],
  );
  assert.equal((await call('GET', '/api/admin/projects/ERP/history?limit=1&from=abc1234&to=def5678')).body.data.diff, undefined, 'sin diff por proyecto');
  assert.equal((await call('GET', '/api/admin/projects/NOEXISTE/history')).status, 404);
});

test('documentos: se suben como cuerpo crudo, se listan, se descargan intactos; un duplicado es 409 y uno enorme, 413', async () => {
  const file = PDF('Manual de cobranza');
  const uploaded = await call('POST', '/api/admin/documents?project=ERP&fileName=Manual%20de%20cobranza.pdf', { bytes: file });
  assert.equal(uploaded.status, 201, JSON.stringify(uploaded.body));
  const id = uploaded.body.data.id as string;
  assert.equal((await call('GET', '/api/admin/documents?project=ERP')).body.data.total, 1);

  const download = await call('GET', `/api/admin/documents/${id}/archivo`);
  assert.equal(download.status, 200);
  assert.deepEqual(download.raw, file);
  assert.equal(download.headers.get('x-kb-integro'), 'true');
  assert.match(download.headers.get('content-disposition') ?? '', /attachment; filename\*=UTF-8''Manual%20de%20cobranza\.pdf/);
  assert.equal(download.headers.get('x-content-type-options'), 'nosniff');

  const again = await call('POST', '/api/admin/documents?project=ERP&fileName=Copia.pdf', { bytes: file });
  assert.deepEqual([again.status, again.body.error.code], [409, 'POSSIBLE_DUPLICATE']);
  const huge = await call('POST', '/api/admin/documents?project=ERP&fileName=Enorme.pdf', { bytes: Buffer.alloc(fx.config.limits.maxDocumentBytes + 1, 0x20) });
  assert.deepEqual([huge.status, huge.body.error.code], [413, 'TOO_LARGE']);
  const asJson = await call('POST', '/api/admin/documents?project=ERP&fileName=Otro.pdf', { json: { archivo: 'no' } });
  assert.deepEqual([asJson.status, asJson.body.error.code], [400, 'INVALID_ARGUMENT']);

  const version = await call('POST', `/api/admin/documents/${id}/versions?fileName=Manual%20de%20cobranza%20v2.pdf`, {
    bytes: PDF('Manual de cobranza, versión 2'),
  });
  assert.deepEqual([version.status, version.body.data.version], [200, '2']);
});

test('entradas: buscar, editar con control de versión (409 si cambió), validar e historial', async () => {
  const found = await call('GET', '/api/admin/entries/search?q=cuentas&tipo=modulo');
  const id = found.body.data.results[0].id as string;
  const current = await call('GET', `/api/admin/entries/${id}`);
  const update = (expected_version: string, token?: string) =>
    call('PATCH', `/api/admin/entries/${id}`, {
      ...(token ? { token } : {}),
      json: { expected_version, operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Revisé el contenido contra el código y coincide.' }] },
    });
  // jefa created the module in the panel: another reviewer verifies it (SC-2026-019).
  const own = await update(current.body.data.version);
  assert.deepEqual([own.status, own.body.error.code], [403, 'OWN_ENTRY']);
  const other = await users.create({
    user: 'otra-revisora',
    name: 'Otra Revisora',
    email: 'otra.revisora@test.local',
    role: 'revisor',
    projects: ['*'],
    validDays: 30,
  });
  const verified = await update(current.body.data.version, other);
  assert.equal(verified.status, 200, JSON.stringify(verified.body));
  const stale = await update(current.body.data.version, other);
  assert.deepEqual([stale.status, stale.body.error.code], [409, 'VERSION_CONFLICT']);
  assert.equal((await call('GET', `/api/admin/entries/${id}`)).body.data.frontmatter.verificado_por, '[[USR-otra-revisora]]');

  assert.equal((await call('POST', `/api/admin/entries/${id}/validate`)).body.data.valid, true);
  const history = await call('GET', `/api/admin/entries/${id}/history?limit=5`);
  assert.equal(history.body.data.commits.length, 2);
  assert.equal((await call('GET', '/api/admin/entries?verificacion=verificado&limit=5')).body.data.total, 1);
  assert.equal((await call('GET', '/api/admin/entries/NO-EXISTE-1')).status, 404);
});

test('propuestas: una propia requiere otro revisor; la de otra persona se aprueba desde el panel', async () => {
  const note = await fx.service.create(actor('dev1', 'contribuidor'), { project: 'ERP', tipo: 'conocimiento', titulo: 'Nombres de la cobranza' });
  const own = await call('POST', '/api/admin/proposals', { json: { id: note.id, tipo_cambio: 'archivar', motivo: 'Unificar los nombres de cobranza' } });
  assert.equal(own.status, 201, JSON.stringify(own.body));
  const selfReview = await call('POST', `/api/admin/proposals/${own.body.data.id}/review`, { json: { decision: 'aprobar', comentario: 'De acuerdo.' } });
  assert.deepEqual([selfReview.status, selfReview.body.error.code], [403, 'FORBIDDEN']);

  const theirs = await fx.service.propose(actor('dev1', 'contribuidor'), {
    id: note.id,
    tipo_cambio: 'renombrar',
    nuevo_titulo: 'Glosario de la cobranza',
    motivo: 'Agregar el glosario de cobranza',
  });
  const approved = await call('POST', `/api/admin/proposals/${theirs.id}/review`, { json: { decision: 'aprobar', comentario: 'De acuerdo.' } });
  assert.deepEqual([approved.status, approved.body.data.estado], [200, 'aprobada']);
  const pending = await call('GET', '/api/admin/proposals?estado=pendiente');
  assert.deepEqual(
    pending.body.data.propuestas.map((proposal: { id: string }) => proposal.id),
    [own.body.data.id],
  );
});

test('un revisor entra al panel: ve su registro, revisa lo ajeno y verifica; lo del administrador le responde 403 desde el servicio', async () => {
  tokens['revisora'] = await users.create({
    user: 'revisora',
    name: 'Revisora Uno',
    email: 'revisora@test.local',
    role: 'revisor',
    projects: ['*'],
    validDays: 30,
  });
  const asReviewer = (method: string, url: string, json?: unknown) => call(method, url, { token: tokens['revisora'], ...(json === undefined ? {} : { json }) });

  const me = await asReviewer('GET', '/api/admin/me');
  assert.deepEqual([me.status, me.body.data.user, me.body.data.role], [200, 'revisora', 'revisor'], JSON.stringify(me.body));
  assert.equal((await asReviewer('GET', '/api/admin/users/revisora')).status, 200, 'su propio registro');
  assert.equal((await asReviewer('GET', '/api/admin/users/jefa')).status, 403, 'el de otra persona, no');

  const view = await fx.service.create(actor('dev1', 'contribuidor'), { project: 'ERP', tipo: 'conocimiento', titulo: 'Vista de cobranza' });
  const theirs = await fx.service.propose(actor('dev1', 'contribuidor'), {
    id: view.id,
    tipo_cambio: 'renombrar',
    nuevo_titulo: 'Vista de la cobranza del día',
    motivo: 'Renombrar la vista de cobranza',
  });
  const pending = await asReviewer('GET', '/api/admin/proposals?estado=pendiente');
  assert.ok(
    pending.body.data.propuestas.some((proposal: { id: string }) => proposal.id === theirs.id),
    've las propuestas pendientes',
  );
  const rejected = await asReviewer('POST', `/api/admin/proposals/${theirs.id}/review`, { decision: 'rechazar', comentario: 'Falta el detalle.' });
  assert.deepEqual([rejected.status, rejected.body.data.estado], [200, 'rechazada'], JSON.stringify(rejected.body));
  assert.equal((await asReviewer('GET', `/api/admin/proposals/${theirs.id}`)).body.data.frontmatter.revisado_por, '[[USR-revisora]]');

  const created = await call('POST', '/api/admin/projects/ERP/modules', { json: { codigo: 'TES', titulo: 'Tesorería' } });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const id = created.body.data.id as string;
  const current = await asReviewer('GET', `/api/admin/entries/${id}`);
  const verified = await asReviewer('PATCH', `/api/admin/entries/${id}`, {
    expected_version: current.body.data.version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Revisé el contenido contra el código y coincide.' }],
  });
  assert.equal(verified.status, 200, JSON.stringify(verified.body));
  assert.equal((await asReviewer('GET', `/api/admin/entries/${id}`)).body.data.frontmatter.verificado_por, '[[USR-revisora]]', 'una persona, en el panel');

  const uploaded = await call('POST', '/api/admin/documents?project=ERP&fileName=Permisos.pdf', { bytes: PDF('Prueba de permisos del revisor') });
  assert.equal(uploaded.status, 201, JSON.stringify(uploaded.body));
  const document = uploaded.body.data.id as string;
  // A reviewer verifies a document too (SC-2026-019): what only the administrator does is editing it.
  const documentNow = await asReviewer('GET', `/api/admin/entries/${document}`);
  const documentVerdict = await asReviewer('PATCH', `/api/admin/entries/${document}`, {
    expected_version: documentNow.body.data.version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'El PDF abre y dice lo que dice su ficha.' }],
  });
  assert.equal(documentVerdict.status, 200, JSON.stringify(documentVerdict.body));
  const restore = { commit: me.body.served_commit, expected_version: verified.body.data.version, motivo: 'Prueba de permisos' };
  const refused: Array<[string, string, unknown?]> = [
    ['GET', '/api/admin/users'],
    ['GET', '/api/admin/status'],
    ['GET', '/api/admin/health'],
    ['POST', '/api/admin/vault/sync'],
    ['GET', '/api/admin/audit/verify'],
    ['GET', `/api/admin/audit/export?month=${new Date().toISOString().slice(0, 7)}`],
    ['POST', `/api/admin/entries/${id}/restore`, restore],
  ];
  for (const [method, url, json] of refused) {
    const answer = await asReviewer(method, url, json);
    assert.deepEqual([answer.status, answer.body.error.code], [403, 'FORBIDDEN'], `${method} ${url} es del administrador`);
  }
  // Downloading a document is the reviewer's too since SC-2026-029: verifying it means reading it.
  assert.equal((await asReviewer('GET', `/api/admin/documents/${document}/archivo`)).status, 200);
});

test('estado, salud, sincronizar, recargar y la auditoría paginada', async () => {
  const status = await call('GET', '/api/admin/status');
  assert.equal(status.body.data.served_commit, status.body.served_commit);
  assert.ok(Array.isArray(status.body.data.tokens_por_vencer), 'Inicio lista los tokens por vencer');
  assert.equal(status.body.data.archivos_sin_commit.length, status.body.data.cambios_sin_commit, 'y los archivos sin confirmar');
  assert.equal(typeof (await call('GET', '/api/admin/health')).body.data.entradas, 'number');
  assert.deepEqual((await call('POST', '/api/admin/vault/sync')).body.data, { confirmados: [] });
  assert.equal((await call('POST', '/api/admin/vault/reload')).status, 200);
  const config = (await call('GET', '/api/admin/config')).body.data;
  assert.ok(config.formatos.includes('pdf') && config.roles.includes('admin'));

  const month = new Date().toISOString().slice(0, 7);
  const page = await call('GET', `/api/admin/audit/events?month=${month}&limit=2`);
  assert.deepEqual([page.body.data.registros.length, page.body.data.next_cursor], [2, '2']);
  assert.equal((await call('GET', '/api/admin/audit/events?month=../config')).status, 400);
  assert.ok((await call('GET', '/api/admin/audit/months')).body.data.includes(month));
  const chainNow = (await call('GET', '/api/admin/audit/verify')).body.data;
  assert.equal(chainNow.ok, true, JSON.stringify(chainNow));
});

test('la auditoría por canal y por la referencia de una respuesta, sin mes, y su exportación en JSONL', async () => {
  const month = new Date().toISOString().slice(0, 7);
  const reloaded = await call('POST', '/api/admin/vault/reload');
  const reference = reloaded.headers.get('x-request-id')!;
  const found = await call('GET', `/api/admin/audit/events?request_id=${reference}`);
  assert.equal(found.status, 200, JSON.stringify(found.body));
  assert.ok(found.body.data.total >= 1, JSON.stringify(found.body));
  assert.ok(found.body.data.registros.every((record: { client: string; request_id: string }) => record.client === 'panel' && record.request_id === reference));
  assert.deepEqual(found.body.data.meses, [month]);
  const byChannel = (await call('GET', `/api/admin/audit/events?month=${month}&client=panel&limit=200`)).body.data;
  assert.ok(byChannel.total >= 1 && byChannel.registros.every((record: { client: string }) => record.client === 'panel'));
  assert.equal((await call('GET', '/api/admin/audit/events')).status, 400, 'sin mes ni referencia');
  assert.equal((await call('GET', '/api/admin/audit/events?request_id=no%20es/una')).status, 400);

  const before = (await call('GET', `/api/admin/audit/events?month=${month}&limit=1`)).body.data.total as number;
  const exported = await call('GET', `/api/admin/audit/export?month=${month}`);
  assert.equal(exported.status, 200);
  assert.match(exported.headers.get('content-type') ?? '', /^application\/x-ndjson; charset=utf-8/);
  assert.equal(exported.headers.get('content-disposition'), `attachment; filename*=UTF-8''auditoria-${month}.jsonl`);
  const text = exported.raw.toString('utf8');
  const lines = text.trimEnd().split('\n');
  assert.equal(lines.length, before, 'tantas líneas como registros');
  const records = lines.map((line) => JSON.parse(line) as { ts: string });
  assert.ok(records[0]!.ts <= records.at(-1)!.ts, 'la primera es la más antigua');
  const onDisk = await readFile(path.join(fx.config.configDir, 'auditoria', `${month}.jsonl`), 'utf8');
  assert.ok(onDisk.startsWith(text), 'las mismas líneas que el archivo, verificables por su huella');
  assert.equal((await auditLines()).at(-1)?.['tool'], 'exportar_auditoria');

  const mine = await call('GET', `/api/admin/audit/export?month=${month}&user=jefa`);
  assert.equal(mine.headers.get('content-disposition'), `attachment; filename*=UTF-8''auditoria-${month}-filtrada.jsonl`);
  const ofReference = await call('GET', `/api/admin/audit/export?request_id=${reference}`);
  assert.equal(ofReference.headers.get('content-disposition'), `attachment; filename*=UTF-8''auditoria-${reference}.jsonl`);
  assert.equal((await call('GET', '/api/admin/audit/export')).status, 400);
});

test('la auditoría por entrada en todos los meses, por fechas y por dirección; cada pedido deja su dirección; listar usuarios y exportar en CSV quedan registrados (SC-2026-032)', async () => {
  const month = new Date().toISOString().slice(0, 7);
  type Line = { ts: string; ids: string[]; address?: string };
  // Ana's account: created this month by the first test, edited last month by the line `before` wrote.
  const byEntry = (await call('GET', '/api/admin/audit/events?entrada=USR-ana&limit=200')).body.data;
  assert.equal(byEntry.meses.length, 2, JSON.stringify(byEntry.meses));
  assert.ok(byEntry.meses.includes(month));
  assert.ok(byEntry.registros.every((record: Line) => record.ids.includes('USR-ana')));
  const today = localDay(new Date());
  const yesterday = localDay(new Date(Date.now() - 86_400_000));
  const sinceToday = (await call('GET', `/api/admin/audit/events?entrada=USR-ana&desde=${today}&limit=200`)).body.data;
  assert.ok(sinceToday.total >= 1 && sinceToday.total < byEntry.total, 'desde hoy deja afuera la del mes pasado');
  assert.ok(sinceToday.registros.every((record: Line) => localDay(new Date(record.ts)) >= today));
  const untilYesterday = (await call('GET', `/api/admin/audit/events?entrada=USR-ana&hasta=${yesterday}&limit=200`)).body.data;
  assert.deepEqual(
    untilYesterday.registros.map((record: Line & { tool: string }) => record.tool),
    ['editar_usuario'],
  );
  assert.equal((await call('GET', '/api/admin/audit/events?desde=2026-13-01')).status, 400, 'una fecha que no existe');
  assert.equal((await call('GET', `/api/admin/audit/events?desde=${today}&hasta=${yesterday}`)).status, 400, '«desde» después de «hasta»');

  // Listing the users is a sensitive read: recorded, with the address of the request, as every request of the panel.
  const listed = await call('GET', '/api/admin/users');
  const line = (await auditLines()).findLast((record) => record['tool'] === 'listar_usuarios')!;
  assert.equal(line['request_id'], listed.headers.get('x-request-id'));
  assert.match(String(line['address']), /127\.0\.0\.1$/);
  // A line without an address: the same reading made by the service itself, as the console does.
  await fx.service.listUsers(actor('jefa', 'admin'));
  const all = (await call('GET', `/api/admin/audit/events?month=${month}&limit=1`)).body.data.total as number;
  const fromHere = (await call('GET', `/api/admin/audit/events?month=${month}&direccion=127.0.0.1&limit=1`)).body.data.total as number;
  assert.ok(fromHere >= 1 && fromHere < all, `${fromHere} de ${all}: la dirección reduce el total`);
  const mapped = (await call('GET', `/api/admin/audit/events?month=${month}&direccion=${encodeURIComponent('::ffff:127.0.0.1')}&limit=1`)).body.data.total;
  assert.equal(mapped, fromHere, 'la misma dirección vista por IPv6 es la misma');

  // The export in CSV: the filters, a header row, one row per record, and it is recorded.
  const ofAna = (await call('GET', '/api/admin/audit/events?entrada=USR-ana&limit=1')).body.data.total as number;
  const csv = await call('GET', '/api/admin/audit/export?entrada=USR-ana&formato=csv');
  assert.equal(csv.status, 200);
  assert.match(csv.headers.get('content-type') ?? '', /^text\/csv; charset=utf-8/);
  assert.equal(csv.headers.get('content-disposition'), `attachment; filename*=UTF-8''auditoria-USR-ana.csv`);
  const text = csv.raw.toString('utf8');
  assert.ok(text.startsWith('\ufeff'), 'con BOM, para que la planilla lo abra como UTF-8');
  const rows = text.slice(1).trimEnd().split('\r\n');
  assert.equal(
    rows[0],
    'fecha,usuario,rol,canal,direccion,operacion,descripcion,entradas,resultado,codigo,commit,referencia,confirmada,veredicto,cantidades,cambios,huella',
  );
  assert.equal(rows.length - 1, ofAna, 'una fila por registro');
  assert.ok(rows.slice(1).every((row) => row.includes('USR-ana')));
  assert.ok(rows[1]!.includes('Editó un usuario'), 'la más antigua primero, con su nombre legible');
  assert.equal((await auditLines()).at(-1)?.['tool'], 'exportar_auditoria');

  // The other two sensitive reads: the configuration of the server and the GitLab credentials.
  for (const [route, tool] of [
    ['/api/admin/server/config', 'ver_configuracion'],
    ['/api/admin/graphs/credentials', 'ver_credenciales_gitlab'],
  ] as const) {
    const read = await call('GET', route);
    assert.equal(read.status, 200, `${route}: ${JSON.stringify(read.body)}`);
    assert.equal((await auditLines()).at(-1)?.['tool'], tool, `${route} queda en la auditoría`);
  }

  const catalog = (await call('GET', '/api/admin/audit/operations')).body.data;
  const reviewer = await users.create({ user: 'rev032', name: 'Revisor 032', email: 'rev032@test.local', role: 'revisor', projects: ['*'], validDays: 30 });
  assert.equal((await call('GET', '/api/admin/audit/operations', { token: reviewer })).status, 403, 'la lista es del administrador');
  assert.ok(['api', 'oauth', 'cuenta', 'panel', 'http'].every((name) => catalog.canales.some((item: { nombre: string }) => item.nombre === name)));
  assert.ok(
    catalog.operaciones.some((item: { nombre: string; etiqueta: string }) => item.nombre === 'listar_usuarios' && item.etiqueta === 'Listó los usuarios'),
  );
});

test('una ruta que no existe responde 404 en JSON, dentro y fuera de /api/admin', async () => {
  const inside = await call('GET', '/api/admin/no-existe');
  assert.deepEqual([inside.status, inside.body.error.code], [404, 'NOT_FOUND']);
  const outside = await call('GET', '/api/otra', { token: null });
  assert.deepEqual([outside.status, outside.body.error.code], [404, 'NOT_FOUND']);
});

test('el límite por dirección responde 429 en el formato de la API, antes de mirar el token', async () => {
  const config = configWith({ limits: { ...fx.config.limits, requestsPerMinutePerIp: 2 } });
  const app = createHttpApp(fx.service, users, config, { webDir });
  const base = await open(listenPanel(app, config));
  await call('GET', '/api/admin/me', { base, token: null });
  await call('GET', '/api/admin/me', { base, token: null });
  const limited = await call('GET', '/api/admin/me', { base });
  assert.deepEqual([limited.status, limited.body.error.code], [429, 'RATE_LIMITED']);
  assert.ok(Number(limited.headers.get('retry-after')) > 0);
});

test('las páginas del panel: CSP con el hash del import map, nada fuera de web/ ni archivos ocultos, y nada por el puerto del MCP', async () => {
  const redirect = await call('GET', '/admin', { token: null });
  assert.deepEqual([redirect.status, redirect.headers.get('location')], [302, '/admin/']);
  const page = await call('GET', '/admin/', { token: null });
  assert.equal(page.status, 200);
  const hash = createHash('sha256').update(IMPORT_MAP).digest('base64');
  const csp = page.headers.get('content-security-policy') ?? '';
  assert.match(csp, new RegExp(`script-src 'self' 'sha256-${hash.replace(/[+/=]/g, '\\$&')}'`));
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /font-src 'self'(;|$)/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.equal(page.headers.get('x-frame-options'), 'DENY');

  const font = await call('GET', '/admin/fonts/plus-jakarta-sans-latin-wght.woff2', { token: null });
  assert.deepEqual([font.status, font.headers.get('content-type'), font.raw.subarray(0, 4).toString('latin1')], [200, 'font/woff2', 'wOF2']);

  const script = await call('GET', '/admin/app.js', { token: null });
  assert.deepEqual([script.status, script.headers.get('x-content-type-options')], [200, 'nosniff']);
  for (const sneaky of ['/admin/..%2f..%2fpackage.json', '/admin/%2e%2e/%2e%2e/package.json', '/admin/.env']) {
    const answer = await rawGet(panel, sneaky);
    assert.ok([403, 404].includes(answer.status), `${sneaky}: ${answer.status}`);
    assert.ok(!answer.body.includes('SECRETO') && !answer.body.includes('"name"'), sneaky);
  }
  assert.equal((await call('GET', '/admin/vendor/no-instalado/x.js', { token: null })).status, 404);
  assert.equal((await call('GET', '/admin/', { token: null, base: mcp })).status, 404);
});

test('con el panel construido, /admin/ sirve web/dist/index.html sin nada en línea; lo que lleva la huella de su contenido se guarda un año y lo demás pregunta cada vez (SC-2026-042, paso G, criterio 7)', async () => {
  const built = await mkdtemp(path.join(os.tmpdir(), 'kb-web-dist-'));
  try {
    await mkdir(path.join(built, 'dist'));
    await writeFile(path.join(built, 'index.html'), `<!doctype html><script type="importmap">${IMPORT_MAP}</script>`);
    await writeFile(path.join(built, 'dist', 'index.html'), '<!doctype html><script type="module" src="./dist/app-0123456789.js"></script>');
    await writeFile(path.join(built, 'dist', 'app-0123456789.js'), 'export {};\n');
    await writeFile(path.join(built, 'dist', 'app-viejo.js'), 'export {};\n');
    await writeFile(path.join(built, 'theme.js'), '// el tema\n');
    const config = configWith();
    const base = await open(listenPanel(createHttpApp(fx.service, users, config, { webDir: built }), config));

    const page = await rawGet(base, '/admin/');
    assert.match(page.body, /app-0123456789\.js/, 'la página construida, no la fuente');
    const headers = await call('GET', '/admin/', { token: null, base });
    const csp = headers.headers.get('content-security-policy') ?? '';
    assert.match(csp, /script-src 'self';/, 'sin el mapa de módulos no queda ningún hash: nada en línea');
    assert.doesNotMatch(csp, /sha256|unsafe-inline/);
    assert.match(csp, /style-src 'self';/);
    assert.equal(headers.headers.get('cache-control'), 'no-cache', 'la página pregunta siempre: es la que nombra los archivos nuevos');

    const app = await call('GET', '/admin/dist/app-0123456789.js', { token: null, base });
    assert.deepEqual([app.status, app.headers.get('cache-control')], [200, 'public, max-age=31536000, immutable']);
    for (const other of ['/admin/dist/app-viejo.js', '/admin/theme.js']) {
      const answer = await call('GET', other, { token: null, base });
      assert.deepEqual([answer.status, answer.headers.get('cache-control')], [200, 'no-cache'], `${other}: sin huella, pregunta`);
    }
    // Criterion 11: a name with the shape of a hash that is not there (the new page asking for a file in the middle of
    // an update) is a 404 that asks again, not one the browser keeps a year.
    const missing = await call('GET', '/admin/dist/app-0000000000.js', { token: null, base });
    assert.equal(missing.status, 404);
    assert.doesNotMatch(missing.headers.get('cache-control') ?? '', /immutable|max-age=31536000/, 'un 404 no se guarda un año');
    // And a hashed file sent compressed (more than 1 KB, SC-2026-041) keeps its year too.
    await writeFile(path.join(built, 'dist', 'estilos-abcdef0123.css'), `a{color:red}\n`.repeat(200));
    const packed = await fetch(`${base}/admin/dist/estilos-abcdef0123.css`, { headers: { 'accept-encoding': 'gzip' } });
    await packed.arrayBuffer();
    assert.deepEqual(
      [packed.status, packed.headers.get('content-encoding'), packed.headers.get('cache-control')],
      [200, 'gzip', 'public, max-age=31536000, immutable'],
    );
  } finally {
    await rm(built, { recursive: true, force: true });
  }
});

test('POST /entries acepta el estado de un cambio o una decisión, y lo rechaza en un tipo que no lo tiene', async () => {
  const modules = await call('GET', '/api/admin/projects/ERP/modules');
  let module = (modules.body.data as Array<{ id: string }>)[0]?.id;
  if (!module) {
    const made = await call('POST', '/api/admin/projects/ERP/modules', { json: { codigo: 'EST', titulo: 'Módulo de estados' } });
    module = made.body.data.id as string;
  }
  const fix = await call('POST', '/api/admin/entries', {
    json: { project: 'ERP', tipo: 'fix', titulo: 'Cobro que queda en análisis', afecta: [module], estado: 'en-analisis', allow_similar: OTHER_CASE },
  });
  assert.equal(fix.status, 201, JSON.stringify(fix.body));
  assert.equal((await call('GET', `/api/admin/entries/${fix.body.data.id}`)).body.data.frontmatter.estado_cambio, 'en-analisis');
  const knowledge = await call('POST', '/api/admin/entries', {
    json: { project: 'ERP', tipo: 'conocimiento', titulo: 'Un hallazgo con estado', estado: 'resuelto' },
  });
  assert.equal(knowledge.status, 400, JSON.stringify(knowledge.body));
});

test('la configuración de los grafos: el revisor la lee y recibe 403 al escribirla, el administrador la escribe, y un cuerpo inválido es 400 campo por campo', async () => {
  const token = await users.create({
    user: 'revisor-grafos',
    name: 'Revisor de Grafos',
    email: 'revisor-grafos@test.local',
    role: 'revisor',
    projects: ['*'],
    validDays: 30,
  });
  const erp = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
  const read = await call('GET', '/api/admin/graphs/config', { token });
  assert.equal(read.status, 200, JSON.stringify(read.body));
  assert.deepEqual(read.body.data.proyectos.ERP.repos, [{ repositorio: erp, configurado: false, activo: false, rama_efectiva: null, perfil_sugerido: 'php' }]);

  const body = { repos: { [erp]: { activo: true, perfil: 'personalizado', excluir: ['vendor/'] } } };
  assert.equal((await call('PUT', '/api/admin/graphs/config/proyectos/ERP', { token, json: body })).status, 403);
  assert.equal((await call('PUT', '/api/admin/graphs/config/constructor', { token, json: { paralelo: 2 } })).status, 403);

  const saved = await call('PUT', '/api/admin/graphs/config/proyectos/ERP', { json: body });
  assert.equal(saved.status, 200, JSON.stringify(saved.body));
  assert.deepEqual(saved.body.data, { proyecto: 'ERP', ...body });
  const builder = await call('PUT', '/api/admin/graphs/config/constructor', { json: { paralelo: 2 } });
  assert.deepEqual([builder.status, builder.body.data.paralelo, builder.body.data.intervaloMinutos], [200, 2, 5]);
  assert.equal((await call('GET', '/api/admin/graphs/config', { token })).body.data.proyectos.ERP.repos[0].configurado, true);

  const invalid = await call('PUT', '/api/admin/graphs/config/proyectos/ERP', { json: { repos: { [erp]: { activo: 'sí', perfil: 'cobol' } } } });
  assert.deepEqual([invalid.status, invalid.body.error.code], [400, 'INVALID_ARGUMENT']);
  assert.deepEqual(
    invalid.body.error.details.problemas.map((problem: { campo: string }) => problem.campo),
    [`repos.${erp}.activo`, `repos.${erp}.perfil`],
  );
  assert.equal((await call('PUT', '/api/admin/graphs/config/constructor', { json: { siempre: true } })).status, 400, 'una clave desconocida');
  const fixed = await call('PUT', '/api/admin/graphs/config/constructor', { json: { graphify: 'C:\\otro\\graphify.js' } });
  assert.deepEqual([fixed.status, fixed.body.error.code], [400, 'INVALID_ARGUMENT'], 'lo fija la instalación del servidor (SC-2026-015)');
  assert.match(fixed.body.error.message, /los fija la instalación del servidor/);
  const foreign = await call('PUT', '/api/admin/graphs/config/proyectos/ERP', {
    json: { repos: { 'https://gitlab.viamatica.com/murano1/otro/repo.git': { activo: true, perfil: 'node-ts' } } },
  });
  assert.deepEqual([foreign.status, foreign.body.error.code], [404, 'NOT_FOUND']);
  assert.equal((await call('PUT', '/api/admin/graphs/config/proyectos/NOEXISTE', { json: { repos: {} } })).status, 404);
});

test('un administrador limitado a ERP que edita a un usuario de todos los proyectos, o da «todos», recibe 403 (SC-2026-016)', async () => {
  const limited = await users.create({
    user: 'admin-erp',
    name: 'Admin de ERP',
    email: 'admin-erp@test.local',
    role: 'admin',
    projects: ['ERP'],
    validDays: 30,
  });
  const edited = await call('PATCH', '/api/admin/users/jefa', { token: limited, json: { nombre: 'Jefa con otro nombre' } });
  assert.deepEqual([edited.status, edited.body.error.code], [403, 'FORBIDDEN'], JSON.stringify(edited.body));
  const everything = await call('POST', '/api/admin/users', {
    token: limited,
    json: { usuario: 'global', nombre: 'Usuario global', email: 'global@test.local', rol: 'lector', proyectos: ['*'] },
  });
  assert.deepEqual([everything.status, everything.body.error.code], [403, 'FORBIDDEN'], JSON.stringify(everything.body));
  const own = await call('POST', '/api/admin/users', {
    token: limited,
    json: { usuario: 'lector-erp', nombre: 'Lector de ERP', email: 'lector-erp@test.local', rol: 'lector', proyectos: ['ERP'] },
  });
  assert.equal(own.status, 201, JSON.stringify(own.body));
});

test('un administrador limitado a ERP recibe 403 en auditoría, respaldos, reinicio, secretos, Salud y lo demás del servidor, y ve solo a los usuarios de ERP (SC-2026-041)', async () => {
  const limited = await users.create({
    user: 'admin-erp2',
    name: 'Otra admin de ERP',
    email: 'admin-erp2@test.local',
    role: 'admin',
    projects: ['ERP'],
    validDays: 30,
  });
  const lector = await users.create({
    user: 'lector-solo-erp',
    name: 'Lector solo de ERP',
    email: 'lse@test.local',
    role: 'lector',
    projects: ['ERP'],
    validDays: 30,
  });
  assert.ok(lector);
  const month = new Date().toISOString().slice(0, 7);
  const serverOperations: Array<[string, string, unknown?]> = [
    ['GET', '/api/admin/audit/verify'],
    ['GET', '/api/admin/audit/months'],
    ['GET', `/api/admin/audit/events?month=${month}`],
    ['GET', '/api/admin/audit/operations'],
    ['GET', `/api/admin/audit/export?month=${month}`],
    ['GET', '/api/admin/backups'],
    ['POST', '/api/admin/backups'],
    ['POST', '/api/admin/backups/kb-respaldo-20261221-1300/test'],
    ['POST', '/api/admin/server/restart'],
    ['PUT', '/api/admin/server/secrets/KB_RESPALDO_CLAVE', { valor: 'una clave de prueba bastante larga' }],
    ['GET', '/api/admin/health'],
    ['POST', '/api/admin/health/refresh'],
    ['GET', '/api/admin/health/notes?ruta=10-Proyectos/x.md'],
    ['POST', '/api/admin/health/repairs', { tipo: 'vault_bloqueado' }],
    // What the security review found still open to it (M1 and M2): the server's notices, sessions, configuration and
    // state, the use of the kit, the GitLab credentials, the OAuth clients, the builder, a sync and a reload.
    ['GET', '/api/admin/avisos-seguridad'],
    ['GET', '/api/admin/sessions/recent'],
    ['GET', '/api/admin/kit'],
    ['GET', '/api/admin/server'],
    ['GET', '/api/admin/server/config'],
    ['GET', '/api/admin/graphs/credentials'],
    ['GET', '/api/admin/oauth/clients'],
    ['POST', '/api/admin/graphs/builder/process', { accion: 'encender' }],
    ['PUT', '/api/admin/graphs/config/constructor', {}],
    ['POST', '/api/admin/vault/sync'],
    ['POST', '/api/admin/vault/reload'],
  ];
  for (const [method, url, json] of serverOperations) {
    const answer = await call(method, url, { token: limited, ...(json === undefined ? {} : { json }) });
    assert.deepEqual([answer.status, answer.body?.error?.code], [403, 'FORBIDDEN'], `${method} ${url}: ${JSON.stringify(answer.body)}`);
    assert.match(answer.body.error.message, /administrador de todos los proyectos/, `${method} ${url}`);
  }
  assert.equal((await call('GET', '/api/admin/health')).status, 200, 'un administrador de todos los proyectos sí');

  // The users: the list shows those within ERP (and itself), and the record, the account and the unlock of another, 403.
  const listed = (await call('GET', '/api/admin/users', { token: limited })).body.data.map((record: { user: string }) => record.user);
  assert.ok(listed.includes('admin-erp2') && listed.includes('lector-solo-erp'), JSON.stringify(listed));
  assert.ok(!listed.includes('jefa'), 'no ve a quien administra todos los proyectos');
  assert.ok(
    (await call('GET', '/api/admin/users')).body.data.some((record: { user: string }) => record.user === 'jefa'),
    'la jefa sí la ve',
  );
  for (const [method, url] of [
    ['GET', '/api/admin/users/jefa'],
    ['GET', '/api/admin/users/jefa/cuenta'],
    ['POST', '/api/admin/users/jefa/desbloquear'],
  ] as const) {
    const answer = await call(method, url, { token: limited });
    assert.deepEqual([answer.status, answer.body?.error?.code], [403, 'FORBIDDEN'], `${method} ${url}: ${JSON.stringify(answer.body)}`);
  }
  assert.equal((await call('GET', '/api/admin/users/lector-solo-erp', { token: limited })).status, 200, 'a uno de los suyos sí');
  assert.equal((await call('GET', '/api/admin/users/admin-erp2', { token: limited })).status, 200, 'y a sí misma');
});

test('un revisor que pone en la ficha de un proyecto el repositorio de otro recibe 409, y una dirección que no es https://<servidor>/<ruta>, 400 (SC-2026-015)', async () => {
  const caja = 'https://gitlab.viamatica.com/murano1/caja/caja.git';
  const created = await call('POST', '/api/admin/projects', {
    json: { codigo: 'CAJA', nombre: 'Caja', descripcion: 'Caja chica', tecnologias: [], repositorios: [caja] },
  });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const erp = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
  const asReviewer = (method: string, url: string, json?: unknown) => call(method, url, { token: tokens['revisora'], ...(json === undefined ? {} : { json }) });
  const setRepositories = async (repositorios: string[]) => {
    const current = await asReviewer('GET', '/api/admin/entries/PRY-ERP');
    return asReviewer('PATCH', '/api/admin/entries/PRY-ERP', {
      expected_version: current.body.data.version,
      operaciones: [{ op: 'set_field', campo: 'repositorios', valor: repositorios }],
    });
  };
  // In another form git writes it, too.
  const taken = await setRepositories([erp, 'https://GitLab.viamatica.com/murano1/caja/caja']);
  assert.deepEqual([taken.status, taken.body.error.code], [409, 'POSSIBLE_DUPLICATE'], JSON.stringify(taken.body));
  assert.match(taken.body.error.message, /ya es del proyecto CAJA: un repositorio es de un solo proyecto$/);
  for (const wrong of ['git@gitlab.viamatica.com:murano1/caja/otro.git', '--upload-pack=touch x', 'https://oauth2:glpat-2@gitlab.viamatica.com/x.git']) {
    const refused = await setRepositories([erp, wrong]);
    assert.deepEqual([refused.status, refused.body.error.code], [400, 'INVALID_ARGUMENT'], wrong);
    assert.doesNotMatch(JSON.stringify(refused.body), /glpat-2/, 'sin mostrar la contraseña');
  }
  const ws = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_ws.git';
  const accepted = await setRepositories([erp, `  ${ws} `]);
  assert.equal(accepted.status, 200, JSON.stringify(accepted.body));
  assert.deepEqual((await asReviewer('GET', '/api/admin/entries/PRY-ERP')).body.data.frontmatter.repositorios, [erp, ws], 'sin blancos');
  // The rest of the file expects ERP with its one repository.
  assert.equal((await setRepositories([erp])).status, 200);
});

test('reconstruir o actualizar ahora desde el panel: el administrador lo pide (201) para un repositorio activo o el proyecto; el revisor recibe 403; uno que no está activo, 404', async () => {
  const update = await call('POST', '/api/admin/graphs/rebuild', { json: { project: 'ERP', modo: 'actualizar' } });
  assert.equal(update.status, 201, JSON.stringify(update.body));
  assert.deepEqual(update.body.data, { pedido: true, proyecto: 'ERP', repos: ['muranov2_erp'], modo: 'actualizar' }, 'el proyecto entero (SC-2026-013)');
  const asked = await call('POST', '/api/admin/graphs/rebuild', { json: { project: 'ERP' } });
  assert.equal(asked.status, 201, JSON.stringify(asked.body));
  assert.deepEqual(asked.body.data, { pedido: true, proyecto: 'ERP', repos: ['muranov2_erp'], modo: 'reconstruir' }, 'sin modo, de cero');
  assert.equal((await call('POST', '/api/admin/graphs/rebuild', { token: tokens['revisora'], json: { project: 'ERP' } })).status, 403);
  assert.equal((await call('POST', '/api/admin/graphs/rebuild', { json: { project: 'ERP', repositorio: 'otro' } })).status, 404);
  assert.equal((await call('POST', '/api/admin/graphs/rebuild', { json: { proyecto: 'ERP' } })).status, 400);
  assert.equal((await call('POST', '/api/admin/graphs/rebuild', { json: { project: 'ERP', modo: 'todo' } })).status, 400, 'un modo inventado');
});

test('el asistente de grafos por el panel (SC-2026-014): lo que muestra y guardar un paso; lo que necesita al constructor, 503 BUILDER_OFF mientras no corre; un cuerpo inválido es 400 y el revisor recibe 403', async () => {
  const view = await call('GET', '/api/admin/graphs/wizard/ERP');
  assert.equal(view.status, 200, JSON.stringify(view.body));
  assert.equal(view.body.data.proyecto, 'ERP');
  const erp = view.body.data.repos[0].repositorio;
  const probe = await call('POST', '/api/admin/graphs/wizard/ERP/repos/test', { json: { repositorios: [erp] } });
  assert.deepEqual([probe.status, probe.body.error.code], [503, 'BUILDER_OFF']);
  assert.equal((await call('GET', `/api/admin/graphs/wizard/ERP/branches?repositorio=${encodeURIComponent(erp)}`)).status, 503);
  const invented = await call('POST', '/api/admin/graphs/wizard/ERP/preview', { json: { repositorio: erp, rama: 'development', perfil: 'cobol' } });
  assert.equal(invented.status, 400, 'un perfil inventado');
  const saved = await call('PUT', '/api/admin/graphs/wizard/ERP', { json: { paso: 2 } });
  assert.deepEqual([saved.status, saved.body.data.paso], [200, 2]);
  assert.equal((await call('GET', '/api/admin/graphs/wizard/ERP')).body.data.paso, 2, 'al volver, el paso guardado');
  assert.equal((await call('PUT', '/api/admin/graphs/wizard/ERP', { json: { paso: 9 } })).status, 400);
  assert.equal((await call('GET', '/api/admin/graphs/wizard/ERP', { token: tokens['revisora'] })).status, 403);
  assert.equal((await call('GET', '/api/admin/graphs/nodes?project=ERP&repo=muranov2_erp')).status, 400, 'sin texto que buscar');
});

test('Sistema → Servidor lanzado a mano: el estado dice que no tiene supervisor, y reiniciar o reemplazar un secreto responden 409 NOT_SUPERVISED (SC-2026-023)', async () => {
  const view = await call('GET', '/api/admin/server');
  assert.deepEqual(
    [view.status, view.body.data.supervisado, view.body.data.reinicios, view.body.data.registro, typeof view.body.data.pid, typeof view.body.data.memoria_mb],
    [200, false, [], [], 'number', 'number'],
  );
  const restart = await call('POST', '/api/admin/server/restart');
  assert.deepEqual([restart.status, restart.body.error.code], [409, 'NOT_SUPERVISED']);
  const secret = await call('PUT', '/api/admin/server/secrets/db', { json: { valor: 'una-clave-cualquiera' } });
  assert.deepEqual([secret.status, secret.body.error.code], [409, 'NOT_SUPERVISED']);
  assert.equal((await call('PUT', '/api/admin/server/secrets/otro', { json: { valor: 'x' } })).status, 404, 'solo db y respaldo');
  // A reviewer of its own: the test runs alone too, without the ones before it.
  const reviewer = await users.create({
    user: 'revisor.servidor',
    name: 'Revisor del Servidor',
    email: 'revisor.servidor@test.local',
    role: 'revisor',
    projects: ['*'],
    validDays: 30,
  });
  assert.equal((await call('GET', '/api/admin/server', { token: reviewer })).status, 403, 'del administrador');
});

test('el respaldo programado corre a su hora con un reloj de prueba y conserva los últimos N; dos a la vez, 409 BACKUP_RUNNING; sin clave, 409 NO_BACKUP_KEY (SC-2026-025, criterio 3)', async () => {
  let clock = new Date(2026, 11, 7, 12, 59);
  const dir = path.join(fx.root, 'respaldos-programados');
  // A configuration of its own: the schedule changes it in place.
  const config = configWith({
    backup: { dir, time: '13:00', keep: 2 },
    limits: { ...fx.config.limits },
    manualAuthor: { ...fx.config.manualAuthor },
    graphs: { ...fx.config.graphs },
    auth: {},
  });
  const tmpdir = path.join(fx.root, 'temporales-programados');
  const service = await openService(fx, { config, users, now: () => clock, backups: { passphrase: 'clave de la programación', tmpdir } });
  assert.equal(await service.tickBackups(), undefined, 'antes de la hora, nada');
  clock = new Date(2026, 11, 7, 13, 0);
  const first = await service.tickBackups();
  assert.deepEqual([first?.resultado, first?.origen, first?.por], ['ok', 'programado', 'servidor'], JSON.stringify(first));
  clock = new Date(2026, 11, 7, 18, 30);
  assert.equal(await service.tickBackups(), undefined, 'una vez por día');
  for (const day of [8, 9]) {
    clock = new Date(2026, 11, day, 13, 5);
    assert.equal((await service.tickBackups())?.resultado, 'ok', `día ${day}`);
  }
  assert.deepEqual((await readdir(dir)).sort(), ['kb-respaldo-20261208-1305', 'kb-respaldo-20261209-1305'], 'conserva los 2 más nuevos');
  assert.deepEqual(await readdir(tmpdir), [], 'nada en claro quedó atrás');

  // From the panel: one at a time.
  const base = await open(listenPanel(createHttpApp(service, users, config), config));
  clock = new Date(2026, 11, 10, 13, 5);
  const started = await call('POST', '/api/admin/backups', { base });
  assert.equal(started.status, 202, JSON.stringify(started.body));
  const again = await call('POST', '/api/admin/backups', { base });
  assert.deepEqual([again.status, again.body.error.code], [409, 'BACKUP_RUNNING']);
  // The day's scheduled one, while another runs: it waits, without marking the day.
  assert.equal(await service.tickBackups(), undefined, 'mientras corre otro, espera');
  await service.backupsIdle();
  assert.equal((await service.tickBackups())?.origen, 'programado', 'y corre en el minuto siguiente');
  const view = await call('GET', '/api/admin/backups', { base });
  assert.equal(view.status, 200);
  assert.deepEqual(view.body.data.programacion, { hora: '13:00', conservar: 2 });
  assert.equal(view.body.data.clave_cargada, true);
  assert.deepEqual(
    view.body.data.respaldos.map((one: { origen: string }) => one.origen),
    ['programado', 'pedido', 'programado', 'programado', 'programado'],
    'el más nuevo primero',
  );
  assert.ok(!JSON.stringify(view.body).includes('clave de la programación'), 'la clave no sale por ninguna ruta');

  // The schedule, as a change of the configuration: checked, written and applied at once.
  const file = path.join(fx.config.configDir, 'kb.config.json');
  await writeFile(file, `${JSON.stringify({ vaultDir: fx.config.vaultDir, backup: { dir, time: '13:00', keep: 2 } })}\n`, 'utf8');
  try {
    const wrong = await call('PUT', '/api/admin/backups/schedule', { base, json: { hora: '25:00', conservar: 2 } });
    assert.deepEqual([wrong.status, wrong.body.error.details.problemas[0].campo], [400, 'backup.time']);
    const changed = await call('PUT', '/api/admin/backups/schedule', { base, json: { hora: '02:30', conservar: 5 } });
    assert.equal(changed.status, 200, JSON.stringify(changed.body));
    assert.deepEqual(changed.body.data.aplicadas.sort(), ['backup.keep', 'backup.time']);
    assert.deepEqual(config.backup, { dir, time: '02:30', keep: 5 });
    const off = await call('PUT', '/api/admin/backups/schedule', { base, json: { hora: null, conservar: 5 } });
    assert.equal(off.status, 200);
    assert.equal(config.backup.time, undefined, 'sin hora, el servidor no respalda solo');
    // The month of the test's clock, the one its lines are in: the trail has others (SC-2026-032 adds last month's).
    const { records } = await fx.audit.read(clock.toISOString().slice(0, 7), { tool: 'programar_respaldo' });
    assert.ok(records.some((record) => record.cambios?.some((change) => change.clave === 'backup.time' && change.despues === '02:30')));
  } finally {
    await rm(file, { force: true });
  }

  // Without the passphrase: neither from the panel nor scheduled.
  const elsewhere = path.join(fx.root, 'respaldos-sin-clave');
  const keyless = await openService(fx, {
    config: { ...config, backup: { dir: elsewhere, time: '00:00', keep: 2 } },
    users,
    now: () => clock,
    backups: { tmpdir },
  });
  const refused = await call('POST', '/api/admin/backups', { base: await open(listenPanel(createHttpApp(keyless, users, config), config)) });
  assert.deepEqual([refused.status, refused.body.error.code], [409, 'NO_BACKUP_KEY']);
  // The next day: the same history says the 10th already had its scheduled backup.
  clock = new Date(2026, 11, 11, 0, 5);
  const failed = await keyless.tickBackups();
  assert.deepEqual([failed?.resultado, failed?.motivo?.startsWith('El respaldo va siempre cifrado')], ['fallo', true]);
  await assert.rejects(readdir(elsewhere), { code: 'ENOENT' }, 'sin clave, ni la carpeta de destino');
  assert.match(keyless.status().problemas.join('\n'), /no hay clave de respaldo/);
});

test('la clave del respaldo de menos de 20 caracteres no se guarda; la huella de descifrar.mjs sale en el estado; el programado y «Respaldar ahora» a la vez dejan un solo respaldo (SC-2026-040, criterio 4)', async () => {
  // Checked before the supervisor is asked: this server runs without one, so a valid value gets 409 NOT_SUPERVISED.
  const short = await call('PUT', '/api/admin/server/secrets/respaldo', { json: { valor: 'diecinueve-letras-x' } });
  assert.deepEqual([short.status, short.body.error.code, short.body.error.details.problemas[0].campo], [400, 'INVALID_ARGUMENT', 'valor']);
  const long = await call('PUT', '/api/admin/server/secrets/respaldo', { json: { valor: 'diecinueve-letras-xy' } });
  assert.deepEqual([long.status, long.body.error.code], [409, 'NOT_SUPERVISED'], 'con 20, pasa');
  const database = await call('PUT', '/api/admin/server/secrets/db', { json: { valor: 'corta' } });
  assert.deepEqual([database.status, database.body.error.code], [409, 'NOT_SUPERVISED'], 'el mínimo es solo de la clave del respaldo');

  const view = await call('GET', '/api/admin/backups');
  const decryptor = await readFile(new URL('../scripts/descifrar-respaldo.mjs', import.meta.url));
  assert.equal(view.body.data.descifrador_sha256, createHash('sha256').update(decryptor).digest('hex'));

  // The scheduled one takes the turn before it marks the day: a «Respaldar ahora» in that moment finds it taken.
  // A day the scheduled backups of the tests before did not mark.
  const clock = new Date(2026, 11, 20, 13, 0);
  const config = configWith({
    backup: { dir: path.join(fx.root, 'respaldos-a-la-vez'), time: '13:00', keep: 5 },
    limits: { ...fx.config.limits },
    manualAuthor: { ...fx.config.manualAuthor },
    graphs: { ...fx.config.graphs },
    auth: {},
  });
  const tmpdir = path.join(fx.root, 'temporales-a-la-vez');
  const service = await openService(fx, { config, users, now: () => clock, backups: { passphrase: 'la clave de los dos a la vez', tmpdir } });
  const scheduled = service.tickBackups();
  await assert.rejects(service.startBackup(actor('admin', 'admin')), (error: { code?: string }) => error.code === 'BACKUP_RUNNING');
  assert.equal((await scheduled)?.origen, 'programado');
  await service.backupsIdle();
  // The history is the fixture's, shared with the tests before: what this one made is in its own folder.
  assert.equal((await readdir(config.backup.dir)).length, 1, 'un solo respaldo');
  assert.equal((await service.backupStatus(actor('admin', 'admin'))).respaldos[0]?.origen, 'programado');
});

test('las cuentas desde el panel (SC-2026-026): una de servicio revisor se rechaza y la de contribuidor da su token una sola vez; registrar y quitar un cliente OAuth piden la sesión confirmada y quedan en la auditoría; sin la base, el alta con enlace no crea a nadie', async () => {
  const noLink = await call('POST', '/api/admin/users', {
    json: { usuario: 'sin-enlace', nombre: 'Sin enlace', email: 'sin-enlace@test.local', rol: 'lector', proyectos: ['ERP'], entrega: 'enlace' },
  });
  assert.deepEqual([noLink.status, noLink.body.error.code], [501, 'NOT_CONFIGURED']);
  assert.equal((await call('GET', '/api/admin/users/sin-enlace')).status, 404, 'no se creó');

  const isActive = (user: string) => users.list().some((record) => record.user === user && record.active);
  const publicUrl = 'https://kb.test:8787';
  const withAccounts = await openService(fx, {
    users,
    accounts: new MemoryAccounts(isActive),
    oauth: new MemoryOAuth(isActive),
    passwords: new PasswordHasher(4, { N: 2 ** 10, r: 8, p: 1, keylen: 64 }),
    config: { ...fx.config, publicUrl },
  });
  const config = configWith({ publicUrl });
  const base = await open(listenPanel(createHttpApp(withAccounts, users, config), config));
  // jefa enters with a password and her second factor, as the panel does, and confirms her session.
  const { contrasena } = await withAccounts.setTemporaryPassword(actor('jefa', 'admin'), 'jefa', 'prueba');
  const first = await call('POST', '/api/admin/session', { base, token: null, json: { usuario: 'jefa', contrasena } });
  assert.equal(first.status, 201, JSON.stringify(first.body));
  const changed = await call('PUT', '/api/admin/me/contrasena', {
    base,
    token: first.body.data.token,
    json: { actual: contrasena, nueva: 'una frase propia y bastante larga' },
  });
  assert.equal(changed.status, 200, JSON.stringify(changed.body));
  const setup = await call('POST', '/api/admin/me/segundo-factor', { base, token: changed.body.data.token });
  const enrolled = await call('POST', '/api/admin/me/segundo-factor/confirmar', {
    base,
    token: changed.body.data.token,
    json: { codigo: totpAt(base32Decode(setup.body.data.clave), new Date()) },
  });
  assert.equal(enrolled.status, 200, JSON.stringify(enrolled.body));
  const token = enrolled.body.data.token;
  const codes: string[] = enrolled.body.data.codigos_respaldo;

  const robot = { usuario: 'prueba-humo', nombre: 'Prueba de humo', email: 'humo@test.local', proyectos: ['ERP'], dias: 30, servicio: true };
  const reviewer = await call('POST', '/api/admin/users', { base, token, json: { ...robot, rol: 'revisor' } });
  assert.deepEqual([reviewer.status, reviewer.body.error.code], [400, 'INVALID_ARGUMENT']);
  assert.match(reviewer.body.error.message, /como mucho a contribuidor/);
  const undated = await call('POST', '/api/admin/users', { base, token, json: { ...robot, rol: 'contribuidor', dias: undefined } });
  assert.equal(undated.status, 400, 'sin días elegidos a mano');
  const created = await call('POST', '/api/admin/users', { base, token, json: { ...robot, rol: 'contribuidor' } });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  assert.match(created.body.data.token, /^kb_[\w-]{43}$/);
  assert.deepEqual([created.body.data.usuario.service, created.body.data.enlace], [true, undefined]);
  const shown = await call('GET', '/api/admin/users/prueba-humo', { base, token });
  assert.equal(JSON.stringify(shown.body).includes(created.body.data.token), false, 'el token, una sola vez');

  const unconfirmed = await call('POST', '/api/admin/oauth/clients', { base, token, json: { nombre: 'Claude Code de Jorge', puerto: 8080 } });
  assert.deepEqual([unconfirmed.status, unconfirmed.body.error.code], [403, 'CONFIRMATION_REQUIRED']);
  const confirmed = await call('POST', '/api/admin/me/confirmar', { base, token, json: { codigo: codes.pop() } });
  assert.equal(confirmed.status, 200, JSON.stringify(confirmed.body));
  const registered = await call('POST', '/api/admin/oauth/clients', { base, token, json: { nombre: 'Claude Code de Jorge', puerto: 8080 } });
  assert.equal(registered.status, 201, JSON.stringify(registered.body));
  const clientId: string = registered.body.data.client_id;
  assert.match(registered.body.data.comando, new RegExp(`--client-id ${clientId} --callback-port 8080 kb ${publicUrl}/mcp$`));
  const listed = await call('GET', '/api/admin/oauth/clients', { base, token });
  assert.deepEqual(
    listed.body.data.map((client: { client_id: string; origen: string }) => [client.client_id, client.origen]),
    [[clientId, 'manual']],
  );
  const removed = await call('DELETE', `/api/admin/oauth/clients/${clientId}`, { base, token });
  assert.deepEqual([removed.status, removed.body.data], [200, { client_id: clientId, quitado: true }]);
  assert.equal((await call('DELETE', `/api/admin/oauth/clients/${clientId}`, { base, token })).status, 404);
  const lines = await auditLines();
  for (const tool of ['registrar_cliente', 'quitar_cliente']) {
    const line = lines.findLast((record) => record['tool'] === tool && record['result'] === 'ok');
    assert.deepEqual([line?.['user'], line?.['client'], line?.['confirmada']], ['jefa', 'panel', true], tool);
  }
  const reader = await call('GET', '/api/admin/oauth/clients', { base, token: tokens['ana'] });
  assert.equal(reader.status, 401, 'un token personal no abre el panel con la base');
});

test('la gestión de entradas por el panel (SC-2026-027): la papelera responde antes que la ruta de una entrada, las opciones de un módulo, el historial con cursor, los filtros nuevos y 409 NOT_EMPTY', async () => {
  const trash = await call('GET', '/api/admin/entries/deleted?project=ERP&limit=5', { token: tokens['revisora'] });
  assert.equal(trash.status, 200, JSON.stringify(trash.body));
  assert.ok(Array.isArray(trash.body.data.results), 'la papelera, no una entrada llamada «deleted»');

  const created = await call('POST', '/api/admin/projects/ERP/modules', {
    json: { codigo: 'GRT', titulo: 'Garantías de cartera vencida', descripcion: 'Garantías que respaldan la cartera.' },
  });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  // The module is one more commit of the project: there is a second page.
  const first = await call('GET', '/api/admin/projects/ERP/history?limit=1');
  assert.deepEqual([first.status, first.body.data.next_cursor], [200, '1']);
  const second = await call('GET', `/api/admin/projects/ERP/history?limit=1&cursor=${first.body.data.next_cursor}`);
  assert.notEqual(second.body.data.commits[0].sha, first.body.data.commits[0].sha, 'la página siguiente');

  assert.equal((await call('GET', '/api/admin/entries?project=ERP&orden=titulo&tags=cobranza&actualizado_desde=2026-01-01&limit=5')).status, 200);
  assert.equal((await call('GET', '/api/admin/entries?orden=azar')).status, 400, 'un orden que no existe');

  const options = await call('GET', `/api/admin/projects/ERP/modules/${created.body.data.id}/options`, { token: tokens['revisora'] });
  assert.deepEqual([options.status, options.body.data.results], [200, []]);

  const project = await call('GET', '/api/admin/entries/PRY-ERP');
  assert.ok(project.body.data.contiene > 0, 'la ficha dice cuánto tiene');
  const refused = await call('POST', '/api/admin/proposals', {
    json: { id: 'PRY-ERP', tipo_cambio: 'eliminar', expected_version: project.body.data.version, motivo: 'Probar la guardia de eliminación.' },
  });
  assert.deepEqual([refused.status, refused.body.error.code], [409, 'NOT_EMPTY']);
});

test('el panel lee entera una nota de 150.000 caracteres, y su propuesta, y edita una sección; get_entry por MCP sigue cortando en 60.000 (SC-2026-028)', async () => {
  const author = actor('dev1', 'contribuidor');
  const note = await fx.service.create(author, { project: 'ERP', tipo: 'conocimiento', titulo: 'Catálogo largo de la cartera' });
  const row = "| CAR-0001 | Cartera vencida a más de 90 días | `estado = 'V'` |\n";
  const table = `| Código | Detalle | Condición |\n|---|---|---|\n${row.repeat(Math.ceil(150_000 / row.length))}| CAR-FIN | La última fila | — |`;
  const created = await fx.service.get(author, { id: note.id });
  await fx.service.update(author, {
    id: note.id,
    expected_version: created.version,
    operaciones: [{ op: 'replace_section', seccion: 'Descripción', contenido: table }],
  });

  const agent = await fx.service.get(author, { id: note.id });
  assert.deepEqual([agent.truncated, agent.body.length], [true, 60_000], 'un agente, por MCP, lee hasta 60.000 caracteres');
  const read = await call('GET', `/api/admin/entries/${note.id}`);
  assert.equal(read.status, 200, JSON.stringify(read.body).slice(0, 300));
  assert.equal(read.body.data.truncated, false, 'el panel la recibe entera');
  assert.ok(read.body.data.body.length > 150_000 && read.body.data.body.includes('| CAR-FIN | La última fila | — |'), 'con su última fila');

  const edited = await call('PATCH', `/api/admin/entries/${note.id}`, {
    json: {
      expected_version: read.body.data.version,
      operaciones: [{ op: 'replace_section', seccion: 'Evidencia', contenido: 'La cartera se revisa cada lunes contra el reporte de cobranza.' }],
    },
  });
  assert.equal(edited.status, 200, JSON.stringify(edited.body).slice(0, 300));
  const again = await call('GET', `/api/admin/entries/${note.id}`);
  assert.ok(again.body.data.body.includes('cada lunes') && again.body.data.body.includes('| CAR-FIN |'), 'la sección cambió y la tabla sigue entera');

  const proposal = await fx.service.propose(author, {
    id: note.id,
    tipo_cambio: 'reemplazar_cuerpo',
    expected_version: again.body.data.version,
    contenido_propuesto: `${again.body.data.body}\n\nUna línea más al final del catálogo.`,
    motivo: 'Agregar una línea al catálogo de la cartera.',
  });
  const shown = await call('GET', `/api/admin/proposals/${proposal.id}`);
  assert.equal(shown.status, 200, JSON.stringify(shown.body).slice(0, 300));
  assert.equal(shown.body.data.truncated, false, 'la propuesta también llega entera');
  assert.ok(shown.body.data.body.includes('Una línea más al final del catálogo.'), 'con el final del contenido propuesto');
});

test('el revisor de un proyecto descarga sus documentos, también una versión anterior, y la auditoría guarda cuál; el de otro proyecto y un contribuidor reciben 403 (SC-2026-029)', async () => {
  const create = (user: string, role: 'revisor' | 'contribuidor', projects: string[]) =>
    users.create({ user, name: `Persona ${user}`, email: `${user}@test.local`, role, projects, validDays: 30 });
  const reviewer = await create('rev-erp', 'revisor', ['ERP']);
  const stranger = await create('rev-asm', 'revisor', ['ASM']);
  const contributor = await create('con-erp', 'contribuidor', ['ERP']);

  const v1 = Buffer.from(`%PDF-1.7\n% contrato ${Date.now()}\n%%EOF\n`);
  const v2 = Buffer.concat([v1, Buffer.from('% adenda\n')]);
  const created = await call('POST', '/api/admin/documents?project=ERP&fileName=Contrato.pdf', { bytes: v1 });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const id = String(created.body.data.id);
  const updated = await call('POST', `/api/admin/documents/${id}/versions?fileName=Contrato%20con%20adenda.pdf&notas=Suma%20la%20adenda`, { bytes: v2 });
  assert.equal(updated.status, 200, JSON.stringify(updated.body));

  const versions = await call('GET', `/api/admin/documents/${id}/versions`, { token: reviewer });
  assert.equal(versions.status, 200, JSON.stringify(versions.body));
  const list = versions.body.data.versiones as Array<{ commit: string; version: string; archivo: string; nota?: string; por: string }>;
  assert.deepEqual(
    list.map((version) => [version.version, version.archivo, version.nota]),
    [
      ['2', 'Contrato con adenda.pdf', 'Suma la adenda'],
      ['1', 'Contrato.pdf', 'versión inicial'],
    ],
  );

  const current = await call('GET', `/api/admin/documents/${id}/archivo`, { token: reviewer });
  assert.equal(current.status, 200);
  assert.ok(current.raw.equals(v2), 'sin commit, la vigente');
  const old = await call('GET', `/api/admin/documents/${id}/archivo?commit=${list[1]!.commit}`, { token: reviewer });
  assert.equal(old.status, 200);
  assert.ok(old.raw.equals(v1), 'la versión 1, estando vigente la 2');
  assert.match(old.headers.get('content-disposition') ?? '', /Contrato\.pdf/);
  assert.equal(old.headers.get('x-kb-integro'), 'true');
  const line = (await auditLines()).filter((entry) => entry['tool'] === 'descargar_documento').at(-1);
  assert.deepEqual([line?.['user'], line?.['ids'], line?.['commit']], ['rev-erp', [id], list[1]!.commit], 'quién, qué documento y qué versión');

  // Of another project, it does not exist for it (SC-2026-041). A contributor of the project downloads the current
  // version since SC-2026-053 («Consulta»), never an older one nor the list of versions.
  for (const [token, path, status] of [
    [stranger, `/api/admin/documents/${id}/archivo`, 404],
    [stranger, `/api/admin/documents/${id}/versions`, 404],
    [contributor, `/api/admin/documents/${id}/archivo`, 200],
    [contributor, `/api/admin/documents/${id}/archivo?commit=${list[1]!.commit}`, 403],
    [contributor, `/api/admin/documents/${id}/versions`, 403],
  ] as const) {
    assert.equal((await call('GET', path, { token })).status, status, `${path} con otro proyecto o sin el rol`);
  }
  assert.equal((await call('GET', `/api/admin/documents/${id}/archivo?commit=no-es-un-commit`, { token: reviewer })).status, 400);
});

test('el mapa de la base de datos por el panel (SC-2026-030): el administrador simula e importa el archivo; un revisor ve el resumen y la lista, filtra, describe una tabla y no importa', async () => {
  assert.equal(
    (await call('POST', '/api/admin/projects', { json: { codigo: 'BDA', nombre: 'Base admin', descripcion: 'Proyecto de prueba del mapa' } })).status,
    201,
  );
  const model = Buffer.from(JSON.stringify(sampleModel()));
  const simulated = await call('POST', '/api/admin/projects/BDA/database/import?simular=true', { bytes: model });
  assert.equal(simulated.status, 200, JSON.stringify(simulated.body));
  assert.deepEqual([simulated.body.data.simulacion, simulated.body.data.nuevas.length, simulated.body.data.commit], [true, 4, undefined]);
  const imported = await call('POST', '/api/admin/projects/BDA/database/import', { bytes: model });
  assert.equal(imported.status, 200, JSON.stringify(imported.body));
  assert.ok(imported.body.data.commit);
  const replacing = await call('POST', '/api/admin/projects/BDA/database/import?simular=true&reemplazar_esquema=otra_base', { bytes: model });
  assert.deepEqual([replacing.status, replacing.body.error?.code], [400, 'INVALID_ARGUMENT'], 'el esquema que reemplaza llega al servicio, que lo comprueba');
  const lines = (await auditLines()).filter((line) => line['tool'] === 'importar_bd' && line['result'] === 'ok').slice(-2);
  assert.deepEqual(
    lines.map((line) => [line['client'], line['commit'] === undefined]),
    [
      ['panel', true],
      ['panel', false],
    ],
    'la simulación y la importación, en la auditoría con el canal del panel',
  );

  const reviewer = await users.create({
    user: 'rev-bda',
    name: 'Revisora del mapa',
    email: 'rev-bda@test.local',
    role: 'revisor',
    projects: ['BDA'],
    validDays: 30,
  });
  const asReviewer = (method: string, url: string, options: { json?: unknown; bytes?: Buffer } = {}) => call(method, url, { token: reviewer, ...options });
  const summary = await asReviewer('GET', '/api/admin/projects/BDA/database');
  assert.deepEqual([summary.status, summary.body.data.tablas, summary.body.data.con_descripcion], [200, 4, 0], JSON.stringify(summary.body));
  const names = async (query: string) =>
    ((await asReviewer('GET', `/api/admin/projects/BDA/database/tables?${query}`)).body.data.tablas as Array<{ nombre: string }>).map((table) => table.nombre);
  assert.deepEqual(await names('prefijo=con'), ['con_asientos', 'con_cuentas']);

  const describe = async (seccion: string) => {
    const entry = await asReviewer('GET', '/api/admin/entries/TBL-BDA-CON_CUENTAS');
    return asReviewer('PATCH', '/api/admin/entries/TBL-BDA-CON_CUENTAS', {
      json: { expected_version: entry.body.data.version, operaciones: [{ op: 'replace_section', seccion, contenido: 'El plan de cuentas de la empresa.' }] },
    });
  };
  const described = await describe('Descripción');
  assert.equal(described.status, 200, JSON.stringify(described.body));
  assert.deepEqual(await names('sin_descripcion=true'), ['con_asientos', 'empresas', 'v_saldos']);
  assert.equal((await describe('Columnas')).status, 400, 'las columnas vienen de la base: no se editan');

  const refused = await asReviewer('POST', '/api/admin/projects/BDA/database/import?simular=true', { bytes: model });
  assert.deepEqual([refused.status, refused.body.error.code], [403, 'FORBIDDEN'], 'importar es del administrador, también simular');
  const outsider = await users.create({
    user: 'rev-otro',
    name: 'Revisor de otro',
    email: 'rev-otro@test.local',
    role: 'revisor',
    projects: ['ERP'],
    validDays: 30,
  });
  assert.equal((await call('GET', '/api/admin/projects/BDA/database/tables', { token: outsider })).status, 403, 'ni el mapa de un proyecto que no ve');
});

test('las reparaciones nuevas de Salud: un revisor no repara el vault, ni un administrador limitado a un proyecto (SC-2026-044, criterio 4)', async () => {
  const reviewer = await users.create({ user: 'rev044', name: 'Revisor 044', email: 'rev044@test.local', role: 'revisor', projects: ['*'], validDays: 30 });
  const limited = await users.create({
    user: 'admin-erp044',
    name: 'Admin de ERP 044',
    email: 'admin-erp044@test.local',
    role: 'admin',
    projects: ['ERP'],
    validDays: 30,
  });
  const id = 'CON-ERP-20990101-AAAA';
  const repairs: unknown[] = [
    { tipo: 'enlace_roto', id, enlace: 'CON-ERP-20990101-ZZZZ', accion: 'reemplazar', destino: 'PRY-ERP' },
    { tipo: 'enlace_roto', id, enlace: 'CON-ERP-20990101-ZZZZ', accion: 'quitar' },
    { tipo: 'campo_invalido', id, campo: 'estado', valor: 'vigente' },
    { tipo: 'contenido_duplicado', a: id, b: 'CON-ERP-20990101-BBBB', accion: 'relacionar' },
  ];
  for (const [who, token] of [
    ['revisor', reviewer],
    ['administrador limitado', limited],
  ] as const) {
    for (const json of repairs) {
      const answer = await call('POST', '/api/admin/health/repairs', { token, json });
      assert.deepEqual([answer.status, answer.body?.error?.code], [403, 'FORBIDDEN'], `${who}: ${JSON.stringify(json)}`);
    }
    const links = await call('GET', `/api/admin/health/links?id=${id}&enlace=CON-ERP-20990101-ZZZZ`, { token });
    assert.equal(links.status, 403, `${who}: las sugerencias de un enlace`);
  }
  // The administrator of every project gets to the repair: the finding is not there, so it says so.
  const gone = await call('POST', '/api/admin/health/repairs', { json: repairs[1] });
  assert.deepEqual([gone.status, gone.body.error.code], [409, 'FINDING_GONE']);
  const wrong = await call('POST', '/api/admin/health/repairs', { json: { tipo: 'campo_invalido', id, campo: 'Mal Campo', valor: 'x' } });
  assert.equal(wrong.status, 400, 'un nombre de campo que no es de las reglas');
});

test('«Seguimiento» muestra a un revisor solo personas y cambios de sus proyectos; la línea de tiempo trae registro, evidencia, veredicto e integración en orden (SC-2026-045, criterio 3)', async () => {
  // A vault of its own, with a builder that finds every commit: on its branch and on the main branch.
  const own = await createFixture();
  try {
    const service = await openService(own, {
      askBuilder: async (question) =>
        question.tipo === 'commits' || question.tipo === 'integracion' ? { estan: question.commits, faltan: [], equivalentes: [] } : {},
    });
    const repo = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
    const casRepo = 'https://gitlab.viamatica.com/murano1/casa/casa_valores.git';
    const admin = actor('admin', 'admin');
    const card = await service.get(admin, { id: 'PRY-ERP' });
    await service.update(admin, { id: 'PRY-ERP', expected_version: card.version, operaciones: [{ op: 'set_field', campo: 'rama_principal', valor: 'main' }] });
    await service.configureProjectGraphs(admin, 'ERP', { repos: { [repo]: { activo: true, perfil: 'php' } } });
    await service.createProject(admin, {
      codigo: 'CAS',
      nombre: 'Casa de valores',
      descripcion: 'La casa de valores',
      tecnologias: [],
      repositorios: [casRepo],
    });
    const module = await service.create(admin, { project: 'ERP', tipo: 'modulo', titulo: 'Caja', campos: { codigo_modulo: 'CAJ' } });
    const casModule = await service.create(admin, { project: 'CAS', tipo: 'modulo', titulo: 'Custodia', campos: { codigo_modulo: 'CUS' } });
    const ana = actor('ana', 'contribuidor', ['ERP']);
    const beto = actor('beto', 'contribuidor', ['CAS']);
    const rita = actor('rita', 'revisor', ['ERP']);
    const change = (who: typeof ana, project: string, afecta: string, titulo: string) =>
      service.create(who, {
        project,
        tipo: 'fix',
        titulo,
        estado: 'resuelto',
        repositorio: project === 'CAS' ? casRepo : repo,
        afecta: [afecta],
        campos: { rama: 'trabajo', commits: ['abc1234'] },
        allow_similar: { distinta_porque: 'Otro caso de la prueba, distinto de los parecidos' },
        secciones: { Problema: `${titulo}, al cerrar el día.` },
      });
    const traced = await change(ana, 'ERP', module.id, 'La caja no cerraba el turno');
    const waiting = await change(ana, 'ERP', module.id, 'La caja repetía el depósito');
    await change(beto, 'CAS', casModule.id, 'La custodia no cuadraba');
    await service.idle();
    // A second apart, so the verdict comes after the evidence also by the clock of git.
    await new Promise((resolve) => setTimeout(resolve, 1100));
    const shown = await service.get(rita, { id: traced.id });
    await service.update(rita, {
      id: traced.id,
      expected_version: shown.version,
      operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Probado en el ambiente de pruebas con datos reales.' }],
    });
    await service.idle();

    const ownUsers = new UserStore(own.config.configDir);
    await ownUsers.load();
    const reviewer = await ownUsers.create({
      user: 'rita',
      name: 'Rita Revisora',
      email: 'rita@test.local',
      role: 'revisor',
      projects: ['ERP'],
      validDays: 30,
    });
    const contributor = await ownUsers.create({ user: 'ana', name: 'Ana', email: 'ana@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 });
    const config = { ...own.config, port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
    const server = listenPanel(createHttpApp(service, ownUsers, config), config);
    assert.ok(server);
    if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const get = async (url: string, token: string) => {
      const response = await fetch(`${base}/api/admin${url}`, { headers: { authorization: `Bearer ${token}` } });
      // biome-ignore lint/suspicious/noExplicitAny: each route answers its own shape.
      return { status: response.status, body: (await response.json()) as any };
    };
    try {
      const work = await get('/work', reviewer);
      assert.equal(work.status, 200, JSON.stringify(work.body));
      const people = work.body.data.personas as Array<{ usuario: string; nombre?: string; esperando_qa: Array<{ id: string }>; frenado: boolean }>;
      assert.deepEqual(
        people.map((row) => row.usuario),
        ['ana'],
        'beto es de CAS: no lo ve',
      );
      assert.deepEqual(
        people[0]!.esperando_qa.map((item) => item.id),
        [waiting.id],
        'lo que espera a QA',
      );
      assert.equal(work.body.data.tope, 3);
      assert.deepEqual((await get('/work?proyecto=CAS', reviewer)).body.data.personas, [], 'ni pidiendo su proyecto');
      assert.equal((await get('/work', contributor)).status, 403, 'un contribuidor no ve el seguimiento');

      const timeline = await get(`/entries/${traced.id}/timeline`, reviewer);
      assert.equal(timeline.status, 200, JSON.stringify(timeline.body));
      const events = timeline.body.data.eventos as Array<{ tipo: string; quien?: string; detalle: string; nota?: string }>;
      assert.deepEqual(
        events.map((event) => event.tipo),
        ['registrada', 'evidencia', 'veredicto', 'integracion'],
        'en orden',
      );
      assert.deepEqual([events[0]!.quien, events[0]!.detalle], ['ana', 'Registrada como resuelto']);
      assert.deepEqual([events[2]!.quien, events[2]!.nota], ['rita', 'Probado en el ambiente de pruebas con datos reales.']);
      assert.match(events[3]!.detalle, /^Integrada a la rama principal \(main\)/);
      const integration = await get(`/entries/${traced.id}/integration`, reviewer);
      assert.equal(integration.body.data.estado, 'integrada');
      assert.equal((await get(`/entries/${traced.id}/timeline`, contributor)).status, 403, 'la trazabilidad es del revisor');
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  } finally {
    await own.cleanup();
  }
});
