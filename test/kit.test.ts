import assert from 'node:assert/strict';
import { access, readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { statusOf } from '../src/http/errors.ts';
import { SUGGESTIONS, type KbErrorCode } from '../src/service/errors.ts';

/** The Claude Code kit (`kit/`): a marketplace with the `kb` plugin, whose skills speak the server's vocabulary. */

const KIT = new URL('../kit/', import.meta.url);
const PLUGIN = new URL('plugins/kb/', KIT);
/** Names in backticks that are neither tools, error codes nor suggestions: operations, variables and the OAuth 401. */
const KNOWN = new Set(['add_relation', 'KB_URL', 'KB_TOKEN', 'invalid_token']);

type Manifest = { name?: unknown; version?: unknown; description?: unknown; owner?: { name?: unknown }; plugins?: Array<Record<string, unknown>> };

async function manifest(url: URL): Promise<Manifest> {
  return JSON.parse(await readFile(url, 'utf8')) as Manifest;
}

/** The MCP tools the server registers, read from its source: a skill may only name these. */
async function toolNames(): Promise<Set<string>> {
  const source = await readFile(new URL('../src/mcp/tools.ts', import.meta.url), 'utf8');
  return new Set([...source.matchAll(/registerTool\(\s*'([a-z_]+)'/g)].map((match) => match[1]!));
}

async function skills(): Promise<Array<{ folder: string; text: string }>> {
  const folders = (await readdir(new URL('skills/', PLUGIN), { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  return Promise.all(folders.map(async (folder) => ({ folder, text: await readFile(new URL(`skills/${folder}/SKILL.md`, PLUGIN), 'utf8') })));
}

test('el marketplace del kit ofrece el plugin kb desde su carpeta, con nombre, versión y descripción', async () => {
  const market = await manifest(new URL('.claude-plugin/marketplace.json', KIT));
  const plugin = await manifest(new URL('.claude-plugin/plugin.json', PLUGIN));
  assert.equal(market.name, 'viamatica-kb');
  assert.ok(typeof market.owner?.name === 'string' && market.owner.name, 'el marketplace nombra a su dueño');
  assert.deepEqual(
    market.plugins?.map((entry) => [entry['name'], entry['source']]),
    [['kb', './plugins/kb']],
  );
  assert.equal(plugin.name, 'kb', 'las skills quedan como /kb:<skill>');
  assert.match(String(plugin.version), /^\d+\.\d+\.\d+$/);
  assert.ok(typeof plugin.description === 'string' && plugin.description.length > 20);
});

test('cada skill del kit lleva el nombre de su carpeta y nombra solo herramientas, códigos, sugerencias y scripts que existen', async () => {
  const tools = await toolNames();
  assert.ok(tools.has('create_entry') && tools.has('get_project'), 'se leyeron las herramientas del servidor');
  const found = await skills();
  assert.ok(found.some((skill) => skill.folder === 'doc'));
  for (const { folder, text } of found) {
    const header = /^---\r?\nname: (.+)\r?\ndescription: (.+)\r?\n---\r?\n/.exec(text);
    assert.ok(header, `${folder}: frontmatter de una skill, name y description en una línea`);
    assert.equal(header[1], folder, `${folder}: el nombre es el de la carpeta`);

    const tokens = [...text.matchAll(/`([^`\n]+)`/g)].map((match) => match[1]!).filter((token) => !KNOWN.has(token) && !tools.has(token));
    for (const code of tokens.filter((token) => /^[A-Z]+(?:_[A-Z]+)+$/.test(token))) {
      assert.equal(typeof statusOf(code as KbErrorCode), 'number', `${folder}: ${code} no es un código de error del servidor`);
    }
    for (const name of tokens.filter((token) => /^[a-z]+(?:_[a-z]+)+$/.test(token))) {
      assert.ok((SUGGESTIONS as readonly string[]).includes(name), `${folder}: ${name} no es una herramienta ni una sugerencia del servidor`);
    }
    for (const script of new Set(text.match(/[\w-]+\.mjs/g) ?? [])) {
      await access(new URL(`skills/${folder}/${script}`, PLUGIN)).catch(() => assert.fail(`${folder}: ${script} no está en la carpeta de la skill`));
    }
  }
});

test('la skill /kb:doc llama al script desde la carpeta del plugin y cubre los rechazos del servidor', async () => {
  const text = await readFile(new URL('skills/doc/SKILL.md', PLUGIN), 'utf8');
  assert.match(text, /node "\$\{CLAUDE_PLUGIN_ROOT\}\/skills\/doc\/kb-subir\.mjs"/, 'Claude Code reemplaza CLAUDE_PLUGIN_ROOT por la carpeta instalada');
  const tokens = [...text.matchAll(/`([^`\n]+)`/g)].map((match) => match[1]!);
  const codes = new Set(tokens.filter((token) => /^[A-Z]+(?:_[A-Z]+)+$/.test(token) && !KNOWN.has(token)));
  const suggestions = new Set(tokens.filter((token) => (SUGGESTIONS as readonly string[]).includes(token)));
  assert.ok(codes.size >= 5 && suggestions.size >= 3, 'la tabla de rechazos cubre los casos del servidor');
});
