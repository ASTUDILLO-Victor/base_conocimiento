import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { UserStore } from '../src/access/users.ts';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { statusOf } from '../src/http/errors.ts';
import { ADMIN, actor, createFixture, type Fixture } from './helpers.ts';

/** A creation alike to others of the test on purpose (SC-2026-035): it says why it is not the same. */
const OTHER_CASE = { distinta_porque: 'Otro caso de la prueba, distinto de los parecidos' };

/** What search_knowledge, list_entries and get_related tell an agent of how far to lean on each entry (SC-2026-021). */

type Envelope = { ok: boolean; data?: Record<string, unknown>; error?: { code: string } };
type Row = { id: string; confianza: string; motivo_devolucion?: string };

const RETURNED_NOTE = 'Falta el código de rechazo que devuelve el banco.';
const TWO_OF_THREE = '2 de 3 resultados no están verificados: trátelos como hipótesis y compruébelos en el código';

let fx: Fixture;
let reader: Client;
let panel: string;
let mcpBase: string;
let users: UserStore;
let adminToken: string;
const servers: Server[] = [];
const ids: Record<string, string> = {};

async function open(server: Server | undefined): Promise<string> {
  assert.ok(server);
  servers.push(server);
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function call(name: string, args: Record<string, unknown>): Promise<Record<string, unknown>> {
  const envelope = ((await reader.callTool({ name, arguments: args })) as { structuredContent: Envelope }).structuredContent;
  assert.equal(envelope.ok, true, JSON.stringify(envelope.error));
  return envelope.data!;
}

async function adminGet(url: string): Promise<{ status: number; data: Record<string, unknown> }> {
  const response = await fetch(`${panel}/api/admin${url}`, { headers: { authorization: `Bearer ${adminToken}` } });
  const body = (await response.json()) as { data: Record<string, unknown> };
  return { status: response.status, data: body.data };
}

const confidences = (rows: unknown) => (rows as Row[]).map((row) => [row.id, row.confianza]);

before(async () => {
  fx = await createFixture();
  const author = actor('autora', 'contribuidor');
  const checker = actor('verificador', 'revisor');
  const module = await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Cobros', campos: { codigo_modulo: 'COB' } });
  ids['module'] = module.id;
  for (const [key, titulo, problema] of [
    ['verified', 'Datafast deja el cobro pendiente', 'El cobro con Datafast queda pendiente cuando el banco tarda en responder.'],
    ['pending', 'Datafast cobra dos veces al reintentar', 'Al reintentar, la caja manda otra vez la misma venta.'],
    ['returned', 'Datafast rechaza tarjetas de débito', 'Rechaza el cobro con tarjetas de débito de un banco.'],
  ] as const) {
    const created = await fx.service.create(author, {
      project: 'ERP',
      tipo: 'fix',
      titulo,
      estado: 'en-analisis',
      afecta: [module.id],
      allow_similar: OTHER_CASE,
      secciones: { Problema: problema },
    });
    ids[key] = created.id;
  }
  const verdict = async (key: string, veredicto: 'verificado' | 'devuelta', nota: string) => {
    const { version } = await fx.service.get(ADMIN, { id: ids[key]! });
    await fx.service.update(checker, { id: ids[key]!, expected_version: version, operaciones: [{ op: 'set_verdict', veredicto, nota }] });
  };
  await verdict('verified', 'verificado', 'Reproducido con la pasarela de pruebas y corregido.');
  await verdict('returned', 'devuelta', RETURNED_NOTE);

  users = new UserStore(fx.config.configDir);
  await users.load();
  const token = await users.create({ user: 'lee', name: 'Lee Tora', email: 'lee@test.local', role: 'lector', projects: ['ERP'], validDays: 30 });
  adminToken = await users.create({ user: 'jefa', name: 'Jefa', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  const config = { ...fx.config, port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
  const app = createHttpApp(fx.service, users, config);
  mcpBase = await open(app.listen(0, '127.0.0.1'));
  panel = await open(listenPanel(app, config));
  reader = await connectAs(token);
});

const clients: Client[] = [];

async function connectAs(token: string): Promise<Client> {
  const client = new Client({ name: 'kb-test', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${mcpBase}/mcp`), { requestInit: { headers: { Authorization: `Bearer ${token}` } } }));
  clients.push(client);
  return client;
}

after(async () => {
  await Promise.allSettled(clients.map((client) => client.close()));
  await Promise.all(servers.map((server) => new Promise<void>((resolve) => server.close(() => resolve()))));
  await fx.cleanup();
});

test('search_knowledge: cada resultado trae su confianza, lo verificado va primero, lo devuelto con su motivo, y un aviso por lo que no está verificado (SC-2026-021)', async () => {
  const data = await call('search_knowledge', { query: 'Datafast', tipo: ['fix'] });
  assert.deepEqual(confidences(data['results']), [
    [ids['verified'], 'verificada'],
    [ids['pending'], 'sin-verificar'],
    [ids['returned'], 'devuelta'],
  ]);
  const rows = data['results'] as Row[];
  assert.deepEqual(
    rows.map((row) => row.motivo_devolucion),
    [undefined, undefined, RETURNED_NOTE],
  );
  assert.equal(data['aviso'], TWO_OF_THREE);

  const verified = await call('search_knowledge', { query: 'Datafast', tipo: ['fix'], solo_verificadas: true });
  assert.deepEqual(confidences(verified['results']), [[ids['verified'], 'verificada']]);
  assert.equal(verified['total'], 1);
  assert.equal('aviso' in verified, false, 'sin aviso cuando todo lo devuelto está verificado');

  // Every word only in the verified fix; three of the four in the returned one, which completes the page; two in the pending one, left out.
  const words = await call('search_knowledge', { query: 'Datafast cobro banco responder', tipo: ['fix'] });
  assert.deepEqual(confidences(words['results']), [
    [ids['verified'], 'verificada'],
    [ids['returned'], 'devuelta'],
  ]);
  assert.equal(words['total'], 1, 'total cuenta las que tienen todas las palabras');
  assert.equal(words['aviso'], '1 de 2 resultados no está verificado: trátelo como hipótesis y compruébelo en el código');
});

test('list_entries y get_related: la confianza en cada entrada, el aviso y solo_verificadas (SC-2026-021)', async () => {
  const listed = await call('list_entries', { project: 'ERP', tipo: ['fix'] });
  assert.deepEqual(
    confidences(listed['entries']).sort(),
    [
      [ids['pending'], 'sin-verificar'],
      [ids['returned'], 'devuelta'],
      [ids['verified'], 'verificada'],
    ].sort(),
  );
  assert.equal(listed['aviso'], TWO_OF_THREE);
  const onlyListed = await call('list_entries', { project: 'ERP', tipo: ['fix'], solo_verificadas: true });
  assert.deepEqual(confidences(onlyListed['entries']), [[ids['verified'], 'verificada']]);
  assert.equal('aviso' in onlyListed, false);

  const related = await call('get_related', { id: ids['verified'] });
  const nodes = related['nodes'] as Row[];
  assert.ok(
    confidences(nodes).some(([id, confianza]) => id === ids['module'] && confianza === 'catalogo'),
    JSON.stringify(nodes),
  );
  assert.ok(nodes.every((node) => typeof node.confianza === 'string'));
  assert.match(String(related['aviso']), / de \d+ resultados no (está verificado|están verificados)/);
  // Only what a person verified, besides the entry asked for: nothing around it was.
  const onlyRelated = await call('get_related', { id: ids['verified'], solo_verificadas: true });
  assert.deepEqual(confidences(onlyRelated['nodes']), [[ids['verified'], 'verificada']]);
  assert.deepEqual([onlyRelated['edges'], 'aviso' in onlyRelated], [[], false]);
  // The entry asked for stays, verified or not, and says so.
  const pendingRelated = await call('get_related', { id: ids['pending'], solo_verificadas: true });
  assert.deepEqual(confidences(pendingRelated['nodes']), [[ids['pending'], 'sin-verificar']]);
  assert.equal(pendingRelated['aviso'], '1 de 1 resultado no está verificado: trátelo como hipótesis y compruébelo en el código');
});

test('el panel recibe lo mismo: confianza, motivo y aviso, y solo_verificadas=true en la búsqueda, la lista y las relacionadas (SC-2026-021)', async () => {
  const searched = await adminGet('/entries/search?q=Datafast&tipo=fix');
  assert.equal(searched.status, 200);
  assert.deepEqual(confidences(searched.data['results']), [
    [ids['verified'], 'verificada'],
    [ids['pending'], 'sin-verificar'],
    [ids['returned'], 'devuelta'],
  ]);
  assert.equal((searched.data['results'] as Row[])[2]!.motivo_devolucion, RETURNED_NOTE);
  assert.equal(searched.data['aviso'], TWO_OF_THREE);
  for (const url of [
    '/entries/search?q=Datafast&tipo=fix&solo_verificadas=true',
    '/entries?project=ERP&tipo=fix&solo_verificadas=true',
    `/entries/${ids['verified']}/related?solo_verificadas=true`,
  ]) {
    const answer = await adminGet(url);
    assert.equal(answer.status, 200, url);
    assert.deepEqual(confidences(answer.data['results'] ?? answer.data['entries'] ?? answer.data['nodes']), [[ids['verified'], 'verificada']], url);
  }
  assert.equal((await adminGet('/entries?solo_verificadas=quizas')).status, 400);
});

test('report_entry: incorrecta sin nota responde 400; con nota, la entrada vuelve a la cola de conocimiento marcada como reportada y conserva su veredicto, hasta que un revisor la ve (SC-2026-034)', async () => {
  const send = async (args: Record<string, unknown>) =>
    ((await reader.callTool({ name: 'report_entry', arguments: args })) as { structuredContent: Envelope }).structuredContent;
  const missing = await send({ id: ids['verified'], resultado: 'incorrecta' });
  assert.deepEqual([missing.ok, missing.error?.code], [false, 'INVALID_ARGUMENT']);
  assert.equal(statusOf('INVALID_ARGUMENT'), 400);
  assert.deepEqual(await call('report_entry', { id: ids['pending'], resultado: 'util' }), { id: ids['pending'], resultado: 'util', en_cola: false });

  const note = 'El banco ahora devuelve el código 51 y la caja no lo reconoce.';
  assert.deepEqual(await call('report_entry', { id: ids['verified'], resultado: 'incorrecta', nota: note }), {
    id: ids['verified'],
    resultado: 'incorrecta',
    en_cola: true,
  });
  type QueueRow = { id: string; reportada?: Array<{ resultado: string; nota?: string; por: string }> };
  const queued = async () => (await adminGet('/verification/queue?clase=conocimiento')).data['results'] as QueueRow[];
  const reported = (await queued()).find((row) => row.id === ids['verified']);
  assert.deepEqual(
    reported?.reportada?.map((report) => [report.resultado, report.nota, report.por]),
    [['incorrecta', note, 'lee']],
  );
  const entry = await adminGet(`/entries/${ids['verified']}`);
  assert.equal((entry.data['frontmatter'] as Record<string, unknown>)['verificacion'], 'verificado', 'conserva su veredicto');
  assert.equal((entry.data['reportes'] as unknown[]).length, 1, 'el revisor ve lo reportado en la entrada');
  assert.equal(typeof entry.data['lecturas'], 'number');

  // The next verdict attends the report: the entry leaves the queue.
  await fx.service.update(actor('verificador', 'revisor'), {
    id: ids['verified']!,
    expected_version: String(entry.data['version']),
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Revisado con el código 51 del banco: la entrada sigue valiendo.' }],
  });
  assert.equal(
    (await queued()).some((row) => row.id === ids['verified']),
    false,
  );
  const attended = (await adminGet(`/entries/${ids['verified']}`)).data['reportes'] as Array<{ atendido?: { por: string } }>;
  assert.equal(attended[0]?.atendido?.por, 'verificador');
});

test('un usuario de otro proyecto recibe, por cada herramienta y cada ruta por ID, lo mismo que por un ID que no existe; links no nombra entradas ajenas (SC-2026-041)', async () => {
  await fx.service.createProject(ADMIN, {
    codigo: 'ASM',
    nombre: 'asm',
    slug: 'asm',
    descripcion: 'Proyecto de la prueba de aislamiento',
    tecnologias: [],
    repositorios: ['https://gitlab.viamatica.com/murano1/asm/asm.git'],
  });
  // A note of ASM that names the verified fix of ERP: whoever reads that fix from ERP alone does not learn of it.
  const foreign = await fx.service.create(ADMIN, {
    project: 'ASM',
    tipo: 'conocimiento',
    titulo: 'Cobros de ASM que pasan por Datafast',
    secciones: { Descripción: 'ASM cobra por la misma pasarela.' },
  });
  const { version } = await fx.service.get(ADMIN, { id: foreign.id });
  await fx.service.update(ADMIN, {
    id: foreign.id,
    expected_version: version,
    operaciones: [{ op: 'add_relation', campo: 'relacionados', destino_id: ids['verified']! }],
  });
  const links = (await call('get_entry', { id: ids['verified']! }))['links'] as { in: string[]; out: string[] };
  assert.ok(!links.in.includes(foreign.id) && !links.out.includes(foreign.id), JSON.stringify(links));
  const all = (await adminGet(`/entries/${ids['verified']}`)).data['links'] as { in: string[] };
  assert.ok(all.in.includes(foreign.id), 'quien ve los dos proyectos sí la ve');

  const outsiderToken = await users.create({
    user: 'otra',
    name: 'Otra de ASM',
    email: 'otra@test.local',
    role: 'contribuidor',
    projects: ['ASM'],
    validDays: 30,
  });
  const outsider = await connectAs(outsiderToken);
  const real = ids['pending']!;
  const missing = 'FIX-ERP-20990101-ZZZZ';
  const zero = '0'.repeat(64);
  const byId: Array<[string, (id: string) => Record<string, unknown>]> = [
    ['get_entry', (id) => ({ id })],
    ['get_related', (id) => ({ id })],
    ['get_change_history', (id) => ({ id })],
    ['validate_entry', (id) => ({ id })],
    ['report_entry', (id) => ({ id, resultado: 'util' })],
    ['update_entry', (id) => ({ id, expected_version: zero, operaciones: [{ op: 'set_field', campo: 'tags', valor: ['ajeno'] }] })],
    ['propose_change', (id) => ({ id, tipo_cambio: 'archivar', expected_version: zero, motivo: 'Archivarla desde otro proyecto.' })],
  ];
  const errorOf = async (name: string, args: Record<string, unknown>) =>
    ((await outsider.callTool({ name, arguments: args })) as { structuredContent: Envelope & { error?: { code: string; message: string } } }).structuredContent
      .error;
  for (const [name, args] of byId) {
    const [ofAnother, ofNone] = [await errorOf(name, args(real)), await errorOf(name, args(missing))];
    assert.equal(ofAnother?.code, 'NOT_FOUND', `${name}: ${JSON.stringify(ofAnother)}`);
    assert.deepEqual([ofAnother.code, ofAnother.message.replace(real, 'ID')], [ofNone?.code, ofNone?.message.replace(missing, 'ID')], name);
  }
  // A link written into a field of its own entry: one to an entry of ERP reads as one to an entry that does not exist.
  const own = (await outsider.callTool({ name: 'get_entry', arguments: { id: foreign.id } })) as {
    structuredContent: Envelope & { data?: { version: string } };
  };
  const linkTo = (target: string) => ({
    id: foreign.id,
    expected_version: own.structuredContent.data!.version,
    operaciones: [{ op: 'set_field', campo: 'relacionados', valor: [target] }],
  });
  const [linkAnother, linkNone] = [await errorOf('update_entry', linkTo(real)), await errorOf('update_entry', linkTo(missing))];
  assert.deepEqual(
    [linkAnother?.code, linkAnother?.message.replace(real, 'ID')],
    [linkNone?.code, linkNone?.message.replace(missing, 'ID')],
    'un enlace a una entrada ajena dice lo mismo que a una que no existe',
  );
  // A schema error carries no structured content: the service never saw it.
  const malformed = await outsider.callTool({ name: 'get_entry', arguments: { id: 'FIX/../ERP-secreto' } });
  assert.deepEqual([malformed.isError, malformed.structuredContent], [true, undefined], 'un ID con otra forma se rechaza antes del servicio');
  assert.match(JSON.stringify(malformed.content), /PREFIJO/);

  // The panel, by ID, with an administrator of ASM: the same answer for one of ERP and one that does not exist.
  const limitedToken = await users.create({
    user: 'jefe-asm',
    name: 'Jefe de ASM',
    email: 'jefe-asm@test.local',
    role: 'admin',
    projects: ['ASM'],
    validDays: 30,
  });
  const panelCall = async (method: string, url: string, json?: unknown) => {
    const response = await fetch(`${panel}/api/admin${url}`, {
      method,
      headers: { authorization: `Bearer ${limitedToken}`, ...(json === undefined ? {} : { 'content-type': 'application/json' }) },
      body: json === undefined ? undefined : JSON.stringify(json),
    });
    const body = (await response.json()) as { error?: { code: string; message: string } };
    return { status: response.status, code: body.error?.code, message: body.error?.message ?? '' };
  };
  const routes: Array<[string, (id: string) => string, unknown?]> = [
    ['GET', (id) => `/entries/${id}`],
    ['GET', (id) => `/entries/${id}/related`],
    ['GET', (id) => `/entries/${id}/history`],
    ['POST', (id) => `/entries/${id}/validate`, {}],
    ['PATCH', (id) => `/entries/${id}`, { expected_version: zero, operaciones: [{ op: 'set_field', campo: 'tags', valor: ['ajeno'] }] }],
    ['POST', (id) => `/entries/${id}/restore`, { motivo: 'Traerla de otro proyecto.' }],
  ];
  for (const [method, url, json] of routes) {
    const [ofAnother, ofNone] = [await panelCall(method, url(real), json), await panelCall(method, url(missing), json)];
    assert.deepEqual([ofAnother.status, ofAnother.code], [404, 'NOT_FOUND'], `${method} ${url(real)}: ${ofAnother.message}`);
    assert.deepEqual(
      [ofAnother.status, ofAnother.code, ofAnother.message.replace(real, 'ID')],
      [ofNone.status, ofNone.code, ofNone.message.replace(missing, 'ID')],
    );
  }
});

test('get_my_work por MCP: cada uno ve solo lo suyo; con una devuelta, frenado y qué hacer (SC-2026-045, criterio 2)', async () => {
  const empty = await call('get_my_work', {});
  assert.deepEqual([empty['frenado'], empty['devueltas'], empty['esperando_qa'], empty['tope']], [false, [], [], 3], 'el lector no registró nada');
  const author = await connectAs(
    await users.create({ user: 'autora', name: 'Autora', email: 'autora@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 }),
  );
  const envelope = ((await author.callTool({ name: 'get_my_work', arguments: {} })) as { structuredContent: Envelope }).structuredContent;
  assert.equal(envelope.ok, true, JSON.stringify(envelope.error));
  const work = envelope.data as { frenado: boolean; motivos: string[]; devueltas: Array<{ id: string; detalle?: string }> };
  assert.deepEqual(
    work.devueltas.map((item) => [item.id, item.detalle]),
    [[ids['returned'], RETURNED_NOTE]],
  );
  assert.equal(work.frenado, true);
  assert.match(work.motivos.join(' '), /corríjalos según la nota del revisor/);
});

test('request_knowledge crea por MCP la misma solicitud que el panel, con el mismo esquema; list_requests la muestra y un lector no toma (SC-2026-058, criterio 5)', async () => {
  const data = await call('request_knowledge', { proyecto: 'ERP', titulo: 'Cómo se reintenta un cobro con Datafast', detalle: 'Para el soporte de caja.' });
  const id = String(data['id']);
  assert.match(id, /^SOL-ERP-\d{8}-[A-Z0-9]{4}$/);
  const byPanel = await fx.service.requestKnowledge(actor('lee', 'lector'), { proyecto: 'ERP', titulo: 'Cómo se anula un cobro con Datafast' });
  const viaMcp = await fx.service.get(ADMIN, { id });
  const viaPanel = await fx.service.get(ADMIN, { id: byPanel.id });
  assert.deepEqual(Object.keys(viaMcp.frontmatter).sort(), Object.keys(viaPanel.frontmatter).sort(), 'el mismo esquema');
  assert.deepEqual(
    [viaMcp.frontmatter['tipo'], viaMcp.frontmatter['estado_solicitud'], viaMcp.frontmatter['solicitante']],
    ['solicitud', 'abierta', '[[USR-lee]]'],
  );
  const listed = await call('list_requests', { proyecto: 'ERP' });
  assert.ok((listed['solicitudes'] as Array<{ id: string }>).some((row) => row.id === id));
  const names = (await reader.listTools()).tools.map((tool) => tool.name);
  assert.ok(names.includes('request_knowledge') && names.includes('list_requests'));
  assert.equal(names.includes('take_request'), false, 'tomar es de un contribuidor');
});
