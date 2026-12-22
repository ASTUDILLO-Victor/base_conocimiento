import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { codeSlug, deterministicSuffix, isValidId, recordId, slugify, typeFromId } from '../src/knowledge/ids.ts';
import { appendToSection, extractLinks, getSection, parseNote, relink, replaceSection, serializeNote, NoteFormatError } from '../src/knowledge/note.ts';
import { mayHaveSecrets, scanSecrets } from '../src/knowledge/secrets.ts';
import { classifyChange } from '../src/knowledge/sensitivity.ts';
import { buildBody } from '../src/knowledge/templates.ts';
import { CHANGE_KINDS, CHANGE_STATES, DECISION_STATES } from '../src/knowledge/types.ts';
import { validateFrontmatter, validateNote } from '../src/knowledge/validation.ts';

const validFix = {
  id: 'FIX-ERP-20261028-7K3Q',
  tipo: 'fix',
  titulo: 'Nota de crédito duplicada',
  aliases: ['Nota de crédito duplicada'],
  proyecto: '[[PRY-ERP]]',
  estado: 'vigente',
  origen: 'ia',
  verificacion: 'pendiente',
  confidencialidad: 'interna',
  creado: '2026-10-28',
  actualizado: '2026-10-28',
  creado_por: '[[USR-dev1]]',
  actualizado_por: '[[USR-dev1]]',
  estado_cambio: 'resuelto',
  afecta: ['[[OPC-ERP-FAC-NOTA-DE-CREDITO|Nota de crédito]]'],
  responsable: '[[USR-dev1]]',
};

test('los IDs de registro siguen prefijo-proyecto-fecha-sufijo', () => {
  const id = recordId('fix', 'ERP', new Date(2026, 9, 28), 'AB12');
  assert.equal(id, 'FIX-ERP-20261028-AB12');
  assert.ok(isValidId(id));
  assert.equal(typeFromId(id), 'fix');
  assert.ok(!isValidId('FIX-ERP-2026-1'));
  assert.equal(deterministicSuffix('maquina:42'), deterministicSuffix('maquina:42'));
});

test('los estados y los tipos de cambio que el servidor ofrece al agente son los del esquema', async () => {
  type Rule = { if?: { properties?: { tipo?: { const?: string } } }; then?: { properties?: Record<string, { enum?: string[] }> } };
  const schema = JSON.parse(await readFile(new URL('../policy/frontmatter.schema.json', import.meta.url), 'utf8')) as {
    allOf: Rule[];
    $defs: { estadoCambio: { enum: string[] } };
  };
  assert.deepEqual([...CHANGE_STATES], schema.$defs.estadoCambio.enum);
  const decision = schema.allOf.find((rule) => rule.if?.properties?.tipo?.const === 'decision');
  assert.deepEqual([...DECISION_STATES], decision?.then?.properties?.['estado_decision']?.enum);
  const proposal = schema.allOf.find((rule) => rule.if?.properties?.tipo?.const === 'propuesta');
  assert.deepEqual([...CHANGE_KINDS], proposal?.then?.properties?.['tipo_cambio']?.enum, 'una propuesta con un tipo que el esquema no lista no se escribe');
});

test('los slugs quitan acentos y caracteres especiales', () => {
  assert.equal(slugify('Nota de crédito: ¡duplicada!'), 'nota-de-credito-duplicada');
  assert.equal(codeSlug('Depreciación mensual'), 'DEPRECIACION-MENSUAL');
});

