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

  const users = new UserStore(fx.config.configDir);
  await users.load();
  const token = await users.create({ user: 'lee', name: 'Lee Tora', email: 'lee@test.local', role: 'lector', projects: ['ERP'], validDays: 30 });
  adminToken = await users.create({ user: 'jefa', name: 'Jefa', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  const config = { ...fx.config, port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
  const app = createHttpApp(fx.service, users, config);
  const base = await open(app.listen(0, '127.0.0.1'));
  panel = await open(listenPanel(app, config));
  reader = new Client({ name: 'kb-test', version: '1.0.0' });
  await reader.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`), { requestInit: { headers: { Authorization: `Bearer ${token}` } } }));
});

after(async () => {
  await reader.close();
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
