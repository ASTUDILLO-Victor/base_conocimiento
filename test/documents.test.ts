import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { attachmentFileName, inspectDocument, titleFromFileName } from '../src/knowledge/documents.ts';
import { relativePathIssues } from '../src/vault/paths.ts';
import { actor, ADMIN, createFixture, openService, unreliableGit, type Fixture } from './helpers.ts';

const run = promisify(execFile);
const MB = 1024 * 1024;
const PDF = Buffer.from('%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n%%EOF\n');
const DOCX = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from('[Content_Types].xml word/document.xml')]);
const XLSX = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from('[Content_Types].xml xl/workbook.xml casos de prueba')]);
const DOCX_WITH_MACROS = Buffer.concat([DOCX, Buffer.from(' word/vbaProject.bin')]);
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
  await assert.rejects(fx.service.updateDocument(outsider, { id: result.id, fileName: 'Guia v3.pdf', bytes: other('v3') }), { code: 'FORBIDDEN' });
  await assert.rejects(fx.service.readDocument(dev, { id: result.id }), { code: 'FORBIDDEN' });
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
