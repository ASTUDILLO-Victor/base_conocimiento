import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm, utimes, writeFile } from 'node:fs/promises';
import { request, type IncomingHttpHeaders, type Server } from 'node:http';
import { brotliDecompressSync, gunzipSync, gzipSync } from 'node:zlib';
import { get as httpsGet } from 'node:https';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { UserStore } from '../src/access/users.ts';
import type { KbConfig } from '../src/config.ts';
import { createHttpApp, listen, listenPanel } from '../src/http/app.ts';
import { KIT_VERSION } from '../src/kit/kit.ts';
import { RULES } from '../src/mcp/texts.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

let fx: Fixture;
let server: Server;
let users: UserStore;
let url: URL;
const tokens: Record<string, string> = {};
const clients: Client[] = [];
const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';

async function connect(token: string): Promise<Client> {
  const client = new Client({ name: 'kb-test', version: '1.0.0' });
  const transport = new StreamableHTTPClientTransport(url, { requestInit: { headers: { Authorization: `Bearer ${token}` } } });
  await client.connect(transport);
  clients.push(client);
  return client;
}

/** openssl generates the throwaway certificate of the TLS test; Git for Windows ships it. */
function openssl(): boolean {
  try {
    execFileSync('openssl', ['version'], { stdio: 'ignore', windowsHide: true });
    return true;
  } catch {
    return false;
  }
}

type ToolError = { code: string; message?: string; sugerencia?: string; pista?: string };

// biome-ignore lint/suspicious/noExplicitAny: each test reads the response of a different tool.
function payload(result: unknown): { ok: boolean; data?: any; error?: ToolError } {
  return (result as { structuredContent: { ok: boolean; data?: unknown; error?: ToolError } }).structuredContent;
}

/** A bare HTTP POST, to assert on status codes and headers the MCP client hides. */
function raw(
  target: URL,
  options: { headers?: Record<string, string>; body?: string } = {},
): Promise<{ status: number; headers: IncomingHttpHeaders; body: string }> {
  return new Promise((resolve, reject) => {
    const req = request(
      target,
      { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...options.headers } },
      (res) => {
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk: string) => {
          body += chunk;
        });
        res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body }));
      },
    );
    req.on('error', reject);
    req.end(options.body ?? '{"jsonrpc":"2.0","id":1,"method":"ping"}');
  });
}

/** A second server over the same vault, with its own limits (and, with `service`, its own counters). */
async function serve(config: KbConfig, service = fx.service): Promise<{ url: URL; close: () => Promise<void> }> {
  const extra = createHttpApp(service, users, config).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => extra.once('listening', () => resolve()));
  return {
    url: new URL(`http://127.0.0.1:${(extra.address() as AddressInfo).port}/mcp`),
    close: () => new Promise<void>((resolve) => extra.close(() => resolve())),
  };
}

