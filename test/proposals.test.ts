import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import type { KbError } from '../src/service/errors.ts';
import { actor, ADMIN, createFixture, type Fixture, openService } from './helpers.ts';

const run = promisify(execFile);
const PDF = Buffer.from('%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n%%EOF\n');

let fx: Fixture;
const dev = actor('dev1', 'contribuidor');
const reviewer = actor('rev1', 'revisor');

async function gitBytes(cwd: string, spec: string): Promise<Buffer> {
  return (await run('git', ['show', spec], { cwd, encoding: 'buffer', windowsHide: true })).stdout;
}

before(async () => {
  fx = await createFixture();
  // These are the proposals of SC-2026-022, applied with one approval; the two approvals of what is delicate
  // (SC-2026-063) are tested in delicate-proposals.test.ts.
  fx.config.propuestas.delicadas = [];
});

after(async () => {
  await fx.cleanup();
});

test('aprobar la eliminación de un documento quita también el adjunto; el historial conserva ambos', async () => {
  const document = await fx.service.registerDocument(ADMIN, {
    project: 'ERP',
    fileName: 'Manual obsoleto.pdf',
    bytes: PDF,
    resumen: 'Manual de la versión anterior.',
  });
  const entry = await fx.service.get(dev, { id: document.id });
  const proposal = await fx.service.propose(dev, {
    id: document.id,
    tipo_cambio: 'eliminar',
    expected_version: entry.version,
    motivo: 'El manual corresponde a una versión retirada.',
  });
  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Confirmado: ya no aplica.' });
  assert.equal(result.estado, 'aprobada');

  await assert.rejects(fx.service.get(dev, { id: document.id }), { code: 'NOT_FOUND' });
  await assert.rejects(gitBytes(fx.config.vaultDir, `HEAD:${document.archivo}`), 'el adjunto ya no está en la versión actual');
  assert.deepEqual(await gitBytes(fx.config.vaultDir, `${document.commit}:${document.archivo}`), PDF, 'el adjunto sigue en el historial');
  const report = await fx.service.auditVault(ADMIN);
  assert.deepEqual(report.adjuntos_sin_ficha, []);
  assert.deepEqual(report.documentos_sin_archivo, []);
  assert.deepEqual(await fx.git.changedPaths(), []);
});

test('solo el administrador puede proponer cambios sobre el proyecto, el índice o un usuario', async () => {
  const project = await fx.service.get(dev, { id: 'PRY-ERP' });
  await assert.rejects(
    fx.service.propose(dev, { id: 'PRY-ERP', tipo_cambio: 'eliminar', expected_version: project.version, motivo: 'Intento de borrar el proyecto.' }),
    { code: 'FORBIDDEN' },
  );
  await assert.rejects(
    fx.service.propose(reviewer, { id: 'IDX-ERP', tipo_cambio: 'renombrar', nuevo_titulo: 'Índice renombrado', motivo: 'Intento de renombrar el índice.' }),
    { code: 'FORBIDDEN' },
  );
  await assert.rejects(fx.service.propose(dev, { id: 'USR-admin', tipo_cambio: 'eliminar', motivo: 'Intento de borrar un usuario.' }), { code: 'FORBIDDEN' });

  const allowed = await fx.service.propose(ADMIN, {
    id: 'PRY-ERP',
    tipo_cambio: 'renombrar',
    nuevo_titulo: 'ERP Murano V2',
    expected_version: project.version,
    motivo: 'Nombre comercial del proyecto.',
  });
  assert.match(allowed.id, /^PRP-ERP-/);
});

async function lastOperation(id: string): Promise<string | undefined> {
  return (await fx.service.history(ADMIN, { id, limit: 1 })).commits[0]?.operation;
}

/** The paths a commit touched, a moved file counted twice (old and new); the reviewer's profile, written on their first write, is not one of them. */
async function filesOf(commit: string): Promise<string[]> {
  const { stdout } = await run('git', ['-c', 'core.quotepath=off', 'show', '--name-only', '--no-renames', '--format=', commit], {
    cwd: fx.config.vaultDir,
    windowsHide: true,
  });
  return stdout
    .split('\n')
    .filter((file) => file && !file.startsWith('_Usuarios/'))
    .sort();
}

test('aprobar reemplazar_cuerpo deja en la nota el contenido propuesto, con sus bloques de código', async () => {
  const note = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Bloqueo de períodos contables',
    secciones: { Descripción: 'Texto original que quedó desactualizado.' },
  });
  const fence = '`'.repeat(3);
  const body = [
    '# Bloqueo de períodos contables',
    '',
    '## Descripción',
    '',
    'Un período cerrado no admite asientos nuevos.',
    '',
    `${fence}sql`,
    'SELECT * FROM periodo WHERE cerrado = 1;',
    fence,
  ].join('\n');
  const proposal = await fx.service.propose(dev, {
    id: note.id,
    tipo_cambio: 'reemplazar_cuerpo',
    expected_version: note.version,
    contenido_propuesto: body,
    motivo: 'La descripción anterior era incorrecta.',
  });
  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Correcto.' });

  const after = await fx.service.get(dev, { id: note.id });
  assert.equal(String(after.body).trim(), body);
  assert.equal(after.frontmatter['actualizado_por'], '[[USR-rev1]]');
  assert.equal(await lastOperation(note.id), 'aprobar-reemplazar_cuerpo');
  assert.deepEqual(await filesOf(result.commit), [after.ruta, proposal.ruta].sort(), 'la nota y la propuesta, en un mismo commit');
});

test('aprobar renombrar cambia el título, guarda el anterior como alias y no renombra el archivo', async () => {
  const note = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Cierre de caja diario' });
  const proposal = await fx.service.propose(dev, {
    id: note.id,
    tipo_cambio: 'renombrar',
    nuevo_titulo: 'Arqueo y cierre de caja diario',
    expected_version: note.version,
    motivo: 'El equipo de tesorería lo llama arqueo.',
  });
  await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'De acuerdo.' });

  const after = await fx.service.get(dev, { id: note.id });
  assert.equal(after.frontmatter['titulo'], 'Arqueo y cierre de caja diario');
  assert.deepEqual(after.frontmatter['aliases'], ['Arqueo y cierre de caja diario', 'Cierre de caja diario']);
  assert.equal(after.ruta, note.ruta);
  const found = await fx.service.search(dev, { query: 'arqueo', limit: 5 });
  assert.equal(found.results[0]?.id, note.id);
  assert.equal(await lastOperation(note.id), 'aprobar-renombrar');
});

