import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { deflateSync } from 'node:zlib';
import { zip } from '../src/kit/zip.ts';
import { attachmentFileName, inspectDocument, titleFromFileName } from '../src/knowledge/documents.ts';
import { relativePathIssues } from '../src/vault/paths.ts';
import { actor, ADMIN, createFixture, openService, unreliableGit, type Fixture } from './helpers.ts';

const run = promisify(execFile);
const MB = 1024 * 1024;
const PDF = Buffer.from('%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n%%EOF\n');
/** An office file as Word or Excel writes it, a ZIP of XML: the secret scan reads it (SC-2026-029). */
function office(files: Record<string, string>): Buffer {
  return zip(
    Object.entries(files).map(([name, text]) => ({ name, data: Buffer.from(text, 'utf8') })),
    new Date(2026, 11, 10),
  );
}
const word = (body: string, more: Record<string, string> = {}) =>
  office({ '[Content_Types].xml': '<Types/>', 'word/document.xml': `<w:document><w:body>${body}</w:body></w:document>`, ...more });
const DOCX = word('<w:p><w:r><w:t>Diseño del módulo</w:t></w:r></w:p>');
const XLSX = office({
  '[Content_Types].xml': '<Types/>',
  'xl/workbook.xml': '<workbook><sheets><sheet name="Casos" sheetId="1" r:id="rId1"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
  'xl/worksheets/sheet1.xml': '<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>casos de prueba</t></is></c></row></sheetData></worksheet>',
});
const DOCX_WITH_MACROS = word('<w:p/>', { 'word/vbaProject.bin': 'vba' });
const EXECUTABLE = Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00]);

let fx: Fixture;
const dev = actor('dev1', 'contribuidor');
const reader = actor('lector1', 'lector');
const outsider = actor('otro', 'contribuidor', ['ASM']);
const ids: Record<string, string> = {};

async function gitBytes(cwd: string, spec: string): Promise<Buffer> {
  return (await run('git', ['show', spec], { cwd, encoding: 'buffer', windowsHide: true })).stdout;
}

before(async () => {
  fx = await createFixture();
});

after(async () => {
  await fx.cleanup();
});

test('solo se aceptan formatos permitidos, sin macros y con contenido que coincide con la extensión', () => {
  assert.deepEqual(inspectDocument('Manual.pdf', PDF, MB).problems, []);
  assert.deepEqual(inspectDocument('Diseño.docx', DOCX, MB).problems, []);
  assert.equal(inspectDocument('Manual.pdf', PDF, MB).formato, 'pdf');
  assert.match(inspectDocument('Manual.pdf', EXECUTABLE, MB).problems.join(), /no corresponde a un archivo \.pdf/);
  assert.match(inspectDocument('instalador.exe', EXECUTABLE, MB).problems.join(), /formato \.exe no permitido/);
  assert.match(inspectDocument('Plantilla.docm', DOCX, MB).problems.join(), /formato con macros/);
  assert.match(inspectDocument('Renombrado.docx', DOCX_WITH_MACROS, MB).problems.join(), /contiene macros/);
  assert.match(inspectDocument('vacio.pdf', Buffer.alloc(0), MB).problems.join(), /vacío/);
  assert.match(inspectDocument('grande.pdf', Buffer.concat([PDF, Buffer.alloc(2 * MB)]), MB).problems.join(), /supera el límite de 1 MB/);
  assert.match(
    inspectDocument('accesos.csv', Buffer.from('servidor,password=Secreta123\n'), MB).problems.join(),
    /posible secreto \(asignacion_password\) en la línea 1/,
  );

  assert.equal(attachmentFileName('C:\\Descargas\\Plan: pruebas?.xlsx'), 'Plan- pruebas-.xlsx');
  assert.equal(attachmentFileName('CON.pdf'), 'documento-CON.pdf');
  // Windows reserves "con" followed by any extension, so the vault's path guard would refuse "con.v2.pdf".
  assert.equal(attachmentFileName('con.v2.pdf'), 'documento-con.v2.pdf');
  assert.deepEqual(relativePathIssues(`Proyectos/erp/doc/${attachmentFileName('con.v2.pdf')}`), []);
  assert.equal(titleFromFileName('Manual_de_usuario  v2.docx'), 'Manual de usuario v2');
});

