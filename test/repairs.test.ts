import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { copyFile, mkdir, readFile, rm, utimes, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';
import { MemoryAccounts } from './memory-accounts.ts';

/** The repairs of Salud (SC-2026-031): each one leaves its finding at zero, in a commit with who made it. */

const run = promisify(execFile);
const dev = actor('dev1', 'contribuidor', 'all', true);
let fx: Fixture;

before(async () => {
  fx = await createFixture();
});

after(() => fx.cleanup());

const disk = (relative: string) => path.join(fx.config.vaultDir, ...relative.split('/'));
const pdf = (text: string) => Buffer.from(`%PDF-1.7\n% ${text} ${Date.now()}\n%%EOF\n`);

async function lastAudit(): Promise<Record<string, unknown>> {
  const month = fx.service.now().toISOString().slice(0, 7);
  const text = await readFile(path.join(fx.config.configDir, 'auditoria', `${month}.jsonl`), 'utf8');
  return JSON.parse(text.trimEnd().split('\n').at(-1)!) as Record<string, unknown>;
}

/** The author and the operation of a commit, as git keeps them. */
async function commitOf(sha: string): Promise<[string, string]> {
  const { stdout } = await run('git', ['log', '-1', '--format=%an%x1f%(trailers:key=KB-Operation,valueonly)', sha], {
    cwd: fx.config.vaultDir,
    windowsHide: true,
  });
  const [author, operation] = stdout.trim().split('\x1f');
  return [author!, operation!.trim()];
}

const audit = () => fx.service.auditVault(ADMIN);

test('una nota que no carga se corrige con su texto crudo: si sigue rota no se escribe; si carga, vuelve en un commit con su autor (SC-2026-031)', async () => {
  const created = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'El cierre de caja se hace por turno',
    secciones: { Descripción: 'Cada turno cierra su caja antes de entregar.' },
  });
  const ruta = (await fx.service.get(ADMIN, { id: created.id })).ruta;
  const good = await readFile(disk(ruta), 'utf8');
  await writeFile(disk(ruta), good.replace(/^titulo: .*$/m, 'titulo: [sin cerrar'));
  await fx.service.sync(ADMIN);
  assert.ok(
    (await audit()).problemas_de_carga.some((problem) => problem.path === ruta),
    'la nota no carga',
  );

  const broken = await fx.service.brokenNote(ADMIN, { ruta });
  assert.match(broken.contenido, /titulo: \[sin cerrar/);
  assert.ok(broken.error.length > 0, 'con su error');

  const head = await fx.git.head();
  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'nota_que_no_carga', ruta, contenido: broken.contenido }), { code: 'VALIDATION_FAILED' });
  await assert.rejects(
    fx.service.repair(ADMIN, { tipo: 'nota_que_no_carga', ruta, contenido: good.replace('Cada turno cierra', 'password=Secreta123 Cada turno cierra') }),
    { code: 'SECRET_DETECTED' },
    'el mismo control de cualquier escritura',
  );
  assert.equal(await fx.git.head(), head, 'nada se escribió');

  const fixed = await fx.service.repair(ADMIN, { tipo: 'nota_que_no_carga', ruta, contenido: good });
  assert.ok(fixed.commit);
  assert.deepEqual(await commitOf(fixed.commit!), ['admin', 'reparar-salud']);
  assert.deepEqual((await audit()).problemas_de_carga, []);
  assert.equal((await fx.service.get(ADMIN, { id: created.id })).frontmatter['titulo'], 'El cierre de caja se hace por turno');
  const line = await lastAudit();
  assert.deepEqual([line['tool'], line['counts'], line['commit']], ['reparar_salud', { nota_que_no_carga: 1 }, fixed.commit]);
  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'nota_que_no_carga', ruta, contenido: good }), { code: 'FINDING_GONE' }, 'ya no figura');
});