test('aprobar mover cambia el módulo de una opción y la lista bajo el módulo nuevo', async () => {
  const cash = await fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Caja', campos: { codigo_modulo: 'CAJ' } });
  const banks = await fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Bancos', campos: { codigo_modulo: 'BAN' } });
  const option = await fx.service.create(dev, { project: 'ERP', tipo: 'opcion', titulo: 'Depósitos', modulo: cash.id });
  const proposal = await fx.service.propose(dev, {
    id: option.id,
    tipo_cambio: 'mover',
    destino_modulo: banks.id,
    expected_version: option.version,
    motivo: 'Los depósitos se registran en Bancos.',
  });
  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Correcto.' });

  const after = await fx.service.get(dev, { id: option.id });
  assert.equal(after.frontmatter['modulo'], '[[MOD-ERP-BAN|Bancos]]');
  // The file moves to the folder of its new module, keeping its name and its ID: links still resolve.
  assert.equal(after.ruta, 'Proyectos/muranov2-erp/Modulos/bancos/Opciones/OPC-ERP-CAJ-DEPOSITOS.md');
  assert.equal(result.ruta_nueva, after.ruta);
  assert.deepEqual(await filesOf(result.commit), [option.ruta, after.ruta, proposal.ruta].sort(), 'la ruta vieja, la nueva y la propuesta en un commit');
  assert.equal((await fx.service.auditVault(ADMIN)).enlaces_rotos.length, 0);
  assert.equal((await fx.git.changedPaths()).length, 0);
  const underBanks = await fx.service.list(dev, { tipo: ['opcion'], modulo: banks.id, limit: 10 });
  assert.deepEqual(
    underBanks.entries.map((entry) => entry.id),
    [option.id],
  );
  const underCash = await fx.service.list(dev, { tipo: ['opcion'], modulo: cash.id, limit: 10 });
  assert.deepEqual(underCash.entries, []);
  assert.equal(await lastOperation(option.id), 'aprobar-mover');
});

test('aprobar un título o un cuerpo nuevos devuelve la entrada verificada a la cola; moverla, no', async () => {
  // Another reviewer verifies: whoever approved a change applied it, and does not verify its own (SC-2026-019).
  const verified = async (id: string) => {
    const { version } = await fx.service.get(ADMIN, { id });
    await fx.service.update(actor('rev2', 'revisor'), {
      id,
      expected_version: version,
      operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Revisé el contenido contra el código y coincide.' }],
    });
    return (await fx.service.get(ADMIN, { id })).version;
  };
  const approved = async (input: Parameters<typeof fx.service.propose>[1]) => {
    const proposal = await fx.service.propose(dev, input);
    await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'De acuerdo.' });
  };
  const verdict = async (id: string) => {
    const { frontmatter } = await fx.service.get(ADMIN, { id });
    return [frontmatter['verificacion'], frontmatter['verificado_por']];
  };

  const note = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Conciliación bancaria',
    secciones: { Descripción: 'Al cierre.' },
  });
  await approved({
    id: note.id,
    tipo_cambio: 'renombrar',
    nuevo_titulo: 'Conciliación bancaria diaria',
    expected_version: await verified(note.id),
    motivo: 'Se hace cada día.',
  });
  assert.deepEqual(await verdict(note.id), ['pendiente', undefined], 'renombrada');
  await approved({
    id: note.id,
    tipo_cambio: 'reemplazar_cuerpo',
    contenido_propuesto: '# Conciliación bancaria diaria\n\n## Descripción\n\nAl cierre del día, banco por banco.',
    expected_version: await verified(note.id),
    motivo: 'Más detalle.',
  });
  assert.deepEqual(await verdict(note.id), ['pendiente', undefined], 'con otro cuerpo');

  const cards = await fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Tarjetas', campos: { codigo_modulo: 'TAR' } });
  const checks = await fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Cheques', campos: { codigo_modulo: 'CHQ' } });
  const option = await fx.service.create(dev, { project: 'ERP', tipo: 'opcion', titulo: 'Cobro diferido', modulo: cards.id });
  await approved({
    id: option.id,
    tipo_cambio: 'mover',
    destino_modulo: checks.id,
    expected_version: await verified(option.id),
    motivo: 'Se cobra con cheque.',
  });
  assert.deepEqual(await verdict(option.id), ['verificado', '[[USR-rev2]]'], 'movida, dice lo mismo');
});

test('mover un documento lleva la nota y el adjunto; una nota sin carpeta por módulo solo cambia el campo; otro proyecto o un módulo no se mueven', async () => {
  const treasury = await fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Tesorería', campos: { codigo_modulo: 'TES' } });
  const payroll = await fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Nómina', campos: { codigo_modulo: 'NOM' } });
  const document = await fx.service.registerDocument(ADMIN, {
    project: 'ERP',
    modulo: treasury.id,
    fileName: 'Arqueo.pdf',
    bytes: PDF,
    resumen: 'Arqueo diario.',
  });
  const before = await fx.service.get(dev, { id: document.id });
  const moved = await fx.service.propose(dev, {
    id: document.id,
    tipo_cambio: 'mover',
    destino_modulo: payroll.id,
    expected_version: before.version,
    motivo: 'Lo usa nómina.',
  });
  const result = await fx.service.review(reviewer, { id: moved.id, decision: 'aprobar', comentario: 'Correcto.' });
  const after = await fx.service.get(dev, { id: document.id });
  assert.equal(after.ruta, `Proyectos/muranov2-erp/Modulos/nomina/doc/${before.ruta.split('/').pop()}`);
  assert.equal(after.frontmatter['archivo'], 'doc/Arqueo.pdf', 'el campo no cambia: el adjunto sigue junto a la nota');
  const read = await fx.service.readDocument(ADMIN, { id: document.id });
  assert.ok(read.integro && Buffer.from(read.bytes).equals(PDF), 'el adjunto se lee desde la carpeta nueva, intacto');
  const files = await filesOf(result.commit);
  assert.equal(files.length, 5, `nota y adjunto viejos y nuevos, más la propuesta: ${files.join(', ')}`);
  assert.ok(files.includes(document.archivo) && files.includes('Proyectos/muranov2-erp/Modulos/nomina/doc/Arqueo.pdf'));
  const report = await fx.service.auditVault(ADMIN);
  assert.deepEqual([report.adjuntos_sin_ficha.length, report.documentos_sin_archivo.length, report.enlaces_rotos.length], [0, 0, 0]);

  // A fix lives under Cambios/ whatever its module: only the field changes, and there is no new path.
  const fix = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'fix',
    titulo: 'Pago duplicado en nómina',
    afecta: [treasury.id],
    modulo: treasury.id,
    estado: 'en-analisis',
  });
  const refiled = await fx.service.propose(dev, {
    id: fix.id,
    tipo_cambio: 'mover',
    destino_modulo: payroll.id,
    expected_version: fix.version,
    motivo: 'Es de nómina.',
  });
  const kept = await fx.service.review(reviewer, { id: refiled.id, decision: 'aprobar', comentario: 'Correcto.' });
  assert.equal(kept.ruta_nueva, undefined);
  const fixAfter = await fx.service.get(dev, { id: fix.id });
  assert.deepEqual([fixAfter.ruta, fixAfter.frontmatter['modulo']], [fix.ruta, '[[MOD-ERP-NOM|Nómina]]']);

  await fx.service.createProject(ADMIN, { codigo: 'ASM', nombre: 'asm', descripcion: 'Otro proyecto', tecnologias: ['PHP'], repositorios: [] });
  const foreign = await fx.service.create(dev, { project: 'ASM', tipo: 'modulo', titulo: 'Contabilidad', campos: { codigo_modulo: 'CON' } });
  await assert.rejects(
    fx.service.propose(dev, { id: fix.id, tipo_cambio: 'mover', destino_modulo: foreign.id, expected_version: fixAfter.version, motivo: 'A otro proyecto.' }),
    { code: 'INVALID_ARGUMENT', message: 'El módulo de destino es de otro proyecto' },
  );
  await assert.rejects(
    fx.service.propose(dev, { id: treasury.id, tipo_cambio: 'mover', destino_modulo: payroll.id, expected_version: treasury.version, motivo: 'Un módulo.' }),
    { code: 'INVALID_ARGUMENT', message: 'Un módulo no se mueve a otro módulo' },
  );
  assert.equal((await fx.git.changedPaths()).length, 0);
});