test('un documento del proyecto queda intacto en doc/ con su ficha y en el mismo commit', async () => {
  const result = await fx.service.registerDocument(ADMIN, {
    project: 'ERP',
    fileName: 'Manual de usuario.pdf',
    bytes: PDF,
    resumen: 'Manual general del ERP para usuarios finales.',
    fecha_documento: '2026-09-15',
  });
  ids['manual'] = result.id;
  assert.match(result.id, /^DOC-ERP-\d{8}-[0-9A-Z]{4}$/);
  assert.equal(result.archivo, 'Proyectos/muranov2-erp/doc/Manual de usuario.pdf');

  const entry = await fx.service.get(dev, { id: result.id });
  assert.match(entry.ruta, /^Proyectos\/muranov2-erp\/doc\/DOC-ERP-\d{8}-[0-9A-Z]{4} manual-de-usuario\.md$/);
  assert.equal(entry.frontmatter['archivo'], 'doc/Manual de usuario.pdf');
  assert.equal(entry.frontmatter['formato'], 'pdf');
  assert.equal(entry.frontmatter['version'], '1');
  assert.equal(entry.frontmatter['sha256'], inspectDocument('x.pdf', PDF, MB).sha256);
  assert.equal(entry.frontmatter['tamano_bytes'], PDF.byteLength);
  assert.match(String(entry.body), /## Resumen\n\nManual general del ERP/);
  assert.match(String(entry.body), /\*\*v1\*\* \(\d{4}-\d{2}-\d{2}\): versión inicial/);

  assert.deepEqual(await gitBytes(fx.config.vaultDir, `HEAD:${result.archivo}`), PDF);
  const history = await fx.service.history(dev, { id: result.id, limit: 1 });
  assert.equal(history.commits[0]?.operation, 'registrar-documento');
  const project = await fx.service.project(dev, { project: 'ERP' });
  assert.ok(project.documentos.some((document) => document.id === result.id));
});

test('un documento de módulo vive en la carpeta del módulo y se lista por módulo', async () => {
  const module = await fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Activos Fijos', campos: { codigo_modulo: 'AFI' } });
  const moduleEntry = await fx.service.get(dev, { id: module.id });
  assert.match(String(moduleEntry.body), /## Documentos\n\n```base[\s\S]*file\.inFolder\("Proyectos\/muranov2-erp\/Modulos\/activos-fijos\/doc"\)/);

  const result = await fx.service.registerDocument(ADMIN, { project: 'ERP', modulo: module.id, fileName: 'Plan de pruebas.xlsx', bytes: XLSX });
  ids['plan'] = result.id;
  assert.equal(result.archivo, 'Proyectos/muranov2-erp/Modulos/activos-fijos/doc/Plan de pruebas.xlsx');
  const entry = await fx.service.get(dev, { id: result.id });
  assert.equal(entry.frontmatter['modulo'], '[[MOD-ERP-AFI|Activos Fijos]]');
  assert.equal(entry.frontmatter['archivo'], 'doc/Plan de pruebas.xlsx');

  const listed = await fx.service.list(dev, { tipo: ['documento'], modulo: module.id, limit: 10 });
  assert.deepEqual(
    listed.entries.map((item) => item.id),
    [result.id],
  );
});

test('no se duplica un archivo, un lector no carga documentos y el módulo debe existir', async () => {
  await assert.rejects(fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'Copia del manual.pdf', bytes: PDF }), {
    code: 'POSSIBLE_DUPLICATE',
    message: `Ese archivo ya está registrado como ${ids['manual']}`,
  });
  await assert.rejects(fx.service.registerDocument(reader, { project: 'ERP', fileName: 'Otro.pdf', bytes: Buffer.concat([PDF, Buffer.from('%otro')]) }), {
    code: 'FORBIDDEN',
  });
  await assert.rejects(fx.service.registerDocument(ADMIN, { project: 'ERP', modulo: 'MOD-ERP-NOEXISTE', fileName: 'Otro.pdf', bytes: PDF }), {
    code: 'NOT_FOUND',
  });
  await assert.rejects(fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'Manual.pdf', bytes: EXECUTABLE }), { code: 'INVALID_ARGUMENT' });
});

