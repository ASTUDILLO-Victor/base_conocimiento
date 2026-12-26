import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { READER_ROUTES, readerMayTake } from '../src/http/auth.ts';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { actor, ADMIN, createFixture, type Fixture } from './helpers.ts';

/**
 * SC-2026-053: «Consulta». A reader or a contributor reads the base in the panel as it reads it by MCP: the search, an
 * entry of its projects, what changed since it was verified, its documents; it says whether an entry served. Nothing
 * else writes.
 */

let fx: Fixture;
let server: Server;
let base: string;
const tokens: Record<string, string> = {};
const ana = actor('ana', 'contribuidor', ['ERP']);
const rita = actor('rita', 'revisor', ['ERP']);
const ids: Record<string, string> = {};
const PDF = (text: string) => Buffer.from(`%PDF-1.7\n${text}\n%%EOF\n`);

async function call(method: string, url: string, who: string, json?: unknown) {
  const response = await fetch(`${base}${url}`, {
    method,
    headers: { authorization: `Bearer ${tokens[who]}`, ...(json === undefined ? {} : { 'content-type': 'application/json' }) },
    body: json === undefined ? undefined : JSON.stringify(json),
  });
  const type = response.headers.get('content-type') ?? '';
  // biome-ignore lint/suspicious/noExplicitAny: each route answers its own shape.
  return { status: response.status, body: (type.includes('json') ? await response.json() : await response.text()) as any };
}

before(async () => {
  fx = await createFixture();
  await fx.service.createProject(ADMIN, {
    codigo: 'CAS',
    nombre: 'Casa de valores',
    descripcion: 'El sistema de la casa de valores',
    tecnologias: [],
    repositorios: [],
  });
  for (const [user, role, projects] of [
    ['lia', 'lector', ['ERP']],
    ['ana', 'contribuidor', ['ERP']],
    ['rita', 'revisor', ['ERP']],
  ] as const) {
    tokens[user] = (
      await fx.service.createUser(ADMIN, { user, name: `Nombre de ${user}`, email: `${user}@test.local`, role, projects: [...projects], validDays: 30 })
    ).token!;
  }
  ids['erp'] = (await fx.service.create(ana, { project: 'ERP', tipo: 'conocimiento', titulo: 'La conciliación bancaria corre de noche' })).id;
  ids['cas'] = (await fx.service.create(ADMIN, { project: 'CAS', tipo: 'conocimiento', titulo: 'La custodia se concilia a fin de mes' })).id;
  ids['doc'] = (await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'manual-conciliacion.pdf', bytes: PDF('manual') })).id;
  ids['docCas'] = (await fx.service.registerDocument(ADMIN, { project: 'CAS', fileName: 'manual-custodia.pdf', bytes: PDF('custodia') })).id;
  Object.assign(fx.config, { port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } });
  const listening = listenPanel(createHttpApp(fx.service, fx.users, fx.config, {}), fx.config);
  assert.ok(listening);
  server = listening;
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await fx.cleanup();
});

test('un lector busca y abre una entrada de su proyecto, como por MCP; una de otro proyecto da 404, y sus documentos se descargan (criterio 1)', async () => {
  const found = await call('GET', '/entries/search?q=conciliación', 'lia');
  assert.equal(found.status, 200, JSON.stringify(found.body));
  const results = found.body.data.results as Array<{ id: string; confianza: string }>;
  assert.ok(
    results.some((hit) => hit.id === ids['erp'] && hit.confianza === 'sin-verificar'),
    'con su confianza',
  );
  assert.ok(
    results.every((hit) => hit.id !== ids['cas']),
    'nada de otro proyecto',
  );

  const read = await call('GET', `/entries/${ids['erp']}`, 'lia');
  assert.equal(read.status, 200);
  const byMcp = await fx.service.get(actor('lia', 'lector', ['ERP']), { id: ids['erp']!, limit: 1_000_000 });
  assert.deepEqual([read.body.data.id, read.body.data.version, read.body.data.body], [byMcp.id, byMcp.version, byMcp.body], 'lo mismo que por MCP');
  assert.equal((await call('GET', `/entries/${ids['cas']}`, 'lia')).status, 404, 'otro proyecto: como si no existiera');

  assert.equal((await call('GET', `/documents/${ids['doc']}/archivo`, 'lia')).status, 200, 'el documento de su proyecto');
  assert.equal((await call('GET', `/documents/${ids['docCas']}/archivo`, 'lia')).status, 404, 'el de otro, no');
  assert.equal((await call('GET', '/projects', 'lia')).body.data.proyectos.map((project: { codigo: string }) => project.codigo).join(','), 'ERP');
});