test('eliminar una entrada enlazada avisa al proponer, deja constancia de los enlaces rotos al aprobar y la auditoría los lista', async () => {
  const target = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Tabla de retenciones vigente' });
  const source = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Cálculo de retenciones en compras', relacionados: [target.id] });
  const alone = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Nota sin enlaces entrantes' });

  const plain = await fx.service.propose(dev, { id: alone.id, tipo_cambio: 'eliminar', expected_version: alone.version, motivo: 'Sobra.' });
  assert.deepEqual([plain.enlaces_entrantes, plain.sugerencia], [[], undefined], 'sin enlaces entrantes no hay aviso');

  const proposal = await fx.service.propose(dev, { id: target.id, tipo_cambio: 'eliminar', expected_version: target.version, motivo: 'La tabla cambió.' });
  assert.deepEqual([proposal.enlaces_entrantes, proposal.sugerencia], [[source.id], 'archivar_en_vez_de_eliminar']);
  assert.match(String(proposal.aviso), /^1 entrada\(s\) enlazan a esta/);
  const change = (await fx.service.get(dev, { id: proposal.id, section: 'Cambio propuesto' })) as { section?: string };
  assert.match(String(change.section), new RegExp(`Enlaces entrantes que quedan rotos: \`${source.id}\``));
  assert.deepEqual((await fx.service.get(dev, { id: target.id })).links.in, [source.id], 'la propuesta no es un enlace entrante más');

  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Se reemplaza por la circular nueva.' });
  assert.deepEqual(result.enlaces_rotos, [source.id]);
  const resolution = (await fx.service.get(dev, { id: proposal.id, section: 'Resolución' })) as { section?: string };
  assert.match(String(resolution.section), new RegExp(`Enlaces que quedaron rotos: \`${source.id}\`\\.$`));
  await assert.rejects(fx.service.get(dev, { id: target.id }), { code: 'NOT_FOUND' });
  const report = await fx.service.auditVault(ADMIN);
  assert.ok(
    report.enlaces_rotos.some((item) => item.id === source.id),
    JSON.stringify(report.enlaces_rotos),
  );
});

test('archivar es una propuesta: cambiar estado hacia o desde archivado u obsoleto sin ella es sensible, y la entrada archivada sale de las lecturas', async () => {
  const note = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Procedimiento de cierre anual anterior' });
  const archive = { op: 'set_field' as const, campo: 'estado', valor: 'archivado' };
  await assert.rejects(fx.service.update(dev, { id: note.id, expected_version: note.version, operaciones: [archive] }), {
    code: 'SENSITIVE_CHANGE',
    suggestion: 'proponer_archivar',
  });
  await assert.rejects(fx.service.update(dev, { id: note.id, expected_version: note.version, operaciones: [{ ...archive, valor: 'obsoleto' }] }), {
    code: 'SENSITIVE_CHANGE',
    suggestion: 'proponer_retirar',
  });
  const draft = await fx.service.update(dev, { id: note.id, expected_version: note.version, operaciones: [{ ...archive, valor: 'borrador' }] });
  assert.equal(draft.sin_cambios, false, 'los demás estados siguen libres');

  const proposal = await fx.service.propose(dev, { id: note.id, tipo_cambio: 'archivar', expected_version: draft.version, motivo: 'Ya no se usa.' });
  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Retirada.' });
  const after = await fx.service.get(dev, { id: note.id });
  assert.deepEqual([after.frontmatter['estado'], after.frontmatter['actualizado_por'], result.entrada], ['archivado', '[[USR-rev1]]', note.id]);
  assert.equal(await lastOperation(note.id), 'aprobar-archivar');
  const current = await fx.service.list(dev, { tipo: ['conocimiento'], limit: 100 });
  assert.ok(!current.entries.some((entry) => entry.id === note.id), 'fuera de las listas por omisión');
  const all = await fx.service.list(dev, { tipo: ['conocimiento'], incluir_inactivas: true, limit: 100 });
  assert.ok(
    all.entries.some((entry) => entry.id === note.id),
    'sigue en el vault',
  );

  await assert.rejects(fx.service.update(dev, { id: note.id, expected_version: after.version, operaciones: [{ ...archive, valor: 'vigente' }] }), {
    code: 'SENSITIVE_CHANGE',
    suggestion: 'proponer_reactivar',
  });
  await assert.rejects(fx.service.propose(dev, { id: note.id, tipo_cambio: 'archivar', expected_version: after.version, motivo: 'Otra vez.' }), {
    code: 'INVALID_ARGUMENT',
    message: 'La entrada ya está archivada',
  });
  // Retiring is reversible: the administrator brings back the version before the archive.
  const restored = await fx.service.restore(ADMIN, { id: note.id, commit: String(draft.commit), expected_version: after.version, motivo: 'Vuelve a usarse.' });
  assert.equal((await fx.service.get(dev, { id: note.id })).frontmatter['estado'], 'borrador');
  assert.ok(restored.commit);
});

