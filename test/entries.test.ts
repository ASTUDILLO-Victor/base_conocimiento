import assert from 'node:assert/strict';
import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { isoDate } from '../src/knowledge/ids.ts';
import { contentVersion } from '../src/vault/repository.ts';
import { actor, ADMIN, createFixture, openService, type Fixture } from './helpers.ts';

/** A creation alike to others of the test on purpose (SC-2026-035): it says why it is not the same. */
const OTHER_CASE = { distinta_porque: 'Otro caso de la prueba, distinto de los parecidos' };

/** The entry use cases the other suites do not reach: validation, history, relations, limits, pagination and reading. */

let fx: Fixture;
const dev = actor('dev1', 'contribuidor');
const reviewer = actor('rev1', 'revisor');
const ids: Record<string, string> = {};
const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';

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
      repositorio: ERP_REPO,
      tipo: 'fix',
      titulo: 'Anticipo aplicado dos veces',
      afecta: [ids['option']],
      estado: 'resuelto',
      campos: { tags: ['cobranza'], rama: 'master', commits: ['abc1234'] },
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

test('el estado de un cambio o una decisión lo declara quien registra; sin él, nada se crea', async () => {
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
  await assert.rejects(fx.service.create(dev, { project: 'ERP', tipo: 'fix', titulo: 'Cobro sin estado declarado', afecta: [ids['option']!] }), {
    code: 'INVALID_ARGUMENT',
    suggestion: 'corregir_campos',
    message: 'Falta el estado real de la entrada (reportado, en-analisis, resuelto, descartado)',
  });
  await assert.rejects(fx.service.create(dev, { project: 'ERP', tipo: 'decision', titulo: 'Decisión sin estado declarado' }), {
    code: 'INVALID_ARGUMENT',
    suggestion: 'corregir_campos',
    message: 'Falta el estado real de la entrada (propuesta, aceptada, reemplazada, rechazada)',
  });
  await assert.rejects(
    fx.service.create(dev, {
      project: 'ERP',
      tipo: 'fix',
      titulo: 'Cobro con el estado entre los campos',
      afecta: [ids['option']!],
      campos: { estado_cambio: 'resuelto' },
    }),
    { code: 'INVALID_ARGUMENT', message: /parámetro "estado"/ },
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

test('un cambio resuelto lleva su evidencia; el repositorio queda en el fix sin credenciales y la fecha de resolución la pone el servidor', async () => {
  const base = { project: 'ERP', tipo: 'fix' as const, afecta: [ids['option']!], allow_similar: OTHER_CASE };
  await assert.rejects(fx.service.create(dev, { ...base, titulo: 'Cobro resuelto sin evidencia', estado: 'resuelto' }), {
    code: 'VALIDATION_FAILED',
    suggestion: 'declarar_evidencia',
    details: { faltan: ['repositorio', 'rama', 'commits'] },
  });
  await assert.rejects(
    fx.service.create(dev, { ...base, titulo: 'Cobro resuelto a medias', estado: 'resuelto', repositorio: ERP_REPO, campos: { rama: 'master', commits: [] } }),
    { code: 'VALIDATION_FAILED', details: { faltan: ['commits'] } },
  );
  // A functionality carries the same evidence as a fix.
  const backed = await fx.service.create(dev, {
    ...base,
    tipo: 'funcionalidad',
    titulo: 'Conciliación de cobros por lotes',
    estado: 'resuelto',
    repositorio: 'https://dev1:token123@gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git',
    campos: { rama: 'master', commits: ['abc1234', 'def5678'], commits_en_rama: true },
  });
  const stored = (await fx.service.get(dev, { id: backed.id })).frontmatter;
  assert.deepEqual(
    ['repositorio', 'rama', 'commits', 'commits_en_rama', 'fecha_resolucion'].map((field) => stored[field]),
    [ERP_REPO, 'master', ['abc1234', 'def5678'], true, isoDate(new Date())],
    'la URL sin la credencial, y la fecha de hoy',
  );
  // Without a commit the honest state is en-analisis; the repository also comes among the fields, as the panel sends it.
  const open = await fx.service.create(dev, { ...base, titulo: 'Cobro todavía en análisis', estado: 'en-analisis', campos: { repositorio: ERP_REPO } });
  const openStored = (await fx.service.get(dev, { id: open.id })).frontmatter;
  assert.deepEqual([openStored['repositorio'], openStored['fecha_resolucion']], [ERP_REPO, undefined]);
  // Other types keep no repository: it is the evidence of a change in code.
  const knowledge = await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: 'El cobro se concilia por lotes', repositorio: ERP_REPO });
  assert.equal((await fx.service.get(dev, { id: knowledge.id })).frontmatter['repositorio'], undefined);
});

test('update_entry cuida la evidencia: comprueba el repositorio, pide motivo para reabrir o descartar, y un resuelto tocado queda respaldado', async () => {
  const id = ids['fix']!;
  const field = (campo: string, valor: string | string[] | number | null) => ({ op: 'set_field' as const, campo, valor });
  const update = async (operaciones: ReturnType<typeof field>[], motivo?: string) =>
    fx.service.update(dev, { id, expected_version: await versionOf(id), operaciones, motivo });
  const stored = async (...fields: string[]) => {
    const { frontmatter } = await fx.service.get(dev, { id });
    return fields.map((name) => frontmatter[name]);
  };

  await assert.rejects(update([field('repositorio', 'https://gitlab.test/otro/repo.git')]), { code: 'NOT_FOUND', suggestion: 'registrar_repositorio' });
  await assert.rejects(update([field('repositorio', 42)]), { code: 'INVALID_ARGUMENT', message: /URL del remoto/ });
  await update([field('repositorio', 'https://dev1:token123@gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git')]);
  assert.deepEqual(await stored('repositorio'), [ERP_REPO], 'guardado sin la credencial');
  const decision = await fx.service.create(dev, { project: 'ERP', tipo: 'decision', titulo: 'Los cobros se concilian a diario', estado: 'aceptada' });
  await assert.rejects(fx.service.update(dev, { id: decision.id, expected_version: decision.version, operaciones: [field('repositorio', ERP_REPO)] }), {
    code: 'INVALID_ARGUMENT',
    message: /no llevan repositorio/,
  });

  // Touching the evidence of a resolved change: it must stay complete; verificado is not a state.
  await assert.rejects(update([field('commits', [])]), { code: 'VALIDATION_FAILED', suggestion: 'declarar_evidencia', details: { faltan: ['commits'] } });
  await assert.rejects(update([field('estado_cambio', 'verificado')]), { code: 'VALIDATION_FAILED', suggestion: 'corregir_campos' });

  // Reopening or discarding is explained; the evidence stays, the resolution date goes and comes back.
  await assert.rejects(update([field('estado_cambio', 'en-analisis')]), {
    code: 'INVALID_ARGUMENT',
    suggestion: 'indicar_motivo',
    message: /de resuelto a en-analisis/,
  });
  await update([field('estado_cambio', 'en-analisis')], 'El cobro volvió a duplicarse en producción.');
  assert.deepEqual(await stored('estado_cambio', 'fecha_resolucion', 'commits'), ['en-analisis', undefined, ['abc1234']]);
  await update([field('estado_cambio', 'resuelto'), field('commits', ['abc1234', 'bcd2345'])]);
  assert.deepEqual(await stored('estado_cambio', 'fecha_resolucion'), ['resuelto', isoDate(new Date())]);
  await assert.rejects(update([field('estado_cambio', 'descartado')]), { code: 'INVALID_ARGUMENT', suggestion: 'indicar_motivo' });
  await update([field('estado_cambio', 'descartado')], 'No era un error del sistema.');
  await assert.rejects(update([field('estado_cambio', 'reportado')]), { code: 'INVALID_ARGUMENT', suggestion: 'indicar_motivo' });
  await update([field('estado_cambio', 'resuelto'), field('fecha_resolucion', '2026-11-10')], 'Sí era un error: el commit lo corrige.');
  assert.deepEqual(await stored('estado_cambio', 'fecha_resolucion'), ['resuelto', '2026-11-10'], 'la fecha que dio quien actualizó');
  await update([field('severidad', 'alta')]);
  assert.deepEqual(await stored('fecha_resolucion'), ['2026-11-10'], 'una actualización que no cambia el estado no mueve la fecha');

  // A change resolved before the rule, without evidence, is still completed by sections; adding evidence must complete it.
  const legacy = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'funcionalidad',
    titulo: 'Anticipos resueltos antes de la regla',
    afecta: [ids['option']!],
    estado: 'en-analisis',
  });
  const file = path.join(fx.config.vaultDir, legacy.ruta);
  await writeFile(file, (await readFile(file, 'utf8')).replace('estado_cambio: en-analisis', 'estado_cambio: resuelto'), 'utf8');
  await fx.service.syncManualChanges();
  const appended = await fx.service.update(dev, {
    id: legacy.id,
    expected_version: await versionOf(legacy.id),
    operaciones: [{ op: 'append_section', seccion: 'Pruebas y validaciones', contenido: 'Probado en caja.' }],
  });
  assert.equal(appended.sin_cambios, false);
  await assert.rejects(fx.service.update(dev, { id: legacy.id, expected_version: await versionOf(legacy.id), operaciones: [field('commits', ['abc1234'])] }), {
    code: 'VALIDATION_FAILED',
    suggestion: 'declarar_evidencia',
    details: { faltan: ['repositorio', 'rama'] },
  });
});

