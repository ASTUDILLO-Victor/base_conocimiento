import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { isoDate } from '../src/knowledge/ids.ts';
import { contentVersion } from '../src/vault/repository.ts';
import { actor, ADMIN, createFixture, openService, type Fixture } from './helpers.ts';

/** The entry use cases the other suites do not reach: validation, history, relations, limits, pagination and reading. */

let fx: Fixture;
const dev = actor('dev1', 'contribuidor');
const reviewer = actor('rev1', 'revisor');
const ids: Record<string, string> = {};

async function versionOf(id: string): Promise<string> {
  return (await fx.service.get(ADMIN, { id })).version;
}

before(async () => {
  fx = await createFixture();
  ids['module'] = (
    await fx.service.create(dev, {
      project: 'ERP',
      tipo: 'modulo',
      titulo: 'Cuentas por Cobrar',
      campos: { codigo_modulo: 'CXC' },
      secciones: { Descripción: 'Cartera de clientes, cobros y anticipos.' },
    })
  ).id;
  ids['option'] = (
    await fx.service.create(dev, {
      project: 'ERP',
      tipo: 'opcion',
      titulo: 'Registro de anticipos',
      modulo: ids['module'],
      secciones: { 'Descripción funcional': 'Registra el anticipo de un cliente y lo aplica a sus facturas.' },
    })
  ).id;
  ids['fix'] = (
    await fx.service.create(dev, {
      project: 'ERP',
      tipo: 'fix',
      titulo: 'Anticipo aplicado dos veces',
      afecta: [ids['option']],
      campos: { tags: ['cobranza'] },
      secciones: { Problema: 'Un anticipo se aplicaba dos veces al confirmar la factura.' },
    })
  ).id;
});

after(async () => {
  await fx.cleanup();
});

test('validate_entry revisa una entrada existente o un borrador sin escribir nada, y avisa de similares', async () => {
  const head = await fx.git.head();
  assert.deepEqual(await fx.service.validate(dev, { id: ids['module']! }), { valid: true, errors: [], similar: [] });

  const draft = await fx.service.validate(dev, {
    tipo: 'modulo',
    titulo: 'Cuentas por cobrar',
    frontmatter: { id: 'MOD-ERP-CXC2', titulo: 'Cuentas por cobrar' },
  });
  assert.equal(draft.valid, false);
  assert.ok(
    draft.errors.some((error) => error.field === 'codigo_modulo'),
    JSON.stringify(draft.errors),
  );
  assert.ok(!draft.errors.some((error) => error.message.includes('nombre del archivo')), 'un borrador todavía no tiene archivo');
  assert.equal(draft.similar[0]?.id, ids['module']);

  await assert.rejects(fx.service.validate(dev, {}), { code: 'INVALID_ARGUMENT' });
  assert.equal(await fx.git.head(), head);
});

test('el estado de un cambio o una decisión lo declara quien registra; sin él, el panel y la CLI lo dan por resuelto o aceptada', async () => {
  const pending = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'fix',
    titulo: 'Cobro aplicado a una factura cerrada',
    afecta: [ids['option']!],
    estado: 'en-analisis',
  });
  assert.equal((await fx.service.get(dev, { id: pending.id })).frontmatter['estado_cambio'], 'en-analisis');
  const proposed = await fx.service.create(dev, { project: 'ERP', tipo: 'decision', titulo: 'Cobros solo por el servicio de caja', estado: 'propuesta' });
  assert.equal((await fx.service.get(dev, { id: proposed.id })).frontmatter['estado_decision'], 'propuesta');
  const accepted = await fx.service.create(dev, { project: 'ERP', tipo: 'decision', titulo: 'Caja registra los cobros en una sola tabla', estado: 'aceptada' });
  assert.deepEqual(
    (await fx.service.project(dev, { project: 'ERP' })).decisiones_vigentes.map((decision) => decision.id),
    [accepted.id],
    'solo las decisiones aceptadas están vigentes',
  );
  assert.equal(
    (await fx.service.get(dev, { id: ids['fix']! })).frontmatter['estado_cambio'],
    'resuelto',
    'sin estado, la omisión del servicio sigue para el panel y la CLI',
  );

  await assert.rejects(
    fx.service.create(dev, { project: 'ERP', tipo: 'fix', titulo: 'Cobro con estado fuera del vocabulario', afecta: [ids['option']!], estado: 'listo' }),
    { code: 'VALIDATION_FAILED' },
  );
  await assert.rejects(fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Tesorería', campos: { codigo_modulo: 'TES' }, estado: 'resuelto' }), {
    code: 'INVALID_ARGUMENT',
    message: 'Las entradas de tipo modulo no tienen estado',
  });
});

