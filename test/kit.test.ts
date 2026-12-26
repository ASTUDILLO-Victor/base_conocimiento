import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { crc32, inflateRawSync } from 'node:zlib';
import { parse } from 'yaml';
import { statusOf } from '../src/http/errors.ts';
import { KIT_VERSION } from '../src/kit/kit.ts';
import { SECTIONS } from '../src/knowledge/templates.ts';
import { RULES } from '../src/mcp/texts.ts';
import { SUGGESTIONS, type KbErrorCode } from '../src/service/errors.ts';
import { ADMIN, createFixture, openService } from './helpers.ts';

/** The Claude Code kit (`kit/`): a marketplace with the `kb` plugin, whose skills speak the server's vocabulary. */

const KIT = new URL('../kit/', import.meta.url);
const PLUGIN = new URL('plugins/kb/', KIT);
/** Names in backticks that are neither tools, fields, error codes nor suggestions of the server: variables and the OAuth 401. */
const KNOWN = new Set(['KB_URL', 'KB_TOKEN', 'invalid_token']);
/** The tools that write in the vault: a read-only skill never names them. */
const WRITING = ['create_entry', 'update_entry', 'propose_change'];
/** The skills that only read: they gather and report, and leave writing to `/kb:cerrar` or to a person. */
const READ_ONLY = ['contexto', 'qa', 'lider'];

type Manifest = { name?: unknown; version?: unknown; description?: unknown; owner?: { name?: unknown }; plugins?: Array<Record<string, unknown>> };

async function manifest(url: URL): Promise<Manifest> {
  return JSON.parse(await readFile(url, 'utf8')) as Manifest;
}