test('un contribuidor registra y versiona documentos en sus proyectos, con su repositorio, y queda como autor', async () => {
  const bytes = Buffer.concat([PDF, Buffer.from('%guia del contribuidor')]);
  const result = await fx.service.registerDocument(dev, {
    project: 'ERP',
    fileName: 'Guia del contribuidor.pdf',
    bytes,
    resumen: 'Cómo registrar conocimiento desde Claude Code.',
    repositorio: 'git@gitlab.viamatica.com:murano1/murano-v2/erp/muranov2_erp.git',
  });
  const entry = await fx.service.get(dev, { id: result.id });
  assert.match(String(entry.frontmatter['creado_por']), /^\[\[USR-dev1/);
  assert.equal(entry.frontmatter['origen'], 'humano');
  // A search or a listing says which file the document describes and what it is about.
  const found = await fx.service.search(dev, { query: 'registrar conocimiento', project: 'ERP', tipo: ['documento'], limit: 10 });
  const hit = found.results.find((item) => item.id === result.id) as Record<string, unknown> | undefined;
  assert.deepEqual(
    [hit?.['archivo'], hit?.['formato'], hit?.['resumen']],
    ['doc/Guia del contribuidor.pdf', 'pdf', 'Cómo registrar conocimiento desde Claude Code.'],
  );
  const listed = (await fx.service.list(dev, { project: 'ERP', tipo: ['documento'], limit: 50 })).entries.find((item) => item.id === result.id) as Record<
    string,
    unknown
  >;
  assert.equal(listed['resumen'], 'Cómo registrar conocimiento desde Claude Code.');
  const long = await fx.service.registerDocument(dev, {
    project: 'ERP',
    fileName: 'Guia larga.pdf',
    bytes: Buffer.concat([PDF, Buffer.from('%larga')]),
    resumen: 'Detalle. '.repeat(60),
  });
  const longListed = (await fx.service.list(dev, { project: 'ERP', tipo: ['documento'], limit: 50 })).entries.find((item) => item.id === long.id) as Record<
    string,
    unknown
  >;
  assert.equal(String(longListed['resumen']).length, 300, 'el resumen se recorta en los listados');
  assert.ok(String(longListed['resumen']).endsWith('…'));
  assert.equal(
    (await fx.service.list(dev, { project: 'ERP', tipo: ['proyecto'], limit: 5 })).entries[0]?.['resumen' as never],
    undefined,
    'las demás entradas no cambian',
  );
  const month = new Date().toISOString().slice(0, 7);
  const line = (await fx.audit.read(month, { tool: 'registrar_documento', limit: 100 })).records.find((record) => record.ids.includes(result.id))!;
  assert.deepEqual([line.user, line.result], ['dev1', 'ok']);

  const v2 = await fx.service.updateDocument(dev, {
    id: result.id,
    fileName: 'Guia del contribuidor v2.pdf',
    bytes: Buffer.concat([bytes, Buffer.from('%v2')]),
    notas: 'Corrige el índice.',
  });
  assert.equal(v2.version, '2');

  // Another project, a repository of another project or of none, and the download stay closed.
  await fx.service.createProject(ADMIN, {
    codigo: 'ASM',
    nombre: 'muranov2_erp_asm',
    slug: 'muranov2-erp-asm',
    descripcion: 'Fork del ERP para ASM',
    tecnologias: ['PHP 5.5'],
    repositorios: ['https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_asm.git'],
  });
  const other = (suffix: string) => Buffer.concat([PDF, Buffer.from(`%${suffix}`)]);
  await assert.rejects(fx.service.registerDocument(outsider, { project: 'ERP', fileName: 'Ajeno.pdf', bytes: other('ajeno') }), { code: 'FORBIDDEN' });
  await assert.rejects(
    fx.service.registerDocument(dev, {
      project: 'ERP',
      fileName: 'De ASM.pdf',
      bytes: other('asm'),
      repositorio: 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_asm.git',
    }),
    { code: 'WRONG_PROJECT', message: 'El repositorio https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_asm.git es del proyecto ASM, no de ERP' },
  );
  await assert.rejects(
    fx.service.registerDocument(dev, {
      project: 'ERP',
      fileName: 'Sin proyecto.pdf',
      bytes: other('nadie'),
      repositorio: 'https://gitlab.viamatica.com/otro/repo.git',
    }),
    { code: 'NOT_FOUND' },
  );
  await assert.rejects(fx.service.updateDocument(outsider, { id: result.id, fileName: 'Guia v3.pdf', bytes: other('v3') }), { code: 'NOT_FOUND' });
  // Whoever reads the base downloads the documents of its projects (SC-2026-053): the author too.
  assert.equal((await fx.service.readDocument(dev, { id: result.id })).integro, true);
});

test('un CSV con fines de línea de Windows se guarda byte a byte', async () => {
  const csv = Buffer.from('caso;resultado esperado\r\nCP-01;deprecia el mes\r\n');
  const result = await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'casos.csv', bytes: csv, titulo: 'Casos de prueba de depreciación' });
  assert.deepEqual(await gitBytes(fx.config.vaultDir, `HEAD:${result.archivo}`), csv);
  assert.deepEqual(await fx.git.changedPaths(), []);
});