test('«otro» ya no se propone; una propuesta «otro» de antes se lee y, al aprobarla, no toca ninguna nota', async () => {
  await assert.rejects(fx.service.propose(dev, { project: 'ERP', tipo_cambio: 'otro', motivo: 'Unificar el nombre de los módulos contables.' }), {
    code: 'INVALID_ARGUMENT',
    message: /ya no se crean/,
  });
  // One made before SC-2026-022: a proposal of another kind turned into «otro» by hand, as the old ones are.
  const note = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Nombres de los módulos contables' });
  const made = await fx.service.propose(dev, {
    id: note.id,
    tipo_cambio: 'archivar',
    expected_version: note.version,
    motivo: 'Unificar el nombre de los módulos contables.',
  });
  const file = path.join(fx.config.vaultDir, ...made.ruta.split('/'));
  const old = (await readFile(file, 'utf8')).replace('tipo_cambio: archivar', 'tipo_cambio: otro').replace(/^(entrada|version_base|huella_base): .*\n/gm, '');
  await writeFile(file, old);
  await fx.service.syncManualChanges();
  const read = await fx.service.get(dev, { id: made.id });
  assert.equal(read.frontmatter['tipo_cambio'], 'otro', 'se sigue leyendo');

  const result = await fx.service.review(reviewer, { id: made.id, decision: 'aprobar', comentario: 'Se hará en la próxima revisión del índice.' });
  assert.equal(result.estado, 'aprobada');
  assert.equal(result.entrada, undefined);
  assert.deepEqual(await filesOf(result.commit), [made.ruta]);
  assert.equal(await lastOperation(made.id), 'aprobar-otro');
  assert.equal((await fx.service.get(dev, { id: note.id })).frontmatter['estado'], 'vigente', 'la entrada no cambió');
});

test('restringir y cambiar campos se proponen y se aplican al aprobarlos, cada uno en un commit; lo que no es sensible no se propone', async () => {
  const note = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Usuarios del ambiente de calidad' });
  const related = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Ambientes de prueba de cobranzas' });
  const tags = { op: 'set_field' as const, campo: 'tags', valor: ['calidad'] };
  await assert.rejects(
    fx.service.propose(dev, { id: note.id, tipo_cambio: 'cambiar_campos', operaciones: [tags], motivo: 'Etiquetar la nota.' }),
    { code: 'INVALID_ARGUMENT', suggestion: 'editar_directamente' },
    'una nota interna se edita sin propuesta',
  );

  const restrict = await fx.service.propose(dev, {
    id: note.id,
    tipo_cambio: 'marcar_restringida',
    restringida: true,
    cumplimiento: ['datos_personales'],
    motivo: 'Lista personas con su cédula.',
  });
  const restricted = await fx.service.review(reviewer, { id: restrict.id, decision: 'aprobar', comentario: 'Correcto.' });
  let after = await fx.service.get(dev, { id: note.id });
  assert.deepEqual([after.frontmatter['confidencialidad'], after.frontmatter['datos_personales']], ['restringida', true]);
  assert.equal(after.frontmatter['verificacion'], 'pendiente', 'restringirla no cambia lo que afirma');
  assert.equal(await lastOperation(note.id), 'aprobar-marcar_restringida');
  assert.deepEqual(await filesOf(restricted.commit), [note.ruta, restrict.ruta].sort());
  await assert.rejects(
    fx.service.propose(dev, { id: note.id, tipo_cambio: 'marcar_restringida', restringida: true, cumplimiento: ['datos_personales'], motivo: 'Otra vez.' }),
    { code: 'INVALID_ARGUMENT', message: /no cambia nada/ },
  );

  // Restricted, every edit of its fields needs a proposal now, and the proposal applies them.
  await assert.rejects(fx.service.update(dev, { id: note.id, expected_version: after.version, operaciones: [tags] }), { code: 'SENSITIVE_CHANGE' });
  // Lowering the restriction or a flag is not an edit of fields: only a proposal to lift it does it (SC-2026-041).
  for (const operation of [
    { op: 'set_field' as const, campo: 'confidencialidad', valor: 'interna' },
    { op: 'set_field' as const, campo: 'datos_personales', valor: false },
  ]) {
    await assert.rejects(fx.service.update(dev, { id: note.id, expected_version: after.version, operaciones: [operation] }), {
      code: 'SENSITIVE_CHANGE',
      suggestion: 'proponer_restringir',
    });
    await assert.rejects(
      fx.service.propose(dev, { id: note.id, tipo_cambio: 'cambiar_campos', operaciones: [tags, operation], motivo: 'Bajarla por campos.' }),
      { code: 'SENSITIVE_CHANGE', suggestion: 'proponer_restringir' },
      'una propuesta de campos no la lleva',
    );
  }
  const unchanged = await fx.service.get(dev, { id: note.id });
  assert.equal(unchanged.version, after.version, 'la nota no cambió');
  assert.deepEqual([unchanged.frontmatter['confidencialidad'], unchanged.frontmatter['datos_personales']], ['restringida', true]);
  // Restoring the version from before the restriction brings back its content, not a lower restriction (SC-2026-041, M4).
  const restored = await fx.service.restore(ADMIN, {
    id: note.id,
    commit: note.commit!,
    expected_version: unchanged.version,
    motivo: 'Volver a la primera versión.',
  });
  assert.match(restored.commit ?? '', /^[0-9a-f]{40}$/);
  const back = await fx.service.get(dev, { id: note.id });
  assert.deepEqual([back.frontmatter['confidencialidad'], back.frontmatter['datos_personales']], ['restringida', true], 'la restricción de hoy queda');
  await assert.rejects(
    fx.service.propose(dev, {
      id: note.id,
      tipo_cambio: 'cambiar_campos',
      operaciones: [{ op: 'set_field', campo: 'estado', valor: 'obsoleto' }],
      motivo: 'Retirarla.',
    }),
    { code: 'SENSITIVE_CHANGE', suggestion: 'proponer_retirar' },
    'retirar tiene su propia propuesta',
  );
  const fields = await fx.service.propose(dev, {
    id: note.id,
    tipo_cambio: 'cambiar_campos',
    operaciones: [tags, { op: 'add_relation', campo: 'relacionados', destino_id: related.id }],
    motivo: 'Etiquetarla y enlazar los ambientes.',
  });
  const proposalBody = (await fx.service.get(reviewer, { id: fields.id })).body;
  assert.match(String(proposalBody), /- tags: calidad/, 'quien revisa lee los cambios');
  assert.ok(!(await fx.service.get(dev, { id: related.id })).links.in.includes(fields.id), 'la propuesta nombra la entrada en código, sin enlazarla');
  const applied = await fx.service.review(reviewer, { id: fields.id, decision: 'aprobar', comentario: 'De acuerdo.' });
  after = await fx.service.get(dev, { id: note.id });
  assert.deepEqual(after.frontmatter['tags'], ['calidad']);
  assert.equal((after.frontmatter['relacionados'] as string[]).length, 1);
  assert.match(String((after.frontmatter['relacionados'] as string[])[0]), new RegExp(related.id));
  assert.equal(after.frontmatter['actualizado_por'], '[[USR-rev1]]');
  assert.equal(await lastOperation(note.id), 'aprobar-cambiar_campos');
  assert.deepEqual(await filesOf(applied.commit), [note.ruta, fields.ruta].sort());

  const lift = await fx.service.propose(dev, {
    id: note.id,
    tipo_cambio: 'marcar_restringida',
    restringida: false,
    cumplimiento: [],
    motivo: 'Se quitaron las cédulas.',
  });
  await fx.service.review(reviewer, { id: lift.id, decision: 'aprobar', comentario: 'Verificado.' });
  after = await fx.service.get(dev, { id: note.id });
  assert.deepEqual([after.frontmatter['confidencialidad'], after.frontmatter['datos_personales']], ['interna', undefined]);
});