test('set_field comprueba los enlaces de afecta, relacionados y reemplaza como add_relation, y el módulo solo cambia por propuesta de mover', async () => {
  const fixVersion = await versionOf(ids['fix']!);
  const update = (campo: string, valor: string | string[] | null) =>
    fx.service.update(dev, { id: ids['fix']!, expected_version: fixVersion, operaciones: [{ op: 'set_field', campo, valor }] });
  await assert.rejects(update('relacionados', 'texto'), { code: 'INVALID_ARGUMENT', suggestion: 'usar_relacion' });
  await assert.rejects(update('afecta', ['[[MOD-ERP-NOEXISTE]]']), { code: 'NOT_FOUND' });
  await assert.rejects(update('afecta', ['texto suelto']), { code: 'NOT_FOUND' });
  await assert.rejects(
    fx.service.update(dev, {
      id: ids['option']!,
      expected_version: await versionOf(ids['option']!),
      operaciones: [{ op: 'set_field', campo: 'modulo', valor: '[[MOD-ERP-CXC]]' }],
    }),
    { code: 'SENSITIVE_CHANGE', suggestion: 'proponer_mover' },
  );
  assert.equal(await versionOf(ids['fix']!), fixVersion, 'nada se escribió');

  await update('afecta', ['[[mod-erp-cxc]]', `[[${ids['option']}|Anticipos]]`]);
  assert.deepEqual(
    (await fx.service.get(dev, { id: ids['fix']! })).frontmatter['afecta'],
    ['[[MOD-ERP-CXC|Cuentas por Cobrar]]', `[[${ids['option']}|Registro de anticipos]]`],
    'los enlaces quedan en la forma canónica, como los escribe add_relation',
  );
  // A bare ID is a link too; this leaves the fix as it was created, for the tests that follow.
  await fx.service.update(dev, {
    id: ids['fix']!,
    expected_version: await versionOf(ids['fix']!),
    operaciones: [{ op: 'set_field', campo: 'afecta', valor: [ids['option']!] }],
  });
  assert.deepEqual((await fx.service.get(dev, { id: ids['fix']! })).frontmatter['afecta'], [`[[${ids['option']}|Registro de anticipos]]`]);
});

test('el historial de una entrada filtra por autor y devuelve el diff entre dos commits, acotado', async () => {
  await fx.service.update(reviewer, {
    id: ids['module']!,
    expected_version: await versionOf(ids['module']!),
    operaciones: [{ op: 'append_section', seccion: 'Descripción', contenido: 'Incluye la conciliación de anticipos.' }],
  });
  const all = await fx.service.history(dev, { id: ids['module']!, limit: 10 });
  assert.deepEqual(
    all.commits.map((commit) => [commit.author, commit.operation]),
    [
      ['rev1', 'actualizar'],
      ['dev1', 'crear'],
    ],
  );
  const byReviewer = await fx.service.history(dev, { id: ids['module']!, limit: 10, autor: 'rev1' });
  assert.deepEqual(
    byReviewer.commits.map((commit) => commit.author),
    ['rev1'],
  );

  const [newer, older] = all.commits;
  const { diff } = await fx.service.history(dev, { id: ids['module']!, limit: 1, diff: { from: older!.sha, to: newer!.sha } });
  assert.match(diff!.diff, /^\+Incluye la conciliación de anticipos\.$/m);
  assert.equal(diff!.truncated, false);

  const narrow = await openService(fx, { config: { ...fx.config, limits: { ...fx.config.limits, maxDiffBytes: 40 } } });
  const cut = await narrow.history(dev, { id: ids['module']!, limit: 1, diff: { from: older!.sha, to: newer!.sha } });
  assert.equal(cut.diff!.truncated, true);
  assert.ok(Buffer.byteLength(cut.diff!.diff) <= 40);

  await assert.rejects(fx.service.history(dev, { project: 'ERP', limit: 1, diff: { from: older!.sha, to: newer!.sha } }), { code: 'INVALID_ARGUMENT' });
  await assert.rejects(fx.service.history(dev, { id: ids['module']!, limit: 1, diff: { from: 'abcdef1', to: newer!.sha } }), { code: 'INVALID_ARGUMENT' });
  await assert.rejects(fx.service.history(dev, { id: ids['module']!, limit: 1, autor: 'rev1; echo' }), { code: 'INVALID_ARGUMENT' });
});

