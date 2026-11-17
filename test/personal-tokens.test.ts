import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import type { Actor } from '../src/access/roles.ts';
import type { KbConfig } from '../src/config.ts';
import { createHttpApp } from '../src/http/app.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { actor, createFixture, type Fixture, openService } from './helpers.ts';

/** The cut of the personal tokens (ADR-023): notice in the two weeks before, refusal from that day, service accounts untouched. */

const UNTIL = '2026-12-01';
let fx: Fixture;
let clock: Date;
let service: KnowledgeService;
let base: string;
let server: Server;
const tokens: Record<string, string> = {};

/** Local time, as the server reads the day the administrator wrote. */
const at = (local: string) => new Date(local);
const person: Actor = { ...actor('dfranco', 'contribuidor', ['ERP']), expires: '2027-06-01T00:00:00.000Z' };

before(async () => {
  fx = await createFixture();
  tokens['dfranco'] = await fx.users.create({
    user: 'dfranco',
    name: 'Domenica Franco',
    email: 'dfranco@test.local',
    role: 'contribuidor',
    projects: ['ERP'],
    validDays: 90,
  });
  tokens['humo'] = await fx.users.create({
    user: 'prueba-humo',
    name: 'Prueba de humo',
    email: 'humo@test.local',
    role: 'lector',
    projects: ['*'],
    validDays: 90,
    service: true,
  });
  clock = at('2026-11-21T09:00:00');
  const config: KbConfig = { ...fx.config, auth: { ...fx.config.auth, personalTokensUntil: UNTIL } };
  service = await openService(fx, { config, now: () => clock });
  server = createServer(createHttpApp(service, fx.users, config)).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  server.closeAllConnections();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await fx.cleanup();
});

test('el aviso empieza 14 días antes del corte, solo para quien entra con un token personal de persona', () => {
  clock = at('2026-11-16T23:59:00');
  assert.deepEqual(service.personalTokenNotice(person), {}, 'a 15 días, todavía nada');
  clock = at('2026-11-17T00:00:00');
  assert.match(
    service.personalTokenNotice(person).aviso_token ?? '',
    /^Desde el 2026-12-01 su token personal deja de servir \(en 14 día\(s\)\): conecte Claude Code con OAuth \(C:\\kb-kit\\instalar\.ps1 -Modo oauth\)/,
  );
  clock = at('2026-11-30T23:59:00');
  assert.match(service.personalTokenNotice(person).aviso_token ?? '', /\(en 1 día\(s\)\)/);
  assert.deepEqual(service.personalTokenNotice({ ...person, service: true }), {}, 'una cuenta de servicio no se corta');
  const { expires: _none, ...oauth } = person;
  assert.deepEqual(service.personalTokenNotice(oauth), {}, 'con OAuth no hay token personal');
  assert.equal(service.personalTokenCut({}), undefined, 'antes del día, el token sirve');

  clock = at('2026-12-01T00:00:00');
  assert.deepEqual(service.personalTokenNotice(person), {}, 'desde el día ya no hay aviso: hay corte');
  assert.match(service.personalTokenCut({}) ?? '', /^Desde el 2026-12-01 los tokens personales no sirven: conecte Claude Code con OAuth/);
  assert.equal(service.personalTokenCut({ service: true }), undefined);
});

async function mcpWith(token: string): Promise<Client> {
  const client = new Client({ name: 'kb-test', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`), { requestInit: { headers: { Authorization: `Bearer ${token}` } } }));
  return client;
}

test('antes del corte, cada respuesta del MCP a una persona trae el aviso; a una cuenta de servicio, no', async () => {
  clock = at('2026-11-21T09:00:00');
  for (const [who, notice] of [
    ['dfranco', /^Desde el 2026-12-01 su token personal deja de servir \(en 10 día\(s\)\)/],
    ['humo', undefined],
  ] as const) {
    const client = await mcpWith(tokens[who]!);
    try {
      const answer = (await client.callTool({ name: 'get_entry', arguments: { id: 'PRY-ERP' } })) as { structuredContent: Record<string, unknown> };
      const envelope = answer.structuredContent;
      assert.equal(typeof envelope['expira_en_dias'], 'number', `${who}: sigue diciendo cuánto le queda al token`);
      if (notice) assert.match(String(envelope['aviso_token']), notice);
      else assert.equal('aviso_token' in envelope, false, who);
    } finally {
      await client.close();
    }
  }
});

test('desde el día del corte, el token de una persona recibe 401 con cómo entrar, en el MCP y en la API; el de servicio sigue', async () => {
  clock = at('2026-12-01T08:00:00');
  const mcp = (token: string) =>
    fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'prueba', version: '1' } },
      }),
    });
  const refused = await mcp(tokens['dfranco']!);
  assert.equal(refused.status, 401);
  assert.match(((await refused.json()) as { error_description: string }).error_description, /^Desde el 2026-12-01 los tokens personales no sirven/);
  assert.equal((await mcp(tokens['humo']!)).status, 200, 'la cuenta de servicio entra');

  const documents = (token: string) => fetch(`${base}/api/documents?project=ERP`, { headers: { authorization: `Bearer ${token}` } });
  assert.equal((await documents(tokens['dfranco']!)).status, 401);
  assert.equal((await documents(tokens['humo']!)).status, 200);
});
