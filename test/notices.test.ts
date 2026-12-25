import assert from 'node:assert/strict';
import { createServer, type Server as NetServer, type Socket } from 'node:net';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { configProblems } from '../src/config.ts';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { composeMessage, deliver } from '../src/service/smtp.ts';
import type { MailMessage } from '../src/service/smtp.ts';
import { actor, ADMIN, createFixture, type Fixture, openService } from './helpers.ts';

/**
 * SC-2026-051: each person's notices. The author hears of its entry and its proposal; the reviewers of a project, of a
 * proposal or a resolved change that waits for them; the author, a question about its entry. A daily summary gathers
 * what is unread, by mail only with `avisos.smtp`.
 */

const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
let fx: Fixture;
let panel: string;
let server: Server;
const tokens: Record<string, string> = {};
const ana = actor('ana', 'contribuidor', ['ERP']);
const rita = actor('rita', 'revisor', ['ERP']);
let knowledge: string;

async function call(method: string, url: string, token: string, json?: unknown) {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (json !== undefined) headers['content-type'] = 'application/json';
  const response = await fetch(`${panel}/api/admin${url}`, { method, headers, body: json === undefined ? undefined : JSON.stringify(json) });
  // biome-ignore lint/suspicious/noExplicitAny: each test reads the answer of a different route.
  return { status: response.status, body: (await response.json()) as any };
}

/** The notices of `user`, as the panel lists them. */
async function noticesOf(user: string, unread = false) {
  const answer = await call('GET', `/me/avisos${unread ? '?no_leidos=true' : ''}`, tokens[user]!);
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  return answer.body.data as {
    no_leidos: number;
    avisos: Array<{ id: string; tipo: string; texto: string; entrada?: string; propuesta?: string; de?: string }>;
  };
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
    ['ana', 'contribuidor', ['ERP']],
    ['rita', 'revisor', ['ERP']],
    ['raul', 'revisor', ['ERP']],
    ['carla', 'revisor', ['CAS']],
    ['lucia', 'lector', ['ERP']],
  ] as const) {
    tokens[user] = (
      await fx.service.createUser(ADMIN, { user, name: `Nombre de ${user}`, email: `${user}@test.local`, role, projects: [...projects], validDays: 30 })
    ).token!;
  }
  tokens['bot'] = (
    await fx.users.create({ user: 'bot', name: 'Script de prueba', email: 'bot@test.local', role: 'revisor', projects: ['*'], validDays: 30, service: true })
  ).valueOf();
  Object.assign(fx.config, { port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } });
  const app = createHttpApp(fx.service, fx.users, fx.config, {});
  const listening = listenPanel(app, fx.config);
  assert.ok(listening);
  server = listening;
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  panel = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  knowledge = (await fx.service.create(ana, { project: 'ERP', tipo: 'conocimiento', titulo: 'La conciliación bancaria corre de noche' })).id;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await fx.cleanup();
});