test('retirar con su reemplazo deja las dos notas enlazadas: la búsqueda no la devuelve y leerla dice cuál la reemplaza; reactivarla lo deshace', async () => {
  const old = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Retenciones en la fuente del 2025',
    secciones: { Descripción: 'Tabla zafiro de porcentajes vigente hasta diciembre.' },
  });
  const replacement = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Retenciones en la fuente del 2026',
    secciones: { Descripción: 'Tabla de porcentajes desde enero.' },
  });
  await assert.rejects(fx.service.propose(dev, { id: old.id, tipo_cambio: 'retirar', reemplazada_por: old.id, motivo: 'Mal.' }), {
    code: 'INVALID_ARGUMENT',
    message: /a sí misma/,
  });
  assert.equal((await fx.service.search(dev, { query: 'zafiro', limit: 5 })).results[0]?.id, old.id);

  const retire = await fx.service.propose(dev, {
    id: old.id,
    tipo_cambio: 'retirar',
    reemplazada_por: replacement.id,
    motivo: 'Cambió la tabla de porcentajes.',
  });
  const retired = await fx.service.review(reviewer, { id: retire.id, decision: 'aprobar', comentario: 'Correcto.' });
  assert.deepEqual(await filesOf(retired.commit), [old.ruta, replacement.ruta, retire.ruta].sort(), 'las dos notas y la propuesta, en un commit');
  assert.equal(await lastOperation(old.id), 'aprobar-retirar');

  const read = await fx.service.get(dev, { id: old.id });
  assert.equal(read.frontmatter['estado'], 'obsoleto');
  assert.match(String(read.frontmatter['reemplazada_por']), new RegExp(replacement.id));
  assert.equal(read.reemplazada_por, replacement.id);
  assert.match(String(read.aviso), new RegExp(`la reemplaza ${replacement.id}`));
  const newer = await fx.service.get(dev, { id: replacement.id });
  assert.match(String((newer.frontmatter['reemplaza'] as string[])[0]), new RegExp(old.id));
  assert.equal(newer.frontmatter['actualizado_por'], '[[USR-dev1]]', 'quien aprobó sigue libre de verificar el reemplazo');
  assert.ok(!(await fx.service.search(dev, { query: 'zafiro', limit: 5 })).results.some((hit) => hit.id === old.id), 'la búsqueda no la devuelve');

  await assert.rejects(fx.service.propose(dev, { id: old.id, tipo_cambio: 'retirar', motivo: 'Otra vez.' }), {
    code: 'INVALID_ARGUMENT',
    message: /fuera de la lectura/,
  });
  const other = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Retenciones del impuesto a la renta' });
  await assert.rejects(fx.service.propose(dev, { id: other.id, tipo_cambio: 'retirar', reemplazada_por: old.id, motivo: 'La reemplaza la vieja.' }), {
    code: 'INVALID_ARGUMENT',
    message: /también está fuera/,
  });
  await assert.rejects(
    fx.service.update(dev, { id: replacement.id, expected_version: newer.version, operaciones: [{ op: 'set_field', campo: 'reemplazada_por', valor: null }] }),
    {
      code: 'INVALID_ARGUMENT',
    },
  );

  const reactivate = await fx.service.propose(dev, { id: old.id, tipo_cambio: 'reactivar', motivo: 'La tabla nueva se postergó.' });
  const back = await fx.service.review(reviewer, { id: reactivate.id, decision: 'aprobar', comentario: 'Correcto.' });
  assert.deepEqual(await filesOf(back.commit), [old.ruta, replacement.ruta, reactivate.ruta].sort());
  const current = await fx.service.get(dev, { id: old.id });
  assert.deepEqual([current.frontmatter['estado'], current.frontmatter['reemplazada_por'], current.aviso], ['vigente', undefined, undefined]);
  assert.equal((await fx.service.get(dev, { id: replacement.id })).frontmatter['reemplaza'], undefined, 'el reemplazo deja de nombrarla');
  await assert.rejects(fx.service.propose(dev, { id: old.id, tipo_cambio: 'reactivar', motivo: 'Otra vez.' }), {
    code: 'INVALID_ARGUMENT',
    message: /no está retirada/,
  });
});

test('crear contenido sensible no se publica: se propone, y al aprobarla otra persona la entrada nace a nombre de quien la pidió', async () => {
  const draft = {
    project: 'ERP',
    tipo: 'conocimiento' as const,
    titulo: 'Cuentas de prueba del gateway de pagos',
    campos: { confidencialidad: 'restringida', subtipo: 'configuracion' },
    secciones: { Descripción: 'Las cuentas de prueba se piden a tesorería; nunca se escriben aquí.' },
  };
  await assert.rejects(fx.service.create(dev, draft), { code: 'SENSITIVE_CHANGE', suggestion: 'proponer_crear' });

  const { project, ...nueva_entrada } = draft;
  const agent = actor('dev1', 'contribuidor', 'all', true);
  const proposal = await fx.service.propose(agent, {
    project,
    tipo_cambio: 'crear',
    nueva_entrada,
    motivo: 'Documentar dónde se piden las cuentas de prueba.',
  });
  const stored = await fx.service.get(dev, { id: proposal.id });
  assert.deepEqual(
    [stored.frontmatter['tipo_entrada'], stored.frontmatter['origen_propuesto'], stored.frontmatter['titulo_propuesto'], stored.frontmatter['entrada']],
    ['conocimiento', 'ia', draft.titulo, undefined],
  );
  const knowledge = await fx.service.list(dev, { tipo: ['conocimiento'], limit: 100 });
  assert.ok(!knowledge.entries.some((entry) => entry.titulo === draft.titulo), 'nada se creó al proponer');

  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Correcto: solo dice dónde pedirlas.' });
  const created = await fx.service.get(dev, { id: String(result.entrada) });
  assert.match(created.id, /^CON-ERP-/);
  assert.deepEqual(
    ['creado_por', 'actualizado_por', 'origen', 'confidencialidad', 'verificacion', 'subtipo'].map((field) => created.frontmatter[field]),
    ['[[USR-dev1]]', '[[USR-rev1]]', 'ia', 'restringida', 'pendiente', 'configuracion'],
  );
  assert.match(String(created.body), /nunca se escriben aquí/);
  assert.equal((await fx.service.get(dev, { id: proposal.id })).frontmatter['entrada'], created.id, 'la propuesta dice qué entrada creó');
  assert.equal(await lastOperation(created.id), 'aprobar-crear');
  assert.deepEqual(await filesOf(result.commit), [created.ruta, proposal.ruta].sort(), 'la nota nueva y la propuesta, en un mismo commit');
});

