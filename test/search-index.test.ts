import assert from 'node:assert/strict';
import { test } from 'node:test';
import { serializeNote } from '../src/knowledge/note.ts';
import type { Entry, Frontmatter } from '../src/knowledge/types.ts';
import { confidenceOf } from '../src/knowledge/verification.ts';
import { toEntry } from '../src/vault/repository.ts';
import { CONFIDENCE_FACTORS, KnowledgeIndex, searchFactor, UNDESCRIBED_TABLE_FACTOR } from '../src/vault/search-index.ts';

/** The order and the confidence of a search (SC-2026-021), on an index built in memory. */

function note(frontmatter: Frontmatter, body: string): Entry {
  return toEntry(`Proyectos/erp/${String(frontmatter['id'])}.md`, serializeNote({ proyecto: '[[PRY-ERP]]', ...frontmatter }, body));
}

const fix = (id: string, verificacion: string, extra: Frontmatter = {}) =>
  note(
    { id, tipo: 'fix', titulo: 'El SRI rechaza la factura con descuento', estado_cambio: 'resuelto', verificacion, ...extra },
    '## Descripción\n\nEl SRI rechaza la factura cuando el descuento de una línea supera su subtotal; se corrigió el redondeo.\n',
  );
// A table shares the words of the query as the real ones do (VTS_DESCUENTO_FACTURA): two in its name, the rest in its columns.
const table = (n: number, description = '_Pendiente._') =>
  note(
    { id: `TBL-ERP-VTS_DESCUENTO_FACTURA_${n}`, tipo: 'tabla', titulo: `vts_descuento_factura_${n}`, verificacion: 'no-verificable' },
    `## Descripción\n\n${description}\n\n## Columnas\n\n- \`estado_sri\` (varchar)\n- \`rechaza_motivo\` (varchar)\n- \`valor_descuento\` (decimal)\n`,
  );
const option = (n: number) =>
  note(
    { id: `OPC-ERP-VENTAS-FACTURA-${n}`, tipo: 'opcion', titulo: `Factura con descuento ${n}`, verificacion: 'pendiente' },
    '## Descripción\n\nEmite la factura con el descuento del cliente y avisa cuando el SRI la rechaza.\n',
  );

const verified = fix('FIX-ERP-20261201-VERI', 'verificado', { verificado_por: '[[USR-rev]]', nota_verificacion: 'Probado con una factura real.' });
const pending = fix('FIX-ERP-20261201-PEND', 'pendiente');
const returned = fix('FIX-ERP-20261201-DEVU', 'devuelta', { verificado_por: '[[USR-rev]]', nota_verificacion: 'Falta la factura de prueba.' });
const tables = Array.from({ length: 20 }, (_, n) => table(n + 1));
const options = Array.from({ length: 20 }, (_, n) => option(n + 1));
// Most of a vault says nothing of a query: without such notes every word is in every note and the text score loses its weights.
const unrelated = Array.from({ length: 100 }, (_, n) =>
  note(
    { id: `CON-ERP-20261201-B${n}`, tipo: 'conocimiento', titulo: `Inventario de bodega ${n}`, verificacion: 'pendiente' },
    '## Descripción\n\nConteo de existencias en la bodega central.\n',
  ),
);

test('cada entrada tiene su confianza y su factor, definidos en un solo lugar; una tabla sin descripción no pasa de 0,2 (SC-2026-021)', () => {
  const accepted = note({ id: 'OPC-ERP-ANTICIPOS', tipo: 'opcion', titulo: 'Anticipos', verificacion: 'verificado', verificacion_grupo: 'a1b2c3' }, '');
  const checked = note({ id: 'OPC-ERP-CUOTAS', tipo: 'opcion', titulo: 'Cuotas', verificacion: 'verificado', verificado_por: '[[USR-rev]]' }, '');
  const unverifiable = fix('FIX-ERP-20261201-NOVE', 'no-verificable', { verificado_por: '[[USR-rev]]' });
  const module = note({ id: 'MOD-ERP-CXC', tipo: 'modulo', titulo: 'Cuentas por cobrar', verificacion: 'pendiente' }, '');
  const document = note({ id: 'DOC-ERP-20261201-MANU', tipo: 'documento', titulo: 'Manual', verificacion: 'pendiente' }, '');
  const user = note({ id: 'USR-rev', tipo: 'usuario', titulo: 'Revisora', verificacion: 'no-verificable' }, '');
  const proposal = note({ id: 'PRP-ERP-20261201-PROP', tipo: 'propuesta', titulo: 'Mover', verificacion: 'no-verificable' }, '');
  const described = table(99, 'Las facturas que el SRI rechazó, una por intento.');

  const seen = [verified, checked, pending, unverifiable, returned, accepted, module, document, described, tables[0]!, user, proposal].map((entry) => [
    entry.id,
    confidenceOf(entry),
    searchFactor(entry),
  ]);
  assert.deepEqual(seen, [
    [verified.id, 'verificada', 1.3],
    [checked.id, 'verificada', 1.3],
    [pending.id, 'sin-verificar', 1],
    [unverifiable.id, 'sin-verificar', 1],
    [returned.id, 'devuelta', 0.3],
    [accepted.id, 'catalogo', 0.6],
    [module.id, 'catalogo', 0.6],
    [document.id, 'referencia', 0.4],
    [described.id, 'referencia', 0.4],
    [tables[0]!.id, 'referencia', 0.2],
    [user.id, 'referencia', 0.4],
    [proposal.id, 'referencia', 0.4],
  ]);
  assert.deepEqual(CONFIDENCE_FACTORS, { verificada: 1.3, 'sin-verificar': 1, devuelta: 0.3, catalogo: 0.6, referencia: 0.4 });
  assert.equal(UNDESCRIBED_TABLE_FACTOR, 0.2);
});