before(async () => {
  fx = await createFixture();
  users = new UserStore(fx.config.configDir);
  await users.load();
  tokens['lector'] = await users.create({ user: 'lector1', name: 'Lector Uno', email: 'lector1@test.local', role: 'lector', projects: ['*'], validDays: 30 });
  tokens['dev'] = await users.create({ user: 'dev1', name: 'Dev Uno', email: 'dev1@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 });
  server = createHttpApp(fx.service, users, fx.config).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  url = new URL(`http://127.0.0.1:${(server.address() as AddressInfo).port}/mcp`);
});

after(async () => {
  await Promise.allSettled(clients.map((client) => client.close()));
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await fx.cleanup();
});

test('al conectarse, el agente recibe la versión de package.json y las reglas de la base', async () => {
  const client = await connect(tokens['lector']!);
  const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8')) as { version: string };
  assert.deepEqual(client.getServerVersion(), { name: 'kb', version });
  for (const rule of RULES) assert.ok(client.getInstructions()?.includes(rule), rule);
});

test('un revisor por MCP no revisa ni verifica (eso lo hace una persona); un administrador tampoco audita ni restaura por MCP', async () => {
  const reviewer = await connect(
    await users.create({ user: 'rev1', name: 'Revisor Uno', email: 'rev1@test.local', role: 'revisor', projects: ['*'], validDays: 30 }),
  );
  const reviewerTools = (await reviewer.listTools()).tools.map((tool) => tool.name);
  assert.ok(!reviewerTools.includes('review_proposal'), 'no hay herramienta MCP para revisar');
  assert.ok(reviewerTools.includes('propose_change') && !reviewerTools.includes('audit_vault') && !reviewerTools.includes('restore_version'));
  const created = payload(
    await reviewer.callTool({
      name: 'create_entry',
      arguments: {
        project: 'ERP',
        repositorio: 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git',
        tipo: 'conocimiento',
        titulo: 'Reintentos del servicio de correo',
        secciones: { Descripción: 'Tres reintentos con espera exponencial.' },
      },
    }),
  );
  assert.equal(created.ok, true, JSON.stringify(created.error));
  // Each tool's audit line names the address the request came from (SC-2026-032).
  const line = (await fx.audit.read(new Date().toISOString().slice(0, 7), { tool: 'create_entry', entry: created.data.id, limit: 5 })).records[0];
  assert.deepEqual([line?.client, line?.user], ['http', 'rev1']);
  assert.match(line?.address ?? '', /127\.0\.0\.1$/, 'con la dirección del pedido');
  const verify = payload(
    await reviewer.callTool({
      name: 'update_entry',
      arguments: {
        id: created.data.id,
        expected_version: created.data.version,
        operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Revisé el contenido contra el código y coincide.' }],
      },
    }),
  );
  assert.deepEqual([verify.error?.code, verify.error?.sugerencia], ['FORBIDDEN', 'revisar_como_persona']);
  assert.match(verify.error?.pista ?? '', /panel de administración/);

  // Restoring a version and the report of Salud are in the panel only, behind the second factor (SC-2026-041): not even
  // an administrator reaches them with a personal token.
  const admin = await connect(await users.create({ user: 'jefa', name: 'Jefa', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 }));
  const adminTools = (await admin.listTools()).tools.map((tool) => tool.name);
  assert.deepEqual(adminTools.sort(), reviewerTools.sort(), 'un administrador tiene las mismas herramientas que un revisor');
  assert.equal(
    adminTools.length,
    17,
    'sin review_proposal, audit_vault ni restore_version; con request_upload, report_entry, my_notices (SC-2026-051), get_my_work (SC-2026-045) y las de las solicitudes (SC-2026-058); las del grafo están en kb-grafos',
  );
  const head = await fx.git.head();
  for (const [name, args] of [
    ['audit_vault', {}],
    ['restore_version', { id: 'PRY-ERP', commit: head, motivo: 'prueba de versión' }],
  ] as const) {
    const refused = await admin.callTool({ name, arguments: args }).then(
      (result) => result.isError === true,
      () => true,
    );
    assert.equal(refused, true, `${name} no existe en el MCP`);
  }
  assert.equal(await fx.git.head(), head, 'nada se restauró');
});

test('propose_change con crear lleva la entrada en nueva_entrada, con repositorio y estado como create_entry', async () => {
  const dev = await connect(tokens['dev']!);
  const nueva_entrada = {
    repositorio: ERP_REPO,
    tipo: 'decision',
    titulo: 'Proveedor del gateway de pagos',
    campos: { confidencialidad: 'restringida' },
    secciones: { Decisión: 'Se contrata el proveedor X; las condiciones del contrato son confidenciales.' },
  };
  const motivo = 'Dejar registrada la decisión sin publicar el contrato.';
  const noState = await dev.callTool({ name: 'propose_change', arguments: { project: 'ERP', tipo_cambio: 'crear', nueva_entrada, motivo } });
  assert.equal(noState.isError, true);
  assert.match(JSON.stringify(noState.content), /Indique estado \(propuesta, aceptada, reemplazada, rechazada\)/);
  // The schema refuses these before the service does (a schema error carries no structured content).
  const noEntry = await dev.callTool({ name: 'propose_change', arguments: { project: 'ERP', tipo_cambio: 'crear', motivo } });
  assert.deepEqual([noEntry.isError, noEntry.structuredContent], [true, undefined]);
  assert.match(JSON.stringify(noEntry.content), /Indique nueva_entrada/);
  const withId = await dev.callTool({
    name: 'propose_change',
    arguments: { id: 'PRY-ERP', project: 'ERP', tipo_cambio: 'crear', nueva_entrada: { ...nueva_entrada, estado: 'aceptada' }, motivo },
  });
  assert.deepEqual([withId.isError, withId.structuredContent], [true, undefined]);
  assert.match(JSON.stringify(withId.content), /no lleva id/);

  const direct = payload(await dev.callTool({ name: 'create_entry', arguments: { project: 'ERP', ...nueva_entrada, estado: 'aceptada' } }));
  assert.deepEqual([direct.error?.code, direct.error?.sugerencia], ['SENSITIVE_CHANGE', 'proponer_crear']);
  assert.match(direct.error?.pista ?? '', /propose_change con tipo_cambio=crear/);

  const proposed = payload(
    await dev.callTool({
      name: 'propose_change',
      arguments: { project: 'ERP', tipo_cambio: 'crear', nueva_entrada: { ...nueva_entrada, estado: 'aceptada' }, motivo },
    }),
  );
  assert.equal(proposed.ok, true, JSON.stringify(proposed.error));
  assert.match(proposed.data.id, /^PRP-ERP-/);
  const stored = await fx.service.get(ADMIN, { id: proposed.data.id });
  assert.deepEqual(
    [stored.frontmatter['tipo_entrada'], stored.frontmatter['origen_propuesto'], stored.frontmatter['estado_propuesta']],
    ['decision', 'ia', 'pendiente'],
  );
  assert.match(String(stored.body), /"estado": "aceptada"/);
  assert.match(String(stored.body), /"repositorio": "https:\/\/gitlab/, 'el repositorio se comprueba al proponer y se guarda: la entrada aprobada lo lleva');
});

test('por MCP, proponer eliminar una entrada enlazada trae la pista de archivar, y archivar por set_field manda a proponerlo', async () => {
  const dev = await connect(tokens['dev']!);
  const base = { project: 'ERP', repositorio: ERP_REPO, tipo: 'conocimiento' };
  const target = payload(await dev.callTool({ name: 'create_entry', arguments: { ...base, titulo: 'Catálogo de cuentas contables vigente' } }));
  assert.equal(target.ok, true, JSON.stringify(target.error));
  const source = payload(
    await dev.callTool({ name: 'create_entry', arguments: { ...base, titulo: 'Asientos automáticos de ventas', relacionados: [target.data.id] } }),
  );
  assert.equal(source.ok, true, JSON.stringify(source.error));

  const proposed = payload(
    await dev.callTool({
      name: 'propose_change',
      arguments: { id: target.data.id, tipo_cambio: 'eliminar', expected_version: target.data.version, motivo: 'Se reemplaza por el catálogo nuevo.' },
    }),
  );
  assert.equal(proposed.ok, true, JSON.stringify(proposed.error));
  assert.deepEqual([proposed.data.enlaces_entrantes, proposed.data.sugerencia], [[source.data.id], 'archivar_en_vez_de_eliminar']);
  assert.match(String(proposed.data.pista), /tipo_cambio=archivar/);

  const archived = payload(
    await dev.callTool({
      name: 'update_entry',
      arguments: { id: target.data.id, expected_version: target.data.version, operaciones: [{ op: 'set_field', campo: 'estado', valor: 'archivado' }] },
    }),
  );
  assert.deepEqual([archived.error?.code, archived.error?.sugerencia], ['SENSITIVE_CHANGE', 'proponer_archivar']);
  assert.match(archived.error?.pista ?? '', /tipo_cambio=archivar/);
});

test('un token vencido recibe 401, aunque el usuario siga activo', async () => {
  const token = await users.create({ user: 'vencida', name: 'Usuaria Vencida', email: 'vencida@test.local', role: 'lector', projects: ['*'], validDays: 30 });
  assert.equal((await raw(url, { headers: { authorization: `Bearer ${token}` } })).status, 200);
  await users.update('vencida', { expires: '2020-01-01T00:00:00.000Z' });
  assert.equal((await raw(url, { headers: { authorization: `Bearer ${token}` } })).status, 401);
});

test('cada respuesta dice el rol y cuántos días le quedan al token, y avisa cuando son 14 o menos', async () => {
  const dev = await connect(tokens['dev']!);
  const found = payload(await dev.callTool({ name: 'get_entry', arguments: { id: 'PRY-ERP' } })) as Record<string, unknown>;
  assert.equal(found['ok'], true);
  assert.equal(found['rol'], 'contribuidor', 'las skills del kit se adaptan al rol');
  assert.ok([29, 30].includes(found['expira_en_dias'] as number), String(found['expira_en_dias']));
  assert.equal('aviso_token' in found, false, 'con 30 días no hay aviso');

  const soon = await connect(
    await users.create({ user: 'pronto', name: 'Pronto Vence', email: 'pronto@test.local', role: 'lector', projects: ['*'], validDays: 5 }),
  );
  const notice = payload(await soon.callTool({ name: 'get_entry', arguments: { id: 'PRY-ERP' } })) as Record<string, unknown>;
  assert.ok([4, 5].includes(notice['expira_en_dias'] as number), String(notice['expira_en_dias']));
  assert.match(String(notice['aviso_token']), /^Su token vence en [45] día\(s\): pida al administrador que lo renueve$/);
  const failed = payload(await soon.callTool({ name: 'get_entry', arguments: { id: 'PRY-NADA' } })) as Record<string, unknown>;
  assert.equal(failed['ok'], false);
  assert.ok(typeof failed['expira_en_dias'] === 'number' && failed['aviso_token'], 'también en una respuesta de error');
  assert.equal(failed['rol'], 'lector', 'el rol también va en una respuesta de error');
});

test('el kit dice su versión en cada pedido: queda en el usuario con su última actividad, y un kit anterior al del servidor recibe aviso_kit una sola vez en el día (SC-2026-033)', async () => {
  let clock = new Date(2026, 11, 3, 10, 0);
  const service = await openService(fx, { now: () => clock });
  const extra = await serve(fx.config, service);
  const as = async (token: string, kit?: string) => {
    const client = new Client({ name: 'kb-test', version: '1.0.0' });
    const headers: Record<string, string> = { Authorization: `Bearer ${token}`, ...(kit === undefined ? {} : { 'X-KB-Kit': kit }) };
    await client.connect(new StreamableHTTPClientTransport(extra.url, { requestInit: { headers } }));
    clients.push(client);
    return async () => payload(await client.callTool({ name: 'get_entry', arguments: { id: 'PRY-ERP' } })) as Record<string, unknown>;
  };
  try {
    const old = await as(
      await users.create({ user: 'kit.viejo', name: 'Kit Viejo', email: 'kv@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 }),
      '0.9.0',
    );
    const first = await old();
    assert.equal(first['ok'], true);
    assert.equal(first['aviso_kit'], `Hay una versión nueva del kit (${KIT_VERSION}; usted tiene la 0.9.0): descárguela en Mi cuenta, en el panel`);
    assert.equal('aviso_kit' in (await old()), false, 'una sola vez en el día');
    clock = new Date(2026, 11, 3, 18, 30);
    assert.equal('aviso_kit' in (await old()), false, 'ni más tarde el mismo día');

    const current = await as(
      await users.create({ user: 'kit.nuevo', name: 'Kit Nuevo', email: 'kn@test.local', role: 'lector', projects: ['*'], validDays: 30 }),
      KIT_VERSION,
    );
    assert.equal('aviso_kit' in (await current()), false, 'con el kit del servidor, nada que avisar');
    const strange = await as(
      await users.create({ user: 'kit.raro', name: 'Kit Raro', email: 'kr@test.local', role: 'lector', projects: ['*'], validDays: 30 }),
      'cualquier cosa',
    );
    assert.equal('aviso_kit' in (await strange()), false, 'lo que no es una versión no se toma');

    // What the person wrote in 30 days (precision 2: the knowledge).
    await service.create(actor('kit.viejo', 'contribuidor', ['ERP']), {
      project: 'ERP',
      tipo: 'conocimiento',
      titulo: 'La caja se cierra por turno',
      repositorio: ERP_REPO,
    });

    const usage = (await service.kitUsage(ADMIN)) as { version: string; usuarios: Array<Record<string, unknown>> };
    const row = (user: string) => usage.usuarios.find((one) => one['usuario'] === user);
    assert.equal(usage.version, KIT_VERSION);
    assert.deepEqual(row('kit.viejo'), {
      usuario: 'kit.viejo',
      kit: '0.9.0',
      ultima_actividad: clock.toISOString(),
      entradas_30d: 1,
      desactualizado: true,
      sin_actividad: false,
    });
    // Inicio counts the people with no kit or no use in 14 days, as Usuarios marks them.
    assert.equal((await service.vaultStatus(ADMIN)).personas_sin_kit, usage.usuarios.filter((one) => one['sin_actividad']).length);
    // What is noted survives a restart: another service over the same configuration reads it.
    const again = await openService(fx, { now: () => clock });
    const restarted = (await again.kitUsage(ADMIN)) as { usuarios: Array<Record<string, unknown>> };
    assert.deepEqual(
      [
        restarted.usuarios.find((one) => one['usuario'] === 'kit.viejo')?.['kit'],
        Boolean(restarted.usuarios.find((one) => one['usuario'] === 'kit.viejo')?.['ultima_actividad']),
      ],
      ['0.9.0', true],
    );
    assert.deepEqual([row('kit.nuevo')?.['kit'], row('kit.nuevo')?.['desactualizado']], [KIT_VERSION, false]);
    assert.deepEqual([row('kit.raro')?.['kit'], row('kit.raro')?.['sin_actividad']], [undefined, true], 'sin kit: cuenta como sin actividad');

    // The next day, the notice again; and fifteen days without using the base, the person counts as idle.
    clock = new Date(2026, 11, 4, 9, 0);
    assert.match(String((await old())['aviso_kit']), /^Hay una versión nueva del kit/);
    clock = new Date(2026, 11, 20, 9, 0);
    const later = (await service.kitUsage(ADMIN)) as { usuarios: Array<Record<string, unknown>> };
    assert.equal(later.usuarios.find((one) => one['usuario'] === 'kit.viejo')?.['sin_actividad'], true);
    await assert.rejects(service.kitUsage(actor('kit.viejo', 'contribuidor')), { code: 'FORBIDDEN' }, 'quién usa la base lo ve solo el administrador');
  } finally {
    await extra.close();
  }
});

test('un cuerpo que no es JSON recibe un 400 JSON-RPC, nunca un error interno', async () => {
  const response = await raw(url, { headers: { authorization: `Bearer ${tokens['dev']}` }, body: '{no es json' });
  assert.equal(response.status, 400);
  assert.equal((JSON.parse(response.body) as { error: { code: number } }).error.code, -32700);
});

test('con "tls", el servidor atiende por HTTPS con el certificado configurado', {
  skip: openssl() ? false : 'sin openssl para generar un certificado de prueba',
}, async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'kb-tls-'));
  try {
    const certFile = path.join(dir, 'cert.pem');
    const keyFile = path.join(dir, 'key.pem');
    execFileSync(
      'openssl',
      [
        'req',
        '-x509',
        '-newkey',
        'rsa:2048',
        '-nodes',
        '-keyout',
        keyFile,
        '-out',
        certFile,
        '-days',
        '1',
        '-subj',
        '/CN=localhost',
        '-addext',
        'subjectAltName=IP:127.0.0.1',
      ],
      { stdio: 'ignore', windowsHide: true },
    );
    const config: KbConfig = { ...fx.config, host: '127.0.0.1', port: 0, tls: { certFile, keyFile } };
    const secure = listen(createHttpApp(fx.service, users, config), config);
    await new Promise<void>((resolve) => secure.once('listening', () => resolve()));
    try {
      const health = await new Promise<{ status: number; body: string; hsts: unknown }>((resolve, reject) => {
        httpsGet({ host: '127.0.0.1', port: (secure.address() as AddressInfo).port, path: '/healthz', ca: readFileSync(certFile) }, (res) => {
          let body = '';
          res.setEncoding('utf8');
          res.on('data', (chunk: string) => {
            body += chunk;
          });
          res.on('end', () => resolve({ status: res.statusCode ?? 0, body, hsts: res.headers['strict-transport-security'] }));
        }).on('error', reject);
      });
      assert.equal(health.status, 200);
      assert.equal(health.hsts, 'max-age=15552000', 'con TLS, el navegador se queda en https medio año (SC-2026-016)');
      const { tls: _tls, ...withoutTls } = config;
      const plain = createHttpApp(fx.service, users, withoutTls).listen(0, '127.0.0.1');
      await new Promise<void>((resolve) => plain.once('listening', () => resolve()));
      try {
        const answer = await fetch(`http://127.0.0.1:${(plain.address() as AddressInfo).port}/healthz`);
        assert.equal(answer.headers.get('strict-transport-security'), null, 'sin TLS, nada');
      } finally {
        await new Promise<void>((resolve) => plain.close(() => resolve()));
      }
      const probe = JSON.parse(health.body) as { ok: boolean; avisos: string[] };
      assert.equal(probe.ok, true);
      assert.ok(probe.avisos.includes('certificado_por_vencer'), 'un certificado de un día está por vencer');
    } finally {
      await new Promise<void>((resolve) => secure.close(() => resolve()));
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('un lector solo ve las herramientas de lectura y report_entry, que opina sin editar (SC-2026-034)', async () => {
  const client = await connect(tokens['lector']!);
  const names = (await client.listTools()).tools.map((tool) => tool.name);
  assert.ok(names.includes('search_knowledge'));
  assert.ok(names.includes('get_project'));
  assert.deepEqual(
    names.filter((name) => name.startsWith('graph_')),
    [],
    'el grafo de código está en su propio servidor, kb-grafos',
  );
  // Ten, and asking for a topic and listing the requests (SC-2026-058).
  assert.equal(names.length, 12);
  assert.ok(names.includes('report_entry'), 'quien consume dice si le sirvió, sin poder editar');
  assert.ok(names.includes('my_notices'), 'y ve sus avisos (SC-2026-051)');
  assert.ok(names.includes('get_my_work'), 'y lo que tiene abierto en el ciclo (SC-2026-045)');
  assert.ok(!names.includes('create_entry'));
  assert.ok(!names.includes('review_proposal'));
});

test('un desarrollador registra un fix por MCP y otro lo encuentra', async () => {
  const dev = await connect(tokens['dev']!);
  const module = payload(
    await dev.callTool({
      name: 'create_entry',
      arguments: {
        project: 'ERP',
        repositorio: ERP_REPO,
        tipo: 'modulo',
        titulo: 'Activos fijos',
        campos: { codigo_modulo: 'AFI' },
        secciones: { Descripción: 'Registro y depreciación de activos.' },
      },
    }),
  );
  assert.equal(module.ok, true, JSON.stringify(module));
  const fix = payload(
    await dev.callTool({
      name: 'create_entry',
      arguments: {
        project: 'ERP',
        repositorio: ERP_REPO,
        tipo: 'fix',
        titulo: 'Depreciación mensual calculada dos veces',
        afecta: ['MOD-ERP-AFI'],
        estado: 'resuelto',
        campos: { rama: 'master', commits: ['a1b2c3d'] },
        secciones: {
          Problema: 'El proceso de depreciación se ejecutaba dos veces en el cierre.',
          'Solución aplicada': 'Se bloquea la segunda ejecución del mismo período.',
        },
      },
    }),
  );
  assert.equal(fix.ok, true, JSON.stringify(fix));

  const reader = await connect(tokens['lector']!);
  const found = payload(await reader.callTool({ name: 'search_knowledge', arguments: { query: 'depreciación dos veces' } }));
  assert.equal(found.data.results[0].id, fix.data.id);
  const denied = payload(await reader.callTool({ name: 'get_entry', arguments: { id: 'FIX-ERP-20990101-NADA' } }));
  assert.equal(denied.ok, false);
  assert.equal(denied.error?.code, 'NOT_FOUND');
});

test('el servidor encendido ve al instante los usuarios que la CLI crea y revoca', async () => {
  // The CLI is another process with its own UserStore over the same file.
  const cli = new UserStore(fx.config.configDir);
  await cli.load();
  const token = await cli.create({ user: 'dev2', name: 'Dev Dos', email: 'dev2@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 });
  const dev2 = await connect(token);
  assert.equal(payload(await dev2.callTool({ name: 'get_project', arguments: { project: 'ERP' } })).ok, true);

  await cli.revoke('dev2');
  await assert.rejects(connect(token));
});

test('una entrada creada por MCP queda con origen "ia" aunque el cliente declare otra cosa', async () => {
  const dev = await connect(tokens['dev']!);
  const created = payload(
    await dev.callTool({
      name: 'create_entry',
      arguments: {
        project: 'ERP',
        repositorio: ERP_REPO,
        tipo: 'conocimiento',
        titulo: 'Cierre de período bloquea asientos',
        origen: 'humano',
        secciones: { Descripción: 'El cierre mensual deja los asientos en solo lectura.' },
      },
    }),
  );
  assert.equal(created.ok, true, JSON.stringify(created));
  const entry = payload(await dev.callTool({ name: 'get_entry', arguments: { id: created.data.id } }));
  assert.equal(entry.data.frontmatter.origen, 'ia');
});

test('el límite por usuario responde 429 con Retry-After; el límite por dirección frena antes de autenticar', async () => {
  const auth = { authorization: `Bearer ${tokens['dev']}` };
  const perUser = await serve({ ...fx.config, limits: { ...fx.config.limits, requestsPerMinute: 2 } });
  const first = await raw(perUser.url, { headers: auth });
  const second = await raw(perUser.url, { headers: auth });
  const third = await raw(perUser.url, { headers: auth });
  assert.notEqual(first.status, 429);
  assert.notEqual(second.status, 429);
  assert.equal(third.status, 429);
  assert.ok(Number(third.headers['retry-after']) >= 1);
  assert.equal(JSON.parse(third.body).jsonrpc, '2.0');
  await perUser.close();

  const perIp = await serve({ ...fx.config, limits: { ...fx.config.limits, requestsPerMinutePerIp: 2 } });
  const bad = { authorization: 'Bearer kb_token-adivinado-0000000000000000000000000000' };
  assert.equal((await raw(perIp.url, { headers: bad })).status, 401);
  assert.equal((await raw(perIp.url, { headers: bad })).status, 401);
  assert.equal((await raw(perIp.url, { headers: auth })).status, 429, 'la tercera solicitud se frena aunque el token sea válido');
  await perIp.close();
});

test('un cuerpo por encima de maxRequestBytes recibe un 413 JSON-RPC; una sección de 150 KB sí entra', async () => {
  const small = await serve({ ...fx.config, limits: { ...fx.config.limits, maxRequestBytes: 1024 } });
  const big = await raw(small.url, {
    headers: { authorization: `Bearer ${tokens['dev']}` },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping', params: { relleno: 'x'.repeat(2048) } }),
  });
  assert.equal(big.status, 413);
  assert.equal(JSON.parse(big.body).error.code, -32600);
  await small.close();

  const dev = await connect(tokens['dev']!);
  const section = 'Paso de cierre contable con validaciones y asientos.\n'.repeat(2900);
  assert.ok(Buffer.byteLength(section) > 150 * 1024);
  const created = payload(
    await dev.callTool({
      name: 'create_entry',
      arguments: {
        project: 'ERP',
        repositorio: ERP_REPO,
        tipo: 'conocimiento',
        titulo: 'Procedimiento extenso de cierre contable',
        secciones: { Descripción: section },
      },
    }),
  );
  assert.equal(created.ok, true, JSON.stringify(created).slice(0, 300));
});

test('un Origin ajeno o un Host no permitido reciben 403, también cuando el servidor escucha en todas las interfaces', async () => {
  const open = await serve({ ...fx.config, host: '0.0.0.0' });
  const auth = { authorization: `Bearer ${tokens['dev']}` };
  assert.equal((await raw(open.url, { headers: { ...auth, origin: 'http://malicioso.example' } })).status, 403);
  assert.equal((await raw(open.url, { headers: { ...auth, host: 'malicioso.example' } })).status, 403);
  assert.notEqual((await raw(open.url, { headers: { ...auth, origin: 'http://localhost:5173' } })).status, 403);
  await open.close();
});

test('un token revocado recibe 401, nunca un error interno', async () => {
  const cli = new UserStore(fx.config.configDir);
  await cli.load();
  const token = await cli.create({ user: 'dev3', name: 'Dev Tres', email: 'dev3@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 });
  assert.notEqual((await raw(url, { headers: { authorization: `Bearer ${token}` } })).status, 401);
  await cli.revoke('dev3');
  assert.equal((await raw(url, { headers: { authorization: `Bearer ${token}` } })).status, 401);
});

test('un token inválido o revocado no puede conectarse', async () => {
  await assert.rejects(connect('kb_token-que-no-existe-0000000000000000000000000'));
  await users.revoke('lector1');
  await assert.rejects(connect(tokens['lector']!));
});

test('/healthz responde sin token y sin datos del vault: si funciona y cuándo sincronizó, y 503 con un código cuando el vault está bloqueado', async () => {
  const response = await fetch(new URL('/healthz', url));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const body = (await response.json()) as Record<string, unknown>;
  assert.deepEqual(Object.keys(body).sort(), ['avisos', 'ok', 'problemas', 'ultima_sincronizacion']);
  assert.deepEqual([body['ok'], body['problemas']], [true, []]);
  assert.ok(Array.isArray(body['avisos']), 'los avisos no bajan ok (las pruebas anteriores ya rechazaron tokens)');
  assert.equal(body['ultima_sincronizacion'], fx.service.status().ultima_sincronizacion);

  // A merge left half done: the next check for manual edits notices it, and the probe says so without describing the vault.
  const mergeHead = path.join(fx.config.vaultDir, '.git', 'MERGE_HEAD');
  await writeFile(mergeHead, `${await fx.git.head()}\n`);
  try {
    await fx.service.pendingManualChanges();
    const blocked = await fetch(new URL('/healthz', url));
    assert.equal(blocked.status, 503);
    const report = (await blocked.json()) as Record<string, unknown>;
    assert.deepEqual([report['ok'], report['problemas']], [false, ['vault_bloqueado']]);
    assert.ok(!JSON.stringify(report).includes(fx.config.vaultDir), 'sin rutas ni detalles');
  } finally {
    await rm(mergeHead, { force: true });
  }
  await fx.service.pendingManualChanges();
  assert.equal((await fetch(new URL('/healthz', url))).status, 200);
});

test('un token rechazado se cuenta y se audita una vez por dirección y minuto, con la dirección; una solicitud sin token no es un intento', async (t) => {
  const month = new Date().toISOString().slice(0, 7);
  const attempts = async () => (await fx.audit.read(month, { tool: 'autenticar', limit: 1000 })).records;
  const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  // The server audits a rejected token without making the request wait: count once the writes in flight have landed.
  const settled = async (minimum = 0) => {
    let lines = await attempts();
    for (let i = 0; i < 100 && lines.length < minimum; i++) {
      await pause(50);
      lines = await attempts();
    }
    for (;;) {
      await pause(200);
      const again = await attempts();
      if (again.length === lines.length) return again;
      lines = again;
    }
  };
  // A service of its own: the tests before this one reject tokens from this same address, often within
  // the same minute, and only the first rejection of each minute is audited.
  const service = await openService(fx);
  const own = await serve(fx.config, service);
  t.after(own.close);
  const before = (await settled()).length;
  for (let i = 0; i < 2; i++) assert.equal((await raw(own.url, { headers: { authorization: 'Bearer kb_no-es-un-token' } })).status, 401);
  const after = await settled(before + 1);
  assert.ok(
    after.length >= before + 1 && after.length <= before + 2,
    `una línea por dirección y minuto (dos si el minuto cambió en medio): ${before} → ${after.length}`,
  );
  const line = after[0]!;
  assert.deepEqual(
    [line.user, line.role, line.authenticated, line.client, line.code, line.address],
    ['desconocido', '', false, 'http', 'TOKEN_RECHAZADO', '127.0.0.1'],
  );

  assert.equal((await raw(own.url)).status, 401, 'sin cabecera también es 401');
  assert.equal((await settled()).length, after.length, 'pero no es un intento');
  const probe = (await (await fetch(new URL('/healthz', own.url))).json()) as { avisos: string[] };
  assert.ok(probe.avisos.includes('tokens_rechazados'));
  assert.ok(service.status().avisos.some((aviso) => /token\(s\) rechazados en la última hora/.test(aviso)));
});

test('create_entry por MCP exige el repositorio en que trabaja el agente y rechaza uno que ningún proyecto declara', async () => {
  const dev = await connect(tokens['dev']!);
  const draft = { project: 'ERP', tipo: 'conocimiento', titulo: 'Conciliación bancaria sin repositorio', secciones: { Descripción: 'Texto.' } };
  const missing = await dev.callTool({ name: 'create_entry', arguments: draft });
  assert.equal(missing.isError, true);
  assert.match(JSON.stringify(missing.content), /repositorio/);

  const unknown = payload(await dev.callTool({ name: 'create_entry', arguments: { ...draft, repositorio: 'https://gitlab.test/sin-ficha.git' } }));
  assert.equal(unknown.error?.code, 'NOT_FOUND');
  assert.equal(unknown.error?.sugerencia, 'registrar_repositorio');
  assert.match(String(unknown.error?.pista), /administrador/);
});

test('create_entry por MCP exige el estado real de un fix o una decisión, en el vocabulario de su tipo', async () => {
  const dev = await connect(tokens['dev']!);
  const draft = { project: 'ERP', repositorio: ERP_REPO, tipo: 'fix', titulo: 'Asiento de depreciación sin período', afecta: ['MOD-ERP-AFI'] };
  const missing = await dev.callTool({ name: 'create_entry', arguments: draft });
  assert.equal(missing.isError, true);
  assert.match(JSON.stringify(missing.content), /Indique estado \(reportado, en-analisis, resuelto, descartado\)/);

  const foreign = await dev.callTool({ name: 'create_entry', arguments: { ...draft, estado: 'aceptada' } });
  assert.equal(foreign.isError, true);
  assert.match(JSON.stringify(foreign.content), /Para fix, estado debe ser reportado, en-analisis/);

  const unbacked = payload(await dev.callTool({ name: 'create_entry', arguments: { ...draft, estado: 'resuelto' } }));
  assert.deepEqual([unbacked.error?.code, unbacked.error?.sugerencia], ['VALIDATION_FAILED', 'declarar_evidencia']);
  assert.match(String(unbacked.error?.pista), /create_entry .*repositorio.*rama.*commits.*en-analisis/);

  const pending = payload(await dev.callTool({ name: 'create_entry', arguments: { ...draft, estado: 'en-analisis' } }));
  assert.equal(pending.ok, true, JSON.stringify(pending));
  const stored = payload(await dev.callTool({ name: 'get_entry', arguments: { id: pending.data.id } }));
  assert.equal(stored.data.frontmatter.estado_cambio, 'en-analisis', 'lo que declaró el agente, no la omisión del servidor');
  assert.equal(stored.data.frontmatter.repositorio, ERP_REPO, 'el repositorio queda en el fix');

  const knowledge = await dev.callTool({
    name: 'create_entry',
    arguments: { ...draft, tipo: 'conocimiento', titulo: 'El cierre de activos corre por lotes', estado: 'resuelto' },
  });
  assert.equal(payload(knowledge).error?.code, 'INVALID_ARGUMENT', 'un conocimiento no tiene estado');
});

test('un error por MCP describe el hecho y trae la sugerencia con la herramienta a usar', async () => {
  const dev = await connect(tokens['dev']!);
  const duplicate = payload(
    await dev.callTool({
      name: 'create_entry',
      arguments: { project: 'ERP', repositorio: ERP_REPO, tipo: 'modulo', titulo: 'Activos fijos', campos: { codigo_modulo: 'AFI' } },
    }),
  );
  assert.equal(duplicate.error?.code, 'POSSIBLE_DUPLICATE');
  assert.equal(duplicate.error?.message, 'Ya existe MOD-ERP-AFI');
  assert.equal(duplicate.error?.sugerencia, 'actualizar_existente');
  assert.match(String(duplicate.error?.pista), /update_entry/);

  const stale = payload(
    await dev.callTool({
      name: 'update_entry',
      arguments: { id: 'MOD-ERP-AFI', expected_version: '0'.repeat(64), operaciones: [{ op: 'append_section', seccion: 'Descripción', contenido: 'Texto.' }] },
    }),
  );
  assert.equal(stale.error?.code, 'VERSION_CONFLICT');
  assert.equal(stale.error?.message, 'La entrada cambió desde que se leyó');
  assert.match(String(stale.error?.pista), /get_entry/);

  const missing = payload(await dev.callTool({ name: 'get_entry', arguments: { id: 'MOD-ERP-NOEXISTE' } }));
  assert.equal(missing.error?.code, 'NOT_FOUND');
  assert.equal(missing.error?.sugerencia, undefined, 'sin sugerencia, sin pista');
  assert.equal(missing.error?.pista, undefined);
});

test('get_project trae en devueltas lo que un revisor le devolvió a quien llama, con su motivo, y a otro no le trae nada (SC-2026-019)', async () => {
  const author = await connect(
    await users.create({ user: 'autor2', name: 'Autor Dos', email: 'autor2@test.local', role: 'contribuidor', projects: ['*'], validDays: 30 }),
  );
  const other = await connect(
    await users.create({ user: 'otro2', name: 'Otro Dos', email: 'otro2@test.local', role: 'contribuidor', projects: ['*'], validDays: 30 }),
  );
  const created = payload(
    await author.callTool({
      name: 'create_entry',
      arguments: {
        project: 'ERP',
        repositorio: ERP_REPO,
        tipo: 'conocimiento',
        titulo: 'Cierre de caja con el arqueo firmado',
        secciones: { Descripción: 'El arqueo cierra la caja al final del día.' },
      },
    }),
  );
  assert.equal(created.ok, true, JSON.stringify(created.error));
  // A person returns it from the panel.
  await fx.service.update(actor('revisora2', 'revisor'), {
    id: created.data.id,
    expected_version: created.data.version,
    operaciones: [{ op: 'set_verdict', veredicto: 'devuelta', nota: 'Falta decir quién firma el arqueo.' }],
  });
  const mine = payload(await author.callTool({ name: 'get_project', arguments: { project: 'ERP' } }));
  assert.deepEqual(
    (mine.data.devueltas as Array<{ id: string; motivo: string; devuelta_por: string }>).map((one) => [one.id, one.motivo, one.devuelta_por]),
    [[created.data.id, 'Falta decir quién firma el arqueo.', 'revisora2']],
  );
  const theirs = payload(await other.callTool({ name: 'get_project', arguments: { project: 'ERP' } }));
  assert.deepEqual(theirs.data.devueltas, [], 'solo las de quien llama');
});

/** A GET as the network sends it: the body as it came, compressed or not, and every header. */
function fetchRaw(
  base: string,
  target: string,
  headers: Record<string, string> = {},
): Promise<{ status: number; headers: IncomingHttpHeaders; bytes: Buffer }> {
  return new Promise((resolve, reject) => {
    const req = request(`${base}${target}`, { method: 'GET', headers }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (chunk: Buffer) => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, bytes: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('ninguna respuesta lleva X-Powered-By; un Host o un Origin no permitidos responden 403 con las cabeceras comunes; una ruta que no existe, el 404 del servidor en JSON (SC-2026-041)', async () => {
  const base = `http://127.0.0.1:${url.port}`;
  const answers = [
    ['200', await fetchRaw(base, '/healthz'), 200],
    ['401', await fetchRaw(base, '/api/documents?project=ERP', { authorization: 'Bearer kb_inventado' }), 401],
    ['404', await fetchRaw(base, '/no-existe'), 404],
    ['404 de la API', await fetchRaw(base, '/api/no-existe'), 404],
    ['403 por Host', await fetchRaw(base, '/healthz', { host: 'otro-servidor.example' }), 403],
    ['403 por Origin', await fetchRaw(base, '/healthz', { origin: 'https://pagina-ajena.example' }), 403],
  ] as const;
  for (const [label, answer, status] of answers) {
    assert.equal(answer.status, status, label);
    assert.equal(answer.headers['x-powered-by'], undefined, label);
    assert.equal(answer.headers['x-content-type-options'], 'nosniff', label);
  }
  const missing = answers[2][1].bytes.toString('utf8');
  assert.doesNotMatch(missing, /Express|Cannot GET|<html/i, 'no nombra a Express');
  assert.equal((JSON.parse(missing) as { error: { code: string } }).error.code, 'NOT_FOUND');
  // A compressed body is refused, as the SDK's app does: the limit is always on what travels.
  const packed = await raw(url, {
    headers: { 'content-encoding': 'gzip', authorization: `Bearer ${tokens['lector']}` },
    body: gzipSync(Buffer.from('{"jsonrpc":"2.0","id":1,"method":"ping"}')).toString('latin1'),
  });
  assert.equal(packed.status, 415, packed.body);
});

test('las respuestas de texto de más de 1 KB van con br o gzip si el cliente los acepta, con Vary; las chicas, /mcp y quien no los pide, no; cada pedido deja una línea en el registro (SC-2026-041)', async () => {
  const lines: string[] = [];
  const config = { ...fx.config, port: 0, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
  const panelServer = createHttpApp(fx.service, users, config, { log: (line) => lines.push(line) }).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => panelServer.once('listening', () => resolve()));
  try {
    const base = `http://127.0.0.1:${(panelServer.address() as AddressInfo).port}`;
    const jefa = await users.create({ user: 'jefa-zip', name: 'Jefa Zip', email: 'jefa-zip@test.local', role: 'admin', projects: ['*'], validDays: 30 });
    // The stylesheet of the build, by the name with the hash of its content (SC-2026-042, step G).
    const dist = new URL('../web/dist/', import.meta.url);
    const sheet = (await readdir(dist)).find((name) => /^estilos-[0-9a-f]{10}\.css$/.test(name));
    assert.ok(sheet, 'web/dist/ tiene su hoja');
    const css = await readFile(new URL(sheet, dist), 'utf8');
    const decoders = { br: brotliDecompressSync, gzip: gunzipSync } as const;
    for (const encoding of ['br', 'gzip'] as const) {
      const style = await fetchRaw(base, `/admin/dist/${sheet}`, { 'accept-encoding': encoding });
      assert.deepEqual([style.status, style.headers['content-encoding']], [200, encoding], `el estilo con ${encoding}`);
      assert.match(String(style.headers['vary']), /Accept-Encoding/i);
      assert.ok(style.bytes.length < css.length / 3, 'pesa mucho menos');
      assert.equal(decoders[encoding](style.bytes).toString('utf8'), css, 'y es el mismo archivo');
      const again = await fetchRaw(base, `/admin/dist/${sheet}`, { 'accept-encoding': encoding, 'if-none-match': String(style.headers['etag']) });
      assert.equal(again.status, 304, 'con su ETag, sin cambios: 304');

      const list = await fetchRaw(base, '/api/admin/server/config', { 'accept-encoding': encoding, authorization: `Bearer ${jefa}` });
      assert.equal(list.headers['content-encoding'], encoding, 'el JSON de la API también');
      assert.match(String(list.headers['vary']), /Accept-Encoding/i);
      assert.equal((JSON.parse(decoders[encoding](list.bytes).toString('utf8')) as { ok: boolean }).ok, true);
    }
    const plain = await fetchRaw(base, `/admin/dist/${sheet}`);
    assert.deepEqual([plain.headers['content-encoding'], plain.bytes.toString('utf8')], [undefined, css], 'sin Accept-Encoding, como está');
    const small = await fetchRaw(base, '/healthz', { 'accept-encoding': 'gzip, br' });
    assert.equal(small.headers['content-encoding'], undefined, 'menos de 1 KB, sin comprimir');
    const mcp = await raw(new URL(`${base}/mcp`), { headers: { 'accept-encoding': 'gzip, br', authorization: `Bearer ${tokens['lector']}` } });
    assert.equal(mcp.headers['content-encoding'], undefined, '/mcp va como el SDK lo escribe');

    assert.equal((await fetchRaw(base, '/api/admin/entries/PRY-ERP', { authorization: `Bearer ${jefa}` })).status, 200);
    await fetchRaw(base, '/api/admin/entries/PRY-ERP/history?since=secreto-de-la-consulta', { authorization: `Bearer ${jefa}` });
    await fetchRaw(base, '/api/admin/entries/FIX-ERP-20990101-NADA', { authorization: `Bearer ${jefa}` });
    assert.ok(
      lines.some((text) => / GET \/api\/admin\/entries\/:id 404 /.test(text)),
      `un error se registra con la misma ruta: ${lines.join(' | ')}`,
    );
    // Refused before a route answered: the first two parts of the path, not the user it names.
    assert.equal((await fetchRaw(base, '/api/admin/users/ana.perez/cuenta')).status, 401);
    assert.ok(
      lines.some((text) => / GET \/api\/admin\/… 401 /.test(text)),
      lines.join(' | '),
    );
    assert.ok(!lines.some((text) => text.includes('ana.perez')), 'el nombre no entra al registro');
    const line = lines.find((text) => text.includes('/api/admin/entries/:id'));
    assert.match(line ?? '', /^\d{4}-\d\d-\d\dT\S+Z GET \/api\/admin\/entries\/:id 200 \d+ ms [0-9a-f-]{36}$/, lines.join(' | '));
    assert.ok(
      !lines.some((text) => text.includes('secreto-de-la-consulta') || text.includes('PRY-ERP') || text.includes('NADA') || text.includes(jefa)),
      'ni la consulta, ni el ID, ni el token',
    );
    assert.ok(
      lines.some((text) => /^\S+ GET \/healthz 200 \d+ ms -$/.test(text)),
      'una ruta sin request_id lleva un guion',
    );
  } finally {
    await new Promise<void>((resolve) => panelServer.close(() => resolve()));
  }
});

test('el servidor y el panel fijan sus plazos a propósito: cabeceras en 30 s, un pedido entero en 5 minutos y la conexión quieta 65 s (SC-2026-041)', async () => {
  const config = { ...fx.config, port: 0, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
  const app = createHttpApp(fx.service, users, config);
  const servers = [listen(app, config), listenPanel(app, { ...config, admin: { ...config.admin, host: '127.0.0.1', port: 0 }, port: 1 })];
  try {
    for (const one of servers) {
      assert.ok(one);
      assert.deepEqual([one.headersTimeout, one.requestTimeout, one.keepAliveTimeout], [30_000, 5 * 60_000, 65_000]);
    }
  } finally {
    await Promise.all(servers.map((one) => new Promise<void>((resolve) => (one ? one.close(() => resolve()) : resolve()))));
  }
});

test('los archivos del panel van comprimidos solo dentro de su carpeta: ni un oculto, ni uno chico, ni uno de afuera; si cambian en disco, va el nuevo (SC-2026-041)', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-panel-zip-'));
  const web = path.join(root, 'web');
  const big = (word: string) => `/* ${word} */\n${`export const ${word} = 'una línea del panel';\n`.repeat(60)}`;
  try {
    await mkdir(web, { recursive: true });
    await writeFile(path.join(web, 'index.html'), '<!doctype html><title>Panel</title>', 'utf8');
    await writeFile(path.join(web, 'app.js'), big('primera'), 'utf8');
    await writeFile(path.join(web, '.oculto.js'), big('oculto'), 'utf8');
    await writeFile(path.join(web, 'chico.js'), 'export const chico = 1;\n', 'utf8');
    await writeFile(path.join(root, 'afuera.js'), big('afuera'), 'utf8');
    const config = { ...fx.config, port: 0, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
    const panelServer = createHttpApp(fx.service, users, config, { webDir: web }).listen(0, '127.0.0.1');
    await new Promise<void>((resolve) => panelServer.once('listening', () => resolve()));
    try {
      const base = `http://127.0.0.1:${(panelServer.address() as AddressInfo).port}`;
      const gzip = { 'accept-encoding': 'gzip' };
      const app = await fetchRaw(base, '/admin/app.js', gzip);
      assert.deepEqual([app.status, app.headers['content-encoding']], [200, 'gzip']);
      assert.equal(gunzipSync(app.bytes).toString('utf8'), big('primera'));
      const hidden = await fetchRaw(base, '/admin/.oculto.js', gzip);
      assert.notEqual(hidden.status, 200, 'un archivo oculto no se sirve, comprimido o no');
      assert.doesNotMatch(hidden.bytes.toString('latin1'), /oculto/);
      const small = await fetchRaw(base, '/admin/chico.js', gzip);
      assert.deepEqual([small.status, small.headers['content-encoding']], [200, undefined], 'menos de 1 KB, como está');
      for (const outside of ['/admin/%2e%2e/afuera.js', '/admin/..%2fafuera.js', '/admin/..%5cafuera.js']) {
        const answer = await fetchRaw(base, outside, gzip);
        assert.notEqual(answer.status, 200, outside);
        assert.doesNotMatch(answer.bytes.toString('latin1'), /afuera/, outside);
      }
      // A new version on disk: the next request gets it, not the one compressed before.
      await writeFile(path.join(web, 'app.js'), big('segunda'), 'utf8');
      const later = new Date(Date.now() + 5000);
      await utimes(path.join(web, 'app.js'), later, later);
      assert.equal(gunzipSync((await fetchRaw(base, '/admin/app.js', gzip)).bytes).toString('utf8'), big('segunda'));
    } finally {
      await new Promise<void>((resolve) => panelServer.close(() => resolve()));
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
