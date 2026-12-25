import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { appendFile, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { KbError } from '../src/service/errors.ts';
import { KnowledgeIndex } from '../src/vault/search-index.ts';
import { actor, ADMIN, createFixture, openService, unreliableGit, type Fixture } from './helpers.ts';

let fx: Fixture;
const dev1 = actor('dev1', 'contribuidor');
const dev2 = actor('dev2', 'contribuidor');
const reader = actor('lector1', 'lector');
const reviewer1 = actor('rev1', 'revisor');
const reviewer2 = actor('rev2', 'revisor');
const ids: Record<string, string> = {};

const longText = Array.from({ length: 15 }, (_, i) => `Detalle ${i}: el proceso de cierre recalcula los saldos del período y bloquea la edición.`).join('\n');

before(async () => {
  fx = await createFixture();
});

after(async () => {
  await fx.cleanup();
});

test('un desarrollador documenta módulo, opción y fix; otro lo encuentra por texto y por repo', async () => {
  const module = await fx.service.create(dev1, {
    project: 'ERP',
    tipo: 'modulo',
    titulo: 'Facturación',
    campos: { codigo_modulo: 'fac' },
    secciones: { Descripción: 'Emisión de facturas y notas de crédito electrónicas.' },
  });
  assert.equal(module.id, 'MOD-ERP-FAC');
  const option = await fx.service.create(dev1, {
    project: 'ERP',
    tipo: 'opcion',
    titulo: 'Nota de crédito',
    modulo: module.id,
    secciones: { 'Descripción funcional': 'Anula total o parcialmente una factura emitida.' },
  });
  assert.equal(option.id, 'OPC-ERP-FAC-NOTA-DE-CREDITO');
  const fix = await fx.service.create(dev1, {
    project: 'ERP',
    repositorio: 'git@gitlab.viamatica.com:murano1/murano-v2/erp/muranov2_erp.git',
    tipo: 'fix',
    titulo: 'Nota de crédito duplicada al rebotar la factura',
    afecta: [option.id],
    estado: 'resuelto',
    campos: { severidad: 'alta', incidencia: 'redmine #25424', rama: 'master', commits: ['abc1234'] },
    secciones: {
      Problema: 'Al rebotar una factura se emitían dos notas de crédito.',
      'Causa raíz': 'El reintento del servicio SOAP no era idempotente.',
      'Solución aplicada': 'Se valida si ya existe una nota de crédito para la factura antes de emitir.',
    },
  });
  assert.match(fix.id, /^FIX-ERP-\d{8}-[0-9A-Z]{4}$/);
  assert.equal((await fx.service.get(dev1, { id: fix.id })).frontmatter['repositorio'], 'git@gitlab.viamatica.com:murano1/murano-v2/erp/muranov2_erp.git');
  ids['module'] = module.id;
  ids['option'] = option.id;
  ids['fix'] = fix.id;

  const found = await fx.service.search(dev2, { query: 'duplicada rebotar factura', limit: 5 });
  assert.equal(found.results[0]?.id, fix.id);
  assert.equal(found.results[0]?.verificacion, 'pendiente');

  const project = await fx.service.project(dev2, { project: 'git@gitlab.viamatica.com:murano1/murano-v2/erp/muranov2_erp.git' });
  assert.equal(project.ficha.id, 'PRY-ERP');
  assert.equal(project.modulos.length, 1);
  assert.equal(project.cambios_recientes[0]?.id, fix.id);

  const related = await fx.service.related(dev2, { id: option.id, depth: 1 });
  assert.ok(related.nodes.some((node) => node.id === fix.id));

  const history = await fx.service.history(dev2, { id: fix.id, limit: 5 });
  assert.equal(history.commits[0]?.author, 'dev1');
  assert.equal(history.commits[0]?.operation, 'crear');
});

test('un aporte casi idéntico se detecta como posible duplicado', async () => {
  await assert.rejects(
    fx.service.create(dev2, {
      project: 'ERP',
      tipo: 'fix',
      titulo: 'Nota de crédito duplicada al rebotar factura',
      afecta: [ids['option']!],
      estado: 'en-analisis',
    }),
    { code: 'POSSIBLE_DUPLICATE' },
  );
});

test('dos actualizaciones sobre la misma versión: la segunda recibe VERSION_CONFLICT y nada se pisa', async () => {
  const entry = await fx.service.get(dev1, { id: ids['fix']! });
  await fx.service.update(dev1, {
    id: ids['fix']!,
    expected_version: entry.version,
    operaciones: [{ op: 'append_section', seccion: 'Pruebas', contenido: 'Probado en QA con 30 facturas rebotadas.' }],
  });
  await assert.rejects(
    fx.service.update(dev2, {
      id: ids['fix']!,
      expected_version: entry.version,
      operaciones: [{ op: 'replace_section', seccion: 'Pruebas', contenido: 'Sin pruebas.' }],
    }),
    { code: 'VERSION_CONFLICT' },
  );
  const current = await fx.service.get(dev2, { id: ids['fix']!, section: 'Pruebas' });
  assert.equal((current as { section?: string }).section, 'Probado en QA con 30 facturas rebotadas.');
});

test('borrar gran parte de una nota, o verificarla sin ser revisor o siendo el agente de uno, no está permitido', async () => {
  const note = await fx.service.create(dev1, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Cierre contable mensual bloquea la edición de asientos',
    campos: { subtipo: 'hallazgo' },
    secciones: { Descripción: longText },
  });
  ids['knowledge'] = note.id;
  await assert.rejects(
    fx.service.update(dev2, {
      id: note.id,
      expected_version: note.version,
      operaciones: [{ op: 'replace_section', seccion: 'Descripción', contenido: 'Resumen corto.' }],
    }),
    { code: 'SENSITIVE_CHANGE' },
  );
  await assert.rejects(
    fx.service.update(dev2, {
      id: note.id,
      expected_version: note.version,
      operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Revisé el contenido contra el código y coincide.' }],
    }),
    { code: 'FORBIDDEN' },
  );
  await assert.rejects(
    fx.service.update(actor('rev1', 'revisor', 'all', true), {
      id: note.id,
      expected_version: note.version,
      operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Revisé el contenido contra el código y coincide.' }],
    }),
    { code: 'FORBIDDEN', suggestion: 'revisar_como_persona' },
    'el agente de un revisor tampoco verifica',
  );
  const verified = await fx.service.update(reviewer1, {
    id: note.id,
    expected_version: note.version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Revisé el contenido contra el código y coincide.' }],
  });
  const entry = await fx.service.get(reader, { id: note.id });
  assert.equal(entry.frontmatter['verificacion'], 'verificado');
  assert.equal(entry.frontmatter['verificado_por'], '[[USR-rev1]]');
  assert.equal(entry.version, verified.version);
});