test('un ID repetido: la nota elegida lo conserva y la otra recibe uno nuevo, con su nombre de archivo (SC-2026-031)', async () => {
  const created = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Las notas de crédito se numeran aparte',
    secciones: { Descripción: 'Su secuencia no es la de las facturas.' },
  });
  const ruta = (await fx.service.get(ADMIN, { id: created.id })).ruta;
  const copy = ruta.replace(/\.md$/, ' copia.md');
  await copyFile(disk(ruta), disk(copy));
  await fx.service.sync(ADMIN);
  assert.deepEqual(
    (await audit()).ids_duplicados.map((duplicate) => duplicate.id),
    [created.id],
  );

  const result = await fx.service.repair(ADMIN, { tipo: 'id_repetido', conserva: ruta, otra: copy });
  assert.deepEqual((await audit()).ids_duplicados, []);
  assert.equal((await fx.service.get(ADMIN, { id: created.id })).ruta, ruta, 'la elegida conserva el ID y su archivo');
  const renamed = result.detalle.match(/la copia es (\S+)/)?.[1];
  assert.ok(renamed && renamed !== created.id);
  const moved = await fx.service.get(ADMIN, { id: renamed });
  assert.ok(moved.ruta.startsWith(`${path.posix.dirname(ruta)}/${renamed} `), 'el archivo empieza con su ID nuevo');
  await assert.rejects(readFile(disk(copy)), 'la copia con el ID viejo ya no está');
  assert.deepEqual(await commitOf(result.commit!), ['admin', 'reparar-salud']);
});

test('un adjunto sin ficha se registra como documento donde está, con el control de una subida, o se quita (SC-2026-031)', async () => {
  const folder = 'Proyectos/muranov2-erp/doc';
  const orphan = pdf('huérfano');
  await mkdir(disk(folder), { recursive: true });
  await writeFile(disk(`${folder}/Instructivo huérfano.pdf`), orphan);
  await writeFile(disk(`${folder}/Sobrante.pdf`), pdf('sobrante'));
  await writeFile(disk(`${folder}/claves.txt`), 'servidor de pruebas\npassword=Secreta123\n');
  await fx.service.sync(ADMIN);
  assert.equal((await audit()).adjuntos_sin_ficha.length, 3);

  const registered = await fx.service.repair(ADMIN, { tipo: 'adjunto_sin_ficha', ruta: `${folder}/Instructivo huérfano.pdf`, accion: 'registrar' });
  const id = registered.detalle.match(/el documento (\S+)/)?.[1] ?? '';
  assert.match(id, /^DOC-ERP-/);
  const document = await fx.service.readDocument(ADMIN, { id });
  assert.deepEqual([document.archivo, Buffer.from(document.bytes).equals(orphan), document.integro], ['Instructivo huérfano.pdf', true, true]);
  await assert.rejects(
    fx.service.repair(ADMIN, { tipo: 'adjunto_sin_ficha', ruta: `${folder}/claves.txt`, accion: 'registrar' }),
    (error: { code: string; details: { problemas: string[] } }) => {
      assert.equal(error.code, 'INVALID_ARGUMENT');
      assert.match(error.details.problemas.join(), /posible secreto/);
      return true;
    },
  );

  const removed = await fx.service.repair(ADMIN, { tipo: 'adjunto_sin_ficha', ruta: `${folder}/Sobrante.pdf`, accion: 'quitar' });
  await assert.rejects(readFile(disk(`${folder}/Sobrante.pdf`)));
  await fx.service.repair(ADMIN, { tipo: 'adjunto_sin_ficha', ruta: `${folder}/claves.txt`, accion: 'quitar' });
  assert.deepEqual((await audit()).adjuntos_sin_ficha, []);
  assert.deepEqual(await commitOf(removed.commit!), ['admin', 'reparar-salud']);
  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'adjunto_sin_ficha', ruta: `${folder}/Sobrante.pdf`, accion: 'quitar' }), { code: 'FINDING_GONE' });
  await assert.rejects(
    fx.service.repair(ADMIN, { tipo: 'adjunto_sin_ficha', ruta: `${folder}/Instructivo huérfano.pdf`, accion: 'quitar' }),
    { code: 'FINDING_GONE' },
    'el archivo de un documento registrado no es un adjunto sin ficha',
  );
});

