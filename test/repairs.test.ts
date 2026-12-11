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