test('una propuesta de crear un fix resuelto exige su evidencia al proponerla, y la entrada aprobada la conserva', async () => {
  const gateway = await fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Pasarela de pagos', campos: { codigo_modulo: 'PGW' } });
  const nueva_entrada = {
    repositorio: 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git',
    tipo: 'fix' as const,
    titulo: 'Tarjeta cobrada dos veces al reintentar el pago',
    estado: 'resuelto',
    afecta: [gateway.id],
    campos: { confidencialidad: 'restringida', rama: 'master', commits: ['abc1234'] },
    secciones: { Problema: 'El reintento del pago volvía a cobrar la tarjeta.' },
  };
  await assert.rejects(
    fx.service.propose(dev, {
      project: 'ERP',
      tipo_cambio: 'crear',
      nueva_entrada: { ...nueva_entrada, campos: { confidencialidad: 'restringida' } },
      motivo: 'Sin evidencia.',
    }),
    { code: 'VALIDATION_FAILED', suggestion: 'declarar_evidencia' },
  );
  const proposal = await fx.service.propose(dev, { project: 'ERP', tipo_cambio: 'crear', nueva_entrada, motivo: 'Toca datos de pago.' });
  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Con su commit.' });
  const created = await fx.service.get(dev, { id: String(result.entrada) });
  assert.deepEqual(
    ['repositorio', 'rama', 'commits', 'estado_cambio'].map((field) => created.frontmatter[field]),
    [nueva_entrada.repositorio, 'master', ['abc1234'], 'resuelto'],
  );
  assert.ok(created.frontmatter['fecha_resolucion'], 'la fecha de resolución la pone el servidor al aprobar');
});

test('una propuesta de crear se rechaza al proponerla si la entrada no es sensible, lleva id, le falta el proyecto o trae secretos', async () => {
  const plain = { tipo: 'conocimiento' as const, titulo: 'Convención de nombres de ramas', secciones: { Descripción: 'feature/, fix/ y release/.' } };
  await assert.rejects(fx.service.propose(dev, { project: 'ERP', tipo_cambio: 'crear', nueva_entrada: plain, motivo: 'Dejar escrita la convención.' }), {
    code: 'INVALID_ARGUMENT',
    suggestion: 'crear_directamente',
  });
  const sensitive = { ...plain, campos: { datos_pago: true } };
  await assert.rejects(
    fx.service.propose(dev, { id: 'PRY-ERP', project: 'ERP', tipo_cambio: 'crear', nueva_entrada: sensitive, motivo: 'Con id de otra entrada.' }),
    { code: 'INVALID_ARGUMENT' },
  );
  await assert.rejects(fx.service.propose(dev, { tipo_cambio: 'crear', nueva_entrada: sensitive, motivo: 'Sin proyecto.' }), { code: 'INVALID_ARGUMENT' });
  await assert.rejects(fx.service.propose(dev, { project: 'ERP', tipo_cambio: 'crear', motivo: 'Sin la entrada.' }), { code: 'INVALID_ARGUMENT' });
  const leaky = { ...sensitive, secciones: { Descripción: 'Entrar con password=SuperSecreta123 al ambiente de pruebas.' } };
  await assert.rejects(fx.service.propose(dev, { project: 'ERP', tipo_cambio: 'crear', nueva_entrada: leaky, motivo: 'Con un secreto.' }), {
    code: 'SECRET_DETECTED',
  });
  assert.deepEqual(await fx.git.changedPaths(), []);
});

test('rechazar deja la entrada como estaba, registra la resolución y no se puede resolver otra vez', async () => {
  const note = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Redondeo de impuestos en facturas',
    secciones: { Descripción: 'El impuesto se redondea por línea, no por total.' },
  });
  const proposal = await fx.service.propose(dev, { id: note.id, tipo_cambio: 'eliminar', expected_version: note.version, motivo: 'Parece duplicada.' });
  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'rechazar', comentario: 'No es duplicada: cubre el redondeo por línea.' });
  assert.equal(result.estado, 'rechazada');
  assert.equal((await fx.service.get(dev, { id: note.id })).version, note.version);

  const resolved = await fx.service.get(dev, { id: proposal.id });
  assert.equal(resolved.frontmatter['estado_propuesta'], 'rechazada');
  assert.equal(resolved.frontmatter['revisado_por'], '[[USR-rev1]]');
  const resolution = (await fx.service.get(dev, { id: proposal.id, section: 'Resolución' })) as { section?: string };
  assert.match(String(resolution.section), /^\*\*Rechazada\*\* por \[\[USR-rev1\]\][\s\S]*cubre el redondeo por línea\.$/);
  assert.equal(await lastOperation(proposal.id), 'rechazar');

  await assert.rejects(fx.service.review(actor('rev2', 'revisor'), { id: proposal.id, decision: 'aprobar', comentario: 'Igual la borro.' }), {
    code: 'INVALID_ARGUMENT',
    message: 'La propuesta ya fue resuelta',
  });
});

test('un agente que actúa por un revisor no aprueba ni rechaza: la propuesta sigue pendiente y nada se escribe', async () => {
  const note = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Reintentos del servicio de correo',
    secciones: { Descripción: 'Tres reintentos con espera exponencial.' },
  });
  const proposal = await fx.service.propose(dev, { id: note.id, tipo_cambio: 'eliminar', expected_version: note.version, motivo: 'Ya no aplica.' });
  const head = await fx.git.head();
  await assert.rejects(fx.service.review(actor('rev1', 'revisor', 'all', true), { id: proposal.id, decision: 'aprobar', comentario: 'Aprobada.' }), {
    code: 'FORBIDDEN',
    suggestion: 'revisar_como_persona',
  });
  await assert.rejects(
    fx.service.review(actor('jefa', 'admin', 'all', true), { id: proposal.id, decision: 'rechazar', comentario: 'Rechazada.' }),
    { code: 'FORBIDDEN' },
    'tampoco el agente de un administrador',
  );
  assert.equal((await fx.service.get(dev, { id: proposal.id })).frontmatter['estado_propuesta'], 'pendiente');
  assert.equal(await fx.git.head(), head);
  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'rechazar', comentario: 'Sigue vigente.' });
  assert.equal(result.estado, 'rechazada', 'la misma persona, sin agente, sí revisa');
});

