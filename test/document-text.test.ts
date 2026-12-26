import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { deflateSync } from 'node:zlib';
import { UserStore } from '../src/access/users.ts';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { zip } from '../src/kit/zip.ts';
import { documentText, MAX_CMAP_CODES, mappedStrings, toUnicodeMap } from '../src/knowledge/office-text.ts';
import type { ServiceContext } from '../src/service/context.ts';
import { documentTextOf, TEXT_DIR } from '../src/service/document-text.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/** SC-2026-068: the text of the documents in their search, the text of a PDF through its fonts, and its preview. */

const word = (body: string) =>
  zip(
    [
      { name: '[Content_Types].xml', data: Buffer.from('<Types/>') },
      { name: 'word/document.xml', data: Buffer.from(`<w:document><w:body><w:p><w:r><w:t>${body}</w:t></w:r></w:p></w:body></w:document>`, 'utf8') },
    ],
    new Date(2026, 11, 10),
  );

/** A PDF as a browser prints it: an Identity-H font whose codes only its ToUnicode turns into letters. */
function identityPdf(text: string): Buffer {
  const chars = [...new Set(text)];
  const code = (char: string) => (chars.indexOf(char) + 1).toString(16).toUpperCase().padStart(4, '0');
  const unicode = (char: string) => char.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0');
  const cmap = [
    '/CIDInit /ProcSet findresource begin',
    '12 dict begin',
    'begincmap',
    '1 begincodespacerange',
    '<0000> <FFFF>',
    'endcodespacerange',
    `${chars.length} beginbfchar`,
    ...chars.map((char) => `<${code(char)}> <${unicode(char)}>`),
    'endbfchar',
    'endcmap',
    'end',
    'end',
  ].join('\n');
  const content = `BT /F1 12 Tf 72 720 Td <${[...text].map(code).join('')}> Tj ET`;
  const stream = (number: number, body: string) => {
    const data = deflateSync(Buffer.from(body, 'latin1'));
    return Buffer.concat([
      Buffer.from(`${number} 0 obj\n<< /Length ${data.length} /Filter /FlateDecode >>\nstream\n`, 'latin1'),
      data,
      Buffer.from('\nendstream\nendobj\n', 'latin1'),
    ]);
  };
  return Buffer.concat([
    Buffer.from(
      '%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n2 0 obj << /Type /Font /Subtype /Type0 /Encoding /Identity-H /ToUnicode 3 0 R >> endobj\n',
      'latin1',
    ),
    stream(3, cmap),
    stream(4, content),
    Buffer.from('%%EOF\n', 'latin1'),
  ]);
}

let fx: Fixture;
let panel = '';
let token = '';
let readerToken = '';
let server: Server | undefined;
const ids: Record<string, string> = {};