test('una opción nueva enlaza su opción y hereda el módulo; sin opción, o enlazada a algo que no es una opción, se rechaza', async () => {
  const created = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'opcion-nueva',
    titulo: 'Alta de anticipos en lote',
    campos: { opcion: ids['option']! },
  });
  const { frontmatter } = await fx.service.get(dev, { id: created.id });
  assert.match(String(frontmatter['opcion']), /^\[\[OPC-ERP-CXC-REGISTRO-DE-ANTICIPOS/);
  assert.equal(frontmatter['modulo'], (await fx.service.get(dev, { id: ids['option']! })).frontmatter['modulo']);
  assert.equal(frontmatter['fecha_creacion'], isoDate(new Date()));

  await assert.rejects(fx.service.create(dev, { project: 'ERP', tipo: 'opcion-nueva', titulo: 'Opción sin opción' }), { code: 'INVALID_ARGUMENT' });
  await assert.rejects(fx.service.create(dev, { project: 'ERP', tipo: 'opcion', titulo: 'Opción colgada de otra opción', modulo: ids['option']! }), {
    code: 'INVALID_ARGUMENT',
  });
});

test('add_relation no repite una relación, y una actualización que no cambia nada no hace commit', async () => {
  const head = await fx.git.head();
  const same = await fx.service.update(dev, {
    id: ids['fix']!,
    expected_version: await versionOf(ids['fix']!),
    operaciones: [{ op: 'add_relation', campo: 'afecta', destino_id: ids['option']! }],
  });
  assert.deepEqual([same.sin_cambios, same.commit], [true, undefined]);
  assert.equal(await fx.git.head(), head);

  const related = await fx.service.update(dev, {
    id: ids['fix']!,
    expected_version: await versionOf(ids['fix']!),
    operaciones: [{ op: 'add_relation', campo: 'relacionados', destino_id: ids['module']! }],
  });
  assert.ok(related.commit);
  const { frontmatter } = await fx.service.get(dev, { id: ids['fix']! });
  assert.equal((frontmatter['afecta'] as string[]).length, 1);
  assert.equal((frontmatter['relacionados'] as string[]).length, 1);
});

test('las fichas de índice, usuario, propuesta y documento solo las edita un administrador', async () => {
  await assert.rejects(
    fx.service.update(reviewer, {
      id: 'IDX-ERP',
      expected_version: await versionOf('IDX-ERP'),
      operaciones: [{ op: 'set_field', campo: 'tags', valor: ['indice'] }],
    }),
    { code: 'FORBIDDEN' },
  );
});

test('una sección mayor que maxBodyBytes o más operaciones que maxOperations reciben TOO_LARGE', async () => {
  const huge = 'x'.repeat(fx.config.limits.maxBodyBytes + 1);
  await assert.rejects(
    fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'Nota enorme', campos: { subtipo: 'hallazgo' }, secciones: { Descripción: huge } }),
    {
      code: 'TOO_LARGE',
    },
  );
  const many = Array.from({ length: fx.config.limits.maxOperations + 1 }, () => ({ op: 'set_field' as const, campo: 'tags', valor: ['a'] }));
  await assert.rejects(fx.service.update(dev, { id: ids['fix']!, expected_version: await versionOf(ids['fix']!), operaciones: many }), { code: 'TOO_LARGE' });
});

