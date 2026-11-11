import assert from 'node:assert/strict';
import { access, readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { statusOf } from '../src/http/errors.ts';
import { SECTIONS } from '../src/knowledge/templates.ts';
import { SUGGESTIONS, type KbErrorCode } from '../src/service/errors.ts';

/** The Claude Code kit (`kit/`): a marketplace with the `kb` plugin, whose skills speak the server's vocabulary. */

const KIT = new URL('../kit/', import.meta.url);
const PLUGIN = new URL('plugins/kb/', KIT);
/** Names in backticks that are neither tools, fields, error codes nor suggestions of the server: variables and the OAuth 401. */
const KNOWN = new Set(['KB_URL', 'KB_TOKEN', 'invalid_token']);
/** The tools that write in the vault: a read-only skill never names them. */
const WRITING = ['create_entry', 'update_entry', 'propose_change', 'restore_version'];
/** The skills that only read: they gather and report, and leave writing to `/kb:cerrar` or to a person. */
const READ_ONLY = ['contexto', 'qa', 'lider'];

type Manifest = { name?: unknown; version?: unknown; description?: unknown; owner?: { name?: unknown }; plugins?: Array<Record<string, unknown>> };

async function manifest(url: URL): Promise<Manifest> {
  return JSON.parse(await readFile(url, 'utf8')) as Manifest;
}

/** The MCP tools the server registers, read from its source: a skill may only name these. */
async function toolNames(): Promise<Set<string>> {
  const source = await readFile(new URL('../src/mcp/tools.ts', import.meta.url), 'utf8');
  return new Set([...source.matchAll(/registerTool\(\s*'([a-z_]+)'/g)].map((match) => match[1]!));
}

/** The server's source and frontmatter schema: a field or parameter a skill names in backticks must appear there as a word. */
async function serverSource(): Promise<string> {
  const src = new URL('../src/', import.meta.url);
  const files = (await readdir(src, { recursive: true })).filter((name) => name.endsWith('.ts'));
  const texts = await Promise.all(files.map((name) => readFile(new URL(name.replaceAll('\\', '/'), src), 'utf8')));
  return [...texts, await readFile(new URL('../policy/frontmatter.schema.json', import.meta.url), 'utf8')].join('\n');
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

test('cada skill del kit lleva el nombre de su carpeta y nombra solo herramientas, campos, códigos, sugerencias y scripts que existen', async () => {
  const tools = await toolNames();
  assert.ok(tools.has('create_entry') && tools.has('get_project'), 'se leyeron las herramientas del servidor');
  const source = await serverSource();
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
      const known = (SUGGESTIONS as readonly string[]).includes(name) || new RegExp(`\\b${name}\\b`).test(source);
      assert.ok(known, `${folder}: ${name} no es una herramienta, un campo ni una sugerencia del servidor`);
    }
    for (const script of new Set(text.match(/[\w-]+\.mjs/g) ?? [])) {
      await access(new URL(`skills/${folder}/${script}`, PLUGIN)).catch(() => assert.fail(`${folder}: ${script} no está en la carpeta de la skill`));
    }
    for (const [, other] of text.matchAll(/\/kb:([a-z-]+)/g)) {
      assert.ok(
        found.some((skill) => skill.folder === other),
        `${folder}: /kb:${other} no es una skill del kit`,
      );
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

test('las skills de solo lectura no nombran herramientas que escriben en la base', async () => {
  const tools = await toolNames();
  for (const name of WRITING) assert.ok(tools.has(name), `${name} es una herramienta del servidor`);
  for (const folder of READ_ONLY) {
    const text = await readFile(new URL(`skills/${folder}/SKILL.md`, PLUGIN), 'utf8');
    for (const name of WRITING) assert.ok(!text.includes(name), `${folder} es de solo lectura y nombra ${name}`);
  }
});

test('/kb:cerrar escribe las secciones, subtipos y severidades del servidor, nunca declara verificado y pide el sí antes de escribir', async () => {
  const text = await readFile(new URL('skills/cerrar/SKILL.md', PLUGIN), 'utf8');
  const flat = text.replace(/\s+/g, ' ');
  for (const type of ['fix', 'funcionalidad', 'decision', 'conocimiento'] as const) {
    assert.ok(text.includes(`- ${type}: ${SECTIONS[type].join(', ')}\n`), `las secciones de ${type} son las del servidor`);
  }
  const schema = JSON.parse(await readFile(new URL('../policy/frontmatter.schema.json', import.meta.url), 'utf8')) as {
    allOf: Array<{ if?: { properties?: { tipo?: { const?: string } } }; then?: { properties?: Record<string, { enum?: string[] }> } }>;
  };
  const propertyOf = (type: string, name: string) => schema.allOf.find((rule) => rule.if?.properties?.tipo?.const === type)?.then?.properties?.[name]?.enum;
  const spoken = (values: string[] | undefined) => `${values!.slice(0, -1).join(', ')} o ${values!.at(-1)}`;
  assert.ok(flat.includes(`\`subtipo\`: ${spoken(propertyOf('conocimiento', 'subtipo'))})`), 'los subtipos de conocimiento son los del esquema');
  assert.ok(flat.includes(`\`severidad\` (${spoken(propertyOf('fix', 'severidad'))})`), 'las severidades son las del esquema');

  for (const state of ['resuelto', 'en-analisis', 'reportado', 'descartado']) assert.ok(text.includes(`- \`${state}\`:`), state);
  assert.ok(flat.includes('Nunca declare `verificado`'), 'verificar es de una persona en el panel');
  assert.ok(flat.includes('Sin el sí del usuario, no escriba nada'), 'confirma antes de escribir');
  for (const tool of ['create_entry', 'update_entry', 'search_knowledge']) assert.ok(text.includes(`\`${tool}\``), tool);
});

test('/kb:qa trae lo resuelto sin verificar con sus pruebas, y manda a verificar con los botones del panel según el rol', async () => {
  const text = await readFile(new URL('skills/qa/SKILL.md', PLUGIN), 'utf8');
  const flat = text.replace(/\s+/g, ' ');
  assert.ok(flat.includes('`verificacion` pendiente, `tipo` fix y funcionalidad, `estado` resuelto'), 'la cola es lo resuelto sin verificar');
  assert.ok(SECTIONS.fix.includes('Pruebas') && flat.includes('la sección «Pruebas»'), 'el fix dice cómo se probó en «Pruebas»');
  assert.ok(SECTIONS.funcionalidad.includes('Pruebas y validaciones') && flat.includes('«Pruebas y validaciones»'));
  const panel = await readFile(new URL('../web/pages/VerificationPage.js', import.meta.url), 'utf8');
  for (const label of ['Verificada', 'No verificable']) {
    assert.ok(panel.includes(`>${label}<`) && flat.includes(`«${label}»`), `el panel tiene el botón ${label} y la skill lo nombra`);
  }
  assert.ok(flat.includes('- revisor o admin:') && flat.includes('- lector o contribuidor:'), 'se adapta al rol del sobre');
});

test('/kb:lider resume el proyecto en cuatro partes y dice quién resuelve cada pendiente', async () => {
  const text = await readFile(new URL('skills/lider/SKILL.md', PLUGIN), 'utf8');
  for (const part of ['**En números**', '**Por módulo**', '**Atención**', '**Actividad de la semana**']) assert.ok(text.includes(part), part);
  for (const tool of ['get_project', 'list_entries', 'get_entry', 'get_change_history']) assert.ok(text.includes(`\`${tool}\``), tool);
  assert.ok(text.replace(/\s+/g, ' ').includes('un revisor la verifica en el panel'), 'verificar es de una persona');
});

test('/kb:contexto arma el Context Pack: sus nueve secciones en orden y cada ítem con su marca de procedencia', async () => {
  const text = await readFile(new URL('skills/contexto/SKILL.md', PLUGIN), 'utf8');
  assert.ok(text.includes('Objetivo · Negocio · Arquitectura · Código · Contratos · Tests · Restricciones · Desconocidos · Referencias'));
  for (const mark of ['[Declarado]', '[Observado]', '[Inferido]', '[Desconocido]']) assert.ok(text.includes(`**${mark}**`), mark);
  assert.ok(text.includes('`git remote get-url origin`') && text.includes('`get_project`'), 'el proyecto sale de la URL del repositorio');
});