test('si la entrada cambió después de la propuesta, aprobarla da VERSION_CONFLICT y no escribe nada', async () => {
  const note = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Numeración de comprobantes electrónicos',
    secciones: { Descripción: 'Secuencial por establecimiento.' },
  });
  const proposal = await fx.service.propose(dev, {
    id: note.id,
    tipo_cambio: 'reemplazar_cuerpo',
    expected_version: note.version,
    contenido_propuesto: '# Numeración de comprobantes electrónicos\n\n## Descripción\n\nSecuencial único para toda la empresa.',
    motivo: 'Se unificó la numeración.',
  });
  // Someone else edits it: who edited it last changes too, and the difference still names only what it claims.
  await fx.service.update(actor('dev3', 'contribuidor'), {
    id: note.id,
    expected_version: note.version,
    operaciones: [{ op: 'append_section', seccion: 'Descripción', contenido: 'También por punto de emisión.' }],
  });
  const head = await fx.git.head();

  const conflict = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Correcto.' }).catch((error: unknown) => error);
  assert.deepEqual(
    [(conflict as KbError).code, (conflict as KbError).suggestion, ((conflict as KbError).details as { diferencia: unknown }).diferencia],
    ['VERSION_CONFLICT', 'actualizar_propuesta', { campos: [], cuerpo: true }],
    'dice qué cambió y que se actualice',
  );
  assert.equal(await fx.git.head(), head);
  assert.deepEqual(await fx.git.changedPaths(), []);
  const shown = await fx.service.getProposal(reviewer, { id: proposal.id });
  assert.equal(shown.frontmatter['estado_propuesta'], 'pendiente');
  assert.deepEqual([shown.vigencia?.al_dia, shown.vigencia?.diferencia], [false, { campos: [], cuerpo: true }], 'el panel lo sabe antes de aprobar');

  // Instead of rejecting it, its author or a reviewer updates it over the current version; someone else may not.
  await assert.rejects(fx.service.refreshProposal(actor('dev2', 'contribuidor'), { id: proposal.id }), { code: 'FORBIDDEN' });
  const refreshed = await fx.service.refreshProposal(dev, { id: proposal.id });
  assert.ok(refreshed.commit);
  assert.equal(await lastOperation(proposal.id), 'actualizar-propuesta');
  assert.equal((await fx.service.refreshProposal(reviewer, { id: proposal.id })).sin_cambios, true, 'ya estaba al día');
  assert.equal((await fx.service.getProposal(reviewer, { id: proposal.id })).vigencia?.al_dia, true);
  const approved = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Correcto, sobre la versión actual.' });
  assert.equal(approved.estado, 'aprobada');
  assert.match(String((await fx.service.get(dev, { id: note.id })).body), /Secuencial único para toda la empresa/);
});

test('verificar una entrada después de proponer un cambio no invalida la propuesta: se aprueba sin conflicto', async () => {
  const note = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Redondeo del IVA por línea' });
  const proposal = await fx.service.propose(dev, {
    id: note.id,
    tipo_cambio: 'renombrar',
    nuevo_titulo: 'Redondeo del IVA por línea de factura',
    expected_version: note.version,
    motivo: 'Precisar dónde se redondea.',
  });
  // Whoever verifies it knows a change on it is pending, and the list of proposals says how far each entry is verified.
  const row = (await fx.service.verificationQueue(reviewer, { clase: 'conocimiento', limit: 200 })).results.find((one) => one.id === note.id);
  assert.equal(row?.propuesta_pendiente, proposal.id, 'la cola nombra la propuesta pendiente');
  const verifier = actor('rev2', 'revisor');
  const verified = await fx.service.update(verifier, {
    id: note.id,
    expected_version: note.version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Comprobado con una factura de tres líneas.' }],
  });
  assert.notEqual(verified.version, note.version, 'la versión cambió con el veredicto');
  assert.equal((await fx.service.getProposal(reviewer, { id: proposal.id })).vigencia?.al_dia, true);
  // Another pending proposal, on another entry, stays out of the list of this one.
  const elsewhere = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Redondeo del IVA por documento' });
  await fx.service.propose(dev, { id: elsewhere.id, tipo_cambio: 'archivar', motivo: 'Otra propuesta pendiente.' });
  const onEntry = await fx.service.listProposals(reviewer, { estado: 'pendiente', entrada: note.id, limit: 10 });
  assert.deepEqual(
    onEntry.propuestas.map((one) => [one.id, one.verificacion_entrada]),
    [[proposal.id, 'verificado']],
    'solo las de esa entrada, con su verificación',
  );
  // The days a pending one has been waiting, since it was made (SC-2026-050): three days later, three more.
  const made = String((await fx.service.get(dev, { id: proposal.id })).frontmatter['creado']).slice(0, 10);
  const later = new Date(Date.now() + 3 * 86_400_000);
  const waited = Math.floor((later.getTime() - Date.parse(`${made}T00:00:00Z`)) / 86_400_000);
  const afterThreeDays = await (await openService(fx, { now: () => later })).listProposals(reviewer, { estado: 'pendiente', entrada: note.id, limit: 10 });
  assert.equal(afterThreeDays.propuestas[0]?.dias_en_espera, waited);
  assert.equal(waited - (onEntry.propuestas[0]?.dias_en_espera ?? Number.NaN), 3, 'cuenta desde que se hizo');

  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Correcto.' });
  assert.equal(result.estado, 'aprobada');
  const decided = await fx.service.listProposals(reviewer, { estado: 'aprobada', entrada: note.id, limit: 10 });
  assert.deepEqual(
    decided.propuestas.map((one) => [one.id, 'dias_en_espera' in one]),
    [[proposal.id, false]],
    'una decidida ya no espera',
  );
  const after = await fx.service.get(dev, { id: note.id });
  assert.equal(after.frontmatter['titulo'], 'Redondeo del IVA por línea de factura');
  assert.equal(after.frontmatter['verificacion'], 'pendiente', 'un título nuevo vuelve a la cola, como siempre');
});

test('una propuesta de una persona queda con origen humano; la de un agente, ia', async () => {
  const agent = actor('dev1', 'contribuidor', 'all', true);
  const note = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Nombres de las vistas de cobranza' });
  const byPerson = await fx.service.propose(dev, { id: note.id, tipo_cambio: 'archivar', motivo: 'Archivar desde el panel.' });
  const byAgent = await fx.service.propose(agent, { id: note.id, tipo_cambio: 'archivar', motivo: 'Archivar desde Claude Code.' });
  assert.equal((await fx.service.get(dev, { id: byPerson.id })).frontmatter['origen'], 'humano');
  assert.equal((await fx.service.get(dev, { id: byAgent.id })).frontmatter['origen'], 'ia');
});

