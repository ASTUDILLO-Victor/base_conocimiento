import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { actor, ADMIN, createFixture, type Fixture } from './helpers.ts';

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
    suggestion: 'proponer',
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

test('una propuesta "otro" sin entrada se resuelve sin tocar ninguna nota', async () => {
  const proposal = await fx.service.propose(dev, { project: 'ERP', tipo_cambio: 'otro', motivo: 'Unificar el nombre de los módulos contables.' });
  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Se hará en la próxima revisión del índice.' });
  assert.equal(result.estado, 'aprobada');
  assert.equal(result.entrada, undefined);
  assert.deepEqual(await filesOf(result.commit), [proposal.ruta]);
  assert.equal(await lastOperation(proposal.id), 'aprobar-otro');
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
  await fx.service.update(dev, {
    id: note.id,
    expected_version: note.version,
    operaciones: [{ op: 'append_section', seccion: 'Descripción', contenido: 'También por punto de emisión.' }],
  });
  const head = await fx.git.head();

  await assert.rejects(fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Correcto.' }), { code: 'VERSION_CONFLICT' });
  assert.equal(await fx.git.head(), head);
  assert.deepEqual(await fx.git.changedPaths(), []);
  assert.equal((await fx.service.get(dev, { id: proposal.id })).frontmatter['estado_propuesta'], 'pendiente');

  // The reviewer can still close it, so the author makes a new one over the current version.
  const rejected = await fx.service.review(reviewer, { id: proposal.id, decision: 'rechazar', comentario: 'La nota cambió; hacer una propuesta nueva.' });
  assert.equal(rejected.estado, 'rechazada');
});

test('una propuesta de una persona queda con origen humano; la de un agente, ia', async () => {
  const agent = actor('dev1', 'contribuidor', 'all', true);
  const byPerson = await fx.service.propose(dev, { project: 'ERP', tipo_cambio: 'otro', motivo: 'Unificar los nombres desde el panel.' });
  const byAgent = await fx.service.propose(agent, { project: 'ERP', tipo_cambio: 'otro', motivo: 'Unificar los nombres desde Claude Code.' });
  assert.equal((await fx.service.get(dev, { id: byPerson.id })).frontmatter['origen'], 'humano');
  assert.equal((await fx.service.get(dev, { id: byAgent.id })).frontmatter['origen'], 'ia');
});