test('list_entries pagina con cursor y filtra por estado, verificación y fecha; la búsqueda filtra por tags', async () => {
  const first = await fx.service.list(dev, { project: 'ERP', limit: 2 });
  assert.equal(first.entries.length, 2);
  assert.equal(first.next_cursor, '2');
  const rest = await fx.service.list(dev, { project: 'ERP', limit: 50, cursor: first.next_cursor });
  assert.equal(first.entries.length + rest.entries.length, first.total);
  assert.equal(rest.next_cursor, undefined);
  assert.ok(![...first.entries, ...rest.entries].some((entry, index, all) => all.findIndex((other) => other.id === entry.id) !== index), 'sin repetidos');

  const today = isoDate(new Date());
  const fixes = await fx.service.list(dev, {
    project: 'ERP',
    tipo: ['fix'],
    estado: ['reportado', 'resuelto'],
    verificacion: 'pendiente',
    actualizado_desde: today,
    limit: 50,
  });
  assert.deepEqual(
    fixes.entries.map((entry) => entry.id),
    [ids['fix']],
  );
  assert.equal((await fx.service.list(dev, { project: 'ERP', actualizado_desde: '2999-01-01', limit: 50 })).total, 0);
  assert.equal((await fx.service.list(dev, { project: 'ERP', verificacion: 'verificado', limit: 50 })).total, 0);

  const tagged = await fx.service.search(dev, { query: 'anticipo', tags: ['cobranza'], limit: 10 });
  assert.deepEqual(
    tagged.results.map((result) => result.id),
    [ids['fix']],
  );
});

test('por módulo se encuentran también los cambios que lo afectan; un proyecto inexistente es un error; lo obsoleto queda fuera salvo que se pida', async () => {
  const has = (list: { entries?: Array<{ id: string }>; results?: Array<{ id: string }> }, id: string) =>
    (list.entries ?? list.results ?? []).some((entry) => entry.id === id);
  const byModule = await fx.service.list(dev, { modulo: ids['module']!, limit: 50 });
  assert.ok(has(byModule, ids['option']!), 'la opción es del módulo');
  assert.ok(has(byModule, ids['fix']!), 'el fix afecta una opción del módulo');
  assert.ok(
    has(await fx.service.search(dev, { query: 'anticipo', modulo: ids['module']!.toLowerCase(), limit: 10 }), ids['fix']!),
    'también al buscar, con el ID en cualquier caja',
  );

  assert.equal((await fx.service.search(dev, { query: ids['fix']!, limit: 5 })).results[0]?.id, ids['fix'], 'por ID, la entrada va primera');
  assert.ok(has(await fx.service.search(dev, { query: 'Zend Framework', limit: 5 }), 'PRY-ERP'), 'la descripción de la ficha se busca');
  await assert.rejects(fx.service.list(dev, { project: 'ZZZ', limit: 5 }), { code: 'NOT_FOUND' });
  await assert.rejects(fx.service.search(dev, { query: 'anticipo', project: 'ZZZ', limit: 5 }), { code: 'NOT_FOUND' });
  await assert.rejects(fx.service.list(dev, { project: 'no vale', limit: 5 }), { code: 'INVALID_ARGUMENT' });

  const setState = async (valor: string) =>
    fx.service.update(dev, {
      id: ids['option']!,
      expected_version: await versionOf(ids['option']!),
      operaciones: [{ op: 'set_field', campo: 'estado', valor }],
    });
  await setState('obsoleto');
  try {
    assert.ok(!has(await fx.service.list(dev, { project: 'ERP', limit: 50 }), ids['option']!), 'una opción obsoleta no aparece');
    assert.ok(!has(await fx.service.search(dev, { query: 'anticipos', limit: 10 }), ids['option']!), 'tampoco al buscar');
    assert.ok(has(await fx.service.list(dev, { project: 'ERP', estado: ['obsoleto'], limit: 50 }), ids['option']!), 'salvo que se pida por estado');
    assert.ok(has(await fx.service.list(dev, { project: 'ERP', incluir_inactivas: true, limit: 50 }), ids['option']!), 'o se pidan todas, como hace el panel');
  } finally {
    await setState('vigente');
  }
});