test('«Mis propuestas» y «Devueltas a usted» (SC-2026-026): cada uno ve lo que propuso, con su resolución, y lo que le devolvieron, con su motivo; a otro no le aparece nada', async () => {
  const author = actor('autora3', 'contribuidor');
  const other = actor('otro3', 'contribuidor');
  const note = await fx.service.create(author, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Retención de anticipos en divisas extranjeras',
    secciones: { Descripción: 'Los anticipos en dólares retienen el impuesto al convertirse.' },
  });
  const proposal = await fx.service.propose(author, {
    id: note.id,
    tipo_cambio: 'renombrar',
    expected_version: note.version,
    nuevo_titulo: 'Retención de anticipos al convertir divisas',
    motivo: 'El título no dice cuándo se retiene.',
  });
  const pending = await fx.service.ownProposals(author);
  assert.deepEqual(
    pending.propuestas.map((one) => [one.id, one.estado_propuesta, one.resolucion]),
    [[proposal.id, 'pendiente', null]],
    'pendiente, sin resolución todavía',
  );
  await fx.service.review(reviewer, { id: proposal.id, decision: 'rechazar', comentario: 'La descripción ya dice cuándo se retiene.' });
  const resolved = (await fx.service.ownProposals(author)).propuestas[0];
  assert.equal(resolved?.estado_propuesta, 'rechazada');
  assert.match(String(resolved?.resolucion), /Rechazada.*rev1[\s\S]*La descripción ya dice cuándo/);
  assert.equal(resolved?.fecha_revision !== null, true);
  assert.deepEqual((await fx.service.ownProposals(other)).propuestas, [], 'a otro no le aparece');

  const { version } = await fx.service.get(ADMIN, { id: note.id });
  await fx.service.update(actor('revisora3', 'revisor'), {
    id: note.id,
    expected_version: version,
    operaciones: [{ op: 'set_verdict', veredicto: 'devuelta', nota: 'Falta la tasa que se aplica al convertir.' }],
  });
  assert.deepEqual(
    (await fx.service.returnedToMe(author)).devueltas.map((one) => [one.id, one.proyecto, one.motivo, one.devuelta_por]),
    [[note.id, 'ERP', 'Falta la tasa que se aplica al convertir.', 'revisora3']],
  );
  assert.deepEqual((await fx.service.returnedToMe(other)).devueltas, [], 'solo las de quien pregunta');
  assert.deepEqual((await fx.service.returnedToMe(actor('autora3', 'contribuidor', ['MV3']))).devueltas, [], 'solo de sus proyectos');
});

test('un proyecto o un módulo con contenido no se elimina: 409 NOT_EMPTY al proponerlo y al aprobarlo; vacío, sí (SC-2026-027)', async () => {
  await fx.service.createProject(ADMIN, { codigo: 'FIDU', nombre: 'Fiduciaria', descripcion: 'Fideicomisos y encargos', tecnologias: [], repositorios: [] });
  const full = await fx.service.create(ADMIN, {
    project: 'FIDU',
    tipo: 'modulo',
    titulo: 'Fideicomisos',
    campos: { codigo_modulo: 'FID' },
    secciones: { Descripción: 'Alta y seguimiento de fideicomisos.' },
  });
  await fx.service.create(ADMIN, {
    project: 'FIDU',
    tipo: 'conocimiento',
    titulo: 'Rendición de cuentas trimestral del fideicomiso',
    modulo: full.id,
    secciones: { Descripción: 'Se entrega al constituyente cada trimestre.' },
  });
  const version = async (id: string) => (await fx.service.get(ADMIN, { id })).version;

  const project = await fx.service.get(ADMIN, { id: 'PRY-FIDU' });
  assert.equal((project as { contiene?: number }).contiene, 2, 'la ficha dice cuánto tiene: el módulo y la entrada');
  await assert.rejects(
    fx.service.propose(ADMIN, { id: 'PRY-FIDU', tipo_cambio: 'eliminar', expected_version: project.version, motivo: 'Proyecto de prueba.' }),
    (error: KbError) => error.code === 'NOT_EMPTY' && /todavía tiene 2 entrada/.test(error.message) && error.suggestion === 'archivar_en_vez_de_eliminar',
  );
  await assert.rejects(
    fx.service.propose(ADMIN, { id: full.id, tipo_cambio: 'eliminar', expected_version: await version(full.id), motivo: 'Módulo de prueba.' }),
    { code: 'NOT_EMPTY' },
  );

  // Empty when proposed, with an entry by the time it is approved: still refused, and nothing is removed.
  const empty = await fx.service.create(ADMIN, {
    project: 'FIDU',
    tipo: 'modulo',
    titulo: 'Encargos fiduciarios',
    campos: { codigo_modulo: 'ENC' },
    secciones: { Descripción: 'Encargos de inversión.' },
  });
  assert.equal(((await fx.service.get(ADMIN, { id: empty.id })) as { contiene?: number }).contiene, 0);
  const removal = await fx.service.propose(ADMIN, { id: empty.id, tipo_cambio: 'eliminar', expected_version: empty.version, motivo: 'Se creó de más.' });
  await fx.service.create(ADMIN, {
    project: 'FIDU',
    tipo: 'conocimiento',
    titulo: 'Liquidación de un encargo fiduciario',
    modulo: empty.id,
    secciones: { Descripción: 'Se liquida al vencimiento del plazo.' },
  });
  await assert.rejects(fx.service.review(reviewer, { id: removal.id, decision: 'aprobar', comentario: 'De acuerdo.' }), { code: 'NOT_EMPTY' });
  assert.ok(await fx.service.get(ADMIN, { id: empty.id }), 'sigue ahí');

  // A module that holds nothing is removed as before.
  const spare = await fx.service.create(ADMIN, {
    project: 'FIDU',
    tipo: 'modulo',
    titulo: 'Garantías',
    campos: { codigo_modulo: 'GAR' },
    secciones: { Descripción: 'Fideicomisos de garantía.' },
  });
  const spareRemoval = await fx.service.propose(ADMIN, { id: spare.id, tipo_cambio: 'eliminar', expected_version: spare.version, motivo: 'Se creó de más.' });
  await fx.service.review(reviewer, { id: spareRemoval.id, decision: 'aprobar', comentario: 'De acuerdo.' });
  await assert.rejects(fx.service.get(ADMIN, { id: spare.id }), { code: 'NOT_FOUND' });
});
