import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { UserStore } from '../src/access/users.ts';
import { createHttpApp } from '../src/mcp/http.ts';
import { createFixture, type Fixture } from './helpers.ts';

let fx: Fixture;
let server: Server;
let users: UserStore;
let url: URL;
const tokens: Record<string, string> = {};
const clients: Client[] = [];

async function connect(token: string): Promise<Client> {
  const client = new Client({ name: 'kb-test', version: '1.0.0' });
  const transport = new StreamableHTTPClientTransport(url, { requestInit: { headers: { Authorization: `Bearer ${token}` } } });
  await client.connect(transport);
  clients.push(client);
  return client;
}

function payload(result: unknown): { ok: boolean; data?: any; error?: { code: string } } {
  return (result as { structuredContent: { ok: boolean; data?: unknown; error?: { code: string } } }).structuredContent;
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

test('un lector solo ve las herramientas de lectura', async () => {
  const client = await connect(tokens['lector']!);
  const names = (await client.listTools()).tools.map((tool) => tool.name);
  assert.ok(names.includes('search_knowledge'));
  assert.ok(names.includes('get_project'));
  assert.ok(!names.includes('create_entry'));
  assert.ok(!names.includes('review_proposal'));
});

test('un desarrollador registra un fix por MCP y otro lo encuentra', async () => {
  const dev = await connect(tokens['dev']!);
  const module = payload(
    await dev.callTool({
      name: 'create_entry',
      arguments: { project: 'ERP', tipo: 'modulo', titulo: 'Activos fijos', campos: { codigo_modulo: 'AFI' }, secciones: { Descripción: 'Registro y depreciación de activos.' } },
    }),
  );
  assert.equal(module.ok, true, JSON.stringify(module));
  const fix = payload(
    await dev.callTool({
      name: 'create_entry',
      arguments: {
        project: 'ERP',
        tipo: 'fix',
        titulo: 'Depreciación mensual calculada dos veces',
        afecta: ['MOD-ERP-AFI'],
        secciones: { Problema: 'El proceso de depreciación se ejecutaba dos veces en el cierre.', 'Solución aplicada': 'Se bloquea la segunda ejecución del mismo período.' },
      },
    }),
  );
  assert.equal(fix.ok, true, JSON.stringify(fix));

  const reader = await connect(tokens['lector']!);
  const found = payload(await reader.callTool({ name: 'search_knowledge', arguments: { query: 'depreciación dos veces' } }));
  assert.equal(found.data.results[0].id, fix.data.id);
  const denied = payload(await reader.callTool({ name: 'get_entry', arguments: { id: 'NO-EXISTE-123' } }));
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

test('un token inválido o revocado no puede conectarse', async () => {
  await assert.rejects(connect('kb_token-que-no-existe-0000000000000000000000000'));
  await users.revoke('lector1');
  await assert.rejects(connect(tokens['lector']!));
});