test('una versión nueva reemplaza el archivo y deja la anterior en el historial', async () => {
  const before = await fx.service.get(ADMIN, { id: ids['plan']! });
  const previousCommit = (await fx.service.history(ADMIN, { id: ids['plan']!, limit: 1 })).commits[0]!.sha;
  const v2 = Buffer.concat([XLSX, Buffer.from(' casos nuevos de baja de activos')]);
  await assert.rejects(fx.service.updateDocument(ADMIN, { id: ids['plan']!, fileName: 'Plan de pruebas.xlsx', bytes: XLSX }), {
    message: 'Es el mismo archivo de la versión actual',
  });

  const result = await fx.service.updateDocument(ADMIN, {
    id: ids['plan']!,
    fileName: 'Plan de pruebas v2.xlsx',
    bytes: v2,
    notas: 'Agrega los casos de baja.',
  });
  assert.equal(result.version, '2');
  assert.equal(result.archivo, 'Proyectos/muranov2-erp/Modulos/activos-fijos/doc/Plan de pruebas v2.xlsx');
  const after = await fx.service.get(ADMIN, { id: ids['plan']! });
  assert.equal(after.ruta, before.ruta, 'la ficha conserva su ID y su ruta');
  assert.equal(after.frontmatter['archivo'], 'doc/Plan de pruebas v2.xlsx');
  assert.match(String(after.body), /\*\*v1\*\*[\s\S]*\*\*v2\*\* \(\d{4}-\d{2}-\d{2}\): Agrega los casos de baja\./);
  assert.deepEqual(await gitBytes(fx.config.vaultDir, `${previousCommit}:Proyectos/muranov2-erp/Modulos/activos-fijos/doc/Plan de pruebas.xlsx`), XLSX);
  await assert.rejects(gitBytes(fx.config.vaultDir, 'HEAD:Proyectos/muranov2-erp/Modulos/activos-fijos/doc/Plan de pruebas.xlsx'));
  const history = await fx.service.history(ADMIN, { id: ids['plan']!, limit: 1 });
  assert.equal(history.commits[0]?.operation, 'actualizar-documento');
});

test('si falla el commit de una versión con otro nombre, vuelven el adjunto anterior y la ficha', async () => {
  const git = unreliableGit(fx.git);
  const service = await openService(fx, { git });
  const before = await service.get(ADMIN, { id: ids['plan']! });
  const head = await fx.git.head();

  // The new name means three writes: the v3 file, the removal of v2 and the rewritten note.
  git.failNextCommit = true;
  await assert.rejects(
    service.updateDocument(ADMIN, { id: ids['plan']!, fileName: 'Plan de pruebas v3.xlsx', bytes: Buffer.concat([XLSX, Buffer.from(' casos de v3')]) }),
    { code: 'WRITE_FAILED' },
  );
  assert.equal((await service.get(ADMIN, { id: ids['plan']! })).version, before.version);
  assert.equal(await fx.git.head(), head);
  assert.deepEqual(await fx.git.changedPaths(), [], 'v2 vuelve a su lugar con sus bytes y v3 no queda en disco');
});

/** Writes a note by hand, as Obsidian would, and confirms it as the server does with manual changes. */
async function editByHand(relative: string, change: (raw: string) => string): Promise<string> {
  const file = path.join(fx.config.vaultDir, ...relative.split('/'));
  await writeFile(file, change(await readFile(file, 'utf8')));
  await fx.service.sync(ADMIN);
  return fx.git.head();
}

