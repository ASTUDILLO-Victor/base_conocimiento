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
    // «más allá» (SC-2026-047).
    'allá',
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

// ---------------------------------------------------------------- the documents of the standard (SC-2026-047)

const COMPLIANCE = new URL('../docs/07-cumplimiento/', import.meta.url);
/** The six documents of WEB-ENG-STD-001, each with the sections it must have. */
const COMPLIANCE_SECTIONS: Record<string, string[]> = {
  'matriz.md': ['## Primera auditoría', '## Los hallazgos y su estado', '## Declaración'],
  'excepciones.md': ['## EXC-01.'],
  'inventario.md': [
    '## Qué es y quién la usa',
    '## Piezas y puertos',
    '## Entornos',
    '## Con qué se integra',
    '## Cuántos datos maneja',
    '## Las clases de los datos',
    '## Cuánto se puede perder y en cuánto se vuelve (RPO y RTO)',
  ],
  'datos-personales.md': ['## Las cuentas', '## Lo que deja el uso', '## Cuando alguien pide ver o borrar lo suyo'],
  'incidentes.md': [
    '## Severidad',
    '## 1. Detección y registro',
    '## 2. Clasificación de severidad',
    '## 3. Contención',
    '## 4. Preservación de evidencia',
    '## 5. Investigación y alcance',
    '## 6. Erradicación y recuperación',
    '## 7. Comunicación',
    '## 8. Revisión posterior',
  ],
  'rendimiento.md': ['## Línea base', '## Presupuesto del panel', '## Capacidad esperada'],
};
/** The eight fields of the template 29.3 of the standard. */
const EXCEPTION_FIELDS = ['Requisito', 'Motivo', 'Riesgo', 'Mitigación', 'Responsable', 'Aprobador', 'Fecha', 'Vencimiento'] as const;
/** How many days before it expires an exception makes the test fail, so it is renewed or the requirement met. */
const EXCEPTION_WARN_DAYS = 30;