before(async () => {
  fx = await createFixture();
  await fx.service.createProject(ADMIN, {
    codigo: 'CRM',
    nombre: 'crm',
    slug: 'crm',
    descripcion: 'El CRM de la empresa para seguimiento comercial',
    tecnologias: ['Node'],
    repositorios: ['https://gitlab.viamatica.com/murano1/crm.git'],
  });
  ids['word'] = (
    await fx.service.registerDocument(ADMIN, {
      project: 'ERP',
      fileName: 'Manual de caja.docx',
      bytes: word('El cierre de caja exige el arqueo zanahorial antes de las 18.'),
    })
  ).id;
  ids['pdf'] = (
    await fx.service.registerDocument(ADMIN, {
      project: 'ERP',
      fileName: 'Contrato impreso.pdf',
      bytes: identityPdf('Cláusula de penalización berenjenal por atraso'),
    })
  ).id;
  ids['crm'] = (
    await fx.service.registerDocument(ADMIN, {
      project: 'CRM',
      fileName: 'Política de leads.docx',
      bytes: word('Los leads fríos se archivan: rabanito secreto del CRM.'),
    })
  ).id;
  const users = new UserStore(fx.config.configDir);
  await users.load();
  token = await users.create({ user: 'jefa', name: 'Jefa', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  readerToken = await users.create({ user: 'lee', name: 'Lee', email: 'lee@test.local', role: 'lector', projects: ['ERP'], validDays: 30 });
  const config = { ...fx.config, port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
  const app = createHttpApp(fx.service, users, config);
  server = listenPanel(app, config);
  assert.ok(server);
  if (!server.listening) await new Promise<void>((resolve) => server!.once('listening', () => resolve()));
  panel = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
  await fx.cleanup();
});

test('un documento Word con una palabra solo en su cuerpo aparece al buscarla, con su fragmento (SC-2026-068, criterio 1)', async () => {
  // Its text is made when it is uploaded, before any search.
  for (const id of Object.values(ids)) assert.ok(existsSync(path.join(fx.config.configDir, TEXT_DIR, `${id}.txt`)), `el texto de ${id}`);
  const found = await fx.service.listDocuments(actor('lee', 'lector', ['ERP']), { q: 'zanahorial', limit: 20 });
  assert.deepEqual(
    found.documentos.map((one) => [one.id, one.coincide_en]),
    [[ids['word'], 'archivo']],
  );
  assert.match(found.documentos[0]?.fragmento ?? '', /arqueo zanahorial antes/);
  assert.equal((await fx.service.listDocuments(ADMIN, { q: 'zanahorial inexistente', limit: 20 })).total, 0, 'todas las palabras');
  const byCard = await fx.service.listDocuments(ADMIN, { q: 'manual caja', limit: 20 });
  assert.deepEqual(
    byCard.documentos.map((one) => [one.id, one.coincide_en]),
    [[ids['word'], 'ficha']],
    'por la ficha, dice ficha',
  );
});

test('un PDF con fuentes Identity-H se lee como texto y se encuentra (SC-2026-068, criterio 2)', async () => {
  const bytes = identityPdf('Cláusula de penalización berenjenal');
  assert.equal(bytes.includes(Buffer.from('berenjenal')), false, 'el texto no está a la vista en el archivo');
  const text = documentText('pdf', bytes)
    .map((part) => part.text)
    .join('\n');
  assert.match(text, /Cláusula de penalización berenjenal/);
  const found = await fx.service.listDocuments(ADMIN, { q: 'berenjenal', limit: 20 });
  assert.deepEqual(
    found.documentos.map((one) => one.id),
    [ids['pdf']],
  );
});

test('la vista previa de un PDF llega con sandbox, nosniff y no-store y queda auditada; para otro archivo responde 415 (SC-2026-068, criterio 3)', async () => {
  const response = await fetch(`${panel}/api/admin/documents/${ids['pdf']}/vista`, { headers: { authorization: `Bearer ${token}` } });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'application/pdf');
  assert.equal(response.headers.get('content-security-policy'), 'sandbox');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.match(response.headers.get('content-disposition') ?? '', /^inline;/);
  assert.equal(
    Buffer.from(await response.arrayBuffer())
      .subarray(0, 5)
      .toString('latin1'),
    '%PDF-',
  );
  const month = (await fx.audit.months()).at(-1)!;
  const lines = (await fx.audit.read(month, { tool: 'descargar_documento', limit: 50 })).records;
  assert.ok(
    lines.some((line) => line.ids.includes(ids['pdf']!) && line.user === 'jefa'),
    'auditada como una descarga',
  );
  // A reader of the project sees it too, from the panel (SC-2026-053).
  const reader = await fetch(`${panel}/api/admin/documents/${ids['pdf']}/vista`, { headers: { authorization: `Bearer ${readerToken}` } });
  assert.equal(reader.status, 200);
  const word = await fetch(`${panel}/api/admin/documents/${ids['word']}/vista`, { headers: { authorization: `Bearer ${token}` } });
  assert.equal(word.status, 415);
});

test('un documento de otro proyecto no aparece por su texto a quien no puede verlo (SC-2026-068, criterio 4)', async () => {
  const outsider = await fx.service.listDocuments(actor('lee', 'lector', ['ERP']), { q: 'rabanito', limit: 20 });
  assert.deepEqual(outsider.documentos, []);
  const insider = await fx.service.listDocuments(actor('ana', 'lector', ['CRM']), { q: 'rabanito', limit: 20 });
  assert.deepEqual(
    insider.documentos.map((one) => one.id),
    [ids['crm']],
  );
});

test('borrar el índice de texto y reiniciar lo rehace, y la búsqueda vuelve a encontrar lo mismo (SC-2026-068, criterio 5)', async () => {
  const dir = path.join(fx.config.configDir, TEXT_DIR);
  assert.ok((await readdir(dir)).includes(`${ids['word']}.txt`), 'el índice existe');
  const kept = await readFile(path.join(dir, `${ids['word']}.txt`), 'utf8');
  assert.match(kept.split('\n')[0] ?? '', /^[0-9a-f]{64}$/, 'con la suma del archivo en su primera línea');
  await rm(dir, { recursive: true, force: true });
  const again = await openService(fx);
  const found = await again.listDocuments(ADMIN, { q: 'zanahorial', limit: 20 });
  assert.deepEqual(
    found.documentos.map((one) => one.id),
    [ids['word']],
  );
  assert.ok((await readdir(dir)).includes(`${ids['word']}.txt`), 'rehecho');
});

test('«Solo los vencidos» deja los documentos cuyo día de revisión pasó (SC-2026-068)', async () => {
  const doc = await fx.service.get(ADMIN, { id: ids['word']! });
  await fx.service.update(ADMIN, {
    id: ids['word']!,
    expected_version: doc.version,
    operaciones: [{ op: 'set_field', campo: 'revisar_el', valor: '2020-01-01' }],
  });
  const expired = await fx.service.listDocuments(ADMIN, { vencidos: true, limit: 20 });
  assert.deepEqual(
    expired.documentos.map((one) => [one.id, one.revisar_el]),
    [[ids['word'], '2020-01-01']],
  );
});

test('el parser de ToUnicode tiene topes: rangos de un solo byte final, anchos de 1 o 2 bytes y un máximo de códigos, en tiempo lineal (SC-2026-068, revisión de seguridad)', () => {
  const ranges = Array.from(
    { length: 2000 },
    (_, index) => `<${index.toString(16).toUpperCase().padStart(2, '0')}00> <${index.toString(16).toUpperCase().padStart(2, '0')}FF> <0041>`,
  ).join('\n');
  const started = performance.now();
  const map = toUnicodeMap([`begincmap\n2000 beginbfrange\n${ranges}\nendbfrange\nendcmap`]);
  assert.equal(map.size, MAX_CMAP_CODES, 'se detiene en el tope');
  assert.equal(toUnicodeMap(['beginbfrange <0000> <FFFF> <0041> endbfrange']).size, 0, 'un rango que cambia más que su último byte no entra');
  assert.equal(toUnicodeMap(['beginbfchar <000041> <0041> endbfchar']).size, 0, 'un código de tres bytes no entra');
  assert.equal(toUnicodeMap(['beginbfchar <41> <00E1> endbfchar']).get('41'), 'á');
  // Sizes that do not fall on the edge of a range: the cap holds inside a range and inside the single codes too.
  const hex = (value: number, width: number) => value.toString(16).toUpperCase().padStart(width, '0');
  const singles = Array.from({ length: 255 }, (_, index) => `<${hex(index, 2)}> <0041>`).join('\n');
  const fullRanges = Array.from({ length: 256 }, (_, index) => `<${hex(index, 2)}00> <${hex(index, 2)}FF> <0041>`).join('\n');
  assert.equal(toUnicodeMap([`beginbfchar\n${singles}\nendbfchar\nbeginbfrange\n${fullRanges}\nendbfrange`]).size, MAX_CMAP_CODES, 'dentro de un rango');
  const allCodes = Array.from({ length: 65_536 }, (_, index) => `<${hex(index, 4)}> <0041>`).join('\n');
  assert.equal(toUnicodeMap([`beginbfchar\n${singles}\n${allCodes}\nendbfchar`]).size, MAX_CMAP_CODES, 'dentro de los códigos sueltos');
  // Blocks never closed and text operators never ended cost no more than their size.
  assert.equal(toUnicodeMap(['beginbfrange '.repeat(40_000)]).size, 0);
  assert.equal(mappedStrings('BT <0001> '.repeat(40_000), new Map([['0001', 'a']])), '');
  assert.ok(performance.now() - started < 5000, `tardó ${Math.round(performance.now() - started)} ms`);
});

test('un ID que no es uno nunca nombra un archivo de texto, y una búsqueda extrae pocos textos: el resto lo hace el precalentado (SC-2026-068, revisión de seguridad)', async () => {
  const ctx = (fx.service as unknown as { ctx: ServiceContext }).ctx;
  const word = ctx.deps.index.get(ids['word']!)!;
  assert.equal(await documentTextOf(ctx, { ...word, id: 'DOC-../../fuera' }), '');
  assert.equal(existsSync(path.join(fx.config.configDir, 'fuera.txt')), false);
  await rm(path.join(fx.config.configDir, TEXT_DIR), { recursive: true, force: true });
  assert.equal(await documentTextOf(ctx, word, { left: 0 }), undefined, 'sin presupuesto, no se extrae');
  // A text kept of another file is made again.
  await mkdir(path.join(fx.config.configDir, TEXT_DIR), { recursive: true });
  await writeFile(path.join(fx.config.configDir, TEXT_DIR, `${word.id}.txt`), `${'0'.repeat(64)}\notro texto`);
  assert.match((await documentTextOf(ctx, word)) ?? '', /zanahorial/);
  await rm(path.join(fx.config.configDir, TEXT_DIR), { recursive: true, force: true });
  assert.equal(await fx.service.warmDocumentTexts(), 3, 'el precalentado hace los tres');
  assert.match((await documentTextOf(ctx, word, { left: 0 })) ?? '', /zanahorial/, 'ya guardado, no gasta presupuesto');
  assert.equal(await fx.service.warmDocumentTexts(), 0, 'y no rehace lo guardado');
});

test('un documento restringido encontrado por su texto queda en la auditoría aunque no esté en la página (SC-2026-068, revisión de seguridad)', async () => {
  const hidden = (
    await fx.service.registerDocument(ADMIN, {
      project: 'ERP',
      fileName: 'Anexo de tarifas reservadas.docx',
      bytes: word('Las tarifas grosellares del anexo.'),
    })
  ).id;
  const restrict = await fx.service.propose(ADMIN, {
    id: hidden,
    tipo_cambio: 'marcar_restringida',
    restringida: true,
    motivo: 'Tarifas que no son públicas.',
  });
  await fx.service.review(actor('rev', 'revisor', ['ERP']), { id: restrict.id, decision: 'aprobar', comentario: 'Correcto.' });

  const shown = (
    await fx.service.registerDocument(ADMIN, {
      project: 'ERP',
      fileName: 'Horarios del comedor.docx',
      bytes: word('El comedor abre con menú grosellar los viernes.'),
    })
  ).id;
  const audited = async () => {
    const month = (await fx.audit.months()).at(-1)!;
    const lines = (await fx.audit.read(month, { tool: 'listar_documentos', limit: 200 })).records;
    return lines.filter((line) => line.ids.includes(hidden)).length;
  };
  const before = await audited();
  // Two pages of one document each: the restricted one is on one of them, and both searches found it.
  const first = await fx.service.listDocuments(ADMIN, { q: 'grosellar', limit: 1 });
  const second = await fx.service.listDocuments(ADMIN, { q: 'grosellar', limit: 1, cursor: first.next_cursor });
  assert.equal(first.total, 2);
  assert.deepEqual([...first.documentos, ...second.documentos].map((one) => one.id).sort(), [hidden, shown].sort());
  assert.equal(await audited(), before + 2, 'también la búsqueda cuya página no lo muestra');
});