test('devolver, verificar o reportar una entrada deja un aviso al autor; aprobar o rechazar una propuesta, al solicitante (criterio 1)', async () => {
  const verdict = async (who: typeof rita, veredicto: string, nota: string) => {
    const entry = await fx.service.get(who, { id: knowledge });
    await fx.service.update(who, { id: knowledge, expected_version: entry.version, operaciones: [{ op: 'set_verdict', veredicto, nota } as never] });
  };
  await verdict(rita, 'devuelta', 'Falta decir a qué hora corre y quién la lanza.');
  await verdict(rita, 'verificado', 'Revisé el proceso nocturno y coincide con lo escrito.');
  await fx.service.reportEntry(actor('lucia', 'lector', ['ERP']), {
    id: knowledge,
    resultado: 'desactualizada',
    nota: 'Desde diciembre corre también al mediodía.',
  });
  await fx.service.reportEntry(actor('lucia', 'lector', ['ERP']), { id: knowledge, resultado: 'util' });

  const mine = await noticesOf('ana');
  assert.deepEqual(
    mine.avisos.map((aviso) => [aviso.tipo, aviso.entrada, aviso.de]),
    [
      ['reportada', knowledge, 'lucia'],
      ['verificada', knowledge, 'rita'],
      ['devuelta', knowledge, 'rita'],
    ],
    'del más nuevo al más viejo; «me sirvió» no avisa',
  );
  assert.match(mine.avisos[2]!.texto, /devolvió su entrada .*: Falta decir a qué hora corre/, 'con el motivo');
  assert.match(mine.avisos[0]!.texto, /como desactualizada: Desde diciembre/);

  const entry = await fx.service.get(ana, { id: knowledge });
  const first = await fx.service.propose(ana, {
    id: knowledge,
    tipo_cambio: 'renombrar',
    nuevo_titulo: 'La conciliación bancaria corre dos veces al día',
    expected_version: entry.version,
    motivo: 'Cambió el horario en diciembre.',
  });
  await fx.service.review(rita, { id: first.id, decision: 'aprobar', comentario: 'Correcto, lo confirmé.' });
  const renamed = await fx.service.get(ana, { id: knowledge });
  const second = await fx.service.propose(ana, {
    id: knowledge,
    tipo_cambio: 'archivar',
    expected_version: renamed.version,
    motivo: 'Ya no aplica a la operación nueva.',
  });
  await fx.service.review(rita, { id: second.id, decision: 'rechazar', comentario: 'Todavía aplica a la sucursal norte.' });
  const proposals = (await noticesOf('ana')).avisos.filter((aviso) => aviso.propuesta);
  assert.deepEqual(
    proposals.map((aviso) => [aviso.tipo, aviso.propuesta]),
    [
      ['propuesta_rechazada', second.id],
      ['propuesta_aprobada', first.id],
    ],
  );
  assert.equal((await noticesOf('rita')).avisos.filter((aviso) => aviso.de === 'rita').length, 0, 'nadie se avisa de lo que hizo');
});

test('una propuesta nueva deja un aviso a los revisores del proyecto, no al que la hizo, a los de otro proyecto ni a una cuenta de servicio (criterio 2)', async () => {
  const entry = await fx.service.get(rita, { id: knowledge });
  const proposal = await fx.service.propose(rita, {
    id: knowledge,
    tipo_cambio: 'renombrar',
    nuevo_titulo: 'Conciliación bancaria en dos turnos',
    expected_version: entry.version,
    motivo: 'Título más corto.',
  });
  const raul = (await noticesOf('raul')).avisos.find((aviso) => aviso.propuesta === proposal.id);
  assert.equal(raul?.tipo, 'propuesta_nueva');
  assert.match(raul?.texto ?? '', /rita propuso renombrar sobre .*espera su revisión/);
  assert.equal(
    (await noticesOf('rita')).avisos.some((aviso) => aviso.propuesta === proposal.id),
    false,
    'quien la hizo no',
  );
  assert.equal(
    (await noticesOf('carla')).avisos.some((aviso) => aviso.propuesta === proposal.id),
    false,
    'la revisora de otro proyecto no',
  );
  assert.equal(
    (await noticesOf('lucia')).avisos.some((aviso) => aviso.propuesta === proposal.id),
    false,
    'un lector no revisa',
  );
  assert.equal((await call('GET', '/me/avisos', tokens['bot']!)).body.data.avisos.length, 0, 'una cuenta de servicio no recibe avisos');

  // A change that becomes resolved waits for verification: its reviewers hear it too.
  const module = await fx.service.create(ana, { project: 'ERP', tipo: 'modulo', titulo: 'Tesorería', campos: { codigo_modulo: 'TES' } });
  const fix = await fx.service.create(ana, {
    project: 'ERP',
    repositorio: ERP_REPO,
    tipo: 'fix',
    titulo: 'El cierre de tesorería duplica el saldo',
    afecta: [module.id],
    estado: 'resuelto',
    campos: { rama: 'master', commits: ['abc1234'] },
    secciones: { Problema: 'Al cerrar la tesorería el saldo inicial aparecía dos veces.' },
  });
  assert.equal((await noticesOf('raul')).avisos.find((aviso) => aviso.entrada === fix.id)?.tipo, 'por_verificar');
});

