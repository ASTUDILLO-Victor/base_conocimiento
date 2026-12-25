import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';
import { MemoryAccounts } from './memory-accounts.ts';

/**
 * SC-2026-063: deleting an entry or lifting its restriction takes two approvals of two people; the second, with the
 * session confirmed with the second factor when the accounts are in the database. The rest keeps one.
 */

let fx: Fixture;
let service: KnowledgeService;
const dev = actor('dev1', 'contribuidor');
const r1 = actor('rev1', 'revisor');
const r2 = actor('rev2', 'revisor');
const OTHER = { distinta_porque: 'Otro caso de la prueba, distinto de los parecidos' };
let count = 0;

/** A piece of knowledge of dev1, to propose changes on. */
async function knowledge(): Promise<{ id: string; version: string }> {
  count++;
  const created = await service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: `El cierre del turno ${count} recalcula los saldos`,
    secciones: { Descripción: `El cierre del turno ${count} recalcula los saldos del día.` },
    allow_similar: OTHER,
  });
  return { id: created.id, version: (await service.get(dev, { id: created.id })).version };
}

async function proposeDeletion(): Promise<{ entry: string; proposal: string }> {
  const entry = await knowledge();
  const proposal = await service.propose(dev, {
    id: entry.id,
    tipo_cambio: 'eliminar',
    expected_version: entry.version,
    motivo: 'Ya no aplica a la versión actual.',
  });
  return { entry: entry.id, proposal: proposal.id };
}

const approve = (who: typeof r1, id: string) => service.review(who, { id, decision: 'aprobar', comentario: 'Revisado: corresponde.' });

before(async () => {
  fx = await createFixture();
  // The fixture approves everything once: these tests use the delicate changes of the defaults.
  fx.config.propuestas.delicadas = ['eliminar', 'quitar_restriccion'];
  // The accounts in the database: the second approval asks for the second factor in the panel.
  service = await openService(fx, { accounts: new MemoryAccounts(() => true) });
});

after(async () => {
  await fx.cleanup();
});