test('lo verificado vuelve a la cola cuando cambia lo que la entrada afirma, también al restaurarla; etiquetas y relaciones no la mueven', async () => {
  const { id } = await fx.service.create(dev, {
    project: 'ERP',
    repositorio: ERP_REPO,
    tipo: 'funcionalidad',
    titulo: 'Cobro con tarjeta en caja',
    afecta: [ids['option']!],
    estado: 'resuelto',
    campos: { rama: 'master', commits: ['abc1234'] },
    allow_similar: OTHER_CASE,
  });
  const field = (campo: string, valor: string | string[]) => ({ op: 'set_field' as const, campo, valor });
  const section = (contenido: string) => ({ op: 'append_section' as const, seccion: 'Pruebas y validaciones', contenido });
  const verify = { op: 'set_verdict' as const, veredicto: 'verificado' as const, nota: 'Probado en caja con una tarjeta real.' };
  const update = async (who: typeof dev, operaciones: Parameters<typeof fx.service.update>[1]['operaciones']) =>
    fx.service.update(who, { id, expected_version: await versionOf(id), operaciones });
  const verdict = async () => {
    const { frontmatter } = await fx.service.get(dev, { id });
    return ['verificacion', 'verificado_por', 'fecha_verificacion'].map((name) => frontmatter[name]);
  };
  const VERIFIED = ['verificado', '[[USR-rev1]]', isoDate(new Date())];
  const PENDING = ['pendiente', undefined, undefined];

  const verifiedAt = (await update(reviewer, [verify])).commit!;
  await update(dev, [field('tags', ['tarjeta']), { op: 'add_relation', campo: 'relacionados', destino_id: ids['module']! }]);
  assert.deepEqual(await verdict(), VERIFIED, 'etiquetas y relaciones no cambian lo que afirma');

  // Its evidence, its body or what it affects: back to the queue, without who verified it.
  for (const operaciones of [
    [field('commits', ['abc1234', 'bcd2345'])],
    [section('Probado con tarjeta de débito.')],
    [{ op: 'add_relation' as const, campo: 'afecta' as const, destino_id: ids['module']! }],
  ]) {
    await update(reviewer, [verify]);
    await update(dev, operaciones);
    assert.deepEqual(await verdict(), PENDING, JSON.stringify(operaciones));
  }
  await update(reviewer, [verify]);
  assert.deepEqual(await verdict(), VERIFIED);

  // A restored version was checked at another time, even if it was verified then; so was a deleted entry brought back.
  await fx.service.restore(ADMIN, { id, commit: verifiedAt, expected_version: await versionOf(id), motivo: 'Vuelve la versión verificada.' });
  assert.deepEqual(await verdict(), PENDING, 'restaurada');
  await update(reviewer, [verify]);
  const removal = await fx.service.propose(dev, { id, tipo_cambio: 'eliminar', expected_version: await versionOf(id), motivo: 'Duplicada.' });
  await fx.service.review(reviewer, { id: removal.id, decision: 'aprobar', comentario: 'De acuerdo.' });
  await fx.service.restore(ADMIN, { id, motivo: 'No estaba duplicada.' });
  assert.deepEqual(await verdict(), PENDING, 'eliminada y restaurada');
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
  // The confidentiality and the compliance flags change only through a proposal to restrict (SC-2026-041), even to
  // the value that is not sensitive.
  for (const [campo, valor] of [
    ['confidencialidad', 'interna'],
    ['datos_personales', false],
    ['datos_pago', true],
    ['toca_autenticacion', false],
    ['toca_multitenencia', null],
  ] as const) {
    await assert.rejects(
      fx.service.update(dev, { id: ids['fix']!, expected_version: fixVersion, operaciones: [{ op: 'set_field', campo, valor }] }),
      { code: 'SENSITIVE_CHANGE', suggestion: 'proponer_restringir', message: new RegExp(campo) },
      campo,
    );
  }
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

test('la lista de entradas filtra por quien la escribió primero, como la cola de verificación (SC-2026-050, criterio 3)', async () => {
  const ana = actor('ana', 'contribuidor');
  const beto = actor('beto', 'contribuidor');
  const hers = await fx.service.create(ana, { project: 'ERP', tipo: 'conocimiento', titulo: 'Cierre de caja con billetes rotos', allow_similar: OTHER_CASE });
  const his = await fx.service.create(beto, { project: 'ERP', tipo: 'conocimiento', titulo: 'Arqueo con monedas extranjeras', allow_similar: OTHER_CASE });
  // Edited by someone else afterwards: the author is still who wrote it first.
  await fx.service.update(ADMIN, {
    id: hers.id,
    expected_version: hers.version,
    operaciones: [{ op: 'set_field', campo: 'tags', valor: ['caja'] }],
  });
  const byAna = await fx.service.list(ADMIN, { project: 'ERP', tipo: ['conocimiento'], autor: 'ana', limit: 200 });
  assert.deepEqual(
    byAna.entries.map((entry) => entry.id),
    [hers.id],
    'solo la de ana, aunque la editó otro',
  );
  assert.ok(!byAna.entries.some((entry) => entry.id === his.id));
  assert.equal((await fx.service.list(ADMIN, { project: 'ERP', autor: 'nadie', limit: 200 })).total, 0, 'un autor que no escribió nada: lista vacía');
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

test('por módulo se encuentran también los cambios que lo afectan; un proyecto inexistente es un error; lo archivado queda fuera salvo que se pida', async () => {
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

  // Retiring an entry goes through a proposal (ADR-007); the administrator brings it back from the history.
  const option = ids['option']!;
  const before = await fx.git.head();
  const proposal = await fx.service.propose(dev, {
    id: option,
    tipo_cambio: 'archivar',
    expected_version: await versionOf(option),
    motivo: 'Opción retirada.',
  });
  await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Retirada.' });
  try {
    assert.ok(!has(await fx.service.list(dev, { project: 'ERP', limit: 50 }), option), 'una opción archivada no aparece');
    assert.ok(!has(await fx.service.search(dev, { query: 'anticipos', limit: 10 }), option), 'tampoco al buscar');
    assert.ok(has(await fx.service.list(dev, { project: 'ERP', estado: ['archivado'], limit: 50 }), option), 'salvo que se pida por estado');
    assert.ok(has(await fx.service.list(dev, { project: 'ERP', incluir_inactivas: true, limit: 50 }), option), 'o se pidan todas, como hace el panel');
  } finally {
    await fx.service.restore(ADMIN, { id: option, commit: before, expected_version: await versionOf(option), motivo: 'Vuelve a usarse.' });
  }
  assert.equal((await fx.service.get(dev, { id: option })).frontmatter['estado'], 'vigente');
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

test('por familia se busca y se lista en todos los proyectos de ella que el usuario ve, nunca junto con un proyecto', async () => {
  const fork = (codigo: string) =>
    fx.service.createProject(ADMIN, {
      codigo,
      nombre: `Fork ${codigo}`,
      descripcion: 'Fork de prueba de un mismo producto',
      tecnologias: [],
      repositorios: [`https://gitlab.viamatica.com/forks/${codigo.toLowerCase()}.git`],
      familia: 'forks-cartera',
    });
  await fork('FKA');
  await fork('FKB');
  const note = (project: string) =>
    fx.service.create(ADMIN, {
      project,
      tipo: 'conocimiento',
      titulo: `Redondeo de cuotas en ${project}`,
      secciones: { Descripción: 'Las cuotas se redondean al centavo.' },
    });
  const inA = await note('FKA');
  const inB = await note('FKB');
  const outside = await note('ERP');

  const ids = (found: { entries?: Array<{ id: string }>; results?: Array<{ id: string }> }) =>
    (found.entries ?? found.results ?? []).map((entry) => entry.id).sort();
  const searched = await fx.service.search(dev, { query: 'redondeo de cuotas', familia: 'forks-cartera', limit: 20 });
  assert.ok(
    searched.results.every((hit) => hit.proyecto === 'FKA' || hit.proyecto === 'FKB'),
    'solo los proyectos de la familia',
  );
  assert.ok([inA.id, inB.id].every((id) => ids(searched).includes(id)) && !ids(searched).includes(outside.id));
  assert.deepEqual(ids(await fx.service.list(dev, { familia: 'forks-cartera', tipo: ['conocimiento'], limit: 50 })), [inA.id, inB.id].sort());
  assert.ok(ids(await fx.service.search(dev, { query: 'redondeo de cuotas', limit: 10 })).includes(outside.id), 'sin familia, también el ERP');
  assert.deepEqual(
    ids(await fx.service.list(actor('dev-fka', 'contribuidor', ['FKA']), { familia: 'forks-cartera', tipo: ['conocimiento'], limit: 50 })),
    [inA.id],
    'solo lo que ve',
  );

  await assert.rejects(fx.service.list(dev, { project: 'FKA', familia: 'forks-cartera', limit: 10 }), {
    code: 'INVALID_ARGUMENT',
    message: /proyecto o la familia/,
  });
  await assert.rejects(fx.service.search(dev, { query: 'cuotas', familia: 'sin-proyectos', limit: 10 }), { code: 'NOT_FOUND' });
  await assert.rejects(
    fx.service.list(actor('dev-erp', 'contribuidor', ['ERP']), { familia: 'forks-cartera', limit: 10 }),
    { code: 'NOT_FOUND' },
    'ni la nombra a quien no la ve',
  );
});

test('en un proyecto de varios repositorios, get_project por la URL de uno trae sus módulos; un repositorio es de un solo proyecto', async () => {
  const backend = 'https://gitlab.viamatica.com/murano1/muranov3-ia/backend';
  const [finance, sales] = [`${backend}/financiero.git`, `${backend}/ventas.git`];
  const card = { nombre: 'Murano V3', descripcion: 'Microservicios', tecnologias: [] };
  await fx.service.createProject(ADMIN, { ...card, codigo: 'MV3', repositorios: [finance, sales] });
  const taken = (whose: RegExp) => (error: { code: string; message: string; details?: { problemas?: Array<{ campo: string }> } }) =>
    error.code === 'POSSIBLE_DUPLICATE' && error.details?.problemas?.[0]?.campo === 'repositorios' && whose.test(error.message);
  const copy = { ...card, codigo: 'MV3B', nombre: 'Murano V3 bis', repositorios: ['HTTPS://GitLab.viamatica.com/murano1/muranov3-ia/backend/ventas/'] };
  await assert.rejects(
    fx.service.createProject(ADMIN, copy),
    taken(/ya es del proyecto MV3: un repositorio es de un solo proyecto$/),
    'en otra forma de escribirlo',
  );
  await assert.rejects(fx.service.createProject(actor('admin-asm', 'admin', ['ASM']), copy), taken(/ya es de otro proyecto: /), 'sin nombrar lo que no ve');
  // The one form of an address (SC-2026-015): ssh, another transport or an option never reach the card.
  for (const wrong of ['git@gitlab.viamatica.com:murano1/muranov3-ia/backend/otro.git', '--upload-pack=touch x', 'file:///c:/repos/x.git']) {
    await assert.rejects(fx.service.createProject(ADMIN, { ...copy, repositorios: [wrong] }), { code: 'INVALID_ARGUMENT' }, wrong);
  }

  const module = (titulo: string, codigo: string) => fx.service.create(dev, { project: 'MV3', tipo: 'modulo', titulo, campos: { codigo_modulo: codigo } });
  const set = async (id: string, campo: string, valor: string) =>
    fx.service.update(dev, { id, expected_version: await versionOf(id), operaciones: [{ op: 'set_field', campo, valor }] });
  // A module keeps the repository declared among its fields (the panel, the CLI); the remote an agent works in is only checked.
  const fin = await fx.service.create(dev, { project: 'MV3', tipo: 'modulo', titulo: 'Financiero', campos: { codigo_modulo: 'FIN', repositorio: finance } });
  const vts = await module('Ventas', 'VTS');
  const plat = await fx.service.create(dev, { project: 'MV3', repositorio: sales, tipo: 'modulo', titulo: 'Plataforma', campos: { codigo_modulo: 'PLAT' } });
  assert.equal((await fx.service.get(dev, { id: plat.id })).frontmatter['repositorio'], undefined);
  for (const remote of [undefined, sales]) {
    await assert.rejects(
      fx.service.create(dev, {
        project: 'MV3',
        repositorio: remote,
        tipo: 'modulo',
        titulo: 'Nómina',
        campos: { codigo_modulo: 'NOM', repositorio: ERP_REPO },
      }),
      { code: 'WRONG_PROJECT', message: /es del proyecto ERP, no de MV3/ },
      'el declarado se comprueba también cuando el agente pasa su remoto',
    );
  }
  await set(vts.id, 'repositorio', sales);
  await set(vts.id, 'rama_principal', 'develop');

  const byFinance = await fx.service.project(dev, { project: 'git@gitlab.viamatica.com:murano1/muranov3-ia/backend/financiero.git' });
  assert.deepEqual([byFinance.ficha.id, byFinance.otros_proyectos], ['PRY-MV3', []]);
  assert.deepEqual(
    byFinance.modulos_del_repositorio.map((found) => [found.id, found.codigo_modulo, found.repositorio]),
    [[fin.id, 'FIN', finance]],
  );
  assert.deepEqual(byFinance.modulos.find((found) => found.id === vts.id)?.rama_principal, 'develop', 'cada módulo dice su repositorio y su rama');
  assert.deepEqual((await fx.service.project(dev, { project: 'MV3' })).modulos_del_repositorio, [], 'por código no se consultó ningún repositorio');

  // What is retired stays out of the project's picture.
  const handEdit = async (ruta: string, from: string, to: string) => {
    const file = path.join(fx.config.vaultDir, ruta);
    await writeFile(file, (await readFile(file, 'utf8')).replace(from, to), 'utf8');
    await fx.service.syncManualChanges();
  };
  await handEdit(plat.ruta, 'estado: vigente', 'estado: archivado');
  assert.ok(!(await fx.service.project(dev, { project: 'MV3' })).modulos.some((found) => found.id === plat.id), 'el módulo archivado no figura');

  // Two cards that share a repository (edited by hand): the answer names the other one, if the reader sees it.
  const other = await fx.service.createProject(ADMIN, { ...card, codigo: 'MV3X', nombre: 'Murano V3 extra', repositorios: [`${backend}/nomina.git`] });
  await handEdit(other.ruta, 'repositorios:\n', `repositorios:\n  - ${finance}\n`);
  const shared = await fx.service.project(dev, { project: finance });
  assert.deepEqual([shared.ficha.frontmatter['codigo'], ...shared.otros_proyectos].sort(), ['MV3', 'MV3X']);
  const onlyMv3 = await fx.service.project(actor('dev-v3', 'contribuidor', ['MV3']), { project: finance });
  assert.deepEqual([onlyMv3.ficha.id, onlyMv3.otros_proyectos], ['PRY-MV3', []]);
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

test('una entrada eliminada vuelve con restore_version sin expected_version, a su última versión o a un commit dado; una viva sigue exigiendo versión y commit', async () => {
  const note = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Cierre mensual de cartera',
    secciones: { Descripción: 'Primera versión del cierre.' },
  });
  const second = await fx.service.update(dev, {
    id: note.id,
    expected_version: note.version,
    operaciones: [{ op: 'replace_section', seccion: 'Descripción', contenido: 'Segunda versión del cierre.' }],
  });
  const removal = await fx.service.propose(dev, { id: note.id, tipo_cambio: 'eliminar', expected_version: second.version, motivo: 'Ya no aplica.' });
  await fx.service.review(reviewer, { id: removal.id, decision: 'aprobar', comentario: 'De acuerdo.' });
  await assert.rejects(fx.service.get(ADMIN, { id: note.id }), { code: 'NOT_FOUND' });

  // The history of a deleted entry is that of its file: where it died, and the last commit where it lived.
  const history = await fx.service.history(ADMIN, { id: note.id, limit: 10 });
  const [deletion, updated, created] = history.commits;
  assert.equal(history.commits.length, 3);
  assert.deepEqual([history.eliminada, history.eliminada_en], [true, deletion!.sha]);
  assert.deepEqual([deletion!.operation, updated!.operation, created!.operation], ['aprobar-eliminar', 'actualizar', 'crear']);
  // The last commit where it lived is the parent of the deletion (here, the one that filed the proposal), not a commit of the file itself.
  assert.notEqual(history.ultima_version, updated!.sha);
  assert.match(await fx.git.show(history.ultima_version!, history.ruta), /Segunda versión del cierre\./);
  await assert.rejects(fx.git.show(history.eliminada_en!, history.ruta), 'en el commit del borrado el archivo ya no está');
  // Whoever has no access to its project hears what an ID that never existed hears (SC-2026-041).
  await assert.rejects(fx.service.history(actor('ajeno', 'contribuidor', ['ASM']), { id: note.id, limit: 10 }), {
    code: 'NOT_FOUND',
    message: `No existe la entrada ${note.id}`,
  });

  // A live entry keeps its optimistic lock: without the version or the commit nothing is written.
  const head = await fx.git.head();
  await assert.rejects(fx.service.restore(ADMIN, { id: ids['module']!, commit: head, motivo: 'prueba' }), { code: 'INVALID_ARGUMENT', suggestion: 'releer' });
  await assert.rejects(fx.service.restore(ADMIN, { id: ids['module']!, expected_version: await versionOf(ids['module']!), motivo: 'prueba' }), {
    code: 'INVALID_ARGUMENT',
  });
  assert.equal(await fx.git.head(), head);

  // The original path must be free: a stray file there is never overwritten.
  const stray = path.join(fx.config.vaultDir, ...history.ruta.split('/'));
  await writeFile(stray, '# otro archivo\n', 'utf8');
  await assert.rejects(fx.service.restore(ADMIN, { id: note.id, motivo: 'prueba' }), { code: 'WRITE_FAILED', suggestion: 'avisar_administrador' });
  await rm(stray);
  assert.equal(await fx.git.head(), head);

  // Back to the last version before the deletion, in its original path, as a new commit.
  const restored = await fx.service.restore(ADMIN, { id: note.id, motivo: 'Borrada por error.' });
  assert.equal(restored.ruta, history.ruta);
  const back = await fx.service.get(ADMIN, { id: note.id, section: 'Descripción' });
  assert.equal((back as { section?: string }).section, 'Segunda versión del cierre.');
  assert.equal(back.version, restored.version);
  const afterwards = await fx.service.history(ADMIN, { id: note.id, limit: 1 });
  assert.equal(afterwards.eliminada, undefined);
  assert.equal(afterwards.commits[0]?.operation, 'restaurar');
  assert.equal(afterwards.commits[0]?.subject, `kb(restaurar): ${note.id} desde ${history.ultima_version!.slice(0, 8)}`);

  // Deleted again and brought back to an explicit commit: the first version.
  const again = await fx.service.propose(dev, { id: note.id, tipo_cambio: 'eliminar', expected_version: back.version, motivo: 'Otra vez.' });
  await fx.service.review(reviewer, { id: again.id, decision: 'aprobar', comentario: 'De acuerdo.' });
  await fx.service.restore(ADMIN, { id: note.id, commit: created!.sha, motivo: 'La primera versión era la buena.' });
  assert.equal(((await fx.service.get(ADMIN, { id: note.id, section: 'Descripción' })) as { section?: string }).section, 'Primera versión del cierre.');

  // What never existed, or did not exist at that commit, stays NOT_FOUND; only an administrator restores.
  await assert.rejects(fx.service.restore(ADMIN, { id: 'CON-ERP-20261105-NADA', motivo: 'prueba' }), { code: 'NOT_FOUND' });
  await assert.rejects(fx.service.history(ADMIN, { id: 'CON-ERP-20261105-NADA', limit: 5 }), { code: 'NOT_FOUND' });
  const third = await fx.service.propose(dev, { id: note.id, tipo_cambio: 'eliminar', expected_version: await versionOf(note.id), motivo: 'Y otra.' });
  await fx.service.review(reviewer, { id: third.id, decision: 'aprobar', comentario: 'De acuerdo.' });
  const initial = (await fx.service.history(ADMIN, { project: 'ERP', limit: 100 })).commits.at(-1)!;
  await assert.rejects(fx.service.restore(ADMIN, { id: note.id, commit: initial.sha, motivo: 'prueba' }), { code: 'NOT_FOUND' });
  await assert.rejects(fx.service.restore(dev, { id: note.id, motivo: 'prueba' }), { code: 'FORBIDDEN' });
  // One of another project hears what an ID that does not exist hears (SC-2026-041).
  await assert.rejects(fx.service.restore(actor('otro-admin', 'admin', ['ASM']), { id: note.id, motivo: 'prueba' }), {
    code: 'NOT_FOUND',
    message: `No existe la entrada ${note.id}`,
  });
  await assert.rejects(fx.service.history(actor('otro-admin', 'admin', ['ASM']), { id: note.id, limit: 5 }), {
    code: 'NOT_FOUND',
    message: `No existe la entrada ${note.id}`,
  });
  await assert.rejects(fx.service.get(ADMIN, { id: note.id }), { code: 'NOT_FOUND' }, 'nadie la restauró');
});

test('un documento eliminado vuelve con su adjunto, byte por byte, desde el mismo commit', async () => {
  const pdf = Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n', 'latin1');
  const doc = await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'manual-cartera.pdf', bytes: pdf, titulo: 'Manual de cartera' });
  const attachment = path.join(fx.config.vaultDir, ...doc.archivo.split('/'));
  assert.ok((await readFile(attachment)).equals(pdf));

  const removal = await fx.service.propose(ADMIN, {
    id: doc.id,
    tipo_cambio: 'eliminar',
    expected_version: await versionOf(doc.id),
    motivo: 'Versión obsoleta.',
  });
  await fx.service.review(reviewer, { id: removal.id, decision: 'aprobar', comentario: 'De acuerdo.' });
  await assert.rejects(fx.service.get(ADMIN, { id: doc.id }), { code: 'NOT_FOUND' });
  await assert.rejects(readFile(attachment), 'el adjunto se fue con la ficha');

  const restored = await fx.service.restore(ADMIN, { id: doc.id, motivo: 'Todavía se consulta.' });
  assert.equal((await fx.service.get(ADMIN, { id: doc.id })).version, restored.version);
  assert.ok((await readFile(attachment)).equals(pdf), 'el adjunto vuelve idéntico');
  const report = await fx.service.auditVault(ADMIN);
  assert.deepEqual([report.documentos_sin_archivo, report.documentos_modificados, report.adjuntos_sin_ficha], [[], [], []]);
});

test('la papelera lista lo eliminado con quién, cuándo y el motivo de la propuesta, una vez por entrada y en páginas; lo restaurado sale de ella con su adjunto (SC-2026-027)', async () => {
  const pdf = Buffer.from('%PDF-1.4\n%papelera\n%%EOF\n', 'latin1');
  const doc = await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'tarifario-viejo.pdf', bytes: pdf, titulo: 'Tarifario de cobranza viejo' });
  const removal = await fx.service.propose(ADMIN, {
    id: doc.id,
    tipo_cambio: 'eliminar',
    expected_version: await versionOf(doc.id),
    motivo: 'Lo reemplaza el tarifario nuevo.',
  });
  await fx.service.review(reviewer, { id: removal.id, decision: 'aprobar', comentario: 'De acuerdo.' });
  const deletion = (await fx.service.history(ADMIN, { id: doc.id, limit: 1 })).eliminada_en;

  const trash = await fx.service.listDeleted(reviewer, { project: 'ERP', limit: 20 });
  const row = trash.results.find((result) => result.id === doc.id);
  assert.ok(row, 'el documento eliminado está en la papelera');
  assert.equal(row.tipo, 'documento');
  assert.equal(row.titulo, 'Tarifario de cobranza viejo');
  assert.equal(row.proyecto, 'ERP');
  assert.equal(row.commit, deletion);
  assert.equal(row.propuesta, removal.id);
  assert.equal(row.motivo, 'Lo reemplaza el tarifario nuevo.');
  assert.ok(row.eliminada_por, 'quién');
  assert.match(row.eliminada_en, /^\d{4}-\d{2}-\d{2}T/, 'cuándo');

  // Removed, restored and removed again: in pages of one commit it appears once, by its last removal.
  const twice = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Retención en la fuente de anticipos',
    secciones: { Descripción: 'Se calcula al aplicar el anticipo.' },
  });
  const removeTwice = async (reason: string) => {
    const proposal = await fx.service.propose(dev, { id: twice.id, tipo_cambio: 'eliminar', expected_version: await versionOf(twice.id), motivo: reason });
    await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'De acuerdo.' });
  };
  await removeTwice('Primera baja.');
  await fx.service.restore(ADMIN, { id: twice.id, motivo: 'Por error.' });
  await removeTwice('Segunda baja.');
  const seen: string[] = [];
  let cursor: string | undefined;
  let pages = 0;
  do {
    const page = await fx.service.listDeleted(reviewer, { limit: 1, ...(cursor ? { cursor } : {}) });
    seen.push(...page.results.map((result) => `${result.titulo}: ${result.motivo}`));
    cursor = page.next_cursor;
    pages++;
    // A row twice means a page repeated another one: no need to read further.
  } while (cursor && pages < 100 && new Set(seen).size === seen.length);
  assert.equal(new Set(seen).size, seen.length, 'ninguna fila se repite entre páginas');
  assert.equal(cursor, undefined, 'las páginas terminan');
  assert.deepEqual(
    seen.filter((row) => row.startsWith('Retención en la fuente de anticipos')),
    ['Retención en la fuente de anticipos: Segunda baja.'],
    'una vez, por su última baja, aunque se eliminó dos veces',
  );
  assert.equal(seen.filter((row) => row.startsWith('Tarifario de cobranza viejo')).length, 1);

  const elsewhere = await fx.service.listDeleted(actor('rev-asm', 'revisor', ['ASM']), { limit: 50 });
  assert.equal(
    elsewhere.results.some((result) => result.proyecto !== 'ASM'),
    false,
    'quien ve otro proyecto no ve lo de ERP',
  );
  await assert.rejects(fx.service.listDeleted(dev, { limit: 20 }), { code: 'FORBIDDEN' }, 'la ven los revisores');

  await fx.service.restore(ADMIN, { id: doc.id, motivo: 'Todavía se consulta.' });
  const attachment = path.join(fx.config.vaultDir, ...doc.archivo.split('/'));
  assert.ok((await readFile(attachment)).equals(pdf), 'vuelve con su adjunto');
  assert.equal(
    (await fx.service.listDeleted(reviewer, { project: 'ERP', limit: 20 })).results.some((result) => result.id === doc.id),
    false,
    'ya no está',
  );
});