test('cada persona ve solo sus avisos, en el panel y por MCP; leerlos los marca (criterio 3)', async () => {
  const before = await noticesOf('ana', true);
  assert.ok(before.no_leidos >= 5);
  assert.ok(before.avisos.every((aviso) => !('para' in aviso)));
  const someone = await noticesOf('raul');
  assert.ok(
    someone.avisos.every((aviso) => !before.avisos.some((own) => own.id === aviso.id)),
    'ninguno de otra persona',
  );

  const marked = await call('POST', '/me/avisos/leidos', tokens['raul']!, { ids: before.avisos.map((aviso) => aviso.id) });
  assert.equal(marked.body.data.marcados, 0, 'marcar los de otra persona no toca nada');
  const one = before.avisos[0]!;
  assert.equal((await call('POST', '/me/avisos/leidos', tokens['ana']!, { ids: [one.id] })).body.data.marcados, 1);
  assert.equal((await noticesOf('ana', true)).no_leidos, before.no_leidos - 1);

  // By MCP: the same inbox; what it returns unread becomes read, and the summary gathers it.
  const agent = await fx.service.noticesForAgent(ana, { unreadOnly: true, summary: true });
  assert.equal(agent.avisos.length, before.no_leidos - 1);
  assert.match(agent.resumen ?? '', /^Tiene \d+ aviso\(s\) sin leer/);
  assert.equal((await noticesOf('ana', true)).no_leidos, 0, 'leídos por el agente');
  assert.equal((await call('GET', '/me/avisos', tokens['lucia']!)).status, 200, 'un lector entra a su bandeja');
});

test('«Preguntar al autor» deja el aviso con la pregunta; el autor no se pregunta a sí mismo y una pregunta corta se rechaza', async () => {
  const asked = await call('POST', `/entries/${knowledge}/pregunta`, tokens['raul']!, { texto: '¿La conciliación incluye las cuentas en dólares?' });
  assert.deepEqual([asked.status, asked.body.data.para], [201, 'ana'], JSON.stringify(asked.body));
  const question = (await noticesOf('ana', true)).avisos.find((aviso) => aviso.tipo === 'pregunta');
  assert.match(question?.texto ?? '', /raul pregunta sobre su entrada .*cuentas en dólares/);
  assert.equal((await call('POST', `/entries/${knowledge}/pregunta`, tokens['raul']!, { texto: '¿Y?' })).status, 400);
  await assert.rejects(fx.service.askAuthor(ana, { id: knowledge, texto: 'Una pregunta a mí misma, sin sentido.' }), /es suya/);
});

