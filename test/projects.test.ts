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
  const projects = await fx.service.listProjects(dev);
  assert.deepEqual(
    projects.map((project) => project.codigo),
    ['ERP'],
  );
  assert.equal(projects[0]!.id, 'PRY-ERP');
  assert.equal(projects[0]!.modulos, 2);
  assert.equal(projects[0]!.documentos, 0);
  assert.deepEqual(projects[0]!.repositorios, ['https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git']);
  assert.ok(projects[0]!.pendientes_de_verificacion >= 3);
  assert.deepEqual(await fx.service.listProjects(outsider), []);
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