test('el historial se pagina hasta el primer commit: con páginas de 2, el quinto llega en la tercera (SC-2026-027; el panel pide 30)', async () => {
  const note = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Bitácora de conciliaciones bancarias',
    secciones: { Descripción: 'Versión 0.' },
  });
  // Four more commits of the file straight in git: the history is git's, and each commit costs seconds here.
  const file = path.join(fx.config.vaultDir, ...note.ruta.split('/'));
  const original = await readFile(file, 'utf8');
  for (let n = 1; n <= 4; n++) {
    await writeFile(file, `${original}\nRevisión ${n}.\n`, 'utf8');
    await fx.git.commitPaths([note.ruta], `prueba: revisión ${n}`, { name: 'Prueba', email: 'prueba@test.local' });
  }
  const first = await fx.service.history(ADMIN, { id: note.id, limit: 2 });
  assert.deepEqual([first.commits.length, first.next_cursor], [2, '2']);
  const second = await fx.service.history(ADMIN, { id: note.id, limit: 2, cursor: first.next_cursor });
  assert.deepEqual([second.commits.length, second.next_cursor], [2, '4']);
  const third = await fx.service.history(ADMIN, { id: note.id, limit: 2, cursor: second.next_cursor });
  assert.equal(third.commits.length, 1, 'el de la creación');
  assert.equal(third.commits[0]?.operation, 'crear');
  assert.equal(third.next_cursor, undefined, 'no hay más atrás');
  assert.equal(new Set([...first.commits, ...second.commits, ...third.commits].map((commit) => commit.sha)).size, 5, 'sin repetir ninguno');
  const project = await fx.service.history(ADMIN, { project: 'ERP', limit: 1 });
  assert.equal(project.next_cursor, '1', 'el historial del proyecto también se pagina');
});