test('un documento sin archivo recibe solo el archivo que registró, o se archiva; uno modificado se acepta como versión nueva o vuelve al registrado (SC-2026-031)', async () => {
  const lost = pdf('perdido');
  const missing = await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'Perdido.pdf', bytes: lost });
  const gone = await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'Sin vuelta.pdf', bytes: pdf('sin vuelta') });
  await rm(disk(missing.archivo));
  await rm(disk(gone.archivo));
  await fx.service.sync(ADMIN);
  assert.deepEqual((await audit()).documentos_sin_archivo.sort(), [missing.id, gone.id].sort());

  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'documento_sin_archivo', id: missing.id, accion: 'subir', bytes: pdf('otro') }), {
    code: 'INVALID_ARGUMENT',
    message: /No es el archivo que registró la ficha/,
  });
  await fx.service.repair(ADMIN, { tipo: 'documento_sin_archivo', id: missing.id, accion: 'subir', bytes: lost });
  assert.equal((await fx.service.readDocument(ADMIN, { id: missing.id })).integro, true);
  await fx.service.repair(ADMIN, { tipo: 'documento_sin_archivo', id: gone.id, accion: 'archivar' });
  assert.equal((await fx.service.get(ADMIN, { id: gone.id })).frontmatter['estado'], 'archivado');
  assert.deepEqual((await audit()).documentos_sin_archivo, []);

  const accepted = await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'Aceptado.pdf', bytes: pdf('aceptado v1') });
  const original = pdf('vuelve');
  const restored = await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'Vuelve.pdf', bytes: original });
  const changed = pdf('aceptado v2');
  await writeFile(disk(accepted.archivo), changed);
  await writeFile(disk(restored.archivo), pdf('cambiado a mano'));
  await fx.service.sync(ADMIN);
  assert.deepEqual((await audit()).documentos_modificados.sort(), [accepted.id, restored.id].sort());

  await fx.service.repair(ADMIN, { tipo: 'documento_modificado', id: accepted.id, accion: 'aceptar' });
  const now = await fx.service.get(ADMIN, { id: accepted.id });
  assert.equal(now.frontmatter['version'], '2');
  assert.match(String(now.body), /\*\*v2\*\* \(\d{4}-\d{2}-\d{2}\): aceptada desde Salud/);
  assert.ok(Buffer.from((await fx.service.readDocument(ADMIN, { id: accepted.id })).bytes).equals(changed));
  await fx.service.repair(ADMIN, { tipo: 'documento_modificado', id: restored.id, accion: 'volver' });
  assert.ok(Buffer.from((await fx.service.readDocument(ADMIN, { id: restored.id })).bytes).equals(original));
  assert.deepEqual((await audit()).documentos_modificados, []);

  // A file changed outside the panel passes the checks of an upload before it is a version: a secret, no.
  const notes = await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'Notas.txt', bytes: Buffer.from('Notas del cierre.\n') });
  await writeFile(disk(notes.archivo), 'Notas del cierre.\npassword=Secreta123\n');
  await fx.service.sync(ADMIN);
  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'documento_modificado', id: notes.id, accion: 'aceptar' }), {
    code: 'INVALID_ARGUMENT',
    message: /No se acepta/,
  });
  await fx.service.repair(ADMIN, { tipo: 'documento_modificado', id: notes.id, accion: 'volver' });
});

