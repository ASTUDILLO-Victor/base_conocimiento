import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { actor, ADMIN, createFixture, type Fixture } from './helpers.ts';

let fx: Fixture;
const dev = actor('dev1', 'contribuidor');
const outsider = actor('externo', 'contribuidor', ['ASM']);

before(async () => {
  fx = await createFixture();
  await fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Bancos', campos: { codigo_modulo: 'BAN' } });
  await fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Activos fijos', campos: { codigo_modulo: 'AFI' } });
  await fx.service.create(dev, { project: 'ERP', tipo: 'opcion', titulo: 'Depreciación mensual', modulo: 'MOD-ERP-AFI' });
});

after(async () => {
  await fx.cleanup();
});

test('la lista de proyectos muestra solo los visibles para el usuario, con sus conteos', async () => {
  const projects = (await fx.service.listProjects(dev)).proyectos;
  assert.deepEqual(
    projects.map((project) => project.codigo),
    ['ERP'],
  );
  assert.equal(projects[0]!.id, 'PRY-ERP');
  assert.equal(projects[0]!.modulos, 2);
  assert.equal(projects[0]!.documentos, 0);
  assert.deepEqual(projects[0]!.repositorios, ['https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git']);
  assert.ok(projects[0]!.pendientes_de_verificacion >= 3);
  assert.deepEqual((await fx.service.listProjects(outsider)).proyectos, []);
});

test('los módulos de un proyecto salen por ID, con su código y cuántas opciones documentan', async () => {
  const modules = await fx.service.listModules(dev, { project: 'erp' });
  assert.deepEqual(
    modules.map((module) => [module.id, module.codigo_modulo, module.opciones]),
    [
      ['MOD-ERP-AFI', 'AFI', 1],
      ['MOD-ERP-BAN', 'BAN', 0],
    ],
  );
  await assert.rejects(fx.service.listModules(outsider, { project: 'ERP' }), { code: 'FORBIDDEN' });
  await assert.rejects(fx.service.listModules(dev, { project: 'ASM' }), { code: 'NOT_FOUND' });
});

test('un proyecto no se registra dos veces y solo lo crea el administrador', async () => {
  const input = { codigo: 'erp', nombre: 'Otro ERP', descripcion: 'Duplicado', tecnologias: [], repositorios: [] };
  await assert.rejects(fx.service.createProject(ADMIN, input), { code: 'POSSIBLE_DUPLICATE' });
  await assert.rejects(fx.service.createProject(dev, { ...input, codigo: 'ASM' }), { code: 'FORBIDDEN' });
  await assert.rejects(fx.service.createProject(ADMIN, { ...input, codigo: 'A' }), { code: 'INVALID_ARGUMENT' });
});

test('cada proyecto tiene su propia carpeta, con un nombre que sirve en las vistas, y un nombre que cabe en el título de su índice', async () => {
  const input = { codigo: 'ASM', nombre: 'Otro ERP', descripcion: 'ERP de ASM', tecnologias: [], repositorios: [] };
  const problem = (campo: string) => (error: unknown) => {
    const problems = (error as { details?: { problemas?: Array<{ campo: string }> } }).details?.problemas ?? [];
    return problems.some((found) => found.campo === campo);
  };
  // The fixture's ERP lives in Proyectos/muranov2-erp: a second project there would mix notes, views and history.
  await assert.rejects(
    fx.service.createProject(ADMIN, { ...input, slug: 'muranov2-erp' }),
    (error: { code: string }) => error.code === 'POSSIBLE_DUPLICATE' && problem('slug')(error),
  );
  await assert.rejects(fx.service.createProject(ADMIN, { ...input, nombre: 'muranov2 ERP' }), problem('slug'), 'también la que deriva del nombre');
  for (const slug of ['../fuera', 'Con-Mayusculas', 'con/barra', 'con"comillas', '-guion']) {
    await assert.rejects(
      fx.service.createProject(ADMIN, { ...input, slug }),
      (error: { code: string }) => error.code === 'INVALID_ARGUMENT' && problem('slug')(error),
      slug,
    );
  }
  await assert.rejects(fx.service.createProject(ADMIN, { ...input, nombre: 'n'.repeat(114) }), problem('nombre'), '«Índice » + 114 pasa de 120');
  await assert.rejects(fx.service.createProject(ADMIN, { ...input, codigo: 'ERP' }), problem('codigo'));
  const created = await fx.service.createProject(ADMIN, { ...input, nombre: 'n'.repeat(113) });
  assert.equal(created.id, 'PRY-ASM', 'con 113 caracteres el índice queda en 120');
});