test('«Pendientes» de Entradas cuenta lo mismo que la cola; la lista filtra por etiqueta y se ordena por título o por creación (SC-2026-027)', async () => {
  // Archived without a verdict: it keeps `verificacion: pendiente`, and the queue leaves it out, so the list does too.
  const shelved = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Cierre de caja chica archivado',
    secciones: { Descripción: 'Se dejó de usar.' },
  });
  const archiving = await fx.service.propose(dev, { id: shelved.id, tipo_cambio: 'archivar', expected_version: shelved.version, motivo: 'Ya no se usa.' });
  await fx.service.review(reviewer, { id: archiving.id, decision: 'aprobar', comentario: 'De acuerdo.' });
  const archived = await fx.service.get(ADMIN, { id: shelved.id });
  assert.deepEqual([archived.frontmatter['estado'], archived.frontmatter['verificacion']], ['archivado', 'pendiente']);
  const pending = await fx.service.list(reviewer, { verificacion: 'pendiente', limit: 200, incluir_inactivas: true });
  assert.equal(
    pending.entries.some((entry) => entry.id === shelved.id),
    false,
    'lo archivado no espera verificación, como en la cola',
  );
  const knowledge = await fx.service.verificationQueue(reviewer, { clase: 'conocimiento', limit: 1 });
  const catalog = await fx.service.verificationQueue(reviewer, { clase: 'catalogo', limit: 1 });
  assert.ok(pending.total > 0);
  assert.equal(pending.total, knowledge.total + catalog.total, 'la misma cuenta que la cola');
  const kinds = new Set<string>(pending.entries.map((entry) => entry.tipo));
  for (const outside of ['usuario', 'propuesta', 'indice']) assert.equal(kinds.has(outside), false, `sin ${outside}`);

  const tagged = await fx.service.list(reviewer, { project: 'ERP', tags: ['cobranza'], limit: 50 });
  assert.ok(tagged.entries.some((entry) => entry.id === ids['fix']));
  for (const entry of tagged.entries) {
    const tags = (await fx.service.get(ADMIN, { id: entry.id })).frontmatter['tags'];
    assert.ok(Array.isArray(tags) && tags.includes('cobranza'), `${entry.id} lleva la etiqueta`);
  }

  const byTitle = (await fx.service.list(reviewer, { project: 'ERP', orden: 'titulo', limit: 200 })).entries.map((entry) => entry.titulo);
  assert.deepEqual(
    byTitle,
    [...byTitle].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })),
  );
  // A day later, through a service with its own clock: the newest creation goes first, the oldest last.
  const tomorrow = await openService(fx, { now: () => new Date(Date.now() + 86_400_000) });
  const newest = await tomorrow.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Arqueo de caja del día siguiente',
    secciones: { Descripción: 'Se crea un día después.' },
  });
  const byCreation = (await tomorrow.list(reviewer, { project: 'ERP', orden: 'creado', limit: 200 })).entries;
  assert.equal(byCreation[0]?.id, newest.id, 'lo creado al último va primero');
  assert.equal(byCreation.at(-1)?.id, 'PRY-ERP', 'la ficha del proyecto, creada antes que todo, va al final');
});