test('volver a una versión de un documento trae su archivo en el mismo commit, con otro nombre o con el mismo; la descarga entrega ese archivo, íntegro (SC-2026-029)', async () => {
  const v1 = Buffer.from(`%PDF-1.7\n% acta de inicio ${Date.now()}\n%%EOF\n`);
  const v2 = Buffer.concat([v1, Buffer.from('% firmada\n')]);
  const doc = await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'Acta de inicio.pdf', bytes: v1 });
  const first = await fx.git.head();
  await fx.service.updateDocument(ADMIN, { id: doc.id, fileName: 'Acta de inicio firmada.pdf', bytes: v2, notas: 'Con las firmas.' });
  // A change of the note alone is not a version: its file is the same.
  await editByHand(doc.ruta, (raw) => raw.replace('## Resumen\n', '## Resumen\n\nActa de inicio del proyecto.\n'));
  const folder = 'Proyectos/muranov2-erp/doc';

  const restored = await fx.service.restore(ADMIN, {
    id: doc.id,
    commit: first,
    expected_version: (await fx.service.get(ADMIN, { id: doc.id })).version,
    motivo: 'La firmada era de otro proyecto.',
  });
  const file = await fx.service.readDocument(ADMIN, { id: doc.id });
  assert.deepEqual([file.archivo, Buffer.from(file.bytes).equals(v1), file.integro], ['Acta de inicio.pdf', true, true]);
  // Without renames: git would show the removal of one file and the addition of a similar one as a rename.
  const changed = (
    await run('git', ['-c', 'core.quotepath=off', 'show', '--no-renames', '--name-only', '--format=', restored.commit], { cwd: fx.config.vaultDir })
  ).stdout
    .trim()
    .split('\n');
  assert.deepEqual(
    changed.sort(),
    [`${folder}/Acta de inicio firmada.pdf`, `${folder}/Acta de inicio.pdf`, doc.ruta].sort(),
    'la ficha, el archivo de la versión 1 y el de la 2 quitado, en un commit',
  );
  await assert.rejects(gitBytes(fx.config.vaultDir, `HEAD:${folder}/Acta de inicio firmada.pdf`), 'el archivo de la versión 2 queda solo en el historial');
  assert.deepEqual(await fx.git.changedPaths(), []);

  const versions = (await fx.service.listDocumentVersions(ADMIN, { id: doc.id })).versiones;
  assert.deepEqual(
    versions.map((version) => [version.version, version.archivo]),
    [
      ['1', 'Acta de inicio.pdf'],
      ['2', 'Acta de inicio firmada.pdf'],
      ['1', 'Acta de inicio.pdf'],
    ],
    'la más nueva primero; la vuelta a la 1 es una versión más',
  );
  assert.equal(versions[1]?.nota, 'Con las firmas.');
  assert.equal(versions[1]?.tamano_bytes, v2.byteLength);
  assert.equal(versions[2]?.commit, first);

  // The same name: the file is rewritten in its place.
  const plan = await fx.service.registerDocument(ADMIN, {
    project: 'ERP',
    fileName: 'Cronograma.pdf',
    bytes: Buffer.from(`%PDF-1.7\n% cronograma ${Date.now()}\n`),
  });
  const planFirst = await fx.git.head();
  const original = Buffer.from((await fx.service.readDocument(ADMIN, { id: plan.id })).bytes);
  await fx.service.updateDocument(ADMIN, { id: plan.id, fileName: 'Cronograma.pdf', bytes: Buffer.concat([original, Buffer.from('% fase 2\n')]) });
  await fx.service.restore(ADMIN, {
    id: plan.id,
    commit: planFirst,
    expected_version: (await fx.service.get(ADMIN, { id: plan.id })).version,
    motivo: 'La fase 2 no se aprobó.',
  });
  const back = await fx.service.readDocument(ADMIN, { id: plan.id });
  assert.deepEqual([Buffer.from(back.bytes).equals(original), back.integro], [true, true]);

  // A version that is not current, for a reviewer of the project, with that version's file and sum.
  const reviewer = actor('revi', 'revisor');
  const old = await fx.service.readDocument(reviewer, { id: doc.id, commit: versions[1]!.commit });
  assert.deepEqual([old.archivo, Buffer.from(old.bytes).equals(v2), old.integro], ['Acta de inicio firmada.pdf', true, true]);
  // The current one, for whoever reads the project (SC-2026-053); a version replaced, only for a reviewer.
  assert.equal((await fx.service.readDocument(dev, { id: doc.id })).integro, true, 'un contribuidor descarga la vigente');
  await assert.rejects(fx.service.readDocument(dev, { id: doc.id, commit: versions[1]!.commit }), { code: 'FORBIDDEN' }, 'pero no una anterior');
  await assert.rejects(
    fx.service.readDocument(actor('revi2', 'revisor', ['ASM']), { id: doc.id }),
    { code: 'NOT_FOUND' },
    'ni un revisor de otro proyecto: para él no existe',
  );
  await assert.rejects(fx.service.readDocument(reviewer, { id: doc.id, commit: '0000000' }), { code: 'INVALID_ARGUMENT' });
});