test('«Liberar»: quita el bloqueo de un git que se cortó y aborta un merge a medias; con un git en marcha responde 409 y sin bloqueo, que ya no está (SC-2026-031)', async () => {
  // A note of its own, written before the block: an edit made to it while blocked waits.
  const waiting = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Una nota que se edita con el vault bloqueado',
    secciones: { Descripción: 'Antes del bloqueo.' },
  });
  const lock = path.join(fx.config.vaultDir, '.git', 'index.lock');
  await writeFile(lock, '');
  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'vault_bloqueado' }), { code: 'GIT_RUNNING' }, 'un bloqueo reciente es otro git trabajando');
  const old = new Date(Date.now() - 5 * 60_000);
  await utimes(lock, old, old);
  assert.equal((await fx.git.check())?.code, 'lock');
  // The server sees the block as it does every few seconds; Salud offers to free it. An edit made meanwhile waits.
  await fx.service.pendingManualChanges();
  assert.deepEqual((await fx.service.healthReport(ADMIN, { force: true })).servidor.vault, {
    codigo: 'lock',
    detalle: (await fx.git.check())!.detail,
    liberable: true,
  });
  const someRuta = (await fx.service.get(ADMIN, { id: waiting.id })).ruta;
  await writeFile(disk(someRuta), `${await readFile(disk(someRuta), 'utf8')}\nUna línea escrita con el vault bloqueado.\n`);
  assert.match((await fx.service.repair(ADMIN, { tipo: 'vault_bloqueado' })).detalle, /Vault liberado \(lock\); se confirmaron 1 ediciones que esperaban/);
  assert.equal(await fx.git.check(), undefined);
  assert.equal((await fx.service.healthReport(ADMIN, { force: true })).servidor.vault, undefined, 'y deja de figurar');

  await writeFile(path.join(fx.config.vaultDir, '.git', 'MERGE_HEAD'), `${await fx.git.head()}\n`);
  assert.equal((await fx.git.check())?.code, 'merge');
  assert.match((await fx.service.repair(ADMIN, { tipo: 'vault_bloqueado' })).detalle, /Vault liberado \(merge\)/);
  assert.equal(await fx.git.check(), undefined);
  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'vault_bloqueado' }), { code: 'FINDING_GONE' });
  // The vault takes writes again.
  assert.ok(
    (
      await fx.service.create(dev, {
        project: 'ERP',
        tipo: 'conocimiento',
        titulo: 'El vault vuelve a escribir',
        secciones: { Descripción: 'Después de liberarlo.' },
      })
    ).id,
  );
});

test('desde el panel, «Liberar» y el texto crudo de una nota piden la sesión confirmada; un revisor no repara (SC-2026-031)', async () => {
  const service = await openService(fx, { accounts: new MemoryAccounts(() => true) });
  const fromPanel = { ...ADMIN, client: 'panel', session: 'sin-confirmar' };
  await assert.rejects(service.repair(fromPanel, { tipo: 'vault_bloqueado' }), { code: 'CONFIRMATION_REQUIRED' });
  await assert.rejects(service.repair(fromPanel, { tipo: 'nota_que_no_carga', ruta: 'Proyectos/x.md', contenido: '' }), { code: 'CONFIRMATION_REQUIRED' });
  await assert.rejects(fx.service.repair(actor('rev1', 'revisor'), { tipo: 'vault_bloqueado' }), { code: 'FORBIDDEN' });
});

/** Writes a note of the vault by hand, as an edit outside the server would, and lets the server see it. */
async function editByHand(id: string, change: (text: string) => string): Promise<string> {
  const ruta = (await fx.service.get(ADMIN, { id })).ruta;
  await writeFile(disk(ruta), change(await readFile(disk(ruta), 'utf8')));
  await fx.service.sync(ADMIN);
  return ruta;
}

const GONE = 'CON-ERP-20990101-ZZZZ';
const OTHER_CASE = { distinta_porque: 'Otro caso de la prueba, distinto de los parecidos' };