test('las opciones de un módulo, con su estado, su verificación y cuántas entradas las nombran (SC-2026-027)', async () => {
  const { results } = await fx.service.moduleOptions(reviewer, 'ERP', ids['module']!);
  const option = results.find((result) => result.id === ids['option']);
  assert.ok(option);
  assert.equal(option.titulo, 'Registro de anticipos');
  assert.equal(option.verificacion, 'pendiente');
  assert.ok(option.nombrada_por >= 1, 'el fix que la afecta la nombra');
  await assert.rejects(fx.service.moduleOptions(reviewer, 'ERP', ids['option']!), { code: 'NOT_FOUND' }, 'una opción no es un módulo');
  await assert.rejects(fx.service.moduleOptions(actor('rev-asm', 'revisor', ['ASM']), 'ERP', ids['module']!), { code: 'FORBIDDEN' });
});

test('un usuario, un índice y una propuesta nuevos nacen no-verificable: nadie los verifica; el conocimiento nace pendiente (SC-2026-018)', async () => {
  await fx.service.createUser(ADMIN, {
    user: 'nueva.persona',
    name: 'Nueva Persona',
    email: 'nueva@test.local',
    role: 'lector',
    projects: ['ERP'],
    validDays: 30,
  });
  assert.equal((await fx.service.get(ADMIN, { id: 'USR-nueva.persona' })).frontmatter['verificacion'], 'no-verificable', 'el usuario');
  await fx.service.createProject(ADMIN, {
    codigo: 'CASAV',
    nombre: 'muranov2_erp_casav',
    descripcion: 'ERP de CASAV',
    tecnologias: [],
    repositorios: ['https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_casav.git'],
  });
  assert.equal((await fx.service.get(ADMIN, { id: 'IDX-CASAV' })).frontmatter['verificacion'], 'no-verificable', 'el índice');
  assert.equal((await fx.service.get(ADMIN, { id: 'PRY-CASAV' })).frontmatter['verificacion'], 'pendiente', 'la ficha del proyecto es catálogo');
  const note = await fx.service.create(dev, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Algo que se propone archivar',
    repositorio: ERP_REPO,
    secciones: { Descripción: 'Texto.' },
  });
  assert.equal((await fx.service.get(dev, { id: note.id })).frontmatter['verificacion'], 'pendiente', 'el conocimiento');
  const proposal = await fx.service.propose(dev, { id: note.id, tipo_cambio: 'archivar', expected_version: note.version, motivo: 'Prueba.' });
  assert.equal((await fx.service.get(ADMIN, { id: proposal.id })).frontmatter['verificacion'], 'no-verificable', 'la propuesta');
});