test('una consulta que coincide con todas: el fix verificado, después el pendiente, ninguna tabla entre los 5 primeros y el devuelto después de los dos (SC-2026-021)', () => {
  const index = new KnowledgeIndex();
  index.rebuild([...tables, ...options, returned, pending, verified, ...unrelated]);
  const query = 'factura descuento SRI rechaza';
  const tableIds = new Set(tables.map((entry) => entry.id));

  // By text alone the tables, with every word in their name, come first: the factors are what moves them.
  const byText = index.query(query, {}).map((hit) => hit.entry.id);
  assert.ok(
    byText.slice(0, 5).some((id) => tableIds.has(id)),
    `por texto, alguna tabla entre las 5 primeras: ${byText.slice(0, 5)}`,
  );

  const { hits, total } = index.search(query, {}, 50);
  const order = hits.map((hit) => hit.entry.id);
  assert.equal(total, 43, 'las 43 tienen las cuatro palabras');
  assert.deepEqual(order.slice(0, 2), [verified.id, pending.id]);
  assert.ok(!order.slice(0, 5).some((id) => tableIds.has(id)), `ninguna tabla entre los 5 primeros: ${order.slice(0, 5)}`);
  assert.ok(order.indexOf(returned.id) > order.indexOf(pending.id), 'el devuelto va después de los dos fixes');
  assert.deepEqual(
    order.slice(-20).every((id) => tableIds.has(id)),
    true,
    'las tablas sin descripción, al final',
  );
  // The score said is the one the order follows.
  assert.ok(hits.every((hit, i) => i === 0 || hits[i - 1]!.score >= hit.score));
});

test('una consulta de cuatro palabras trae primero las entradas que tienen las cuatro y total cuenta solo esas; completa con las que tienen tres, nunca con las de dos (SC-2026-021)', () => {
  const entry = (id: string, titulo: string, body: string, verificacion = 'pendiente') =>
    note(
      { id, tipo: 'conocimiento', titulo, verificacion, ...(verificacion === 'verificado' ? { verificado_por: '[[USR-rev]]' } : {}) },
      `## Descripción\n\n${body}\n`,
    );
  const four = [
    entry('CON-ERP-20261201-TOD1', 'Cierre diario', 'El arqueo de la caja chica antes del cierre.'),
    entry('CON-ERP-20261201-TOD2', 'Fondo fijo', 'Arqueo de caja chica y cierre del fondo.'),
    entry('CON-ERP-20261201-TOD3', 'Tesorería', 'Cierre con arqueo; la caja chica queda en cero.'),
  ];
  // Three of the four words, with them in the title and a person's verdict: a better text score, still after.
  const three = [
    entry('CON-ERP-20261201-TRE1', 'Arqueo de la caja chica', 'Lo firma el cajero.', 'verificado'),
    entry('CON-ERP-20261201-TRE2', 'Arqueo y cierre de caja', 'Al final del turno.', 'verificado'),
    entry('CON-ERP-20261201-TRE3', 'Caja chica: cierre', 'Una vez por semana.'),
    entry('CON-ERP-20261201-TRE4', 'Arqueo', 'De la caja chica en sucursales.'),
  ];
  const two = [
    entry('CON-ERP-20261201-DOS1', 'Arqueo de caja', 'Con dos firmas.', 'verificado'),
    entry('CON-ERP-20261201-DOS2', 'Cierre contable', 'El arqueo lo revisa contabilidad.'),
    entry('CON-ERP-20261201-DOS3', 'Caja', 'Cierre mensual.'),
  ];
  const index = new KnowledgeIndex();
  index.rebuild([...two, ...three, ...four]);
  const query = 'arqueo caja chica cierre';
  const idsOf = (list: Entry[]) => list.map((one) => one.id).sort();

  const { hits, total } = index.search(query, {}, 10);
  assert.equal(total, 3);
  assert.deepEqual(
    hits
      .slice(0, 3)
      .map((hit) => hit.entry.id)
      .sort(),
    idsOf(four),
  );
  assert.deepEqual(
    hits
      .slice(3)
      .map((hit) => hit.entry.id)
      .sort(),
    idsOf(three),
    'completa hasta limit con las de tres, sin las de dos',
  );
  const scores = hits.map((hit) => hit.score);
  assert.ok(Math.max(...scores.slice(3)) > Math.min(...scores.slice(0, 3)), `una de tres puntúa más y va después: ${scores}`);
  // Enough entries with every word for the page: none with three.
  const full = index.search(query, {}, 2);
  assert.deepEqual([full.total, full.hits.map((hit) => hit.entry.id).sort()], [3, idsOf(four)]);
  // Repeated words, accents and case count once: still four distinct terms.
  assert.equal(index.search('Arqueo, CAJA caja chica cierre', {}, 10).total, 3);
});