test('el resumen diario junta los avisos sin leer de cada persona y no se repite el mismo día; sin avisos.smtp no se intenta ningún envío (criterios 4 y 5)', async () => {
  const sent: MailMessage[] = [];
  const first = await fx.service.noticeSummaries(true, async (message) => {
    sent.push(message);
  });
  assert.ok(
    first.some((summary) => summary.para === 'ana' && summary.avisos >= 1),
    JSON.stringify(first),
  );
  assert.ok(first.every((summary) => !summary.correo));
  assert.equal(sent.length, 0, 'sin avisos.smtp, ningún envío');
  assert.deepEqual(await fx.service.noticeSummaries(true, async () => assert.fail('no se repite')), [], 'el mismo día, nada');

  const tomorrow = await openService(fx, { now: () => new Date(Date.now() + 86_400_000) });
  fx.config.avisos = { smtp: { host: '127.0.0.1', port: 25, from: 'kb@test.local', security: 'ninguna' } };
  try {
    const next = await tomorrow.noticeSummaries(true, async (message) => {
      sent.push(message);
    });
    assert.ok(next.length && next.every((summary) => summary.correo));
    const toAna = sent.find((message) => message.to === 'ana@test.local');
    assert.match(toAna?.subject ?? '', /aviso\(s\) sin leer/);
    assert.match(toAna?.text ?? '', /pregunta sobre su entrada/);
    assert.doesNotMatch(toAna?.text ?? '', /https?:\/\//, 'ni enlaces ni contraseñas');
  } finally {
    fx.config.avisos = {};
  }
});

test('con avisos.smtp, el correo sale por esa conexión: un servidor SMTP falso lo recibe entero (criterio 5)', async () => {
  const commands: string[] = [];
  let data = '';
  const fake: NetServer = createServer((socket: Socket) => {
    let buffer = '';
    let inData = false;
    socket.write('220 falso ESMTP\r\n');
    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      let end = buffer.indexOf('\r\n');
      while (end >= 0) {
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (inData) {
          if (line === '.') {
            inData = false;
            socket.write('250 recibido\r\n');
          } else data += `${line}\n`;
        } else {
          commands.push(line);
          if (line.startsWith('EHLO')) socket.write('250-falso\r\n250 AUTH PLAIN\r\n');
          else if (line.startsWith('AUTH PLAIN')) socket.write('235 ok\r\n');
          else if (line === 'DATA') {
            inData = true;
            socket.write('354 adelante\r\n');
          } else if (line === 'QUIT') {
            socket.write('221 chau\r\n');
            socket.end();
          } else socket.write('250 ok\r\n');
        }
        end = buffer.indexOf('\r\n');
      }
    });
  });
  await new Promise<void>((resolve) => fake.listen(0, '127.0.0.1', () => resolve()));
  try {
    const port = (fake.address() as AddressInfo).port;
    await deliver({ host: '127.0.0.1', port, user: 'kb', from: 'kb@test.local', security: 'ninguna' }, 'clave-de-prueba', {
      to: 'ana@test.local',
      subject: 'Base de conocimiento: 2 avisos',
      text: 'Línea uno\n.Una línea con punto',
    });
    assert.deepEqual(
      commands.map((line) => line.split(' ')[0]),
      ['EHLO', 'AUTH', 'MAIL', 'RCPT', 'DATA', 'QUIT'],
    );
    assert.equal(commands[1], `AUTH PLAIN ${Buffer.from('\u0000kb\u0000clave-de-prueba').toString('base64')}`);
    assert.deepEqual([commands[2], commands[3]], ['MAIL FROM:<kb@test.local>', 'RCPT TO:<ana@test.local>']);
    assert.match(data, /^Subject: Base de conocimiento: 2 avisos$/m);
    const body = data.split('\n\n')[1]?.replaceAll('\n', '') ?? '';
    assert.equal(Buffer.from(body, 'base64').toString('utf8'), 'Línea uno\r\n.Una línea con punto');
    await assert.rejects(
      deliver({ host: '127.0.0.1', port, user: 'kb', from: 'kb@test.local', security: 'ninguna' }, undefined, { to: 'a@test.local', subject: 'x', text: 'y' }),
      /KB_SMTP_PASSWORD/,
    );
    assert.deepEqual(
      configProblems({ vaultDir: '.', avisos: { smtp: { host: 'correo.empresa.com', from: 'kb@test.local', security: 'ninguna' } } }).map(
        (problem) => problem.mensaje,
      ),
      ['sin cifrar, solo hacia 127.0.0.1'],
      'sin cifrar, solo hacia esta máquina',
    );
    assert.throws(
      () => composeMessage('kb@test.local', { to: 'a@test.local\r\nBcc: otro@test.local', subject: 'x', text: 'y' }),
      /dirección de correo inválida/,
    );
  } finally {
    await new Promise<void>((resolve) => fake.close(() => resolve()));
  }
});