test('un enlace roto se apunta a la entrada elegida o se quita dejando su texto: la nota queda válida, en un commit con su autor (SC-2026-044, criterio 1)', async () => {
  const target = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'La conciliación de tarjetas espera al día siguiente',
    secciones: { Descripción: 'El banco manda el archivo de tarjetas al otro día.' },
  });
  const linked = async (titulo: string) => {
    const created = await fx.service.create(dev, {
      project: 'ERP',
      tipo: 'conocimiento',
      titulo,
      secciones: { Descripción: `${titulo}, con su detalle.` },
      allow_similar: OTHER_CASE,
    });
    await editByHand(created.id, (text) =>
      text
        .replace(/^(actualizado_por: .*)$/m, `$1\nrelacionados:\n  - "[[${GONE}]]"`)
        .concat(`\nVer [[${GONE}]] y también [[${GONE}|la nota vieja]]; en código \`[[${GONE}]]\` queda.\n`),
    );
    return created.id;
  };
  const pointed = await linked('El cierre de tarjetas usa el archivo del banco');
  const removed = await linked('El archivo del banco llega cifrado');
  const broken = async () => (await audit()).enlaces_rotos.map((item) => item.id);
  assert.ok((await broken()).includes(pointed) && (await broken()).includes(removed), 'los dos tienen el enlace roto');

  const suggested = await fx.service.linkSuggestions(ADMIN, { id: pointed, enlace: GONE });
  assert.ok(suggested.sugerencias.length <= 5, 'hasta cinco');
  assert.ok(!suggested.sugerencias.some((one) => one.id === pointed), 'nunca la misma nota');

  const replaced = await fx.service.repair(ADMIN, { tipo: 'enlace_roto', id: pointed, enlace: GONE, accion: 'reemplazar', destino: target.id });
  assert.deepEqual(await commitOf(replaced.commit!), ['admin', 'reparar-salud']);
  const after = await fx.service.get(ADMIN, { id: pointed });
  const shownTarget = await fx.service.get(ADMIN, { id: target.id });
  const name = path.basename(shownTarget.ruta, '.md');
  assert.deepEqual(
    after.frontmatter['relacionados'],
    [`[[${name}|${String(shownTarget.frontmatter['titulo'])}]]`],
    'en el frontmatter, como escribe el servidor',
  );
  assert.ok(after.body.includes(`Ver [[${name}]] y también [[${name}|la nota vieja]]`), 'y en el texto, con su alias');
  assert.ok(after.body.includes(`\`[[${GONE}]]\``), 'el código queda como estaba');
  assert.equal((await lastAudit())['tool'], 'reparar_salud');

  const taken = await fx.service.repair(ADMIN, { tipo: 'enlace_roto', id: removed, enlace: GONE, accion: 'quitar' });
  assert.ok(taken.commit);
  const without = await fx.service.get(ADMIN, { id: removed });
  assert.deepEqual(without.frontmatter['relacionados'], [], 'el enlace sale de la lista');
  assert.ok(without.body.includes(`Ver ${GONE} y también la nota vieja;`), 'queda su texto');
  const report = await audit();
  assert.ok(!report.enlaces_rotos.some((item) => item.id === pointed || item.id === removed), 'sin enlaces rotos');
  assert.ok(!report.metadatos.some((item) => item.id === pointed || item.id === removed), 'y las dos notas cumplen las reglas');

  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'enlace_roto', id: removed, enlace: GONE, accion: 'quitar' }), { code: 'FINDING_GONE' });
  const another = await linked('El archivo del banco trae el lote');
  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'enlace_roto', id: another, enlace: GONE, accion: 'reemplazar', destino: 'CON-ERP-20990101-NADA' }), {
    code: 'NOT_FOUND',
  });
  await assert.rejects(fx.service.repair(actor('rev1', 'revisor'), { tipo: 'enlace_roto', id: another, enlace: GONE, accion: 'quitar' }), {
    code: 'FORBIDDEN',
  });
});