/** The exceptions of `excepciones.md`: each `## EXC-…` section with its fields `- **Campo**: valor`. */
function exceptionsOf(text: string): Array<{ name: string; fields: Map<string, string> }> {
  return text
    .replaceAll('\r\n', '\n')
    .split(/^## /m)
    .slice(1)
    .filter((section) => section.startsWith('EXC-'))
    .map((section) => {
      const name = section.split('\n', 1)[0]!.trim();
      const fields = new Map<string, string>();
      for (const match of section.matchAll(/^- \*\*([^*]+)\*\*: ([\s\S]*?)(?=\n- \*\*|\n*$)/gm)) fields.set(match[1]!, match[2]!.replace(/\s+/g, ' ').trim());
      return { name, fields };
    });
}

/** The exceptions that expire within `days` of `today` (or already did), by name. */
function expiringExceptions(exceptions: ReturnType<typeof exceptionsOf>, today: Date, days: number): string[] {
  // By days, not hours: the day of today plus `days`, as a date is written.
  const limit = new Date(today.getTime() + days * 86_400_000).toISOString().slice(0, 10);
  return exceptions
    .filter(({ fields }) => {
      const day = /^(\d{4}-\d{2}-\d{2})/.exec(fields.get('Vencimiento') ?? '')?.[1];
      return day !== undefined && day <= limit;
    })
    .map(({ name, fields }) => `${name} (vence el ${fields.get('Vencimiento')})`);
}

test('docs/07-cumplimiento tiene los seis documentos del estándar, cada uno con sus secciones (SC-2026-047, criterio 1)', async () => {
  for (const [name, sections] of Object.entries(COMPLIANCE_SECTIONS)) {
    const text = await readFile(new URL(name, COMPLIANCE), 'utf8');
    for (const section of sections) assert.ok(text.includes(section), `${name}: «${section}»`);
  }
});

test('cada excepción tiene los ocho campos de la plantilla y una fecha de vencimiento; la alarma nombra la que vence en 30 días o menos (SC-2026-047, criterio 1)', async () => {
  const exceptions = exceptionsOf(await readFile(new URL('excepciones.md', COMPLIANCE), 'utf8'));
  assert.ok(exceptions.length >= 12, 'las nueve de la matriz y las tres que SC-2026-041 deja fuera');
  for (const { name, fields } of exceptions) {
    for (const field of EXCEPTION_FIELDS) assert.ok(fields.get(field), `${name}: le falta «${field}»`);
    assert.match(fields.get('Vencimiento') ?? '', /^\d{4}-\d{2}-\d{2}\.?$/, `${name}: el vencimiento es una fecha`);
  }
  // The alarm itself, with fixed days: it names what expires within the 30 days, and nothing else.
  const sample = exceptionsOf('## EXC-90. Una\n\n- **Vencimiento**: 2027-01-20.\n\n## EXC-91. Otra\n\n- **Vencimiento**: 2027-06-21.\n');
  assert.deepEqual(expiringExceptions(sample, new Date('2026-12-21T12:00:00Z'), EXCEPTION_WARN_DAYS), ['EXC-90. Una (vence el 2027-01-20.)']);
  assert.deepEqual(expiringExceptions(sample, new Date('2026-12-01T12:00:00Z'), EXCEPTION_WARN_DAYS), []);
});

test('ninguna excepción vence en 30 días o menos: renuévela con el administrador o cumpla el requisito (SC-2026-047, criterio 1)', async () => {
  const exceptions = exceptionsOf(await readFile(new URL('excepciones.md', COMPLIANCE), 'utf8'));
  const soon = expiringExceptions(exceptions, new Date(), EXCEPTION_WARN_DAYS);
  assert.deepEqual(soon, [], `Vencen pronto: ${soon.join('; ')}. Apruebe una fecha nueva en docs/07-cumplimiento/excepciones.md o cumpla el requisito.`);
});

test('seguridad.md está vigente y nombra, para cada amenaza, una prueba que existe con el texto que cita (SC-2026-047, criterio 1)', async () => {
  const text = (await readFile(new URL('docs/02-diseno/seguridad.md', REPO), 'utf8')).replaceAll('\r\n', '\n');
  assert.match(text, /^estado: vigente$/m);
  // The threats are the rows of the table of section 3; what covers each one, the rows of section 3.1.
  const [table = '', coverage = ''] = text.split('## 3.1.');
  const threats = new Set([...table.matchAll(/^\| ([A-Z]\d+) \|/gm)].map(([, id]) => id!));
  const covered = new Map<string, string>();
  for (const [, id, cell, quote] of coverage.matchAll(/^\| ([A-Z]\d+) \| (`test\/[^`]+`|No aplica) \| (.+) \|$/gm)) covered.set(id!, `${cell}|${quote}`);
  assert.ok(threats.size >= 40, `las amenazas de la tabla: ${threats.size}`);
  for (const id of threats) {
    const row = covered.get(id);
    assert.ok(row, `${id}: no nombra la prueba que la cubre`);
    const [cell, quote] = row.split('|');
    if (cell === 'No aplica') continue;
    const file = new URL(cell!.slice(1, -1), REPO);
    const source = await readFile(file, 'utf8').catch(() => '');
    assert.ok(source, `${id}: ${cell} no existe`);
    const cited = /^`(.+)`$/.exec(quote!.trim())?.[1] ?? '';
    assert.ok(cited && source.includes(cited), `${id}: ${cell} no contiene «${cited}»`);
  }
});

test('ninguna guía dice que el código se sube a GitLab, y package.json no nombra dist/ (SC-2026-047, criterio 2)', async () => {
  const guides = new URL('docs/05-guias/', REPO);
  for (const name of (await readdir(guides)).filter((file) => file.endsWith('.md'))) {
    const lines = (await readFile(new URL(name, guides), 'utf8')).split('\n');
    lines.forEach((line, index) => {
      const where = `${name}:${index + 1}`;
      assert.doesNotMatch(line, /kb-murano\/kb-mcp/, `${where}: el código de kb-mcp no está en GitLab`);
      if (/nunca|no se sube nada/i.test(line)) return;
      assert.doesNotMatch(line, /GitLab[^\n]*\bkb-mcp\b|\bkb-mcp\b[^\n]*GitLab/, `${where}: nombra GitLab junto al código de kb-mcp`);
      assert.doesNotMatch(line, /(se sube|subir|publicar|git push)[^\n]{0,60}GitLab/i, `${where}: dice que algo se sube a GitLab`);
    });
  }
  const pkg = await readFile(new URL('package.json', REPO), 'utf8');
  assert.doesNotMatch(pkg, /dist\//, 'package.json no apunta a dist/');
  assert.match(JSON.parse(pkg).version, /^20\d{2}\.\d{1,2}\.\d{1,2}$/, 'la versión es la fecha del último paso a main');
});