test('una propuesta de eliminación no la aprueba su autor; otro revisor sí y se aplica', async () => {
  const entry = await fx.service.get(dev1, { id: ids['knowledge']! });
  const proposal = await fx.service.propose(reviewer1, {
    id: ids['knowledge']!,
    tipo_cambio: 'eliminar',
    expected_version: entry.version,
    motivo: 'Duplica la documentación del módulo contable.',
  });
  await assert.rejects(fx.service.review(reviewer1, { id: proposal.id, decision: 'aprobar', comentario: 'ok' }), { code: 'FORBIDDEN' });
  await assert.rejects(fx.service.review(dev1, { id: proposal.id, decision: 'aprobar', comentario: 'ok' }), { code: 'FORBIDDEN' });
  const result = await fx.service.review(reviewer2, { id: proposal.id, decision: 'aprobar', comentario: 'Confirmado con el equipo.' });
  assert.equal(result.estado, 'aprobada');
  await assert.rejects(fx.service.get(dev1, { id: ids['knowledge']! }), { code: 'NOT_FOUND' });
  const history = await fx.service.history(ADMIN, { project: 'ERP', limit: 3 });
  assert.equal(history.commits[0]?.operation, 'aprobar-eliminar');
});

test('lector sin escritura, proyecto ajeno invisible y secretos rechazados', async () => {
  await assert.rejects(fx.service.create(reader, { project: 'ERP', tipo: 'conocimiento', titulo: 'Intento de escritura' }), { code: 'FORBIDDEN' });
  const outsider = actor('externo', 'contribuidor', ['ASM']);
  // An entry of a project it does not have is, for it, one that does not exist (SC-2026-041).
  await assert.rejects(fx.service.get(outsider, { id: ids['fix']! }), { code: 'NOT_FOUND', message: `No existe la entrada ${ids['fix']}` });
  const visible = await fx.service.search(outsider, { query: 'nota de crédito', limit: 10 });
  assert.equal(visible.total, 0);

  const before = await fx.git.head();
  await assert.rejects(
    fx.service.create(dev1, {
      project: 'ERP',
      tipo: 'conocimiento',
      titulo: 'Conexión a la base de datos de pruebas',
      secciones: { Descripción: 'Usar mysql://root:Clave2026@10.0.0.5/erp para conectarse.' },
    }),
    { code: 'SECRET_DETECTED' },
  );
  assert.equal(await fx.git.head(), before);
});