test('eliminar: la primera aprobación deja la propuesta pendiente con una aprobación y la entrada intacta; otra persona la aprueba y se aplica (criterio 1)', async () => {
  const { entry, proposal } = await proposeDeletion();
  const first = await approve(r1, proposal);
  assert.deepEqual([first.estado, first.aprobaciones, first.falta], ['pendiente', 1, 1]);
  assert.equal((await service.get(dev, { id: entry })).id, entry, 'la entrada sigue');
  const shown = await service.getProposal(r2, { id: proposal });
  const approvals = shown['aprobaciones'] as Array<{ por: string; fecha: string }>;
  assert.deepEqual(
    approvals.map((one) => one.por),
    ['rev1'],
    'quién aprobó',
  );
  assert.match(approvals[0]!.fecha, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(shown['delicada'], true);
  const listed = (await service.listProposals(r2, { estado: 'pendiente', limit: 50 })) as {
    propuestas: Array<{ id: string; aprobaciones?: number; delicada?: boolean }>;
  };
  const row = listed.propuestas.find((one) => one.id === proposal);
  assert.deepEqual([row?.aprobaciones, row?.delicada], [1, true], 'la tabla dice que falta una');
  const second = await approve(r2, proposal);
  assert.equal(second.estado, 'aprobada');
  await assert.rejects(service.get(dev, { id: entry }), { code: 'NOT_FOUND' }, 'ahora sí se eliminó');
  const closed = await service.getProposal(ADMIN, { id: proposal });
  assert.equal((closed['aprobaciones'] as unknown[]).length, 2, 'quedan las dos aprobaciones');
  assert.equal(closed.frontmatter['revisado_por'], '[[USR-rev2]]', 'cierra la segunda');
});

test('la segunda aprobación del mismo revisor, o del autor, se rechaza con su motivo (criterio 2)', async () => {
  const { proposal } = await proposeDeletion();
  await approve(r1, proposal);
  await assert.rejects(approve(r1, proposal), (error: { code?: string; message: string }) => {
    assert.equal(error.code, 'FORBIDDEN');
    assert.match(error.message, /la segunda aprobación la da otra persona/);
    return true;
  });
  await assert.rejects(approve(dev, proposal), { code: 'FORBIDDEN' }, 'el autor, nunca');
});

test('un rechazo después de la primera aprobación cierra la propuesta sin aplicar nada (criterio 3)', async () => {
  const { entry, proposal } = await proposeDeletion();
  await approve(r1, proposal);
  const rejected = await service.review(r2, { id: proposal, decision: 'rechazar', comentario: 'No corresponde: todavía se usa.' });
  assert.equal(rejected.estado, 'rechazada');
  assert.equal((await service.get(dev, { id: entry })).id, entry, 'la entrada sigue');
  await assert.rejects(approve(r2, proposal), { code: 'INVALID_ARGUMENT' }, 'ya está resuelta');
});

test('con las cuentas en la base, la segunda aprobación desde el panel pide la sesión confirmada con el segundo factor (criterio 4)', async () => {
  const { entry, proposal } = await proposeDeletion();
  const firstInPanel = { ...r1, client: 'panel', session: 'sesion-r1' };
  assert.equal((await approve(firstInPanel, proposal)).estado, 'pendiente', 'la primera no lo pide');
  const secondInPanel = { ...r2, client: 'panel', session: 'sesion-r2' };
  await assert.rejects(approve(secondInPanel, proposal), { code: 'CONFIRMATION_REQUIRED' });
  assert.equal((await service.get(dev, { id: entry })).id, entry, 'nada se aplicó');
  // The session confirmed with the second factor in the last minutes (what «Confirmar» of the panel leaves).
  (service as unknown as { ctx: { confirmations: Map<string, number> } }).ctx.confirmations.set('sesion-r2', Date.now() + 60_000);
  assert.equal((await approve(secondInPanel, proposal)).estado, 'aprobada');
  await assert.rejects(service.get(dev, { id: entry }), { code: 'NOT_FOUND' });
});

test('renombrar, mover y cambiar campos siguen aplicándose con una aprobación (criterio 5)', async () => {
  const renamed = await knowledge();
  const rename = await service.propose(dev, {
    id: renamed.id,
    tipo_cambio: 'renombrar',
    nuevo_titulo: 'El cierre recalcula los saldos de la noche',
    expected_version: renamed.version,
    motivo: 'Título más preciso.',
  });
  assert.equal((await approve(r1, rename.id)).estado, 'aprobada');
  // The fields of a restricted note are changed by proposal: restricting it takes one approval too.
  const changed = await knowledge();
  const restrict = await service.propose(dev, {
    id: changed.id,
    tipo_cambio: 'marcar_restringida',
    restringida: true,
    expected_version: changed.version,
    motivo: 'Tiene datos de un cliente.',
  });
  assert.equal((await approve(r1, restrict.id)).estado, 'aprobada');
  const fields = await service.propose(dev, {
    id: changed.id,
    tipo_cambio: 'cambiar_campos',
    operaciones: [{ op: 'set_field', campo: 'tags', valor: ['cierre'] }],
    expected_version: (await service.get(ADMIN, { id: changed.id })).version,
    motivo: 'Una etiqueta para encontrarla.',
  });
  assert.equal((await approve(r1, fields.id)).estado, 'aprobada');
  const from = await service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Caja', campos: { codigo_modulo: 'CAJ' } });
  const to = await service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Bancos', campos: { codigo_modulo: 'BAN' } });
  const option = await service.create(dev, { project: 'ERP', tipo: 'opcion', titulo: 'Cierre de caja', modulo: from.id });
  const moved = await service.propose(dev, {
    id: option.id,
    tipo_cambio: 'mover',
    destino_modulo: to.id,
    expected_version: (await service.get(dev, { id: option.id })).version,
    motivo: 'La opción es de Bancos.',
  });
  assert.equal((await approve(r1, moved.id)).estado, 'aprobada');
});

test('quitar la restricción pide dos aprobaciones, y ponerla pide una (criterio 6)', async () => {
  const entry = await knowledge();
  const restrict = await service.propose(dev, {
    id: entry.id,
    tipo_cambio: 'marcar_restringida',
    restringida: true,
    expected_version: entry.version,
    motivo: 'Tiene datos de un cliente.',
  });
  assert.equal((await approve(r1, restrict.id)).estado, 'aprobada', 'restringir, con una');
  const current = await service.get(ADMIN, { id: entry.id });
  assert.equal(current.frontmatter['confidencialidad'], 'restringida');
  const lift = await service.propose(dev, {
    id: entry.id,
    tipo_cambio: 'marcar_restringida',
    restringida: false,
    expected_version: current.version,
    motivo: 'Ya no tiene datos del cliente.',
  });
  assert.equal((await approve(r1, lift.id)).estado, 'pendiente', 'quitarla, con dos');
  assert.equal((await service.get(ADMIN, { id: entry.id })).frontmatter['confidencialidad'], 'restringida', 'todavía restringida');
  assert.equal((await approve(r2, lift.id)).estado, 'aprobada');
  assert.equal((await service.get(ADMIN, { id: entry.id })).frontmatter['confidencialidad'], 'interna');
});

test('si la entrada cambia entre las dos aprobaciones, la primera se descarta y la propuesta pide actualizarse (criterio 7)', async () => {
  const { entry, proposal } = await proposeDeletion();
  await approve(r1, proposal);
  const current = await service.get(ADMIN, { id: entry });
  await service.update(ADMIN, {
    id: entry,
    expected_version: current.version,
    operaciones: [{ op: 'append_section', seccion: 'Descripción', contenido: 'También recalcula los saldos de la caja chica.' }],
  });
  await assert.rejects(
    approve(r2, proposal),
    (error: { code?: string; suggestion?: string }) => error.code === 'VERSION_CONFLICT' && error.suggestion === 'actualizar_propuesta',
  );
  await service.refreshProposal(dev, { id: proposal });
  assert.deepEqual((await service.getProposal(r2, { id: proposal }))['aprobaciones'], [], 'la primera aprobación se descartó');
  assert.equal((await approve(r2, proposal)).estado, 'pendiente', 'vuelve a necesitar dos');
  assert.equal((await approve(r1, proposal)).estado, 'aprobada');
});

test('la lista de lo delicado sale de la configuración, en caliente: sin nada, eliminar se aplica con una aprobación (SC-2026-063)', async () => {
  const kept = fx.config.propuestas.delicadas;
  fx.config.propuestas.delicadas = [];
  try {
    const { entry, proposal } = await proposeDeletion();
    assert.equal((await approve(r1, proposal)).estado, 'aprobada');
    await assert.rejects(service.get(dev, { id: entry }), { code: 'NOT_FOUND' });
  } finally {
    fx.config.propuestas.delicadas = kept;
  }
});

test('seguridad: quitar una bandera de cumplimiento también es quitar una protección, y una propuesta resuelta no se resuelve dos veces (SC-2026-063, revisión de seguridad)', async () => {
  const entry = await knowledge();
  const restrict = await service.propose(dev, {
    id: entry.id,
    tipo_cambio: 'marcar_restringida',
    restringida: true,
    cumplimiento: ['datos_personales'],
    expected_version: entry.version,
    motivo: 'Lista personas con su cédula.',
  });
  assert.equal((await approve(r1, restrict.id)).estado, 'aprobada', 'restringir con la bandera, con una');
  const current = await service.get(ADMIN, { id: entry.id });
  assert.equal(current.frontmatter['datos_personales'], true);
  const drop = await service.propose(dev, {
    id: entry.id,
    tipo_cambio: 'marcar_restringida',
    restringida: true,
    cumplimiento: [],
    expected_version: current.version,
    motivo: 'Ya no lista personas.',
  });
  assert.equal((await approve(r1, drop.id)).estado, 'pendiente', 'sacarle la bandera, con dos');
  assert.equal((await service.get(ADMIN, { id: entry.id })).frontmatter['datos_personales'], true, 'todavía la tiene');
  const rejected = await service.review(r2, { id: drop.id, decision: 'rechazar', comentario: 'Todavía lista a dos personas.' });
  assert.equal(rejected.estado, 'rechazada');
  await assert.rejects(approve(actor('rev3', 'revisor'), drop.id), { code: 'INVALID_ARGUMENT' }, 'resuelta, no se vuelve a resolver');
});

test('seguridad: aprobar y rechazar a la vez resuelven una sola vez; una aprobación es de lo que pedía la propuesta cuando se dio (SC-2026-063, revisión de seguridad)', async () => {
  const r3 = actor('rev3', 'revisor');
  const raced = await proposeDeletion();
  await approve(r1, raced.proposal);
  const outcomes = await Promise.allSettled([
    approve(r2, raced.proposal),
    service.review(r3, { id: raced.proposal, decision: 'rechazar', comentario: 'No corresponde: todavía se usa.' }),
  ]);
  assert.equal(outcomes.filter((one) => one.status === 'fulfilled').length, 1, 'una sola la resuelve');
  const refused = outcomes.find((one) => one.status === 'rejected') as PromiseRejectedResult | undefined;
  assert.equal((refused?.reason as { code?: string } | undefined)?.code, 'INVALID_ARGUMENT', 'la otra encuentra la propuesta resuelta');

  // The proposal edited between the two approvals (another entry): the first approval was of something else.
  const first = await proposeDeletion();
  const other = await knowledge();
  await approve(r1, first.proposal);
  const shown = await service.get(ADMIN, { id: first.proposal });
  await service.update(ADMIN, { id: first.proposal, expected_version: shown.version, operaciones: [{ op: 'set_field', campo: 'entrada', valor: other.id }] });
  assert.deepEqual((await service.getProposal(r2, { id: first.proposal }))['aprobaciones'], [], 'la aprobación de antes no cuenta');
  await assert.rejects(approve(r2, first.proposal), { code: 'VERSION_CONFLICT' }, 'ni la segunda aplica sobre otra entrada');
  assert.equal((await service.get(dev, { id: other.id })).id, other.id, 'la otra entrada sigue');
});