test('un campo que no cumple las reglas se corrige solo, con las reglas de cualquier escritura; el ID y el texto van al editor (SC-2026-044, criterio 1)', async () => {
  const created = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'El lote de tarjetas se cierra a medianoche',
    secciones: { Descripción: 'El lote se cierra a las 00:00 y se envía al banco.' },
    allow_similar: OTHER_CASE,
  });
  const ruta = await editByHand(created.id, (text) => text.replace(/^estado: .*$/m, 'estado: inventado'));
  const issues = async () => (await audit()).metadatos.find((item) => item.id === created.id);
  const found = await issues();
  assert.equal(found?.ruta, ruta, 'el informe dice dónde está');
  assert.ok(
    found?.problemas.some((issue) => issue.field === 'estado' && /opciones: /.test(issue.message)),
    'con las opciones',
  );

  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'campo_invalido', id: created.id, campo: 'estado', valor: 'otro-inventado' }), {
    code: 'VALIDATION_FAILED',
  });
  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'campo_invalido', id: created.id, campo: 'titulo', valor: 'Otro título' }), { code: 'FINDING_GONE' });
  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'campo_invalido', id: created.id, campo: 'id', valor: 'CON-ERP-1' }), { code: 'FINDING_GONE' });
  const fixed = await fx.service.repair(ADMIN, { tipo: 'campo_invalido', id: created.id, campo: 'estado', valor: 'vigente' });
  assert.deepEqual(await commitOf(fixed.commit!), ['admin', 'reparar-salud']);
  assert.equal(await issues(), undefined, 'cumple las reglas');
  assert.equal((await fx.service.get(ADMIN, { id: created.id })).frontmatter['estado'], 'vigente');

  // The text: a conflict marker goes to the editor of the note, which writes only what passes the rules.
  await editByHand(created.id, (text) => `${text}\n<<<<<<< HEAD\nuna versión\n=======\notra\n>>>>>>> rama\n`);
  const note = await fx.service.brokenNote(ADMIN, { ruta });
  assert.match(note.error, /marcadores de conflicto/);
  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'nota_que_no_carga', ruta, contenido: note.contenido }), { code: 'VALIDATION_FAILED' });
  const clean = note.contenido.replace(/\n<<<<<<< HEAD[\s\S]*>>>>>>> rama\n/, '\n');
  const written = await fx.service.repair(ADMIN, { tipo: 'nota_que_no_carga', ruta, contenido: clean });
  assert.match(written.detalle, /cumple las reglas/);
  assert.equal(await issues(), undefined);
  await assert.rejects(fx.service.brokenNote(ADMIN, { ruta }), { code: 'FINDING_GONE' }, 'una nota sana no se abre en el editor');
});

test('dos entradas con el mismo texto se relacionan: cada una nombra a la otra y el par sale de Salud (SC-2026-044, criterio 1)', async () => {
  const text = { Descripción: 'El proveedor manda el archivo de pagos por SFTP a las seis.' };
  const a = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Los pagos llegan por SFTP',
    secciones: text,
    allow_similar: OTHER_CASE,
  });
  const b = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Los pagos llegan por SFTP',
    secciones: text,
    allow_similar: OTHER_CASE,
  });
  const [first, second] = [a.id, b.id].sort();
  const pairs = async () => (await audit()).contenido_duplicado;
  assert.ok(
    (await pairs()).some(([x, y]) => x === first && y === second),
    'el par, en orden',
  );
  const related = await fx.service.repair(ADMIN, { tipo: 'contenido_duplicado', a: b.id, b: a.id, accion: 'relacionar' });
  assert.deepEqual(await commitOf(related.commit!), ['admin', 'reparar-salud']);
  const relatedTo = async (id: string) => String((await fx.service.get(ADMIN, { id })).frontmatter['relacionados']);
  assert.ok((await relatedTo(a.id)).startsWith(`[[${b.id} `), 'a nombra a b');
  assert.ok((await relatedTo(b.id)).startsWith(`[[${a.id} `), 'b nombra a a');
  assert.ok(!(await pairs()).some(([x, y]) => x === first && y === second), 'ya se nombran: sale');
  // Another pair still waits: the one already related is gone anyway.
  const other = { Descripción: 'El proveedor manda el archivo de cobros por SFTP a las siete.' };
  for (const titulo of ['Los cobros llegan por SFTP', 'Los cobros llegan por SFTP']) {
    await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo, secciones: other, allow_similar: OTHER_CASE });
  }
  assert.ok((await pairs()).length > 0, 'queda otro par');
  await assert.rejects(fx.service.repair(ADMIN, { tipo: 'contenido_duplicado', a: a.id, b: b.id, accion: 'relacionar' }), { code: 'FINDING_GONE' });
});