test('get_entry corta un cuerpo muy largo y lo marca como truncado; get_related llega a dos niveles', async () => {
  const long = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Catálogo de mensajes de cobranza',
    campos: { subtipo: 'referencia' },
    relacionados: [ids['fix']!],
    secciones: { Descripción: 'Mensaje de ejemplo para el cliente. '.repeat(2000) },
  });
  const read = await fx.service.get(dev, { id: long.id });
  assert.equal(read.truncated, true);
  assert.equal(String(read['body']).length, 60_000);

  // The note links the fix, and the fix links the option: the option is two steps away.
  const near = await fx.service.related(dev, { id: long.id, depth: 1 });
  const far = await fx.service.related(dev, { id: long.id, depth: 2 });
  assert.ok(near.nodes.some((node) => node.id === ids['fix']));
  assert.ok(!near.nodes.some((node) => node.id === ids['option']), 'la opción está a dos pasos: nota → fix → opción');
  assert.ok(far.nodes.some((node) => node.id === ids['option']));
  assert.ok(far.edges.some((edge) => edge.from === ids['fix'] && edge.to === ids['option']));
});

test('restaurar desde un commit en el que la entrada no existía responde NOT_FOUND', async () => {
  const first = (await fx.service.history(ADMIN, { project: 'ERP', limit: 100 })).commits.at(-1)!;
  await assert.rejects(
    fx.service.restore(ADMIN, { id: ids['module']!, commit: first.sha, expected_version: await versionOf(ids['module']!), motivo: 'prueba' }),
    {
      code: 'NOT_FOUND',
    },
  );
});