test('un documento no vuelve a una versión cuyo archivo no está en el historial o no es el que registró su ficha: 409 y nada cambia (SC-2026-029)', async () => {
  const doc = await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'Minuta.pdf', bytes: Buffer.from(`%PDF-1.7\n% minuta ${Date.now()}\n`) });
  const registered = await fx.git.head();
  const note = (await fx.service.get(ADMIN, { id: doc.id })).ruta;
  const good = await readFile(path.join(fx.config.vaultDir, ...note.split('/')), 'utf8');
  const missing = await editByHand(note, (raw) => raw.replace('archivo: doc/Minuta.pdf', 'archivo: doc/Minuta perdida.pdf'));
  const otherSum = await editByHand(note, () => good.replace(/sha256: [0-9a-f]{64}/, `sha256: ${'f'.repeat(64)}`));
  // A note edited by hand that points outside its own doc/ folder, at another project's file.
  const outside = await editByHand(note, () => good.replace('archivo: doc/Minuta.pdf', 'archivo: doc/../../muranov2-asm/doc/Minuta.pdf'));
  await editByHand(note, () => good);
  await assert.rejects(fx.service.readDocument(actor('revi', 'revisor'), { id: doc.id, commit: outside }), {
    code: 'INVALID_ARGUMENT',
    message: /fuera de su carpeta doc\//,
  });

  for (const [commit, message] of [
    [missing, /Minuta perdida\.pdf\) no está en el historial/],
    [otherSum, /no es el que registró su ficha/],
    [outside, /fuera de su carpeta doc\//],
  ] as const) {
    const head = await fx.git.head();
    const version = (await fx.service.get(ADMIN, { id: doc.id })).version;
    await assert.rejects(fx.service.restore(ADMIN, { id: doc.id, commit, expected_version: version, motivo: 'Prueba de una versión rota.' }), {
      code: 'ATTACHMENT_NOT_IN_HISTORY',
      message,
    });
    assert.equal(await fx.git.head(), head);
    assert.deepEqual(await fx.git.changedPaths(), []);
  }
  assert.equal((await fx.service.readDocument(ADMIN, { id: doc.id })).integro, true, 'el documento sigue como estaba');

  // The current note pointing outside: going back would remove that file, so nothing is done.
  await editByHand(note, () => good.replace('archivo: doc/Minuta.pdf', 'archivo: doc/../../muranov2-asm/doc/Minuta.pdf'));
  const head = await fx.git.head();
  await assert.rejects(
    fx.service.restore(ADMIN, {
      id: doc.id,
      commit: registered,
      expected_version: (await fx.service.get(ADMIN, { id: doc.id })).version,
      motivo: 'Vuelve la buena.',
    }),
    { code: 'WRITE_FAILED', message: /La ficha vigente nombra un archivo fuera de su carpeta doc\// },
  );
  assert.equal(await fx.git.head(), head);
  await editByHand(note, () => good);
});

const TOKEN = `glpat-${'Ab3dE6gH9k'.repeat(3)}`;
const problemsOf = (fileName: string, bytes: Buffer, maxInflated?: number) => inspectDocument(fileName, bytes, 50 * MB, maxInflated).problems;
/** A PDF with one compressed stream; `dictionary` adds to the stream's (an image, say). */
function pdf(content: string | Buffer, dictionary = ''): Buffer {
  const stream = deflateSync(typeof content === 'string' ? Buffer.from(content, 'latin1') : content);
  return Buffer.concat([
    Buffer.from(`%PDF-1.7\n4 0 obj\n<< /Length ${stream.length} /Filter /FlateDecode ${dictionary}>>\nstream\n`),
    stream,
    Buffer.from('\nendstream\nendobj\n%%EOF\n'),
  ]);
}

