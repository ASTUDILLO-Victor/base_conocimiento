import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { isoDate } from '../src/knowledge/ids.ts';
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