test('con el repositorio, el registro va al proyecto que lo declara; otro proyecto o un repositorio desconocido se rechazan', async () => {
  await fx.service.createProject(ADMIN, {
    codigo: 'ASM',
    nombre: 'muranov2_erp_asm',
    descripcion: 'ERP de ASM',
    tecnologias: [],
    repositorios: ['https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_asm.git'],
  });
  const knowledge = (titulo: string, repositorio: string, project = 'ERP') =>
    fx.service.create(dev, { project, tipo: 'conocimiento', titulo, repositorio, secciones: { Descripción: `${titulo}.` } });

  // The same remote in any of the forms git prints it.
  assert.match((await knowledge('Cierre anual por https', 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git')).id, /^CON-ERP-/);
  assert.match((await knowledge('Retenciones por ssh', 'git@gitlab.viamatica.com:murano1/murano-v2/erp/muranov2_erp')).id, /^CON-ERP-/);

  await assert.rejects(knowledge('Rol de pagos del ASM', 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_asm.git'), {
    code: 'WRONG_PROJECT',
    message: /es del proyecto ASM, no de ERP/,
    details: { proyectos: ['ASM'] },
    suggestion: 'usar_proyecto_del_repositorio',
  });
  assert.match((await knowledge('Rol de pagos del ASM', 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_asm.git', 'ASM')).id, /^CON-ASM-/);

  await assert.rejects(knowledge('Repositorio sin ficha', 'https://gitlab.viamatica.com/otro/repo.git'), {
    code: 'NOT_FOUND',
    suggestion: 'registrar_repositorio',
  });

  // Someone who cannot see ASM does not learn its code from the error, nor from get_project.
  const erpOnly = actor('dev3', 'contribuidor', ['ERP']);
  const asmRepo = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_asm.git';
  await assert.rejects(
    fx.service.create(erpOnly, { project: 'ERP', tipo: 'conocimiento', titulo: 'Nómina desde el repositorio del ASM', repositorio: asmRepo }),
    {
      code: 'WRONG_PROJECT',
      message: `El repositorio ${asmRepo} no es del proyecto ERP`,
      details: { proyectos: [] },
      suggestion: 'pedir_acceso',
    },
  );
  await assert.rejects(fx.service.project(erpOnly, { project: asmRepo }), {
    code: 'FORBIDDEN',
    message: `Sin acceso al proyecto del repositorio ${asmRepo}`,
    suggestion: 'pedir_acceso',
  });
});

test('el repositorio se reconoce en cualquier forma que git lo escriba, sin devolver un token, y aunque la ficha lo tenga a mano sin lista', async () => {
  for (const form of [
    'HTTPS://GitLab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git/',
    'ssh://git@gitlab.viamatica.com:2222/murano1/murano-v2/erp/muranov2_erp.git',
    'https://oauth2:glpat-secreto@gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp',
  ]) {
    assert.equal((await fx.service.project(dev, { project: form })).ficha.id, 'PRY-ERP', form);
  }
  await assert.rejects(fx.service.project(dev, { project: 'https://oauth2:glpat-secreto@gitlab.viamatica.com/otro/repo.git' }), {
    code: 'NOT_FOUND',
    message: 'Ningún proyecto declara el repositorio https://gitlab.viamatica.com/otro/repo.git',
  });

  // A card edited by hand with a single URL instead of a list still answers, and does not break the other projects.
  const card = path.join(fx.config.vaultDir, (await fx.service.get(ADMIN, { id: 'PRY-ASM' })).ruta);
  const original = await readFile(card, 'utf8');
  const edited = original.replace(/^repositorios:\n {2}- (.+)$/m, 'repositorios: $1');
  assert.notEqual(edited, original);
  await writeFile(card, edited, 'utf8');
  await fx.service.syncManualChanges();
  assert.equal((await fx.service.project(dev, { project: 'git@gitlab.viamatica.com:murano1/murano-v2/erp/muranov2_erp_asm.git' })).ficha.id, 'PRY-ASM');
  assert.equal((await fx.service.project(dev, { project: 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git' })).ficha.id, 'PRY-ERP');
});

test('cada error que el agente puede atender trae su sugerencia: acceso, validación, secretos, tamaño, ruta y nota ilegible', async () => {
  const erpOnly = actor('dev4', 'contribuidor', ['ERP']);
  await assert.rejects(fx.service.list(erpOnly, { project: 'ASM', limit: 10 }), { code: 'FORBIDDEN', suggestion: 'pedir_acceso' });
  await assert.rejects(fx.service.create(dev, { project: 'ERP', tipo: 'fix', titulo: 'Fix sin módulo afectado', estado: 'resuelto' }), {
    code: 'VALIDATION_FAILED',
    suggestion: 'corregir_campos',
  });
  await assert.rejects(
    fx.service.create(dev, {
      project: 'ERP',
      tipo: 'conocimiento',
      titulo: 'Clave del servidor de pruebas',
      secciones: { Descripción: 'password = SuperSecreta123' },
    }),
    { code: 'SECRET_DETECTED', suggestion: 'quitar_secretos' },
  );
  await assert.rejects(
    fx.service.create(dev, {
      project: 'ERP',
      tipo: 'conocimiento',
      titulo: 'Procedimiento interminable',
      secciones: { Descripción: 'x'.repeat(200 * 1024 + 1) },
    }),
    { code: 'TOO_LARGE', suggestion: 'acortar' },
  );

  // The path comes from the title: a name Windows reserves, or one too long once the folders add up, is not an internal error.
  await assert.rejects(fx.service.create(dev, { project: 'ERP', tipo: 'modulo', titulo: 'Nul', campos: { codigo_modulo: 'NUL' } }), {
    code: 'INVALID_ARGUMENT',
    message: /nombre reservado de Windows/,
    suggestion: 'cambiar_titulo',
  });
  await fx.service.createProject(ADMIN, {
    codigo: 'RRHH',
    nombre: 'Sistema de gestión de recursos humanos y nómina de la empresa',
    descripcion: 'Nómina de prueba',
    tecnologias: [],
    repositorios: [],
  });
  const payroll = await fx.service.create(dev, {
    project: 'RRHH',
    tipo: 'modulo',
    titulo: 'Liquidación de haberes y cargas sociales del personal permanente',
    campos: { codigo_modulo: 'LIQ' },
  });
  await assert.rejects(
    fx.service.create(dev, { project: 'RRHH', tipo: 'opcion', titulo: 'Recálculo retroactivo de haberes por convenio colectivo vigente', modulo: payroll.id }),
    { code: 'INVALID_ARGUMENT', message: /supera 180 caracteres/, suggestion: 'cambiar_titulo' },
  );

  // A note broken by hand on the server: the agent learns that an administrator has to fix it.
  const file = path.join(fx.config.vaultDir, (await fx.service.get(dev, { id: ids['fix']! })).ruta);
  const original = await readFile(file, 'utf8');
  const broken = '# Sin frontmatter\n';
  await writeFile(file, broken, 'utf8');
  try {
    await assert.rejects(
      fx.service.update(dev, {
        id: ids['fix']!,
        expected_version: contentVersion(broken),
        operaciones: [{ op: 'append_section', seccion: 'Pruebas', contenido: 'Probado.' }],
      }),
      { code: 'VALIDATION_FAILED', message: /no se puede leer/, suggestion: 'avisar_administrador' },
    );
  } finally {
    await writeFile(file, original, 'utf8');
  }
});
