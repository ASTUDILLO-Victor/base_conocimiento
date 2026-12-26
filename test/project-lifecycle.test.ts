import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Actor } from '../src/access/roles.ts';
import type { KbError } from '../src/service/errors.ts';
import { ADMIN, actor, createFixture, type Fixture } from './helpers.ts';

/** SC-2026-064: the maturity of a project, its guided closing, what «retirado» does and how it comes back. */

const CRM_REPO = 'https://gitlab.viamatica.com/murano1/crm.git';
const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
const dev = actor('dev1', 'contribuidor');
const reviewer = actor('rev1', 'revisor');
const builder: Actor = { ...actor('constructor-grafos', 'contribuidor', ['CRM', 'ERP']), service: true };
let fx: Fixture;
const ids: Record<string, string> = {};

async function verify(id: string) {
  const { version } = await fx.service.get(reviewer, { id });
  await fx.service.update(reviewer, {
    id,
    expected_version: version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Comprobado contra el sistema y el código.' }],
  });
}

before(async () => {
  fx = await createFixture();
  await fx.service.createProject(ADMIN, {
    codigo: 'CRM',
    nombre: 'crm',
    slug: 'crm',
    descripcion: 'El CRM de la empresa para seguimiento comercial',
    tecnologias: ['Node'],
    repositorios: [CRM_REPO],
  });
  await fx.service.configureProjectGraphs(ADMIN, 'CRM', { repos: { [CRM_REPO]: { activo: true, perfil: 'node-ts' } } });
  await fx.service.configureProjectGraphs(ADMIN, 'ERP', { repos: { [ERP_REPO]: { activo: true, perfil: 'personalizado' } } });
  ids['module'] = (await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Bancos', campos: { codigo_modulo: 'BAN' } })).id;
  ids['fix'] = (
    await fx.service.create(dev, {
      project: 'ERP',
      tipo: 'fix',
      titulo: 'El depósito se registra dos veces',
      afecta: [ids['module']!],
      estado: 'en-analisis',
      campos: { severidad: 'alta' },
    })
  ).id;
  ids['crm'] = (
    await fx.service.create(dev, {
      project: 'CRM',
      tipo: 'conocimiento',
      titulo: 'El CRM manda los leads a ventas',
      secciones: { Descripción: 'Cada lead nuevo llega a ventas por correo.' },
    })
  ).id;
});

after(async () => {
  await fx.cleanup();
});

test('la madurez cuenta cada punto y su nivel cambia al verificar una entrada (SC-2026-064, criterio 1)', async () => {
  const before = await fx.service.projectMaturity(reviewer, 'ERP');
  assert.deepEqual(
    before.puntos.map((point) => point.clave),
    ['modulos_con_verificada', 'decisiones_vigentes', 'documentos', 'grafo', 'mapa_bd', 'sin_pendientes'],
  );
  const modules = before.puntos.find((point) => point.clave === 'modulos_con_verificada');
  assert.deepEqual([modules?.cumple, modules?.valor, modules?.total], [false, 0, 1]);
  assert.equal(before.nivel, before.puntos.filter((point) => point.cumple).length);
  await verify(ids['fix']!);
  const after = await fx.service.projectMaturity(reviewer, 'ERP');
  const covered = after.puntos.find((point) => point.clave === 'modulos_con_verificada');
  assert.deepEqual([covered?.cumple, covered?.valor], [true, 1]);
  assert.equal(after.nivel, before.nivel + 1, 'un punto más');
  await assert.rejects(fx.service.projectMaturity(dev, 'ERP'), (error: KbError) => error.code === 'FORBIDDEN');
});

test('cerrar con propuestas abiertas o entradas en verificación responde 409 con la lista; sin ellas, la etapa pasa a retirado en un commit con la nota (SC-2026-064, criterio 2)', async () => {
  const note = 'Se reemplaza por el CRM nuevo de ventas, que ya está en uso.';
  const { version } = await fx.service.get(dev, { id: ids['crm']! });
  const proposal = await fx.service.propose(dev, { id: ids['crm']!, tipo_cambio: 'archivar', expected_version: version, motivo: 'Ya no se usa este flujo.' });
  const plan = await fx.service.closingPlan(ADMIN, 'CRM');
  assert.deepEqual(plan.bloqueos.map((item) => [item.id, item.motivo]).sort(), [
    [ids['crm'], 'en verificación'],
    [proposal.id, 'propuesta abierta'],
  ]);
  assert.ok(
    plan.pasos.some((step) => step.includes('crm')),
    'sus repositorios salen del constructor',
  );
  await assert.rejects(fx.service.closeProject(ADMIN, 'CRM', note), (error: KbError) => {
    const blocked = (error.details as { bloqueos?: Array<{ id: string }> } | undefined)?.bloqueos ?? [];
    return error.code === 'PROJECT_HAS_PENDING' && blocked.length === 2;
  });
  await fx.service.review(reviewer, { id: proposal.id, decision: 'rechazar', comentario: 'Se mantiene: el flujo sigue en uso.' });
  await verify(ids['crm']!);
  await assert.rejects(fx.service.closeProject(ADMIN, 'CRM', 'corta'), (error: KbError) => error.code === 'INVALID_ARGUMENT');
  await assert.rejects(fx.service.closeProject(reviewer, 'CRM', note), (error: KbError) => error.code === 'FORBIDDEN', 'solo un administrador');
  const head = await fx.git.head();
  const closed = await fx.service.closeProject(ADMIN, 'CRM', note);
  assert.ok(closed.commit);
  const card = await fx.service.get(ADMIN, { id: 'PRY-CRM' });
  assert.equal(card.frontmatter['estado_proyecto'], 'retirado');
  assert.deepEqual(card.frontmatter['cierre'], { fecha: card.frontmatter['actualizado'], por: `[[USR-${ADMIN.user}]]`, nota: note });
  const log = await fx.git.log({ limit: 5 });
  assert.equal(
    log.findIndex((commit) => commit.sha === head),
    1,
    'un solo commit después del de antes',
  );
  await assert.rejects(fx.service.closeProject(ADMIN, 'CRM', note), (error: KbError) => error.code === 'INVALID_ARGUMENT', 'ya está retirado');
});

test('en un proyecto retirado, crear una entrada se rechaza con su sugerencia; leerlas y buscarlas sigue, con la marca (SC-2026-064, criterio 3)', async () => {
  await assert.rejects(
    fx.service.create(dev, { project: 'CRM', tipo: 'conocimiento', titulo: 'Otra entrada del CRM', secciones: { Descripción: 'Algo nuevo del CRM.' } }),
    (error: KbError) => error.code === 'PROJECT_RETIRED' && error.suggestion === 'proponer_reactivar' && /pida reabrirlo/.test(error.message),
  );
  const read = await fx.service.get(dev, { id: ids['crm']! });
  assert.equal(read.proyecto_retirado, true);
  const found = await fx.service.search(dev, { query: 'leads ventas', limit: 10 });
  assert.equal(found.results.find((hit) => hit.id === ids['crm'])?.proyecto_retirado, true);
  assert.equal((await fx.service.get(dev, { id: ids['fix']! })).proyecto_retirado, undefined, 'un proyecto activo no lleva la marca');
});

test('el constructor deja de reconstruir los repositorios de un proyecto retirado (SC-2026-064, criterio 4)', async () => {
  const plan = await fx.service.graphPlan(builder);
  assert.deepEqual(
    plan.proyectos.map((project) => project.proyecto),
    ['ERP'],
  );
});

test('reabrir pide una propuesta aprobada: cambiar la etapa a mano se rechaza (SC-2026-064, criterio 5)', async () => {
  const card = await fx.service.get(ADMIN, { id: 'PRY-CRM' });
  await assert.rejects(
    fx.service.update(ADMIN, { id: 'PRY-CRM', expected_version: card.version, operaciones: [{ op: 'set_field', campo: 'estado_proyecto', valor: 'activo' }] }),
    (error: KbError) => error.code === 'SENSITIVE_CHANGE',
  );
  const erp = await fx.service.get(ADMIN, { id: 'PRY-ERP' });
  await assert.rejects(
    fx.service.update(ADMIN, { id: 'PRY-ERP', expected_version: erp.version, operaciones: [{ op: 'set_field', campo: 'estado_proyecto', valor: 'retirado' }] }),
    (error: KbError) => error.code === 'SENSITIVE_CHANGE',
    'retirar es el cierre guiado',
  );
  const proposal = await fx.service.propose(ADMIN, {
    id: 'PRY-CRM',
    tipo_cambio: 'reactivar',
    expected_version: card.version,
    motivo: 'El CRM nuevo se postergó.',
  });
  assert.equal((await fx.service.get(ADMIN, { id: 'PRY-CRM' })).frontmatter['estado_proyecto'], 'retirado', 'hasta que se apruebe');
  await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Revisado: vuelve.' });
  const reopened = await fx.service.get(ADMIN, { id: 'PRY-CRM' });
  assert.deepEqual([reopened.frontmatter['estado_proyecto'], reopened.frontmatter['cierre']], ['activo', undefined]);
  await fx.service.create(dev, {
    project: 'CRM',
    tipo: 'conocimiento',
    titulo: 'Los leads fríos se archivan a los 90 días',
    secciones: { Descripción: 'Un lead sin contacto en 90 días se archiva.' },
  });
});
