import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { HINTS as CLI_HINTS } from '../src/cli/texts.ts';
import { HINTS as MCP_HINTS, INSTRUCTIONS, RULES } from '../src/mcp/texts.ts';
import { SUGGESTIONS } from '../src/service/errors.ts';

const REPO = new URL('../', import.meta.url);
const SERVICE_DIR = new URL('../src/service/', import.meta.url);
const TOOLS = [
  'search_knowledge',
  'list_entries',
  'get_entry',
  'get_project',
  'get_related',
  'get_change_history',
  'validate_entry',
  'create_entry',
  'update_entry',
  'propose_change',
  'request_upload',
  'my_notices',
  'get_my_work',
  'audit_vault',
  'restore_version',
  'graph_list',
  'graph_query',
  'graph_explain',
  'graph_path',
  'graph_summary',
];
/** A tool, an agent-only parameter, a CLI command or a CLI option. */
const CHANNEL_WORDS = new RegExp(
  `\\b(${TOOLS.join('|')}|allow_similar)\\b|tipo_cambio=|\\bkb (init|doc|usuarios|proyecto|modulo|validar|serve)\\b|(^|\\s)--[a-z]`,
);

/** The message of every `new KbError(CODE, message…)` in the service, as written in the source. */
async function serviceMessages(): Promise<Array<{ file: string; message: string }>> {
  const messages: Array<{ file: string; message: string }> = [];
  for (const file of (await readdir(SERVICE_DIR)).filter((name) => name.endsWith('.ts'))) {
    const source = await readFile(new URL(file, SERVICE_DIR), 'utf8');
    for (const match of source.matchAll(/new KbError\(\s*'[A-Z_]+',\s*(['`])((?:\\.|(?!\1).)*)\1/gs)) messages.push({ file, message: match[2]! });
  }
  return messages;
}

test('los mensajes del servicio describen el hecho: no nombran herramientas MCP ni comandos u opciones de la CLI', async () => {
  const messages = await serviceMessages();
  assert.ok(messages.length > 40, `se esperaban los mensajes del servicio, se encontraron ${messages.length}`);
  const offending = messages.filter(({ message }) => CHANNEL_WORDS.test(message));
  assert.deepEqual(offending, []);
});

test('cada sugerencia del servicio tiene una pista en algún canal', () => {
  const missing = SUGGESTIONS.filter((suggestion) => !MCP_HINTS[suggestion] && !CLI_HINTS[suggestion]);
  assert.deepEqual(missing, []);
});

test('las pistas de MCP nombran herramientas que existen y las de la CLI, comandos u opciones', () => {
  for (const hint of Object.values(MCP_HINTS))
    assert.ok(
      TOOLS.some((tool) => hint.includes(tool)),
      hint,
    );
  for (const hint of Object.values(CLI_HINTS)) assert.match(hint, /"kb [a-z]+|--[a-z]+/, hint);
});

/**
 * Word shapes of voseo and tuteo. The formal imperative never has them: "indique", "puede", "úsela"
 * (with a clitic it always carries an accent), "su nombre", "lo que resolvió", "no siga".
 */
const SUSPECT = [
  /^\p{L}+[áéí]s?$/u, // indicá, podés, definí
  /^[a-zñ]+[aei](?:la|lo|las|los|me)$/, // usala, completalo, mostrame
  /^(?:tu|tus|te|vos|contigo|\p{L}+(?:aste|iste))$/u, // tu nombre, lo que resolviste
];
/** After "no" or "nunca", a word ending like a negative tuteo imperative: no sigas, nunca guardes. */
const NEGATIVE = /(?<!\p{L})(?:no|nunca)\s+(\p{L}+(?:as|es))(?!\p{L})/giu;
/** Words with one of those shapes that were reviewed and are not voseo or tuteo. */
const REVIEWED = new Set([
  // Adverbs, futures, "está" and "esté".
  ...[
    'además',
    'ahí',
    'allí',
    'aquí',
    'así',
    'atrás',
    'caché',
    'demás',
    'después',
    // A noun: «el porqué» of an item of a route (SC-2026-061).
    'porqué',
    'detrás',
    'está',
    'esté',
    'funcionará',
    'llevará',
    'más',
    'podrá',
    'qué',
    'recibirá',
    'será',
    'sí',
    'través',
    'usará',
    'verá',
  ],
  // Third person ("se congela", "no instala nada"), nouns and adjectives ("filas", "en paralelo", "no las propias").
  ...[
    'cancela',
    'compila',
    'congela',
    'contraste',
    'descomprime',
    'escala',
    'estilo',
    'estilos',
    'existe',
    'fila',
    'filas',
    'instala',
    'instrucciones',
    'intervalo',
    'intervalos',
    'las',
    'modelo',
    'paralelo',
    // The redesign (SC-2026-042): the veil behind a dialog (a color of its theme) and the icon of twin entries.
    'velo',
    'gemelas',
    'reinstala',
    'señala',
    'verificables',
  ],
  // First person, said by the administrator: the button «Ya lo guardé» of the panel.
  ...['guardé'],
  // Windows' own names in the PowerShell scripts ($env:COMPUTERNAME).
  ...['computername'],
  // Leaked passwords the policy refuses (src/access/passwords.ts): data, not text for anyone to read.
  ...['cambiame', 'changeme'],
  // English in code and comments (PowerShell's [Runtime.InteropServices.Marshal] in the server guide); `scala`, a code
  // extension graphify reads (src/builder/preview.ts); `refname`, a field of git's formats (src/vault/git.ts).
  // `became`, `notices`, `mime` and `servername`: the notices and the mail of SC-2026-051.
  ...[
    'scala',
    'surname',
    'became',
    'notices',
    'mime',
    'servername',
    'basename',
    'came',
    'datetime',
    'dirname',
    'extname',
    'filename',
    'frame',
    'hostname',
    // Node's clock of a request's time and a file's time of change (src/http/middleware.ts, src/http/admin/static.ts).
    'hrtime',
    'mtime',
    'name',
    'names',
    'nodes',
    'pathname',
    'refname',
    'rename',
    'runtime',
    'same',
    'scheme',
    'theme',
    'time',
    'username',
  ],
]);

/** The texts of the repository a person or an agent reads: code (strings and templates), the panel, scripts, the kit, README and documentation. */
async function repositoryTexts(): Promise<Array<{ file: string; text: string }>> {
  const files = ['README.md'];
  for (const dir of ['src', 'scripts', 'docs', 'web', 'kit']) {
    for (const name of await readdir(new URL(`${dir}/`, REPO), { recursive: true })) {
      const file = `${dir}/${name.replaceAll('\\', '/')}`;
      // web/dist is built from the sources this test reads (SC-2026-042, step G): minified, its names are not words.
      if (/\.(ts|mjs|md|js|html|ps1)$/.test(name) && !file.startsWith('web/dist/')) files.push(file);
    }
  }
  return Promise.all(files.map(async (file) => ({ file, text: await readFile(new URL(file, REPO), 'utf8') })));
}

test('todos los textos usan el imperativo formal: ni voseo ni tuteo en el código, el README ni la documentación', async () => {
  const found: Record<string, string[]> = {};
  const check = (word: string, file: string) => {
    if (!REVIEWED.has(word) && !found[word]?.includes(file)) found[word] = [...(found[word] ?? []), file];
  };
  for (const { file, text } of await repositoryTexts()) {
    for (const word of text.match(/\p{L}+/gu) ?? []) {
      // camelCase is an identifier, not text.
      if (/\p{Ll}\p{Lu}/u.test(word)) continue;
      const lower = word.toLowerCase();
      if (SUSPECT.some((shape) => shape.test(lower))) check(lower, file);
    }
    for (const match of text.matchAll(NEGATIVE)) check(match[1]!.toLowerCase(), file);
  }
  assert.deepEqual(found, {}, 'reescriba en imperativo formal, o agregue la palabra a REVIEWED si no es voseo ni tuteo');
});

test('el bloque para el CLAUDE.md de cada repo, en el README, repite las reglas que el servidor envía al agente', async () => {
  const readme = await readFile(new URL('README.md', REPO), 'utf8');
  const block = /```markdown\r?\n## Base de conocimiento \(MCP `kb`\)\r?\n([\s\S]*?)```/.exec(readme)?.[1];
  assert.ok(block, 'falta el bloque para el CLAUDE.md en el README');
  assert.deepEqual(
    block.trimEnd().split(/\r?\n/),
    RULES.map((rule) => `- ${rule}`),
  );
  for (const rule of RULES) assert.ok(INSTRUCTIONS.includes(rule), rule);
});

test('la huella de descifrar.mjs que da la guía de relevo es la del de este código: si cambia, la guía también (SC-2026-040, criterio 6)', async () => {
  const guide = await readFile(new URL('docs/06-relevo.md', REPO), 'utf8');
  const written = /Huella de `descifrar\.mjs` \(sha256\): `([0-9a-f]{64})`/.exec(guide)?.[1];
  assert.ok(written, 'la guía de relevo da la huella');
  const actual = createHash('sha256')
    .update(await readFile(new URL('scripts/descifrar-respaldo.mjs', REPO)))
    .digest('hex');
  assert.equal(written, actual);
  assert.ok(guide.includes(`(Get-FileHash descifrar.mjs -Algorithm SHA256).Hash -eq '${actual}'`), 'y el comando que la compara');
});

test('la documentación del panel nombra las páginas por su lugar en el menú, no por una dirección #/ (SC-2026-043)', async () => {
  const text = await readFile(new URL('docs/04-panel-administracion.md', REPO), 'utf8');
  const lines = text.split('\n').flatMap((line, index) => (line.includes('#/') ? [index + 1] : []));
  assert.deepEqual(lines, [], 'la barra de direcciones muestra siempre …/admin/');
  assert.match(text, /\| Sección \| En el menú \| Rol \|/);
});

test('el ciclo con compuerta está escrito: la integración, «mi trabajo», el frenado y la trazabilidad, y el ADR de GitLab existe (SC-2026-045, criterio 6)', async () => {
  const cycle = await readFile(new URL('docs/02-diseno/ciclo-del-conocimiento.md', REPO), 'utf8');
  for (const words of [
    '## El ciclo con compuerta (SC-2026-045)',
    'integrada',
    'sin-rama-principal',
    'get_my_work',
    'Frenado',
    'no rechaza',
    'cherry-pick',
    'ADR-026',
  ]) {
    assert.ok(cycle.includes(words), words);
  }
  const adr = await readFile(new URL('docs/02-diseno/adr/ADR-026-compuerta-en-gitlab.md', REPO), 'utf8');
  assert.match(adr, /^id: ADR-026$/m);
  assert.match(adr, /diseñada y sin activar/);
  for (const words of ['Qué se ajusta en cada repositorio', 'Qué token hace falta', 'Si este servidor está apagado']) assert.ok(adr.includes(words), words);
  const contracts = await readFile(new URL('docs/02-diseno/contratos-mcp.md', REPO), 'utf8');
  assert.ok(contracts.includes('| `get_my_work` |'), 'get_my_work en el contrato');
  assert.ok(contracts.includes('`mi_trabajo`'), 'y mi_trabajo en get_project');
});

test('los agentes del kit dicen el freno, las tres cosas que siempre se pueden hacer y que el veredicto se da en el panel; la guía 2 los describe y dice lo que el kit no impide (SC-2026-046, criterio 2)', async () => {
  const agent = async (name: string) => (await readFile(new URL(`kit/plugins/kb/agents/${name}.md`, REPO), 'utf8')).replace(/\s+/g, ' ');
  const developer = await agent('desarrollador');
  assert.ok(developer.includes('**no empiece la tarea nueva**'), 'el desarrollador frena');
  for (const words of ['**corregir lo devuelto**', '**completar la evidencia**', '**integrar lo verificado**']) assert.ok(developer.includes(words), words);
  assert.ok(developer.includes('sin respuesta no se frena'), 'sin servidor no frena');
  assert.ok(developer.includes('Verificar y aprobar lo hace una persona en el panel'));
  const qa = await agent('qa');
  assert.ok(qa.includes('**No lo da usted.**') && qa.includes('Revisión → Verificación'), 'qa no da el veredicto y dice dónde darlo');
  assert.ok(qa.includes('el motivo es lo primero que verá el desarrollador'));
  const guide = (await readFile(new URL('docs/05-guias/02-configuracion-y-uso.md', REPO), 'utf8')).replace(/\s+/g, ' ');
  for (const words of ['kb:desarrollador', 'kb:qa', 'Lo que el kit no puede impedir', 'política gestionada', 'ADR-026'])
    assert.ok(guide.includes(words), words);
});