test('el control de secretos lee los documentos de oficina y dice dónde: el párrafo, la hoja y la celda, la diapositiva o la parte (SC-2026-029)', () => {
  assert.deepEqual(
    problemsOf(
      'Manual.docx',
      word(`<w:p><w:r><w:t>Uso</w:t></w:r></w:p><w:p><w:r><w:t>clave ${TOKEN.slice(0, 9)}</w:t></w:r><w:r><w:t>${TOKEN.slice(9)}</w:t></w:r></w:p>`),
    ),
    ['posible secreto (token_gitlab) en el cuerpo del documento, párrafo 2'],
  );
  assert.deepEqual(
    problemsOf(
      'Manual.docx',
      word('<w:p/>', {
        'word/header1.xml': `<w:hdr><w:p><w:t>${TOKEN}</w:t></w:p></w:hdr>`,
        'word/comments.xml': `<w:comments><w:p><w:t>password: Secreta123</w:t></w:p></w:comments>`,
      }),
    ),
    ['posible secreto (token_gitlab) en un encabezado', 'posible secreto (asignacion_password) en los comentarios'],
  );

  const strings = ['Contraseña', 'Servidor9', TOKEN, `sin usar ${TOKEN}`].map((text) => `<si><t>${text}</t></si>`).join('');
  const workbook = office({
    'xl/workbook.xml':
      '<workbook><sheets><sheet name="Resumen" sheetId="1" r:id="rId1"/><sheet name="Claves &amp; accesos" sheetId="2" r:id="rId2"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':
      '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="/xl/worksheets/sheet2.xml"/></Relationships>',
    'xl/sharedStrings.xml': `<sst>${strings}</sst>`,
    'xl/worksheets/sheet1.xml': `<worksheet><sheetData><row><c r="C3"><f>CONCAT("clave ","${TOKEN}")</f><v>0</v></c></row></sheetData></worksheet>`,
    'xl/worksheets/sheet2.xml':
      '<worksheet><sheetData><row><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row><row><c r="B2" t="s"><v>2</v></c></row></sheetData></worksheet>',
  });
  assert.deepEqual(
    problemsOf('Accesos.xlsx', workbook),
    [
      'posible secreto (token_gitlab) en la hoja «Resumen», celda C3',
      'posible secreto (token_gitlab) en la hoja «Claves & accesos», celda B2',
      'posible secreto (token_gitlab) en las celdas de texto',
    ],
    'cada celda es una línea: «Contraseña» y el valor de al lado no se leen juntos',
  );

  // The presentation lists slide2.xml first: slide1.xml is the second slide.
  const deck = office({
    'ppt/presentation.xml': '<p:presentation><p:sldIdLst><p:sldId id="256" r:id="rId3"/><p:sldId id="257" r:id="rId2"/></p:sldIdLst></p:presentation>',
    'ppt/_rels/presentation.xml.rels':
      '<Relationships><Relationship Id="rId2" Target="slides/slide1.xml"/><Relationship Id="rId3" Target="slides/slide2.xml"/></Relationships>',
    'ppt/slides/slide1.xml': `<p:sld><a:p><a:r><a:t>Despliegue con ${TOKEN}</a:t></a:r></a:p></p:sld>`,
    'ppt/slides/slide2.xml': '<p:sld><a:p><a:r><a:t>Portada</a:t></a:r></a:p></p:sld>',
    'ppt/slides/_rels/slide2.xml.rels': '<Relationships><Relationship Id="rId1" Target="../notesSlides/notesSlide1.xml"/></Relationships>',
    'ppt/notesSlides/notesSlide1.xml': `<p:notes><a:p><a:t>token: ${'x'.repeat(20)}</a:t></a:p></p:notes>`,
  });
  assert.deepEqual(problemsOf('Despliegue.pptx', deck), [
    'posible secreto (asignacion_clave_o_token) en las notas de la diapositiva 1',
    'posible secreto (token_gitlab) en la diapositiva 2',
  ]);

  assert.deepEqual(
    problemsOf(
      'Accesos.ods',
      office({
        'content.xml': `<office:body><table:table table:name="Portada"><text:p>Hola</text:p></table:table><table:table table:name="Accesos"><text:p>${TOKEN}</text:p></table:table></office:body>`,
      }),
    ),
    ['posible secreto (token_gitlab) en la hoja «Accesos»'],
  );
  assert.deepEqual(
    problemsOf(
      'Charla.odp',
      office({ 'content.xml': `<draw:page draw:name="a"><text:p>Hola</text:p></draw:page><draw:page draw:name="b"><text:p>${TOKEN}</text:p></draw:page>` }),
    ),
    ['posible secreto (token_gitlab) en la diapositiva 2'],
  );
  assert.deepEqual(
    problemsOf(
      'Informe.odt',
      office({ 'content.xml': '<text:p>Informe</text:p>', 'styles.xml': `<style:master-page><text:p>${TOKEN}</text:p></style:master-page>` }),
    ),
    ['posible secreto (token_gitlab) en los encabezados y pies de página'],
  );
  assert.deepEqual(problemsOf('Red.vsdx', office({ 'visio/pages/page1.xml': '<Text>Router</Text>', 'visio/pages/page2.xml': `<Text>${TOKEN}</Text>` })), [
    'posible secreto (token_gitlab) en la página 2 del dibujo',
  ]);

  // RTF is text: control words, braces and escapes go away, also inside a word.
  assert.deepEqual(
    problemsOf('Notas.rtf', Buffer.from(`{\\rtf1\\ansi{\\fonttbl\\f0 Arial;}\\f0 Despliegue\\par ${TOKEN.slice(0, 8)}{\\b ${TOKEN.slice(8)}}\\par}`, 'latin1')),
    ['posible secreto (token_gitlab) en el documento'],
  );
  // PDF and the old formats, in part: the strings a page shows, joined inside a text block; the ones UTF-16 keeps.
  assert.deepEqual(problemsOf('Acta.pdf', pdf(`BT /F1 12 Tf 72 712 Td [(${TOKEN.slice(0, 10)})-30(${TOKEN.slice(10)})] TJ ET`)), [
    'posible secreto (token_gitlab) en el contenido del PDF',
  ]);
  const ole = Buffer.concat([
    Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]),
    Buffer.alloc(504),
    Buffer.from(`Servidor de pruebas ${TOKEN}`, 'utf16le'),
  ]);
  assert.deepEqual(problemsOf('Viejo.doc', ole), ['posible secreto (token_gitlab) en el contenido del documento']);

  // Clean files pass; an image is not read.
  assert.deepEqual(problemsOf('Diseño.docx', DOCX), []);
  assert.deepEqual(problemsOf('Foto.png', Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.from(TOKEN)])), []);
});