test('parsear y serializar una nota conserva los datos y las fechas como texto', () => {
  const raw = serializeNote(validFix, '# Título\n\n## Problema\n\nAlgo falla.');
  const parsed = parseNote(raw);
  assert.equal(parsed.frontmatter['creado'], '2026-10-28');
  assert.deepEqual(parsed.frontmatter['afecta'], validFix.afecta);
  assert.match(parsed.body, /## Problema/);
  assert.throws(() => parseNote('# sin frontmatter'), NoteFormatError);
});

test('las secciones se reemplazan y completan sin tocar el resto', () => {
  const body = buildBody('fix', 'Título', { Problema: 'Falla al emitir.' });
  const replaced = replaceSection(body, 'causa raiz', 'Doble clic en el botón.');
  assert.equal(getSection(replaced, 'Causa raíz'), 'Doble clic en el botón.');
  assert.equal(getSection(replaced, 'Problema'), 'Falla al emitir.');
  const appended = appendToSection(replaced, 'Pruebas', 'Probado en QA.');
  assert.equal(getSection(appended, 'Pruebas'), 'Probado en QA.');
  const twice = appendToSection(appended, 'Pruebas', 'Probado en producción.');
  assert.equal(getSection(twice, 'Pruebas'), 'Probado en QA.\n\nProbado en producción.');
});

test('reemplazar una sección no toca las demás, y el nombre apunta a la sección de nivel 2 aunque el título o una subsección se llamen igual', () => {
  const body = [
    '# Pruebas',
    '',
    '## Problema',
    '',
    'A.',
    '',
    '## Solución aplicada',
    '',
    '```php',
    '$a = 1;',
    '',
    '',
    '$b = 2;',
    '```',
    '',
    '### Pruebas',
    '',
    'Anidada.',
    '',
    '## Pruebas',
    '',
    '_Pendiente._',
    '',
  ].join('\n');
  const replaced = replaceSection(body, 'Pruebas', 'Probado en QA.');
  assert.match(replaced, /```php\n\$a = 1;\n\n\n\$b = 2;\n```/, 'el bloque de código de otra sección conserva sus líneas en blanco');
  assert.match(replaced, /### Pruebas\n\nAnidada\./, 'la subsección homónima sigue igual');
  assert.match(replaced, /## Pruebas\n\nProbado en QA\.\n$/, 'el texto va a la sección de nivel 2');
  assert.equal(getSection(replaced, 'pruebas'), 'Probado en QA.');
  assert.equal(replaceSection(body, 'Pruebas', '_Pendiente._'), body, 'reemplazar por lo mismo deja la nota igual');
  assert.equal(replaceSection(body, 'Problema', ''), body.replace('## Problema\n\nA.\n\n', '## Problema\n\n'), 'una sección vacía no deja líneas de más');

  const appended = appendToSection(replaced, 'Solución aplicada', 'Y una nota.');
  assert.match(appended, /\$b = 2;\n```\n\nY una nota\.\n\n### Pruebas/, 'completar agrega al final del contenido propio, antes de la subsección');
  assert.equal(getSection(body, 'Síntomas'), undefined);
  assert.match(replaceSection(body, 'Síntomas', 'Nueva.'), /\n\n## Síntomas\n\nNueva\.\n$/, 'una sección que no existe se agrega al final');
});

test('los enlaces internos se extraen con alias y encabezados', () => {
  assert.deepEqual(extractLinks('Ver [[OPC-ERP-FAC-NC|Nota]] y [[PRY-ERP#Objetivo]].'), ['OPC-ERP-FAC-NC', 'PRY-ERP']);
});

test('un [[…]] dentro de código no es un enlace, como en Obsidian; fuera del código, sí', () => {
  // The case that `kb validar` reported as a broken link on 2026-11-17.
  assert.deepEqual(extractLinks('- `getSaldoMovimientos` desestructura `[[datosSaldos]]`: ver [[OPC-ERP-FAC-NC]].'), ['OPC-ERP-FAC-NC']);
  assert.deepEqual(extractLinks('``const [[a]] = `x` ``, [[MOD-ERP-AFI]]'), ['MOD-ERP-AFI'], 'un tramo de dos comillas puede llevar una adentro');
  const body = [
    'Antes [[PRY-ERP]].',
    '```ts',
    'const [[filas]] = await sql.query();',
    '```',
    '~~~~',
    '[[tampoco]]',
    '~~~',
    'sigue el bloque: el cierre debe ser tan largo como la apertura [[tampoco2]]',
    '~~~~',
    'Después [[MOD-ERP-AFI]].',
  ].join('\n');
  assert.deepEqual(extractLinks(body), ['PRY-ERP', 'MOD-ERP-AFI']);
  assert.deepEqual(
    extractLinks('Una comilla ` suelta.\n\nNo tapa lo que sigue: [[OPC-ERP-FAC-NC]] y `ni esto [[x]]`.'),
    ['OPC-ERP-FAC-NC'],
    'una comilla sin cierre en el párrafo no convierte en código lo que viene después',
  );
  assert.equal(
    relink('Ver [[USR-a]] y `[[USR-a]]`.\n```\n[[USR-a]]\n```\n', 'USR-a', 'USR-b'),
    'Ver [[USR-b]] y `[[USR-a]]`.\n```\n[[USR-a]]\n```\n',
    'renombrar no toca el código',
  );
});

test('reenlazar cambia solo los enlaces a esa nota, como los resuelve el índice, y conserva encabezado y alias', () => {
  const text =
    'creado_por: "[[USR-administrador]]"\nVer [[usr-Administrador|el admin]], [[_Usuarios/administrador/USR-administrador.md#Perfil]], [[USR-administrador2]] y USR-administrador.';
  assert.equal(
    relink(text, 'USR-administrador', 'USR-vastudillo'),
    'creado_por: "[[USR-vastudillo]]"\nVer [[USR-vastudillo|el admin]], [[USR-vastudillo#Perfil]], [[USR-administrador2]] y USR-administrador.',
  );
});

test('el escáner de secretos informa el patrón y la línea, nunca el valor', () => {
  const findings = scanSecrets('ok\npassword = SuperSecreta123\nurl mysql://root:clave123@10.0.0.1/db');
  assert.deepEqual(
    findings.map((finding) => finding.line),
    [2, 3],
  );
  assert.ok(!JSON.stringify(findings).includes('SuperSecreta123'));
  assert.deepEqual(scanSecrets('La variable MYSQL_PASS se define en el .env del servidor.'), []);
});

test('el escáner reconoce los tokens del propio sistema: personal, sesión del panel, OAuth y ticket de subida, y no un id de cliente (SC-2026-016)', () => {
  const random = 'Abc_def-123456789012345678901234567890123';
  for (const prefix of ['kb_', 'kbp_', 'kba_', 'kbr_', 'kbc_', 'kbu_']) {
    assert.deepEqual(
      scanSecrets(`quedó en el chat: ${prefix}${random}`).map((finding) => finding.pattern),
      ['token_kb'],
      prefix,
    );
  }
  assert.deepEqual(scanSecrets('el cliente kbcl_AbCdEfGhIjKlMnOpQrStUv se registró solo'), [], 'un id de cliente es público');
});

/** The two patterns as they were before SC-2026-041: what the detector must still find, now in time proportional to the text. */
const OLD_JWT = /\beyJ[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{5,}/;
const OLD_URL = /\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@]+:[^\s@/]{3,}@/i;

test('el detector de secretos encuentra lo mismo que antes en JWT y en URL con credenciales, y una línea armada a propósito de 200 KB tarda menos de 250 ms (SC-2026-041)', () => {
  const found = (text: string, pattern: string) => scanSecrets(text).some((finding) => finding.pattern === pattern);
  const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbmEifQ.c2lnbmF0dXJh';
  for (const [text, expected] of [
    [`Authorization: Bearer ${jwt}`, true],
    [`token=-${jwt}`, true],
    [`x${jwt}`, false],
    [`_${jwt}`, false],
    ['eyJcorto.eyJzdWIiOiJhbmEifQ.c2lnbmF0dXJh', false],
    ['eyJhbGciOiJIUzI1NiJ9.corto.c2lnbmF0dXJh', false],
    ['eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbmEifQ.abcd', false],
    ['a.eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbmEifQ.c2lnbmF0dXJh', true],
    // The edges of each segment: 10 after eyJ, 10 in the second, 5 in the third.
    [`eyJ${'a'.repeat(10)}.${'b'.repeat(10)}.${'c'.repeat(5)}`, true],
    [`eyJ${'a'.repeat(9)}.${'b'.repeat(10)}.${'c'.repeat(5)}`, false],
    [`eyJ${'a'.repeat(10)}.${'b'.repeat(9)}.${'c'.repeat(5)}`, false],
    [`eyJ${'a'.repeat(10)}.${'b'.repeat(10)}.${'c'.repeat(4)}`, false],
  ] as const) {
    assert.equal(found(text, 'jwt'), expected, text);
    assert.equal(OLD_JWT.test(text), expected, `el patrón de antes: ${text}`);
  }
  for (const [text, expected] of [
    ['url mysql://root:clave123@10.0.0.1/db', true],
    ['jdbc:mysql://root:clave123@db', true],
    ['MongoDB+SRV://usuario:clave!@cluster', true],
    ['_ftp://usuario:clave@servidor', false],
    ['https://gitlab.viamatica.com/murano1/erp.git', false],
    ['ftp://usuario:ab@servidor', false],
    ['ftp://usuario@servidor', false],
    ['ftp://:clave@servidor', false],
    ['ftp://u:abc@servidor', true],
    ['x+y.z-w://a:b:c@d', true],
  ] as const) {
    assert.equal(found(text, 'url_con_credenciales'), expected, text);
    assert.equal(OLD_URL.test(text), expected, `el patrón de antes: ${text}`);
  }

  // Thousands of short lines of the characters that matter, compared with the patterns of before.
  let seed = 41;
  const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const pick = (alphabet: string, length: number) => Array.from({ length }, () => alphabet[Math.floor(random() * alphabet.length)]).join('');
  for (let index = 0; index < 4000; index++) {
    const jwtText = pick('eyJJa.-_x1 ', 6 + Math.floor(random() * 40));
    assert.equal(found(jwtText, 'jwt'), OLD_JWT.test(jwtText), JSON.stringify(jwtText));
    const urlText = pick('ab+.-_:/@ A1', 4 + Math.floor(random() * 30));
    assert.equal(found(urlText, 'url_con_credenciales'), OLD_URL.test(urlText), JSON.stringify(urlText));
    assert.equal(mayHaveSecrets(`${jwtText}\n${urlText}`), scanSecrets(`${jwtText}\n${urlText}`).length > 0, 'las dos funciones coinciden');
  }

  for (const [label, text] of [
    ['a.', 'a.'.repeat(100_000)],
    ['-eyJ', '-eyJ'.repeat(50_000)],
    ['a://', 'a://'.repeat(50_000)],
    ['-eyJ.', `${'-eyJ'.repeat(25_000)}.${'a'.repeat(100_000)}`],
  ] as const) {
    const start = performance.now();
    scanSecrets(text);
    mayHaveSecrets(text);
    const elapsed = performance.now() - start;
    assert.ok(elapsed < 250, `${label}: ${Math.round(elapsed)} ms`);
  }
});

test('quitar más del 20 % del contenido o marcar datos sensibles es un cambio sensible', () => {
  const long = Array.from({ length: 20 }, (_, i) => `Línea de contenido número ${i} con detalle suficiente.`).join('\n');
  const previous = { frontmatter: { confidencialidad: 'interna' }, body: long };
  assert.equal(classifyChange(previous, { frontmatter: previous.frontmatter, body: `${long}\nMás.` }).sensitive, false);
  assert.equal(classifyChange(previous, { frontmatter: previous.frontmatter, body: long.split('\n').slice(0, 5).join('\n') }).sensitive, true);
  assert.equal(classifyChange(undefined, { frontmatter: { confidencialidad: 'restringida' }, body: '' }).sensitive, true);
  assert.equal(classifyChange(undefined, { frontmatter: { datos_pago: true }, body: '' }).sensitive, true);

  // Retiring an entry, or bringing it back, is as sensitive as deleting it; the other states stay free.
  const state = (before: string, after: string) =>
    classifyChange({ frontmatter: { estado: before }, body: long }, { frontmatter: { estado: after }, body: long });
  assert.deepEqual(state('vigente', 'archivado').reasons, ['estado "vigente" → "archivado"']);
  assert.equal(state('vigente', 'obsoleto').sensitive, true);
  assert.equal(state('archivado', 'vigente').sensitive, true);
  assert.equal(state('archivado', 'archivado').sensitive, false);
  assert.equal(state('vigente', 'borrador').sensitive, false);
});

test('el esquema acepta un fix válido y exige vincularlo a un módulo u opción', () => {
  assert.deepEqual(validateFrontmatter(validFix), []);
  const issues = validateFrontmatter({ ...validFix, afecta: [] });
  assert.ok(issues.some((issue) => issue.field === 'afecta'));
  assert.ok(validateFrontmatter({ ...validFix, verificacion: 'verificado' }).some((issue) => issue.field === 'verificado_por'));
});

test('la evidencia de un cambio tiene forma fija, y verificado no es un estado del cambio', () => {
  const fields = (issues: ReturnType<typeof validateFrontmatter>) => issues.map((issue) => issue.field);
  const evidence = {
    repositorio: 'https://gitlab.test/erp/erp.git',
    rama: 'development',
    commits: ['abc1234'],
    commits_en_rama: true,
    fecha_resolucion: '2026-11-11',
  };
  assert.deepEqual(validateFrontmatter({ ...validFix, ...evidence }), []);
  const functionality = { ...validFix, ...evidence, id: 'FUN-ERP-20261028-7K3Q', tipo: 'funcionalidad' };
  assert.deepEqual(validateFrontmatter(functionality), [], 'una funcionalidad lleva la misma evidencia que un fix');
  assert.deepEqual(fields(validateFrontmatter({ ...validFix, rama: 'feature/con espacio' })), ['rama']);
  assert.deepEqual(fields(validateFrontmatter({ ...validFix, commits: ['no-es-sha'] })), ['commits.0']);
  assert.deepEqual(fields(validateFrontmatter({ ...validFix, commits_en_rama: 'si' })), ['commits_en_rama']);
  assert.deepEqual(
    fields(validateFrontmatter({ ...validFix, estado_cambio: 'verificado' })),
    ['estado_cambio'],
    'verificar es un veredicto en `verificacion`, no un estado',
  );
  // The evidence is required by the service when a change is declared resolved; the schema keeps the older resolved entries valid.
  assert.deepEqual(validateFrontmatter({ ...validFix, estado_cambio: 'resuelto' }), []);
});

test('un módulo y un proyecto declaran el repositorio y la rama principal con la misma forma', () => {
  const { estado_cambio: _state, afecta: _affects, responsable: _owner, ...common } = validFix;
  const module = {
    ...common,
    id: 'MOD-ERP-CXC',
    tipo: 'modulo',
    codigo_modulo: 'CXC',
    repositorio: 'https://gitlab.test/erp/erp.git',
    rama_principal: 'master',
  };
  assert.deepEqual(validateFrontmatter(module), []);
  assert.ok(validateFrontmatter({ ...module, rama_principal: '' }).some((issue) => issue.field === 'rama_principal'));
  const { proyecto: _project, ...root } = common;
  const project = {
    ...root,
    id: 'PRY-ERP',
    tipo: 'proyecto',
    codigo: 'ERP',
    descripcion: 'ERP de prueba del esquema',
    tecnologias: ['PHP'],
    repositorios: ['https://gitlab.test/erp/erp.git'],
    rama_principal: 'master',
    estado_proyecto: 'activo',
    responsables: [],
  };
  assert.deepEqual(validateFrontmatter(project), []);
  assert.ok(validateFrontmatter({ ...project, rama_principal: 'x'.repeat(121) }).some((issue) => issue.field === 'rama_principal'));
});

test('la nota debe llamarse como su ID y no puede tener marcadores de conflicto', () => {
  const ok = validateNote({ path: 'Proyectos/x/Cambios/Fixes/FIX-ERP-20261028-7K3Q nota.md', frontmatter: validFix, body: 'texto', maxBodyBytes: 1000 });
  assert.deepEqual(ok, []);
  const wrong = validateNote({ path: 'Proyectos/x/otra.md', frontmatter: validFix, body: '<<<<<<< HEAD\nx\n=======\ny\n>>>>>>> rama', maxBodyBytes: 1000 });
  assert.ok(wrong.some((issue) => issue.message.includes('nombre del archivo')));
  assert.ok(wrong.some((issue) => issue.message.includes('conflicto')));
});