test('las ediciones manuales del administrador quedan en el historial y en el índice', async () => {
  const project = await fx.service.get(ADMIN, { id: 'PRY-ERP' });
  await appendFile(path.join(fx.config.vaultDir, ...project.ruta.split('/')), '\nNota agregada a mano desde Obsidian en el servidor.\n', 'utf8');
  const changed = await fx.service.syncManualChanges();
  assert.deepEqual(changed, [project.ruta]);
  const history = await fx.service.history(ADMIN, { id: 'PRY-ERP', limit: 1 });
  assert.equal(history.commits[0]?.operation, 'manual');
  assert.equal(history.commits[0]?.author, 'Administrador KB');
  const found = await fx.service.search(ADMIN, { query: 'agregada a mano', limit: 3 });
  assert.equal(found.results[0]?.id, 'PRY-ERP');

  // A template edited in Obsidian is committed but never becomes an entry.
  await appendFile(path.join(fx.config.vaultDir, '_Sistema', 'Plantillas', 'modulo.md'), '\nAjuste de plantilla.\n', 'utf8');
  assert.deepEqual(await fx.service.syncManualChanges(), ['_Sistema/Plantillas/modulo.md']);
  await assert.rejects(fx.service.get(ADMIN, { id: 'MOD-COD' }), { code: 'NOT_FOUND' });
});

test('restaurar una versión anterior crea un commit nuevo con el contenido viejo', async () => {
  const history = await fx.service.history(ADMIN, { id: ids['fix']!, limit: 10 });
  const original = history.commits.at(-1)!;
  const current = await fx.service.get(ADMIN, { id: ids['fix']! });
  const restored = await fx.service.restore(ADMIN, {
    id: ids['fix']!,
    commit: original.sha,
    expected_version: current.version,
    motivo: 'Prueba de restauración',
  });
  const after = await fx.service.get(ADMIN, { id: ids['fix']!, section: 'Pruebas' });
  assert.equal((after as { section?: string }).section, '_Pendiente._');
  assert.notEqual(restored.commit, original.sha);
  await assert.rejects(fx.service.restore(dev1, { id: ids['fix']!, commit: original.sha, expected_version: restored.version, motivo: 'x' }), {
    code: 'FORBIDDEN',
  });
});

test('el origen lo decide el canal: un agente registra "ia"; una persona, "humano"', async () => {
  const agent = actor('agente1', 'contribuidor', 'all', true);
  const byAgent = await fx.service.create(agent, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Reintentos del servicio SOAP de facturación',
    origen: 'humano',
  });
  const byPerson = await fx.service.create(dev1, { project: 'ERP', tipo: 'conocimiento', titulo: 'Convención de nombres de tablas de auditoría' });
  assert.equal((await fx.service.get(dev1, { id: byAgent.id })).frontmatter['origen'], 'ia');
  assert.equal((await fx.service.get(dev1, { id: byPerson.id })).frontmatter['origen'], 'humano');
});

test('la auditoría del vault no reporta problemas y la cadena de auditoría es íntegra', async () => {
  const report = await fx.service.auditVault(ADMIN);
  assert.deepEqual(report.enlaces_rotos, []);
  assert.deepEqual(report.ids_duplicados, []);
  assert.deepEqual(report.metadatos, []);
  const chain = await fx.audit.verify();
  assert.ok(chain.ok);
  assert.ok(chain.records > 5);
});