test('solo_verificadas deja lo que verificó una persona, en la búsqueda y en la lista (SC-2026-021)', () => {
  const accepted = note({ id: 'OPC-ERP-ACEPTADA', tipo: 'opcion', titulo: 'Factura aceptada', verificacion: 'verificado', verificacion_grupo: 'a1' }, '');
  const index = new KnowledgeIndex();
  index.rebuild([verified, pending, returned, accepted, ...tables.slice(0, 2)]);
  assert.deepEqual(
    index.search('factura', { verifiedOnly: true }, 10).hits.map((hit) => hit.entry.id),
    [verified.id],
  );
  assert.deepEqual(
    index.list({ verifiedOnly: true }).map((entry) => entry.id),
    [verified.id],
  );
});

test('la búsqueda arma el fragmento solo de lo que devuelve, y cargar muchas notas de una vez reenlaza el índice una sola vez (SC-2026-041)', async () => {
  const index = new KnowledgeIndex();
  index.rebuild([]);
  const relinks = index.stats.relinks;
  index.batch(() => {
    for (const entry of [...options, ...tables, ...unrelated]) index.upsert(entry);
  });
  assert.equal(index.stats.relinks - relinks, 1, 'ciento cuarenta notas, un solo reenlace');
  // The links are right after the batch: a note that names another is among its incoming.
  const linking = note(
    {
      id: 'CON-ERP-20261201-ENLA',
      tipo: 'conocimiento',
      titulo: 'Notas sobre facturas',
      verificacion: 'pendiente',
      relacionados: ['[[OPC-ERP-VENTAS-FACTURA-1]]'],
    },
    '## Descripción\n\nVer la opción de factura.\n',
  );
  await index.batch(async () => {
    await Promise.resolve();
    index.upsert(linking);
    assert.ok(!index.incoming('OPC-ERP-VENTAS-FACTURA-1').includes(linking.id), 'dentro del lote, los enlaces de antes');
  });
  assert.ok(index.incoming('OPC-ERP-VENTAS-FACTURA-1').includes(linking.id), 'al terminar, los nuevos');
  const single = index.stats.relinks;
  index.upsert(linking);
  assert.equal(index.stats.relinks - single, 1, 'fuera de un lote, cada cambio reenlaza');

  // The service cuts the page after the search (`paginate`) and reads the excerpt of the page alone.
  const snippets = index.stats.snippets;
  const found = index.search('factura descuento', {}, 5);
  assert.ok(found.hits.length > 5, 'la búsqueda trae todas las que tienen todas las palabras');
  assert.equal(index.stats.snippets - snippets, 0, 'sin leerlos, ningún fragmento');
  const page = found.hits.slice(0, 5);
  assert.ok(page.every((hit) => typeof hit.snippet === 'string' && hit.snippet.length > 0));
  const again = page.map((hit) => hit.snippet);
  assert.ok(
    again.every((snippet) => snippet.length > 0),
    'leerlo otra vez no lo vuelve a armar',
  );
  assert.equal(index.stats.snippets - snippets, 5, 'un fragmento por resultado mostrado, no por coincidencia');
});