test('un lector y un contribuidor no llegan a ninguna ruta que escriba: crear, editar, proponer, verificar, restaurar (criterio 2)', async () => {
  const entry = await fx.service.get(rita, { id: ids['erp']! });
  for (const who of ['lia', 'ana']) {
    const attempts = [
      await call('POST', '/entries', who, { project: 'ERP', tipo: 'conocimiento', titulo: 'Un intento de crear desde el panel' }),
      await call('PATCH', `/entries/${ids['erp']}`, who, { expected_version: entry.version, operaciones: [{ op: 'set_field', campo: 'tags', valor: ['x'] }] }),
      await call('PATCH', `/entries/${ids['erp']}`, who, {
        expected_version: entry.version,
        operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Un intento de verificar sin ser revisor.' }],
      }),
      await call('POST', '/proposals', who, { id: ids['erp'], tipo_cambio: 'archivar', motivo: 'Un intento de proponer desde el panel.' }),
      await call('POST', `/entries/${ids['erp']}/restore`, who, { commit: 'abc1234', motivo: 'Un intento de restaurar.' }),
      await call('GET', '/entries', who),
      await call('GET', '/users', who),
    ];
    assert.deepEqual(
      attempts.map((attempt) => attempt.status),
      [403, 403, 403, 403, 403, 403, 403],
      `${who}: solo leer`,
    );
  }
});

test('reportar desde el panel hace lo mismo que report_entry: la nota obligatoria y la vuelta a la cola (criterio 3)', async () => {
  const bare = await call('POST', `/entries/${ids['erp']}/report`, 'lia', { resultado: 'incorrecta' });
  assert.equal(bare.status, 400, 'sin nota, «Está mal» no se acepta');
  const served = await call('POST', `/entries/${ids['erp']}/report`, 'lia', { resultado: 'util' });
  assert.deepEqual([served.status, served.body.data.resultado, served.body.data.en_cola], [201, 'util', false]);
  const wrong = await call('POST', `/entries/${ids['erp']}/report`, 'lia', {
    resultado: 'incorrecta',
    nota: 'La conciliación corre también al mediodía desde diciembre.',
  });
  assert.deepEqual([wrong.status, wrong.body.data.en_cola], [201, true], 'vuelve a la cola, como por MCP');
  assert.equal((await call('POST', `/entries/${ids['cas']}/report`, 'lia', { resultado: 'util' })).status, 404, 'de otro proyecto, no');
});

test('«Qué cambió desde que se verificó» da el diff entre la versión verificada y la de hoy, o dice que no cambió (criterio 4)', async () => {
  const never = await call('GET', `/entries/${ids['cas']}/verificada`, 'rita');
  assert.equal(never.status, 404, 'otro proyecto');
  const pending = await call('GET', `/entries/${ids['erp']}/verificada`, 'lia');
  assert.deepEqual([pending.status, pending.body.data.verificada], [200, false], 'nunca verificada');

  const entry = await fx.service.get(rita, { id: ids['erp']! });
  await fx.service.update(rita, {
    id: ids['erp']!,
    expected_version: entry.version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Revisé el proceso nocturno y coincide con lo escrito.' }],
  });
  const same = await call('GET', `/entries/${ids['erp']}/verificada`, 'lia');
  assert.deepEqual(
    [same.body.data.verificada, same.body.data.sin_cambios, same.body.data.verificado_por],
    [true, true, 'rita'],
    'recién verificada: sin cambios',
  );

  const verified = await fx.service.get(ana, { id: ids['erp']! });
  await fx.service.update(ana, {
    id: ids['erp']!,
    expected_version: verified.version,
    operaciones: [{ op: 'append_section', seccion: 'Descripción', contenido: 'Desde diciembre corre también al mediodía.' }],
  });
  const changed = await call('GET', `/entries/${ids['erp']}/verificada`, 'lia');
  assert.equal(changed.body.data.sin_cambios, false);
  assert.match(changed.body.data.diff.diff, /^\+.*también al mediodía/m, 'el diff de lo que cambió');
  assert.notEqual(changed.body.data.commit, changed.body.data.actual);
});