test('si el commit falla, el vault vuelve a su estado anterior y el error es WRITE_FAILED', async () => {
  const git = unreliableGit(fx.git);
  const service = await openService(fx, { git });
  const head = await fx.git.head();
  const before = await service.get(dev1, { id: ids['fix']! });

  // An update over an existing note: the previous content comes back.
  git.failNextCommit = true;
  await assert.rejects(
    service.update(dev1, {
      id: ids['fix']!,
      expected_version: before.version,
      operaciones: [{ op: 'append_section', seccion: 'Pruebas', contenido: 'Este texto no debe quedar.' }],
    }),
    (error: unknown) => error instanceof KbError && error.code === 'WRITE_FAILED' && /simulado/.test(String((error.details as { causa?: string }).causa)),
  );
  assert.equal((await service.get(dev1, { id: ids['fix']! })).version, before.version);

  // A first write by a new author: the note and the profile written alongside it disappear.
  git.failNextCommit = true;
  await assert.rejects(service.create(actor('dev9', 'contribuidor'), { project: 'ERP', tipo: 'conocimiento', titulo: 'Nota que no debe persistir' }), {
    code: 'WRITE_FAILED',
  });
  await assert.rejects(service.get(dev1, { id: 'USR-dev9' }), { code: 'NOT_FOUND' });

  assert.equal(await fx.git.head(), head);
  assert.deepEqual(await fx.git.changedPaths(), []);
});

test('un merge a medias bloquea las escrituras, no las lecturas: el servidor arranca, lo informa, lo audita, y lo olvida cuando se resuelve', async () => {
  const fresh = await createFixture();
  const run = promisify(execFile);
  const git = (args: string[]) =>
    run('git', ['-c', 'user.name=Prueba', '-c', 'user.email=prueba@test.local', ...args], { cwd: fresh.config.vaultDir, windowsHide: true });
  const vaultLines = async () => {
    const dir = path.join(fresh.config.configDir, 'auditoria');
    const text = (await Promise.all((await readdir(dir)).sort().map((file) => readFile(path.join(dir, file), 'utf8')))).join('');
    return text
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line) as Record<string, unknown>)
      .filter((line) => line['tool'] === 'vault');
  };
  try {
    // The same file created on two branches: the merge stops with a conflict and leaves MERGE_HEAD behind.
    const note = path.join(fresh.config.vaultDir, '_Sistema', 'Notas.md');
    await git(['checkout', '-q', '-b', 'otra']);
    await writeFile(note, 'rama otra\n');
    await git(['add', '_Sistema/Notas.md']);
    await git(['commit', '-qm', 'nota en otra']);
    await git(['checkout', '-q', 'main']);
    await writeFile(note, 'rama main\n');
    await git(['add', '_Sistema/Notas.md']);
    await git(['commit', '-qm', 'nota en main']);
    await assert.rejects(git(['merge', 'otra']), 'el merge queda a medias');
    assert.equal((await fresh.git.check())?.code, 'merge');

    const service = await openService(fresh);
    assert.match(service.status().problemas[0] ?? '', /merge pendiente/);
    assert.deepEqual([service.probe().ok, service.probe().problemas], [false, ['vault_bloqueado']]);
    assert.equal((await service.get(ADMIN, { id: 'PRY-ERP' })).id, 'PRY-ERP', 'leer sigue funcionando');
    await assert.rejects(service.create(dev1, { project: 'ERP', tipo: 'conocimiento', titulo: 'Nota escrita durante el merge' }), {
      code: 'WRITE_FAILED',
      message: /El vault no admite escrituras: hay un merge pendiente/,
      suggestion: 'avisar_administrador',
    });
    const report = await service.vaultStatus(ADMIN);
    assert.equal(report.cambios_sin_commit, 0, 'el estado para el panel responde en vez de fallar');
    assert.match(report.problemas[0] ?? '', /merge pendiente/);
    const blocked = await vaultLines();
    assert.deepEqual([blocked.at(-1)?.['result'], blocked.at(-1)?.['code'], blocked.at(-1)?.['client']], ['error', 'VAULT_BLOQUEADO', 'scheduler']);

    await git(['merge', '--abort']);
    assert.deepEqual(await service.pendingManualChanges(), { paths: [], fingerprint: '' });
    assert.equal(service.probe().ok, true);
    assert.deepEqual(service.status().problemas, []);
    const freed = await vaultLines();
    assert.equal(freed.length, blocked.length + 1, 'la recuperación se audita una vez');
    assert.deepEqual([freed.at(-1)?.['result'], freed.at(-1)?.['code']], ['ok', undefined]);
    assert.deepEqual(await service.pendingManualChanges(), { paths: [], fingerprint: '' });
    assert.equal((await vaultLines()).length, freed.length, 'y no se repite mientras nada cambia');
    assert.ok((await service.create(dev1, { project: 'ERP', tipo: 'conocimiento', titulo: 'Nota escrita después del merge' })).commit);
  } finally {
    await fresh.cleanup();
  }
});

