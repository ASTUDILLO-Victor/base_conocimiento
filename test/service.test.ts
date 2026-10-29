import assert from 'node:assert/strict';
import { appendFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { KbError } from '../src/service/errors.ts';
import { KnowledgeService } from '../src/service/knowledge-service.ts';
import type { GitPort } from '../src/service/ports.ts';
import { VaultRepository } from '../src/vault/repository.ts';
import { KnowledgeIndex } from '../src/vault/search-index.ts';
import { actor, ADMIN, createFixture, type Fixture } from './helpers.ts';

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
    tipo: 'fix',
    titulo: 'Nota de crédito duplicada al rebotar la factura',
    afecta: [option.id],
    campos: { severidad: 'alta', incidencia: 'redmine #25424' },
    secciones: {
      Problema: 'Al rebotar una factura se emitían dos notas de crédito.',
      'Causa raíz': 'El reintento del servicio SOAP no era idempotente.',
      'Solución aplicada': 'Se valida si ya existe una nota de crédito para la factura antes de emitir.',
    },
  });
  assert.match(fix.id, /^FIX-ERP-\d{8}-[0-9A-Z]{4}$/);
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
    fx.service.create(dev2, { project: 'ERP', tipo: 'fix', titulo: 'Nota de crédito duplicada al rebotar factura', afecta: [ids['option']!] }),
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

test('borrar gran parte de una nota o verificarla sin ser revisor no está permitido', async () => {
  const note = await fx.service.create(dev1, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Cierre contable mensual bloquea la edición de asientos',
    campos: { subtipo: 'hallazgo' },
    secciones: { Descripción: longText },
  });
  ids['knowledge'] = note.id;
  await assert.rejects(
    fx.service.update(dev2, { id: note.id, expected_version: note.version, operaciones: [{ op: 'replace_section', seccion: 'Descripción', contenido: 'Resumen corto.' }] }),
    { code: 'SENSITIVE_CHANGE' },
  );
  await assert.rejects(
    fx.service.update(dev2, { id: note.id, expected_version: note.version, operaciones: [{ op: 'set_field', campo: 'verificacion', valor: 'verificado' }] }),
    { code: 'FORBIDDEN' },
  );
  const verified = await fx.service.update(reviewer1, { id: note.id, expected_version: note.version, operaciones: [{ op: 'set_field', campo: 'verificacion', valor: 'verificado' }] });
  const entry = await fx.service.get(reader, { id: note.id });
  assert.equal(entry.frontmatter['verificacion'], 'verificado');
  assert.equal(entry.frontmatter['verificado_por'], '[[USR-rev1]]');
  assert.equal(entry.version, verified.version);
});

test('una propuesta de eliminación no la aprueba su autor; otro revisor sí y se aplica', async () => {
  const entry = await fx.service.get(dev1, { id: ids['knowledge']! });
  const proposal = await fx.service.propose(reviewer1, { id: ids['knowledge']!, tipo_cambio: 'eliminar', expected_version: entry.version, motivo: 'Duplica la documentación del módulo contable.' });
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
  await assert.rejects(fx.service.get(outsider, { id: ids['fix']! }), { code: 'FORBIDDEN' });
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
  const restored = await fx.service.restore(ADMIN, { id: ids['fix']!, commit: original.sha, expected_version: current.version, motivo: 'Prueba de restauración' });
  const after = await fx.service.get(ADMIN, { id: ids['fix']!, section: 'Pruebas' });
  assert.equal((after as { section?: string }).section, '_Pendiente._');
  assert.notEqual(restored.commit, original.sha);
  await assert.rejects(fx.service.restore(dev1, { id: ids['fix']!, commit: original.sha, expected_version: restored.version, motivo: 'x' }), { code: 'FORBIDDEN' });
});

test('el origen lo decide el canal: un agente registra "ia"; una persona, "humano"', async () => {
  const agent = actor('agente1', 'contribuidor', 'all', true);
  const byAgent = await fx.service.create(agent, { project: 'ERP', tipo: 'conocimiento', titulo: 'Reintentos del servicio SOAP de facturación', origen: 'humano' });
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

/** A git port over the real one whose next commit can be made to fail, as a full disk or a hook would. */
function unreliableGit(real: GitPort): GitPort & { failNextCommit: boolean } {
  const port = {
    failNextCommit: false,
    isRepository: () => real.isRepository(),
    head: () => real.head(),
    changedPaths: () => real.changedPaths(),
    log: (options: Parameters<GitPort['log']>[0]) => real.log(options),
    show: (commit: string, file: string) => real.show(commit, file),
    diff: (from: string, to: string, file: string, maxBytes: number) => real.diff(from, to, file, maxBytes),
    isCommit: (ref: string) => real.isCommit(ref),
    commitPaths: async (...args: Parameters<GitPort['commitPaths']>) => {
      if (!port.failNextCommit) return real.commitPaths(...args);
      port.failNextCommit = false;
      throw Object.assign(new Error('git commit'), { stderr: 'fatal: sin espacio en disco (simulado)' });
    },
  };
  return port;
}

test('si el commit falla, el vault vuelve a su estado anterior y el error es WRITE_FAILED', async () => {
  const git = unreliableGit(fx.git);
  const service = new KnowledgeService({ config: fx.config, repo: new VaultRepository(fx.config.vaultDir), git, index: new KnowledgeIndex(), audit: fx.audit });
  await service.start();
  const head = await fx.git.head();
  const before = await service.get(dev1, { id: ids['fix']! });

  // An update over an existing note: the previous content comes back.
  git.failNextCommit = true;
  await assert.rejects(
    service.update(dev1, { id: ids['fix']!, expected_version: before.version, operaciones: [{ op: 'append_section', seccion: 'Pruebas', contenido: 'Este texto no debe quedar.' }] }),
    (error: unknown) => error instanceof KbError && error.code === 'WRITE_FAILED' && /simulado/.test(String((error.details as { causa?: string }).causa)),
  );
  assert.equal((await service.get(dev1, { id: ids['fix']! })).version, before.version);

  // A first write by a new author: the note and the profile written alongside it disappear.
  git.failNextCommit = true;
  await assert.rejects(service.create(actor('dev9', 'contribuidor'), { project: 'ERP', tipo: 'conocimiento', titulo: 'Nota que no debe persistir' }), { code: 'WRITE_FAILED' });
  await assert.rejects(service.get(dev1, { id: 'USR-dev9' }), { code: 'NOT_FOUND' });

  assert.equal(await fx.git.head(), head);
  assert.deepEqual(await fx.git.changedPaths(), []);
});