test('el veredicto lleva su nota: los tres guardan quién, cuándo y la nota; sin nota es 400; quien la escribió no la verifica pero la puede devolver; set_field verificacion es 400 (SC-2026-019)', async () => {
  const writer = actor('escritora', 'revisor');
  const checker = actor('verificador', 'revisor');
  const note = await fx.service.create(writer, {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Cómo se cierra la caja chica cada día',
    repositorio: ERP_REPO,
    secciones: { Descripción: 'Al final del día, con el arqueo.' },
  });
  const read = async () => (await fx.service.get(ADMIN, { id: note.id })).frontmatter;
  const give = async (who: typeof writer, veredicto: 'verificado' | 'devuelta' | 'no-verificable', nota: string) =>
    fx.service.update(who, { id: note.id, expected_version: await versionOf(note.id), operaciones: [{ op: 'set_verdict', veredicto, nota }] });

  await assert.rejects(
    fx.service.update(checker, {
      id: note.id,
      expected_version: await versionOf(note.id),
      operaciones: [{ op: 'set_field', campo: 'verificacion', valor: 'verificado' }],
    }),
    { code: 'INVALID_ARGUMENT', message: /set_verdict/ },
  );
  await assert.rejects(give(checker, 'verificado', 'Está bien.'), { code: 'INVALID_ARGUMENT' }, 'sin una nota de lo que se comprobó');
  await assert.rejects(give(writer, 'verificado', 'Lo comprobé yo misma contra el código.'), { code: 'OWN_ENTRY' });
  await assert.rejects(give(dev, 'verificado', 'Lo comprobé contra el código del repositorio.'), { code: 'FORBIDDEN' }, 'un contribuidor no da veredictos');

  await assert.rejects(
    fx.service.update(checker, {
      id: note.id,
      expected_version: await versionOf(note.id),
      operaciones: [
        { op: 'set_verdict', veredicto: 'verificado', nota: 'Revisé el arqueo y coincide con el código.' },
        { op: 'replace_section', seccion: 'Descripción', contenido: 'Otra cosa.' },
      ],
    }),
    { code: 'INVALID_ARGUMENT', message: /va solo/ },
  );

  const editor = (await read())['actualizado_por'];
  await give(checker, 'devuelta', 'Falta decir quién firma el arqueo.');
  let after = await read();
  assert.deepEqual(
    [after['verificacion'], after['verificado_por'], after['nota_verificacion'], after['actualizado_por'], typeof after['fecha_verificacion']],
    ['devuelta', '[[USR-verificador]]', 'Falta decir quién firma el arqueo.', editor, 'string'],
    'un veredicto no cuenta como edición: quien la editó por última vez sigue siendo la autora',
  );
  await give(writer, 'devuelta', 'Me falta decir quién firma el arqueo.');
  assert.equal((await read())['verificado_por'], '[[USR-escritora]]', 'su autora también la puede devolver');

  // Its author edits it: it waits again, and the note stays only in the history.
  await fx.service.update(writer, {
    id: note.id,
    expected_version: await versionOf(note.id),
    operaciones: [{ op: 'replace_section', seccion: 'Descripción', contenido: 'Al final del día, con el arqueo que firma el cajero.' }],
  });
  after = await read();
  assert.deepEqual([after['verificacion'], after['nota_verificacion']], ['pendiente', undefined]);
  // Whoever edited it last does not verify it either, though it did not write it.
  const second = actor('editora', 'revisor');
  await fx.service.update(second, {
    id: note.id,
    expected_version: await versionOf(note.id),
    operaciones: [{ op: 'append_section', seccion: 'Descripción', contenido: 'Lo firma el cajero de turno.' }],
  });
  await assert.rejects(give(second, 'verificado', 'Revisé el arqueo contra el módulo de caja.'), { code: 'OWN_ENTRY' });

  await give(checker, 'verificado', 'Revisé el arqueo en el módulo de caja y coincide.');
  after = await read();
  assert.deepEqual(
    [after['verificacion'], after['verificado_por'], after['nota_verificacion']],
    ['verificado', '[[USR-verificador]]', 'Revisé el arqueo en el módulo de caja y coincide.'],
  );
  await give(checker, 'no-verificable', 'No hay ambiente donde reproducir el cierre.');
  assert.deepEqual([(await read())['verificacion'], (await read())['nota_verificacion']], ['no-verificable', 'No hay ambiente donde reproducir el cierre.']);

  const month = new Date().toISOString().slice(0, 7);
  const lines = (await fx.audit.read(month, { tool: 'verificar_entrada', limit: 50 })).records.filter(
    (line) => line.ids.includes(note.id) && line.result === 'ok',
  );
  assert.deepEqual(
    lines.map((line) => line.veredicto),
    ['no-verificable', 'verificado', 'devuelta', 'devuelta'],
    'la auditoría nombra el veredicto, sin la nota, de la más nueva a la más vieja',
  );
  assert.ok(lines.every((line) => !JSON.stringify(line).includes('arqueo')));
});