test('una escritura de varias notas reenlaza el índice una sola vez: crear un proyecto escribe su ficha y su índice (SC-2026-041)', async () => {
  const index = new KnowledgeIndex();
  const service = await openService(fx, { index });
  const before = index.stats.relinks;
  const files = (await service.createProject(ADMIN, {
    codigo: 'LOTE',
    nombre: 'lote',
    slug: 'lote',
    descripcion: 'Proyecto de la prueba del reenlace en lote',
    tecnologias: [],
    repositorios: ['https://gitlab.viamatica.com/murano1/lote/lote.git'],
  })) as unknown;
  assert.ok(files);
  assert.ok(index.get('PRY-LOTE') && index.get('IDX-LOTE'), 'las dos notas quedaron en el índice');
  assert.equal(index.stats.relinks - before, 1);
});

test('get_my_work: solo lo propio; con tres esperando a QA no frena y con cuatro sí; con el tope en 0 frena una sola; una devuelta frena; los motivos dicen qué hacer (SC-2026-045, criterio 2)', async () => {
  const mine = actor('autor045', 'contribuidor');
  const other = actor('otro045', 'contribuidor');
  const box = await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Caja 045', campos: { codigo_modulo: 'C45' } });
  const resolved = async (who: typeof mine, titulo: string) =>
    (
      await fx.service.create(who, {
        project: 'ERP',
        tipo: 'fix',
        titulo,
        estado: 'resuelto',
        repositorio: 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git',
        afecta: [box.id],
        campos: { rama: 'main', commits: ['abc1234'] },
        allow_similar: { distinta_porque: 'Otro caso de la prueba, distinto de los parecidos' },
        secciones: { Problema: `${titulo}, al cerrar el día.` },
      })
    ).id;
  const waiting: string[] = [];
  for (const titulo of ['El cierre 045 no sumaba', 'El cierre 045 repetía filas', 'El cierre 045 tardaba']) waiting.push(await resolved(mine, titulo));
  await resolved(other, 'El cierre 045 de otro');
  let work = await fx.service.myWork(mine);
  assert.deepEqual(work.esperando_qa.map((item) => item.id).sort(), [...waiting].sort(), 'solo lo suyo');
  assert.deepEqual([work.frenado, work.motivos, work.tope], [false, [], 3], 'tres esperando: sigue');
  assert.ok(work.esperando_qa.every((item) => item.proyecto === 'ERP' && /^\d{4}-\d{2}-\d{2}$/.test(item.desde) && item.dias >= 0));
  waiting.push(await resolved(mine, 'El cierre 045 perdía un turno'));
  work = await fx.service.myWork(mine);
  assert.equal(work.frenado, true, 'cuatro: frena');
  assert.match(work.motivos[0] ?? '', /4 cambios esperan a QA y el tope es 3 .*pida a QA que los verifique antes de empezar otro/);
  assert.equal((await fx.service.project(mine, { project: 'ERP' })).mi_trabajo.frenado, true, 'get_project lo resume para /kb:contexto');
  assert.equal((await fx.service.myWork(other)).frenado, false, 'el otro sigue');
  assert.equal((await fx.service.vaultStatus(ADMIN)).personas_frenadas, 1, 'Inicio cuenta a quien está frenado');

  const kept = fx.config.workflow.maxWaitingQa;
  fx.config.workflow.maxWaitingQa = 0;
  try {
    const one = await fx.service.myWork(other);
    assert.equal(one.frenado, true, 'con el tope en 0, uno solo frena');
    assert.match(one.motivos[0] ?? '', /espere su veredicto antes de empezar otro/);
  } finally {
    fx.config.workflow.maxWaitingQa = kept;
  }

  const first = await fx.service.get(reviewer1, { id: waiting[0]! });
  await fx.service.update(reviewer1, {
    id: waiting[0]!,
    expected_version: first.version,
    operaciones: [{ op: 'set_verdict', veredicto: 'devuelta', nota: 'Falta probar el cierre con dos turnos abiertos.' }],
  });
  work = await fx.service.myWork(mine);
  assert.deepEqual(
    work.devueltas.map((item) => [item.id, item.detalle]),
    [[waiting[0], 'Falta probar el cierre con dos turnos abiertos.']],
  );
  assert.equal(work.esperando_qa.length, 3, 'la devuelta ya no espera a QA');
  assert.equal(work.frenado, true);
  assert.match(work.motivos[0] ?? '', /QA le devolvió 1 cambio\(s\) .*corríjalos según la nota del revisor y vuelva a subirlos antes de empezar otro/);
});