test('un documento que se infla más allá del tope, o que no se puede leer, no se acepta; un PDF no se descomprime en sus imágenes (SC-2026-029)', async () => {
  const bomb = word(`<w:p><w:t>${' '.repeat(2 * MB)}</w:t></w:p>`);
  assert.ok(bomb.byteLength < 100 * 1024, 'unos pocos kilobytes comprimidos');
  assert.deepEqual(problemsOf('Bomba.docx', bomb, MB), ['al descomprimirse supera 1 MB y no se puede revisar']);
  assert.match(
    problemsOf('Roto.docx', Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from('word/document.xml')])).join(),
    /no se pudo leer su contenido para revisarlo/,
  );
  // Bit 0 of the flags of word/document.xml in the directory: the part the scan reads is encrypted.
  const encrypted = Buffer.from(DOCX);
  const central = encrypted.indexOf(Buffer.from('word/document.xml'), encrypted.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]))) - 46;
  encrypted.writeUInt16LE(encrypted.readUInt16LE(central + 8) | 1, central + 8);
  assert.match(problemsOf('Cifrado.docx', encrypted).join(), /no se pudo leer su contenido para revisarlo \(.*cifrada\)/);

  // An image is not uncompressed: what its pixels happen to spell is not read.
  const image = pdf(Buffer.concat([Buffer.from(`píxeles ${TOKEN}`), Buffer.alloc(64 * 1024)]), '/Subtype /Image /Width 256 /Height 256 ');
  assert.deepEqual(problemsOf('Plano.pdf', image), [], 'la imagen no se descomprime');
  // A PDF whose text exceeds the limit is read in part, not refused: its review is partial anyway.
  assert.deepEqual(problemsOf('Largo.pdf', pdf(`BT (${' '.repeat(2 * MB)}) Tj ET`), MB), [], 'un PDF largo se lee hasta el tope');

  await assert.rejects(
    fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'Accesos.docx', bytes: word(`<w:p><w:t>${TOKEN}</w:t></w:p>`) }),
    (error: { code: string; details: { problemas: string[] } }) => {
      assert.equal(error.code, 'INVALID_ARGUMENT');
      assert.deepEqual(error.details.problemas, ['posible secreto (token_gitlab) en el cuerpo del documento, párrafo 1']);
      return true;
    },
  );
});

test('Documentos busca por título, archivo y resumen sin mirar mayúsculas ni tildes, y ordena lo más reciente primero o al revés (SC-2026-029)', async () => {
  const list = (input: { q?: string; orden?: 'reciente' | 'antiguo' }) => fx.service.listDocuments(ADMIN, { project: 'ERP', limit: 200, ...input });
  const titles = async (q: string) => (await list({ q })).documentos.map((document) => document.titulo);
  assert.deepEqual(await titles('DEPRECIACION'), ['Casos de prueba de depreciación'], 'por el título, sin tildes');
  assert.deepEqual(await titles('casos.csv'), ['Casos de prueba de depreciación'], 'por el nombre del archivo');
  assert.deepEqual(await titles('usuarios finales'), ['Manual de usuario'], 'por el resumen, todas las palabras');
  assert.deepEqual(await titles('usuarios cobranza'), [], 'una palabra que no está deja afuera');
  // The manual, updated long ago by hand: last of the recent, first of the oldest.
  await editByHand((await fx.service.get(ADMIN, { id: ids['manual']! })).ruta, (raw) => raw.replace(/^actualizado: .*$/m, 'actualizado: 2026-01-15'));
  const recent = (await list({})).documentos.map((document) => document.id);
  const oldest = (await list({ orden: 'antiguo' })).documentos.map((document) => document.id);
  assert.ok(recent.length >= 2);
  assert.equal(recent.at(-1), ids['manual']);
  assert.deepEqual(oldest, [...recent].reverse());
});

test('la auditoría detecta adjuntos sin ficha, documentos alterados y archivos faltantes', async () => {
  const clean = await fx.service.auditVault(ADMIN);
  assert.deepEqual(
    [clean.adjuntos_sin_ficha, clean.documentos_sin_archivo, clean.documentos_modificados, clean.enlaces_rotos, clean.metadatos],
    [[], [], [], [], []],
  );

  const vault = (relative: string) => path.join(fx.config.vaultDir, ...relative.split('/'));
  await writeFile(vault('Proyectos/muranov2-erp/doc/suelto.pdf'), PDF);
  await writeFile(vault('Proyectos/muranov2-erp/doc/Manual de usuario.pdf'), Buffer.concat([PDF, Buffer.from('%alterado')]));
  await rm(vault('Proyectos/muranov2-erp/doc/casos.csv'));
  const report = await fx.service.auditVault(ADMIN);
  assert.deepEqual(report.adjuntos_sin_ficha, ['Proyectos/muranov2-erp/doc/suelto.pdf']);
  assert.deepEqual(report.documentos_modificados, [ids['manual']]);
  assert.equal(report.documentos_sin_archivo.length, 1);
});