test('un veredicto no es un cambio sensible: una nota restringida se verifica sin propuesta (SC-2026-019)', async () => {
  const proposal = await fx.service.propose(dev, {
    project: 'ERP',
    tipo_cambio: 'crear',
    nueva_entrada: {
      tipo: 'conocimiento',
      titulo: 'Dónde se piden las claves del banco de pruebas',
      campos: { confidencialidad: 'restringida' },
      secciones: { Descripción: 'Se piden a tesorería; nunca se escriben aquí.' },
    },
    motivo: 'Documentar dónde se piden.',
  });
  const result = await fx.service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Solo dice dónde pedirlas.' });
  const id = String(result.entrada);
  const checker = actor('verificadora', 'revisor');
  await fx.service.update(checker, {
    id,
    expected_version: await versionOf(id),
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Tesorería confirma que las da ella, por canal privado.' }],
  });
  const { frontmatter } = await fx.service.get(ADMIN, { id });
  assert.deepEqual([frontmatter['confidencialidad'], frontmatter['verificacion']], ['restringida', 'verificado']);
});

test('el conocimiento guarda las rutas de los archivos de los que habla con su repositorio; una ruta absoluta o que sale del repositorio no (SC-2026-035)', async () => {
  const knowledge = (rutas: unknown, repositorio: string | undefined = ERP_REPO) =>
    fx.service.create(dev, {
      project: 'ERP',
      ...(repositorio ? { repositorio } : {}),
      tipo: 'conocimiento',
      titulo: `Dónde se calcula la retención ${Math.random().toString(36).slice(2, 8)}`,
      campos: { rutas_codigo: rutas as string[] },
      allow_similar: OTHER_CASE,
    });
  const created = await knowledge(['.\\application\\models\\Retencion.php', 'application/views/retencion.phtml', 'application/views/retencion.phtml']);
  const read = await fx.service.get(dev, { id: created.id });
  assert.deepEqual(
    read.frontmatter['rutas_codigo'],
    ['application/models/Retencion.php', 'application/views/retencion.phtml'],
    'relativas, con barras, sin repetir',
  );
  assert.equal(read.frontmatter['repositorio'], ERP_REPO);
  for (const [bad, why] of [
    ['/etc/passwd', /es absoluta/],
    ['C:\\kb\\vault\\a.md', /es absoluta/],
    ['../otro/a.php', /sale del repositorio/],
    ['src/../../a.php', /sale del repositorio/],
  ] as const) {
    await assert.rejects(knowledge([bad]), { code: 'INVALID_ARGUMENT', message: why }, bad);
  }
  await assert.rejects(
    knowledge(['src/a.php'], ''),
    { code: 'INVALID_ARGUMENT', message: /indique el repositorio/ },
    'sin repositorio, las rutas no dicen nada',
  );
  // Changed later with set_field, the same rule.
  const { version } = await fx.service.get(dev, { id: created.id });
  await fx.service.update(dev, {
    id: created.id,
    expected_version: version,
    operaciones: [{ op: 'set_field', campo: 'rutas_codigo', valor: ['./library/Retencion.php'] }],
  });
  assert.deepEqual((await fx.service.get(dev, { id: created.id })).frontmatter['rutas_codigo'], ['library/Retencion.php']);
  const again = await fx.service.get(dev, { id: created.id });
  await assert.rejects(
    fx.service.update(dev, { id: created.id, expected_version: again.version, operaciones: [{ op: 'set_field', campo: 'rutas_codigo', valor: ['../a.php'] }] }),
    { code: 'INVALID_ARGUMENT', message: /sale del repositorio/ },
  );
});
