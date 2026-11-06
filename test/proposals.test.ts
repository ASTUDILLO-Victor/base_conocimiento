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

async function filesOf(commit: string): Promise<string[]> {
  const { stdout } = await run('git', ['-c', 'core.quotepath=off', 'show', '--name-only', '--format=', commit], { cwd: fx.config.vaultDir, windowsHide: true });
  return stdout.split('\n').filter(Boolean).sort();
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
  await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Correcto.' });

  const after = await fx.service.get(dev, { id: option.id });
  assert.equal(after.frontmatter['modulo'], '[[MOD-ERP-BAN|Bancos]]');
  const underBanks = await fx.service.list(dev, { tipo: ['opcion'], modulo: banks.id, limit: 10 });
  assert.deepEqual(
    underBanks.entries.map((entry) => entry.id),
    [option.id],
  );
  const underCash = await fx.service.list(dev, { tipo: ['opcion'], modulo: cash.id, limit: 10 });
  assert.deepEqual(underCash.entries, []);
  assert.equal(await lastOperation(option.id), 'aprobar-mover');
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
