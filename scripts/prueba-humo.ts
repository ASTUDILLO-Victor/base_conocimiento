// Smoke test for a running kb-mcp server: connects with a token, lists the tools and reads a project.
// Usage: KB_URL=https://kb.interno/mcp KB_TOKEN=kb_... node scripts/prueba-humo.ts [CODIGO_PROYECTO]
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const url = process.env['KB_URL'] ?? 'http://127.0.0.1:8787/mcp';
const token = process.env['KB_TOKEN'];
const project = process.argv[2] ?? 'ERP';

if (!token) {
  console.error('Defina KB_TOKEN con el token del usuario.');
  process.exit(2);
}

const client = new Client({ name: 'kb-prueba-humo', version: '1.0.0' });
await client.connect(new StreamableHTTPClientTransport(new URL(url), { requestInit: { headers: { Authorization: `Bearer ${token}` } } }));

const tools = (await client.listTools()).tools.map((tool) => tool.name);
console.log(`Herramientas disponibles (${tools.length}): ${tools.join(', ')}`);

const result = (await client.callTool({ name: 'get_project', arguments: { project } })) as {
  structuredContent?: {
    ok: boolean;
    served_commit?: string;
    data?: { ficha: { id: string; titulo: string }; modulos: unknown[]; cambios_recientes: unknown[]; pendientes_de_verificacion: number };
    error?: unknown;
  };
};
const payload = result.structuredContent;
if (!payload?.ok || !payload.data) {
  console.error('get_project falló:', JSON.stringify(payload?.error));
  process.exitCode = 1;
} else {
  console.log(`Proyecto ${payload.data.ficha.id} "${payload.data.ficha.titulo}" — commit servido ${payload.served_commit?.slice(0, 8)}`);
  console.log(
    `Módulos: ${payload.data.modulos.length} · cambios recientes: ${payload.data.cambios_recientes.length} · pendientes de verificación: ${payload.data.pendientes_de_verificacion}`,
  );
}
await client.close();