test('las rutas que auth.ts abre a lector y contribuidor son de lectura, salvo reportar (criterio 5)', () => {
  const writes = READER_ROUTES.filter((pattern) => !pattern.source.startsWith('^GET '));
  assert.deepEqual(
    writes.map((pattern) => pattern.source),
    [
      '^POST \\/entries\\/[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}\\/report$',
      // SC-2026-058: every role asks for a topic; taking or resolving one, the service leaves to a contributor.
      '^POST \\/requests$',
      '^POST \\/requests\\/SOL-[A-Za-z0-9][A-Za-z0-9._-]{1,86}\\/(?:tomar|resolver)$',
    ],
    'las escrituras son «Me sirvió / Está mal / Ya no vale» y las solicitudes de conocimiento',
  );
  for (const [method, path] of [
    ['GET', '/entries/search'],
    ['GET', '/entries/CON-ERP-20990101-AAAA'],
    ['GET', '/entries/CON-ERP-20990101-AAAA/history'],
    ['GET', '/entries/CON-ERP-20990101-AAAA/verificada'],
    ['POST', '/entries/CON-ERP-20990101-AAAA/report'],
  ]) {
    assert.ok(readerMayTake(method!, path!), `${method} ${path}`);
  }
  for (const [method, path] of [
    ['PATCH', '/entries/CON-ERP-20990101-AAAA'],
    ['POST', '/entries'],
    ['GET', '/entries'],
    ['GET', '/entries/deleted'],
    ['POST', '/entries/CON-ERP-20990101-AAAA/restore'],
    ['POST', '/entries/CON-ERP-20990101-AAAA/pregunta'],
    ['GET', '/entries/CON-ERP-20990101-AAAA/evidence'],
    ['GET', '/users'],
    ['POST', '/proposals'],
    ['GET', '/documents'],
    ['POST', '/documents'],
  ]) {
    assert.ok(!readerMayTake(method!, path!), `no: ${method} ${path}`);
  }
});

test('lo que arregló la revisión de seguridad: un ID que es un comodín no llega al historial; las versiones viejas de un documento, el correo de los autores y repetir un reporte', async () => {
  assert.equal((await call('GET', '/entries/*/history', 'lia')).status, 403, 'un lector: la puerta pide un ID');
  assert.equal((await call('GET', '/entries/Deleted', 'lia')).status, 403, 'ni otra ruta escrita con mayúsculas');
  assert.equal((await call('GET', '/entries/no-es-un-id', 'lia')).status, 403, 'ni algo que no es un ID');
  // A deleted note of its project: a glob would find it, the service looks only for an ID.
  const gone = await fx.service.create(ana, { project: 'ERP', tipo: 'conocimiento', titulo: 'Una entrada que se va a borrar' });
  const drop = await fx.service.propose(ana, { id: gone.id, tipo_cambio: 'eliminar', motivo: 'Se cargó dos veces por error.' });
  await fx.service.review(rita, { id: drop.id, decision: 'aprobar', comentario: 'Correcto: estaba repetida.' });
  assert.equal((await call('GET', `/entries/${gone.id}/history`, 'rita')).status, 200, 'por su ID, su historial');
  assert.equal((await call('GET', '/entries/*/history', 'rita')).status, 404, 'un revisor: el servicio no busca con un comodín');

  const history = await call('GET', `/entries/${ids['erp']}/history`, 'lia');
  assert.ok(
    (history.body.data.commits as Array<{ email: string }>).every((commit) => commit.email === ''),
    'el correo de los autores, solo para un revisor',
  );
  const reviewed = await call('GET', `/entries/${ids['erp']}/history`, 'rita');
  assert.ok((reviewed.body.data.commits as Array<{ email: string }>).some((commit) => commit.email.includes('@')));

  const commit = (history.body.data.commits as Array<{ sha: string }>)[0]!.sha;
  assert.equal((await call('GET', `/documents/${ids['doc']}/archivo?commit=${commit}`, 'lia')).status, 403, 'una versión anterior es del revisor');

  const first = await call('POST', `/entries/${ids['erp']}/report`, 'ana', {
    resultado: 'desactualizada',
    nota: 'El horario cambió en diciembre y ya no es solo de noche.',
  });
  const again = await call('POST', `/entries/${ids['erp']}/report`, 'ana', {
    resultado: 'desactualizada',
    nota: 'El horario cambió en diciembre y ya no es solo de noche.',
  });
  assert.deepEqual([first.body.data.repetido, again.body.data.repetido], [undefined, true], 'el mismo reporte en el día cuenta una vez');
});