/** The MCP tools the servers register (`kb` and `kb-grafos`), read from their source: a skill may only name these. */
async function toolNames(): Promise<Set<string>> {
  const sources = await Promise.all(['tools.ts', 'graph-tools.ts'].map((file) => readFile(new URL(`../src/mcp/${file}`, import.meta.url), 'utf8')));
  return new Set(sources.flatMap((source) => [...source.matchAll(/registerTool\(\s*'([a-z_]+)'/g)].map((match) => match[1]!)));
}

/** The server's source and frontmatter schema: a field or parameter a skill names in backticks must appear there as a word. */
async function serverSource(): Promise<string> {
  const src = new URL('../src/', import.meta.url);
  const files = (await readdir(src, { recursive: true })).filter((name) => name.endsWith('.ts'));
  const texts = await Promise.all(files.map((name) => readFile(new URL(name.replaceAll('\\', '/'), src), 'utf8')));
  return [...texts, await readFile(new URL('../policy/frontmatter.schema.json', import.meta.url), 'utf8')].join('\n');
}

async function skillFolders(): Promise<string[]> {
  return (await readdir(new URL('skills/', PLUGIN), { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
}

/** What Claude reads from the plugin: each skill (`skills/<name>/SKILL.md`) and each agent (`agents/<name>.md`), with the folder of its files. */
async function kitTexts(): Promise<Array<{ name: string; dir: string; text: string }>> {
  const skills = (await skillFolders()).map((folder) => ({ name: folder, dir: `skills/${folder}/`, file: `skills/${folder}/SKILL.md` }));
  const agents = (await readdir(new URL('agents/', PLUGIN)))
    .filter((file) => file.endsWith('.md'))
    .map((file) => ({ name: file.slice(0, -3), dir: 'agents/', file: `agents/${file}` }));
  return Promise.all([...skills, ...agents].map(async ({ name, dir, file }) => ({ name, dir, text: await readFile(new URL(file, PLUGIN), 'utf8') })));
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

test('cada skill y cada agente del kit lleva su nombre y nombra solo herramientas, campos, códigos, sugerencias, scripts y skills que existen', async () => {
  const tools = await toolNames();
  assert.ok(tools.has('create_entry') && tools.has('get_project'), 'se leyeron las herramientas del servidor');
  const source = await serverSource();
  const skills = await skillFolders();
  const found = await kitTexts();
  assert.ok(found.some((item) => item.name === 'doc') && found.some((item) => item.name === 'orquestador'));
  for (const { name: label, dir, text } of found) {
    // The header opens the file, name and description each on one line, and it is valid YAML.
    const header = /^---\r?\n(name: .+\r?\ndescription: .+)\r?\n---\r?\n/.exec(text);
    assert.ok(header, `${label}: frontmatter con name y description, cada uno en una línea`);
    const meta = parse(header[1]!) as { name?: unknown; description?: unknown };
    assert.equal(meta.name, label, `${label}: el nombre es el de su carpeta o archivo`);
    assert.ok(typeof meta.description === 'string' && meta.description.length > 40, `${label}: la descripción es texto (YAML válido)`);

    const tokens = [...text.matchAll(/`([^`\n]+)`/g)].map((match) => match[1]!).filter((token) => !KNOWN.has(token) && !tools.has(token));
    for (const code of tokens.filter((token) => /^[A-Z]+(?:_[A-Z]+)+$/.test(token))) {
      assert.equal(typeof statusOf(code as KbErrorCode), 'number', `${label}: ${code} no es un código de error del servidor`);
    }
    for (const name of tokens.filter((token) => /^[a-z]+(?:_[a-z]+)+$/.test(token))) {
      const known = (SUGGESTIONS as readonly string[]).includes(name) || new RegExp(`\\b${name}\\b`).test(source);
      assert.ok(known, `${label}: ${name} no es una herramienta, un campo ni una sugerencia del servidor`);
    }
    for (const script of new Set(text.match(/[\w-]+\.mjs/g) ?? [])) {
      await access(new URL(`${dir}${script}`, PLUGIN)).catch(() => assert.fail(`${label}: ${script} no está en ${dir}`));
    }
    for (const [, other] of text.matchAll(/\/kb:([a-z-]+)/g)) assert.ok(skills.includes(other!), `${label}: /kb:${other} no es una skill del kit`);
  }
});

test('/kb:contexto y el orquestador consultan primero kb-grafos y caen al grafo local y a Grep sin error (SC-2026-008)', async () => {
  const tools = await toolNames();
  const graphSource = await readFile(new URL('../src/mcp/graph-tools.ts', import.meta.url), 'utf8');
  const graphTools = [...graphSource.matchAll(/registerTool\(\s*'([a-z_]+)'/g)].map((match) => match[1]!);
  const context = await readFile(new URL('skills/contexto/SKILL.md', PLUGIN), 'utf8');
  const agent = await readFile(new URL('agents/orquestador.md', PLUGIN), 'utf8');
  for (const [label, text] of [
    ['contexto', context],
    ['orquestador', agent],
  ] as const) {
    const named = [...text.matchAll(/`(graph_[a-z_]+)`/g)].map((match) => match[1]!);
    assert.ok(named.includes('graph_query') && named.includes('graph_path'), `${label} consulta el grafo central`);
    for (const name of named) assert.ok(graphTools.includes(name) && tools.has(name), `${label}: ${name} es una herramienta de kb-grafos`);
    const central = text.indexOf('`kb-grafos`');
    const local = text.indexOf('`graphify-out/graph.json`');
    assert.ok(central >= 0 && local > central, `${label}: primero kb-grafos, después el grafo local`);
  }
  assert.ok(context.includes('`usar_codigo_local`') && context.includes('Nada de esto es un error'), 'sin grafo central sigue sin error');
  assert.ok(context.includes('`dias_desde_commit`') && context.includes('git rev-list --count'), 'dice cuán viejo es el grafo frente al código local');
  assert.match(context, /Objetivo · Negocio · Arquitectura · Grafo · Código/, 'el informe tiene la sección Grafo');
  const plugin = await manifest(new URL('.claude-plugin/plugin.json', PLUGIN));
  assert.ok(atLeast(String(plugin.version), '0.9.0'), 'kit 0.9.0 o posterior');
});

/** Whether a version is the given one or later, number by number: as text, 0.10.0 would come before 0.9.0. */
function atLeast(version: string, minimum: string): boolean {
  const parts = (text: string) => text.split('.').map(Number);
  const [a, b] = [parts(version), parts(minimum)];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  }
  return true;
}

test('el kit 0.10.0 muestra primero lo devuelto: /kb:contexto, el recordatorio de inicio y el orquestador (SC-2026-019)', async () => {
  const plugin = await manifest(new URL('.claude-plugin/plugin.json', PLUGIN));
  assert.ok(atLeast(String(plugin.version), '0.10.0'), 'kit 0.10.0 o posterior');
  assert.deepEqual([atLeast('0.10.0', '0.9.0'), atLeast('0.9.1', '0.10.0'), atLeast('1.0.0', '0.10.0')], [true, false, true]);
  const context = (await readFile(new URL('skills/contexto/SKILL.md', PLUGIN), 'utf8')).replace(/\s+/g, ' ');
  assert.ok(context.includes('`devueltas`') && context.includes('**Devuelto a usted**'), 'el informe empieza por lo devuelto');
  const { SKILLS } = (await import(new URL('hooks/recordatorio.mjs', PLUGIN).href)) as { SKILLS: string };
  assert.match(SKILLS, /`devueltas` de get_project/);
  const orchestrator = (await readFile(new URL('agents/orquestador.md', PLUGIN), 'utf8')).replace(/\s+/g, ' ');
  assert.ok(orchestrator.includes('«Devuelto a usted»'), 'y el orquestador propone corregirlo primero');
});

test('el kit 0.10.0 separa lo verificado de la hipótesis: /kb:contexto no usa lo devuelto y el orquestador no toma lo sin verificar como restricción (SC-2026-021)', async () => {
  const context = (await readFile(new URL('skills/contexto/SKILL.md', PLUGIN), 'utf8')).replace(/\s+/g, ' ');
  assert.ok(context.includes('**[Verificado]**') && context.includes('**[Sin verificar (hipótesis)]**'), 'dos marcas para lo que dice la base');
  assert.ok(!context.includes('[Declarado]'), 'la marca vieja no queda');
  assert.ok(context.includes('`confianza`') && context.includes('Lo devuelto (`confianza` devuelta) no entra en el informe'));
  assert.ok(context.includes('Solo lo [Verificado] es una restricción'));
  const orchestrator = (await readFile(new URL('agents/orquestador.md', PLUGIN), 'utf8')).replace(/\s+/g, ' ');
  assert.ok(orchestrator.includes('Tome como restricciones lo Verificado'));
  assert.ok(orchestrator.includes('nunca es una restricción ni una causa confirmada'));
  const { SKILLS } = (await import(new URL('hooks/recordatorio.mjs', PLUGIN).href)) as { SKILLS: string };
  assert.match(SKILLS, /`confianza`: lo que no está verificado es una hipótesis/);
});

test('el hook de inicio corre el recordatorio del plugin: nombra todas las skills, avisa lo que falta y nunca falla', async () => {
  const hooks = JSON.parse(await readFile(new URL('hooks/hooks.json', PLUGIN), 'utf8')) as {
    hooks?: Record<string, Array<{ hooks: Array<{ type: string; command?: string }> }>>;
  };
  // The commands of the plugin (the MCP tool hooks of SC-2026-046 have none).
  const commands = Object.values(hooks.hooks ?? {}).flatMap((groups) =>
    groups.flatMap((group) => group.hooks.filter((hook) => hook.type === 'command').map((hook) => hook.command!)),
  );
  assert.deepEqual(Object.keys(hooks.hooks ?? {}), ['SessionStart', 'UserPromptSubmit']);
  assert.equal(commands.length, 1, 'el recordatorio, al arrancar');
  for (const command of commands) {
    const target = /^node "\$\{CLAUDE_PLUGIN_ROOT\}\/(.+)"$/.exec(command)?.[1];
    assert.ok(target, `${command}: node con la ruta del plugin entre comillas (Windows tiene espacios en las rutas)`);
    await access(new URL(target, PLUGIN));
  }

  const script = new URL('hooks/recordatorio.mjs', PLUGIN);
  const { SKILLS, reminder } = (await import(script.href)) as { SKILLS: string; reminder(env: Record<string, string>): string[] };
  for (const skill of await skillFolders()) assert.ok(SKILLS.includes(`/kb:${skill}`), `el recordatorio nombra /kb:${skill}`);
  assert.deepEqual(reminder({ KB_TOKEN: 'kb_x', KB_URL: 'https://kb.interno:8787' }), [SKILLS], 'con todo definido, solo las skills');
  assert.deepEqual(reminder({ KB_AUTH: 'oauth' }), [SKILLS], 'con OAuth no hacen falta KB_TOKEN ni KB_URL');
  assert.equal(reminder({ KB_AUTH: 'token' }).length, 3, 'con token, sí');
  const missing = reminder({});
  assert.equal(missing.length, 3);
  assert.match(missing[1]!, /KB_TOKEN/);
  assert.match(missing[2]!, /KB_URL/);

  const run = promisify(execFile);
  const { stdout } = await run(process.execPath, [fileURLToPath(script)], { env: { ...process.env, KB_TOKEN: '', KB_URL: '' }, timeout: 10_000 });
  assert.ok(stdout.startsWith(SKILLS) && stdout.includes('KB_TOKEN'), 'como proceso muestra el recordatorio y termina con 0');
});

test('el bloque para el CLAUDE.md de cada repo repite las reglas del servidor y suma las skills del kit', async () => {
  const lines = (await readFile(new URL('CLAUDE-bloque.md', KIT), 'utf8')).trimEnd().split(/\r?\n/);
  assert.equal(lines[0], '## Base de conocimiento (MCP `kb`)');
  assert.deepEqual(
    lines.slice(1, 1 + RULES.length),
    RULES.map((rule) => `- ${rule}`),
  );
  const extra = lines.slice(1 + RULES.length).join('\n');
  const skills = await skillFolders();
  for (const [, skill] of extra.matchAll(/\/kb:([a-z-]+)/g)) assert.ok(skills.includes(skill!), `/kb:${skill}`);
  assert.ok(extra.includes('/kb:contexto') && extra.includes('/kb:cerrar'));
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

test('el instalador del kit: PowerShell con BOM, nombres de los manifiestos, token con la forma del servidor y la cabecera con la variable KB_TOKEN sin expandir', async () => {
  const bytes = await readFile(new URL('instalar.ps1', KIT));
  assert.deepEqual([...bytes.subarray(0, 3)], [0xef, 0xbb, 0xbf], 'Windows PowerShell 5.1 lee las tildes de un .ps1 solo con BOM');
  const script = bytes.toString('utf8');
  const wrapper = await readFile(new URL('instalar.cmd', KIT), 'utf8');
  assert.ok(wrapper.includes('-ExecutionPolicy Bypass -File "%~dp0instalar.ps1"'), 'el .cmd ejecuta el .ps1 de su misma carpeta');

  const market = await manifest(new URL('.claude-plugin/marketplace.json', KIT));
  const plugin = await manifest(new URL('.claude-plugin/plugin.json', PLUGIN));
  assert.ok(script.includes(`$marketplace = '${market.name}'`) && script.includes(`$plugin = '${plugin.name}@${market.name}'`));
  assert.match(script, /--header 'Authorization: Bearer \$\{KB_TOKEN\}'/, 'comillas simples: Claude Code guarda el nombre de la variable, no el token');
  // OAuth (ADR-023): the installer asks the server, adds the MCP without a token and tells the hook.
  assert.match(script, /\[ValidateSet\('auto', 'oauth', 'token'\)\]\[string\]\$Modo = 'auto'/);
  assert.ok(script.includes('"$Url/.well-known/oauth-protected-resource/mcp"'), 'pregunta al servidor si ofrece OAuth');
  // Every request says the kit's version (SC-2026-033), read from the plugin the kit installs.
  assert.ok(script.includes("Join-Path $kit 'plugins\\kb\\.claude-plugin\\plugin.json'") && script.includes('$kitHeader = "X-KB-Kit: $kitVersion"'));
  assert.match(script, /^\s*& claude mcp add --transport http --scope user kb "\$Url\/mcp" --header \$kitHeader\r?$/m, 'con OAuth, solo la versión del kit');
  assert.match(
    script,
    /^\s*& claude mcp add --transport http --scope user kb "\$Url\/mcp" --header 'Authorization: Bearer \$\{KB_TOKEN\}' --header \$kitHeader\r?$/m,
    'con token, el token y la versión',
  );
  assert.ok(script.includes('-notmatch [regex]::Escape($kitHeader)'), 'una conexión de otra versión del kit se registra de nuevo');
  // The kit downloaded from «Mi cuenta» brings the server's address and the way to enter.
  assert.ok(script.includes("Join-Path $kit 'servidor.json'") && script.includes("$fromServer.modo -in @('oauth', 'token')"));
  assert.ok(script.includes("SetEnvironmentVariable('KB_AUTH', $Modo, 'User')"), 'el recordatorio sabe la forma');
  assert.ok(script.includes("-match 'Authorization:'"), 'reconoce una instalación con token por su cabecera');

  const format = /\$tokenFormat = '([^']+)'/.exec(script)?.[1];
  assert.ok(format, 'el instalador valida la forma del token');
  const { randomBytes } = await import('node:crypto');
  for (let i = 0; i < 20; i++)
    assert.match(`kb_${randomBytes(32).toString('base64url')}`, new RegExp(format), 'acepta un token como los que emite el servidor');
  for (const wrong of ['kb_corto', `Bearer kb_${randomBytes(32).toString('base64url')}`, `${randomBytes(32).toString('base64url')}`]) {
    assert.doesNotMatch(wrong, new RegExp(format), wrong);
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

  // The evidence of a resolved change (ADR-020): its branch, its pushed commits, and what the server answers without them.
  assert.ok(flat.includes('`rama` (la rama actual), `commits` (los SHA) y `commits_en_rama`'), 'manda la rama y si los commits están subidos');
  assert.ok(text.includes('`git merge-base --is-ancestor <sha> @{u}`') && text.includes('`git fetch --quiet`'), 'comprueba contra la rama remota');
  assert.ok(flat.includes('subido a la rama remota (`commits_en_rama` verdadero)'), 'resuelto solo con el commit subido');
  for (const suggestion of ['declarar_evidencia', 'indicar_motivo']) {
    assert.ok((SUGGESTIONS as readonly string[]).includes(suggestion) && text.includes(`\`${suggestion}\``), suggestion);
  }
  assert.ok(text.includes('`modulos_del_repositorio`') && text.includes('`rama_principal`'), 'el módulo y la rama del repositorio (ADR-022)');
});

test('/kb:qa trae lo resuelto sin verificar con sus pruebas, y manda a verificar con los botones del panel según el rol', async () => {
  const text = await readFile(new URL('skills/qa/SKILL.md', PLUGIN), 'utf8');
  const flat = text.replace(/\s+/g, ' ');
  assert.ok(flat.includes('`verificacion` pendiente, `tipo` fix y funcionalidad, `estado` resuelto'), 'la cola es lo resuelto sin verificar');
  assert.ok(SECTIONS.fix.includes('Pruebas') && flat.includes('la sección «Pruebas»'), 'el fix dice cómo se probó en «Pruebas»');
  assert.ok(SECTIONS.funcionalidad.includes('Pruebas y validaciones') && flat.includes('«Pruebas y validaciones»'));
  // The verdict is given on the entry's page (SC-2026-018): the queue opens the entry.
  // The three verdicts of the entry's page, each with its note (SC-2026-019).
  const panel = await readFile(new URL('../web/core/verification.js', import.meta.url), 'utf8');
  for (const label of ['Verificada', 'Devuelta al autor', 'No verificable']) {
    assert.ok(panel.includes(`label: '${label}:`) && flat.includes(`«${label}»`), `el panel ofrece ${label} y la skill lo nombra`);
  }
  assert.ok(flat.includes('ábralo desde Verificación y, en su página'), 'y dice dónde está el veredicto');
  assert.ok(flat.includes('- revisor o admin:') && flat.includes('- lector o contribuidor:'), 'se adapta al rol del sobre');
  assert.ok(flat.includes('se cuentan desde `fecha_resolucion`') && flat.includes('/-/commit/<sha>'), 'la espera y el enlace al commit, como el panel');
});

test('/kb:lider resume el proyecto en cuatro partes y dice quién resuelve cada pendiente', async () => {
  const text = await readFile(new URL('skills/lider/SKILL.md', PLUGIN), 'utf8');
  for (const part of ['**En números**', '**Por módulo**', '**Atención**', '**Actividad de la semana**']) assert.ok(text.includes(part), part);
  for (const tool of ['get_project', 'list_entries', 'get_entry', 'get_change_history']) assert.ok(text.includes(`\`${tool}\``), tool);
  assert.ok(text.replace(/\s+/g, ' ').includes('un revisor la verifica en el panel'), 'verificar es de una persona');
  assert.ok(text.replace(/\s+/g, ' ').includes('La espera se cuenta desde `fecha_resolucion`'), 'la misma regla que el panel (ADR-020)');
});

test('/kb:contexto arma el Context Pack: sus diez secciones en orden (Grafo desde el kit 0.9.0) y cada ítem con su marca de procedencia', async () => {
  const text = await readFile(new URL('skills/contexto/SKILL.md', PLUGIN), 'utf8');
  assert.ok(text.includes('Objetivo · Negocio · Arquitectura · Grafo · Código · Contratos · Tests · Restricciones · Desconocidos · Referencias'));
  // What the base says is verified or a hypothesis since the kit 0.10.0 (SC-2026-021).
  for (const mark of ['[Verificado]', '[Sin verificar (hipótesis)]', '[Observado]', '[Inferido]', '[Desconocido]'])
    assert.ok(text.includes(`**${mark}**`), mark);
  assert.ok(text.includes('`git remote get-url origin`') && text.includes('`get_project`'), 'el proyecto sale de la URL del repositorio');
  assert.ok(text.includes('`modulos_del_repositorio`'), 'en un proyecto de varios repositorios, el módulo sale del repositorio (ADR-022)');
});

/** The files of a ZIP archive, read from its central directory as «Extraer todo» does, each checked against its CRC. */
function unzip(archive: Buffer): Map<string, Buffer> {
  const end = archive.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  assert.ok(end >= 0, 'tiene el final del directorio central');
  const count = archive.readUInt16LE(end + 10);
  let at = archive.readUInt32LE(end + 16);
  const files = new Map<string, Buffer>();
  for (let index = 0; index < count; index++) {
    assert.equal(archive.readUInt32LE(at), 0x02014b50, 'una entrada del directorio central');
    const method = archive.readUInt16LE(at + 10);
    const checksum = archive.readUInt32LE(at + 16);
    const packed = archive.readUInt32LE(at + 20);
    const size = archive.readUInt32LE(at + 24);
    const nameLength = archive.readUInt16LE(at + 28);
    const local = archive.readUInt32LE(at + 42);
    const name = archive.toString('utf8', at + 46, at + 46 + nameLength);
    assert.equal(archive.readUInt32LE(local), 0x04034b50, `${name}: su encabezado local`);
    const start = local + 30 + archive.readUInt16LE(local + 26) + archive.readUInt16LE(local + 28);
    const stored = archive.subarray(start, start + packed);
    const data = method === 8 ? inflateRawSync(stored) : stored;
    assert.equal(data.length, size, name);
    assert.equal(crc32(data), checksum, name);
    files.set(name, data);
    at += 46 + nameLength + archive.readUInt16LE(at + 30) + archive.readUInt16LE(at + 32);
  }
  return files;
}

test('el kit se descarga armado por el servidor con su carpeta kit/ y la dirección del servidor, sin nada con forma de token; sin publicUrl, 409 (SC-2026-033)', async () => {
  const fx = await createFixture();
  try {
    await assert.rejects(fx.service.downloadKit(ADMIN), (error: { code?: KbErrorCode }) => error.code === 'NO_PUBLIC_URL');
    assert.equal(statusOf('NO_PUBLIC_URL'), 409);

    const service = await openService(fx, { config: { ...fx.config, publicUrl: 'https://kb.test:8787' } });
    const { archivo, bytes } = await service.downloadKit(ADMIN);
    assert.equal(archivo, `kb-kit-${KIT_VERSION}.zip`);
    const files = unzip(bytes);
    const folder = fileURLToPath(KIT);
    const own = (await readdir(folder, { recursive: true, withFileTypes: true }))
      .filter((entry) => entry.isFile())
      .map((entry) => `kb-kit/${path.relative(folder, path.join(entry.parentPath, entry.name)).split(path.sep).join('/')}`);
    assert.deepEqual([...files.keys()].sort(), [...own, 'kb-kit/servidor.json'].sort(), 'toda la carpeta kit/ del servidor y servidor.json');
    for (const name of own)
      assert.deepEqual(files.get(name), await readFile(path.join(folder, name.slice('kb-kit/'.length))), `${name}, tal cual (el .ps1 con su BOM)`);
    assert.ok(files.has('kb-kit/instalar.cmd') && files.has('kb-kit/plugins/kb/.claude-plugin/plugin.json'));
    assert.deepEqual(JSON.parse(files.get('kb-kit/servidor.json')!.toString('utf8')), { url: 'https://kb.test:8787', modo: 'token', version: KIT_VERSION });

    const text = [...files.values()].map((file) => file.toString('latin1')).join('\n');
    for (const shape of [/\bkb[apu]?_[A-Za-z0-9_-]{40,}/, /glpat-[A-Za-z0-9_-]{20}/])
      assert.doesNotMatch(text, shape, 'ningún token: cada persona pone el suyo');
  } finally {
    await fx.cleanup();
  }
});

test('el kit 0.12.0: los agentes desarrollador y qa y el alias orquestador; los dos ganchos consultan get_my_work; ningún texto nombra lo que salió del MCP (SC-2026-046, criterio 1)', async () => {
  const agents = (await readdir(new URL('agents/', PLUGIN))).filter((file) => file.endsWith('.md')).sort();
  assert.deepEqual(agents, ['desarrollador.md', 'orquestador.md', 'qa.md']);
  const developer = await readFile(new URL('agents/desarrollador.md', PLUGIN), 'utf8');
  const alias = await readFile(new URL('agents/orquestador.md', PLUGIN), 'utf8');
  const body = (text: string) => text.replace(/^---[\s\S]*?---\n/, '');
  assert.ok(alias.includes(body(developer).trim()), 'el alias hace lo mismo que el desarrollador, sin cambios');
  assert.match(alias, /pasó a llamarse `desarrollador`/, 'y avisa que cambió de nombre');

  const hooks = JSON.parse(await readFile(new URL('hooks/hooks.json', PLUGIN), 'utf8')) as {
    hooks: Record<string, Array<{ matcher?: string; hooks: Array<{ type: string; server?: string; tool?: string; onFailure?: string; command?: string }> }>>;
  };
  const tools = await toolNames();
  const queries = (event: string) => hooks.hooks[event]!.flatMap((group) => group.hooks.filter((hook) => hook.type === 'mcp_tool'));
  for (const event of ['SessionStart', 'UserPromptSubmit']) {
    const found = queries(event);
    assert.ok(found.length > 0, `${event} consulta el servidor`);
    for (const hook of found) {
      assert.deepEqual([hook.server, hook.tool, hook.onFailure], ['kb', 'get_my_work', 'continue'], `${event}: get_my_work del MCP kb, y si falla no frena`);
      assert.ok(tools.has(hook.tool!));
    }
  }
  // At launch the MCP is not connected yet and an MCP tool hook does not run: the reminder asks for it.
  assert.ok(hooks.hooks['SessionStart']!.some((group) => group.matcher === 'startup' && group.hooks.some((hook) => hook.type === 'command')));
  const { SKILLS } = (await import(new URL('hooks/recordatorio.mjs', PLUGIN).href)) as { SKILLS: string };
  assert.match(SKILLS, /consulte get_my_work: si `frenado` es verdadero, no empiece trabajo nuevo/);
  assert.match(SKILLS, /sin respuesta no se frena/);

  const plugin = await manifest(new URL('.claude-plugin/plugin.json', PLUGIN));
  // 0.12.1 (SC-2026-060): /kb:cerrar completes the draft from GitLab first.
  assert.equal(plugin.version, '0.12.1');
  assert.equal(KIT_VERSION, '0.12.1', 'el servidor anuncia la misma versión');

  const everything = (await readdir(KIT, { recursive: true })).filter((name) => /\.(md|mjs|json|ps1|cmd)$/.test(name));
  for (const name of everything) {
    const text = await readFile(new URL(name.replaceAll('\\', '/'), KIT), 'utf8');
    assert.doesNotMatch(text, /restore_version|audit_vault/, `${name}: nombra una herramienta que ya no está en el MCP`);
  }
});
