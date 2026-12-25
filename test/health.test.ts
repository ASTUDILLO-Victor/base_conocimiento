import assert from 'node:assert/strict';
import { appendFile, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { VERIFIABLE_TYPES } from '../src/knowledge/types.ts';
import { NOTICE_ACTIONS } from '../src/service/health.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { miniGraph } from './graph-fixtures.ts';
import { ADMIN, actor, createFixture, openService, type Fixture } from './helpers.ts';
import { VaultRepository } from '../src/vault/repository.ts';
import type { AddressInfo } from 'node:net';
import { UserStore } from '../src/access/users.ts';
import { createHttpApp } from '../src/http/app.ts';
import { MemoryAccounts } from './memory-accounts.ts';

/** A creation alike to others of the test on purpose (SC-2026-035): it says why it is not the same. */
const OTHER_CASE = { distinta_porque: 'Otro caso de la prueba, distinto de los parecidos' };

const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';

let fx: Fixture;
let service: KnowledgeService;
let clock = new Date('2026-10-29T10:00:00.000Z');

const vault = (relative: string) => path.join(fx.config.vaultDir, ...relative.split('/'));

before(async () => {
  fx = await createFixture();
  // A service of its own over the fixture's vault, with a clock the tests move.
  service = await openService(fx, { now: () => clock });
});

after(async () => {
  await fx.cleanup();
});

test('el estado informa el commit servido, las entradas y cuándo terminó la última sincronización', async () => {
  const status = service.status();
  assert.equal(status.served_commit, await fx.git.head());
  assert.equal(status.entradas, (await service.list(ADMIN, { limit: 1000 })).total);
  assert.deepEqual(status.problemas_de_carga, []);
  assert.equal(status.ultima_sincronizacion, '2026-10-29T10:00:00.000Z');

  // A run without changes still counts: it shows the loop is alive.
  clock = new Date('2026-10-29T10:00:30.000Z');
  assert.deepEqual(await service.syncManualChanges(), []);
  assert.equal(service.status().ultima_sincronizacion, '2026-10-29T10:00:30.000Z');
  assert.equal(service.status().served_commit, status.served_commit);
});

test('el estado del administrador dice qué código corre el servidor, tal como estaba al arrancar; un comando de una vez no lo dice (SC-2026-037)', async () => {
  assert.equal((await service.vaultStatus(ADMIN)).codigo, undefined, 'este servicio arrancó sin saberlo');
  const code = { kb_mcp: '0.1.0', carpeta: 'C:\\kb\\kb-mcp', commit: 'a'.repeat(40), rama: 'main', commits: 184, sin_confirmar: 2 };
  const served = await openService(fx, { code });
  assert.deepEqual((await served.vaultStatus(ADMIN)).codigo, code);
  assert.equal('codigo' in served.status(), false, 'lo que responde sin token no describe la máquina');
});

test('una edición manual en el servidor cambia el commit servido', async () => {
  const previous = service.status().served_commit;
  const project = await service.get(ADMIN, { id: 'PRY-ERP' });
  await appendFile(vault(project.ruta), '\nEditado en Obsidian.\n', 'utf8');
  clock = new Date('2026-10-29T10:01:00.000Z');
  await service.syncManualChanges();
  const status = service.status();
  assert.notEqual(status.served_commit, previous);
  assert.equal(status.served_commit, await fx.git.head());
  assert.equal(status.ultima_sincronizacion, '2026-10-29T10:01:00.000Z');
});

test('una nota rota figura en el estado hasta que se borra, sin repetirse si se vuelve a editar', async () => {
  const broken = 'Proyectos/muranov2-erp/Nota rota.md';
  await writeFile(vault(broken), '---\ntipo: conocimiento\ntitulo: Sin id\n---\n\nTexto.\n', 'utf8');
  await service.syncManualChanges();
  assert.deepEqual(service.status().problemas_de_carga, [{ path: broken, message: 'falta el campo "id"' }]);

  await appendFile(vault(broken), '\nOtra línea, todavía sin id.\n', 'utf8');
  await service.syncManualChanges();
  assert.equal(service.status().problemas_de_carga.length, 1);

  await rm(vault(broken));
  await service.syncManualChanges();
  assert.deepEqual(service.status().problemas_de_carga, []);
});

test('una nota sin frontmatter en Proyectos/ es un problema tanto al sincronizar como al arrancar', async () => {
  const loose = 'Proyectos/muranov2-erp/Apunte suelto.md';
  await writeFile(vault(loose), 'Texto pegado sin frontmatter.\n', 'utf8');
  await service.syncManualChanges();
  const expected = [{ path: loose, message: 'nota sin frontmatter' }];
  assert.deepEqual(service.status().problemas_de_carga, expected);
  assert.deepEqual((await openService(fx)).status().problemas_de_carga, expected, 'un servidor recién iniciado ve lo mismo');

  await rm(vault(loose));
  await service.syncManualChanges();
  assert.deepEqual(service.status().problemas_de_carga, []);
});

test('los pendientes de verificación cuentan solo lo que un revisor verifica, y el estado lista los tokens por vencer y los archivos sin confirmar', async () => {
  // The users' expiry is measured from the real clock: the service's must agree with it here.
  clock = new Date();
  const pending = (await service.list(ADMIN, { verificacion: 'pendiente', incluir_inactivas: true, limit: 1000 })).entries;
  assert.ok(
    pending.every((entry) => VERIFIABLE_TYPES.includes(entry.tipo)),
    'lo que nadie verifica no espera: el índice del proyecto nace no-verificable (SC-2026-018)',
  );
  // What counts is current only: the obsolete and the archived are out of the queue.
  const knowledge = (await service.list(ADMIN, { verificacion: 'pendiente', limit: 1000 })).entries;
  assert.ok(knowledge.length > 0);
  const report = await service.vaultStatus(ADMIN);
  assert.equal(report.pendientes_de_verificacion, knowledge.length);
  assert.equal(report.conocimiento_por_verificar + report.catalogo_por_aceptar, knowledge.length, 'las dos clases suman lo mismo');
  assert.equal((await service.auditVault(ADMIN)).pendientes_de_verificacion, knowledge.length, 'kb validar dice lo mismo');
  const erp = knowledge.filter((entry) => entry.proyecto === 'ERP').length;
  assert.equal((await service.project(ADMIN, { project: 'ERP' })).pendientes_de_verificacion, erp, 'get_project también');
  assert.equal(
    (await service.listProjects(ADMIN)).proyectos.find((project) => project.codigo === 'ERP')?.pendientes_de_verificacion,
    erp,
    'y la lista de proyectos',
  );

  await fx.users.create({ user: 'pronto', name: 'Vence Pronto', email: 'pronto@test.local', role: 'lector', projects: ['*'], validDays: 5 });
  await fx.users.create({ user: 'holgado', name: 'Vence Después', email: 'holgado@test.local', role: 'lector', projects: ['*'], validDays: 30 });
  const expiring = (await service.vaultStatus(ADMIN)).tokens_por_vencer;
  assert.deepEqual(
    expiring.map((token) => [token.user, token.name, Object.keys(token).sort().join()]),
    [['pronto', 'Vence Pronto', 'expires,name,user']],
    'solo el que vence en 14 días o menos, sin nada más del usuario',
  );

  const project = await service.get(ADMIN, { id: 'PRY-ERP' });
  await appendFile(vault(project.ruta), '\nEditado en Obsidian, sin confirmar.\n', 'utf8');
  // What `git status` found is kept 30 seconds at the same commit (SC-2026-031): the edit shows after them.
  clock = new Date(clock.getTime() + 31_000);
  const edited = await service.vaultStatus(ADMIN);
  assert.deepEqual(edited.archivos_sin_commit, [project.ruta]);
  assert.equal(edited.cambios_sin_commit, 1);
  await service.sync(ADMIN);
  assert.deepEqual((await service.vaultStatus(ADMIN)).archivos_sin_commit, []);
});

test('una nota que se rompe a mano deja de servirse hasta que se corrige, como tras un reinicio', async () => {
  const note = await service.create(ADMIN, { project: 'ERP', tipo: 'conocimiento', titulo: 'Conciliación bancaria semanal' });
  const file = vault(note.ruta);
  const original = await readFile(file, 'utf8');
  await writeFile(file, original.replace(/^id: .*\n/m, ''), 'utf8');
  await service.syncManualChanges();
  await assert.rejects(service.get(ADMIN, { id: note.id }), { code: 'NOT_FOUND' });
  assert.deepEqual(service.status().problemas_de_carga, [{ path: note.ruta, message: 'falta el campo "id"' }]);

  await writeFile(file, original, 'utf8');
  await service.syncManualChanges();
  assert.equal((await service.get(ADMIN, { id: note.id })).version, note.version);
  assert.deepEqual(service.status().problemas_de_carga, []);
});

test('las colas de cambios: resueltos sin commits, resueltos sin verificar a los 15 días y abiertos sin tocar a los 91; lo archivado no espera', async () => {
  clock = new Date('2026-11-02T12:00:00.000Z');
  const module = await service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Bancos', campos: { codigo_modulo: 'BAN' } });
  const change = { project: 'ERP', tipo: 'fix' as const, afecta: [module.id], allow_similar: OTHER_CASE };
  const resolved = await service.create(ADMIN, {
    ...change,
    titulo: 'Depósito duplicado',
    estado: 'resuelto',
    repositorio: 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git',
    campos: { rama: 'master', commits: ['abc1234'] },
  });
  const open = await service.create(ADMIN, { ...change, titulo: 'Cheque sin fecha', estado: 'en-analisis' });
  const handEdit = async (ruta: string, from: string, to: string) => {
    await writeFile(vault(ruta), (await readFile(vault(ruta), 'utf8')).replace(from, to), 'utf8');
    await service.syncManualChanges();
  };
  // Resolved without a commit only by a hand edit: the service refuses it since ADR-020.
  const bare = await service.create(ADMIN, { ...change, tipo: 'funcionalidad', titulo: 'Conciliación automática', estado: 'en-analisis' });
  await handEdit(bare.ruta, 'estado_cambio: en-analisis', 'estado_cambio: resuelto');
  const setField = async (id: string, campo: string, valor: string | string[]) => {
    const { version } = await service.get(ADMIN, { id });
    await service.update(ADMIN, { id, expected_version: version, operaciones: [{ op: 'set_field', campo, valor }] });
  };
  // Touched a week later: the wait still counts from the resolution.
  clock = new Date('2026-11-09T12:00:00.000Z');
  await setField(resolved.id, 'tags', ['bancos']);

  const queues = async (at: string) => {
    clock = new Date(at);
    const report = await service.vaultStatus(ADMIN);
    const audit = await service.auditVault(ADMIN);
    const lists = [audit.resueltos_sin_evidencia, audit.resueltos_sin_verificar, audit.cambios_estancados].map((ids) => [...ids].sort());
    assert.deepEqual(
      [report.resueltos_sin_evidencia, report.resueltos_sin_verificar, report.cambios_estancados],
      lists.map((ids) => ids.length),
      'el estado cuenta lo que la auditoría lista',
    );
    // The alert of Inicio opens the queue with the wait counted from the resolution: the very list (SC-2026-050).
    const queue = (await service.verificationQueue(ADMIN, {
      clase: 'conocimiento',
      estado: ['resuelto'],
      espera_min: 14,
      espera_desde: 'resolucion',
      limit: 200,
    })) as { results: Array<{ id: string }> };
    assert.deepEqual(queue.results.map((row) => row.id).sort(), lists[1], 'la cola con la espera desde la resolución lista los mismos que Salud');
    return lists;
  };
  assert.deepEqual(await queues('2026-11-16T12:00:00.000Z'), [[bare.id], [], []], 'a los 14 días todavía no vence');
  assert.deepEqual(await queues('2026-11-17T12:00:00.000Z'), [[bare.id], [bare.id, resolved.id].sort(), []]);

  // Whoever wrote it does not verify it (SC-2026-019): another reviewer does.
  await service.update(actor('revisora', 'revisor'), {
    id: resolved.id,
    expected_version: (await service.get(ADMIN, { id: resolved.id })).version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Probado el depósito en el banco de pruebas.' }],
  });
  // Reported afterwards, it is back in the queue of knowledge (SC-2026-034), but not as a resolved change waiting for its
  // first verdict: counted from the resolution, neither Salud nor the queue lists it (SC-2026-050).
  await service.reportEntry(actor('lectora', 'lector'), {
    id: resolved.id,
    resultado: 'incorrecta',
    nota: 'El depósito se duplica otra vez cuando hay dos cajas.',
  });
  assert.deepEqual(await queues('2027-01-31T12:00:00.000Z'), [[bare.id], [bare.id], []], 'lo verificado sale; a los 90 días sin tocar, todavía no se estanca');
  assert.deepEqual(await queues('2027-02-01T12:00:00.000Z'), [[bare.id], [bare.id], [open.id]]);

  await handEdit(open.ruta, 'estado: vigente', 'estado: archivado');
  assert.deepEqual(await queues('2027-02-01T12:00:00.000Z'), [[bare.id], [bare.id], []], 'archivado, no espera a nadie');
});

test('un grafo de código que su constructor no envía hace más de staleAfterDays es un aviso; volver a enviarlo lo renueva', async () => {
  const file = path.join(fx.config.configDir, 'grafo-salud.json');
  await writeFile(file, JSON.stringify(miniGraph()));
  const target = { project: 'ERP', repositorio: ERP_REPO, rama: 'master' };
  clock = new Date('2027-03-01T10:00:00.000Z');
  await service.uploadGraph(ADMIN, { ...target, file });
  const stale = () => service.status().avisos.filter((aviso) => aviso.includes('grafo(s) de código'));
  assert.deepEqual(stale(), []);

  clock = new Date('2027-03-09T11:00:00.000Z');
  assert.deepEqual(stale(), ['1 grafo(s) de código sin enviar hace más de 7 días (¿se detuvo el constructor?): ERP/muranov2_erp@master (8 días)']);
  assert.ok(service.probe().avisos.includes('grafos_desactualizados'));
  const audit = await service.auditVault(ADMIN);
  assert.deepEqual(audit.grafos_desactualizados, ['ERP/muranov2_erp@master']);

  // Nothing changed in the repository: the builder sends the same file, and that is enough.
  assert.equal((await service.uploadGraph(ADMIN, { ...target, file })).cambio, false);
  assert.deepEqual(stale(), []);
  assert.ok(!service.probe().avisos.includes('grafos_desactualizados'));
  assert.equal((await service.listGraphs(ADMIN, { project: 'ERP' })).grafos[0]?.comprobado_en, '2027-03-09T11:00:00.000Z');
  assert.deepEqual((await service.auditVault(ADMIN)).grafos_desactualizados, []);

  clock = new Date('2027-04-01T10:00:00.000Z');
  assert.equal(stale().length, 1);
  await service.removeGraph(ADMIN, { ...target });
  assert.deepEqual(stale(), [], 'borrado, deja de contar');
});

test('el informe de Salud se guarda: dos pedidos calculan una vez, un commit o 10 minutos lo rehacen, «Revisar de nuevo» también, y un adjunto sin cambios no se vuelve a leer (SC-2026-031)', async () => {
  // A spy on the attachments read: the sums of the report are what costs.
  const real = new VaultRepository(fx.config.vaultDir);
  let reads = 0;
  const repo = new Proxy(real, {
    get(target, property, receiver) {
      if (property === 'readBytes') {
        return (relative: string) => {
          if (relative.includes('/doc/')) reads++;
          return target.readBytes(relative);
        };
      }
      const value = Reflect.get(target, property, receiver);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  let at = new Date('2026-12-11T10:00:00.000Z');
  const spied = await openService(fx, { repo, now: () => at });
  await spied.registerDocument(ADMIN, { project: 'ERP', fileName: 'Manual de cierre.pdf', bytes: Buffer.from(`%PDF-1.7\n% cierre ${Date.now()}\n`) });

  const first = await spied.healthReport(ADMIN);
  const readsFirst = reads;
  assert.ok(readsFirst >= 1, 'la primera vez se lee cada adjunto');
  const second = await spied.healthReport(ADMIN);
  assert.equal(second.calculado_en, first.calculado_en, 'el segundo pedido lee el informe guardado');
  assert.equal(reads, readsFirst);

  // A commit makes it again; the attachment did not change, so it is not read again.
  at = new Date('2026-12-11T10:01:00.000Z');
  await spied.create(ADMIN, { project: 'ERP', tipo: 'conocimiento', titulo: 'El cierre se firma', secciones: { Descripción: 'Por el jefe de turno.' } });
  const third = await spied.healthReport(ADMIN);
  assert.notEqual(third.calculado_en, first.calculado_en, 'otro commit, otro informe');
  assert.equal(third.commit, await fx.git.head());
  assert.equal(reads, readsFirst, 'la suma del adjunto que no cambió no se vuelve a calcular');

  at = new Date('2026-12-11T10:05:00.000Z');
  assert.equal((await spied.healthReport(ADMIN)).calculado_en, third.calculado_en, 'a los 4 minutos, el mismo');
  at = new Date('2026-12-11T10:11:01.000Z');
  assert.notEqual((await spied.healthReport(ADMIN)).calculado_en, third.calculado_en, 'pasados 10 minutos, otro');
  at = new Date('2026-12-11T10:11:30.000Z');
  const forced = await spied.healthReport(ADMIN, { force: true });
  assert.equal(forced.calculado_en, '2026-12-11T10:11:30.000Z', '«Revisar de nuevo» lo rehace al momento');

  // What the server says of itself is always the current one, and the report is the administrator's.
  assert.deepEqual(Object.keys(forced.servidor).sort(), ['avisos', 'problemas']);
  await assert.rejects(spied.healthReport(actor('rev1', 'revisor')), { code: 'FORBIDDEN' });

  // The status reuses what `git status` found for 30 seconds: the panel asks for it every minute and on every page.
  await writeFile(vault('Proyectos/muranov2-erp/suelto-a.txt'), 'a');
  at = new Date('2026-12-11T10:20:00.000Z');
  const seen = (await spied.vaultStatus(ADMIN)).archivos_sin_commit;
  assert.ok(seen.includes('Proyectos/muranov2-erp/suelto-a.txt'));
  await writeFile(vault('Proyectos/muranov2-erp/suelto-b.txt'), 'b');
  at = new Date('2026-12-11T10:20:20.000Z');
  assert.deepEqual((await spied.vaultStatus(ADMIN)).archivos_sin_commit, seen, 'a los 20 segundos, lo mismo');
  at = new Date('2026-12-11T10:20:31.000Z');
  assert.ok((await spied.vaultStatus(ADMIN)).archivos_sin_commit.includes('Proyectos/muranov2-erp/suelto-b.txt'), 'a los 31, lo nuevo');
  await rm(vault('Proyectos/muranov2-erp/suelto-a.txt'));
  await rm(vault('Proyectos/muranov2-erp/suelto-b.txt'));
});

test('«Entradas que se parecen»: dos cambios de una familia con la misma incidencia que no se nombran; «Relacionarlas» los nombra en un commit y el par sale (SC-2026-035)', async () => {
  const repo = (code: string) => `https://gitlab.viamatica.com/murano1/murano-v2/${code.toLowerCase()}/muranov2_${code.toLowerCase()}.git`;
  const afecta: Record<string, string> = {};
  for (const codigo of ['ASM', 'BVG']) {
    await service.createProject(ADMIN, {
      codigo,
      nombre: `muranov2_${codigo.toLowerCase()}`,
      slug: `muranov2-${codigo.toLowerCase()}`,
      descripcion: `Producto ${codigo}`,
      tecnologias: ['PHP'],
      repositorios: [repo(codigo)],
      familia: 'murano-v2',
    });
    afecta[codigo] = (await service.create(ADMIN, { project: codigo, tipo: 'modulo', titulo: 'Ventas', campos: { codigo_modulo: 'VTS' } })).id;
  }
  const change = (project: string, titulo: string, incidencia: string, allow_similar?: { distinta_porque: string } | { relacionada_con: string }) =>
    service.create(ADMIN, {
      project,
      repositorio: repo(project),
      tipo: 'fix',
      titulo,
      afecta: [afecta[project]!],
      estado: 'en-analisis',
      campos: { incidencia },
      ...(allow_similar ? { allow_similar } : {}),
    });
  const asm = await change('ASM', 'Rm-26594: la factura con descuento no cuadra', 'Rm-26594');
  const bvg = await change('BVG', 'Descuento de un centavo en el SRI', 'rm 26594', { distinta_porque: 'Se registra aparte para la prueba de Salud.' });
  // A third one that names the first already: with it, not a finding; with the second, which it does not name, one.
  const third = await change('BVG', 'Otro arreglo del descuento', '26594', { relacionada_con: asm.id });

  const pairs = async () => (await service.healthReport(ADMIN, { force: true })).entradas_parecidas;
  const pair = (x: string, y: string) => {
    const [a, b] = [x, y].sort();
    return { a: a!, b: b!, motivos: ['incidencia'], incidencia: ['26594'] };
  };
  const byIds = (list: Array<{ a: string; b: string }>) => [...list].sort((x, y) => x.a.localeCompare(y.a) || x.b.localeCompare(y.b));
  assert.deepEqual(await pairs(), byIds([pair(asm.id, bvg.id), pair(bvg.id, third.id)]));

  const result = await service.repair(ADMIN, { tipo: 'entradas_parecidas', a: bvg.id, b: asm.id, accion: 'relacionar' });
  assert.ok(result.commit);
  for (const [id, other] of [
    [asm.id, bvg.id],
    [bvg.id, asm.id],
  ]) {
    const related = (await service.get(ADMIN, { id: id! })).frontmatter['relacionados'] as string[];
    assert.ok(
      related.some((link) => link.includes(other!)),
      `${id} nombra a ${other}`,
    );
  }
  assert.deepEqual(await pairs(), [pair(bvg.id, third.id)], 'relacionadas, el par sale');
  await assert.rejects(service.repair(ADMIN, { tipo: 'entradas_parecidas', a: asm.id, b: bvg.id, accion: 'relacionar' }), { code: 'FINDING_GONE' });
});

test('con la base de cuentas caída, /healthz responde 503 con base_de_cuentas, sin decir dónde está, y vuelve a 200 cuando responde (SC-2026-041)', async () => {
  const accounts = new MemoryAccounts(() => true);
  let down = true;
  accounts.ping = async () => {
    if (down) throw new Error('connect ECONNREFUSED 172.16.1.172:3306');
  };
  const linked = await openService(fx, { accounts, now: () => clock });
  assert.equal(linked.probe().ok, true, 'antes de la primera comprobación no se supone nada');
  await linked.checkAccountsDatabase();
  assert.deepEqual([linked.probe().ok, linked.probe().problemas], [false, ['base_de_cuentas']]);
  const since = clock.toISOString();
  assert.match(linked.status().problemas.join('\n'), new RegExp(`la base de cuentas no responde desde ${since}`));
  // Still down a minute later: it says since when, not since the last check.
  clock = new Date(clock.getTime() + 60_000);
  await linked.checkAccountsDatabase();
  assert.match(linked.status().problemas.join('\n'), new RegExp(`desde ${since}`));

  const users = new UserStore(fx.config.configDir);
  await users.load();
  const server = createHttpApp(linked, users, { ...fx.config, port: 0 }).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  try {
    const probe = `http://127.0.0.1:${(server.address() as AddressInfo).port}/healthz`;
    const failing = await fetch(probe);
    const body = (await failing.json()) as { ok: boolean; problemas: string[] };
    assert.deepEqual([failing.status, body.ok, body.problemas], [503, false, ['base_de_cuentas']]);
    assert.doesNotMatch(JSON.stringify(body), /172\.16|ECONNREFUSED/, 'el probe no dice dónde está la base ni por qué');
    down = false;
    await linked.checkAccountsDatabase();
    assert.equal((await fetch(probe)).status, 200, 'vuelve sola cuando la base responde');
    assert.equal(
      linked.status().problemas.some((problem) => problem.includes('base de cuentas')),
      false,
    );
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('cada problema y aviso del servidor llega a Salud con su código y, si la tiene, su acción; el estado sigue dando sus textos (SC-2026-044, criterio 2)', async () => {
  // A token about to expire, the accounts database down and a daily backup without its passphrase.
  await service.createUser(ADMIN, { user: 'vence', name: 'Vence Pronto', email: 'vence@test.local', role: 'lector', projects: ['ERP'], validDays: 3 });
  const accounts = new MemoryAccounts(() => true);
  accounts.ping = async () => {
    throw new Error('connect ECONNREFUSED');
  };
  const before = fx.config.backup.time;
  fx.config.backup.time = '13:00';
  try {
    const linked = await openService(fx, { accounts, now: () => clock });
    await linked.checkAccountsDatabase();
    const report = await linked.healthReport(ADMIN, { force: true });
    const server = report.servidor;
    const byCode = (list: Array<{ codigo: string; texto: string; accion?: string }>) => new Map(list.map((notice) => [notice.codigo, notice]));
    const problems = byCode(server.problemas);
    const warnings = byCode(server.avisos);
    assert.equal(problems.get('respaldo_sin_clave')?.accion, 'clave_respaldo', 'la clave del respaldo, donde se carga');
    assert.equal(problems.get('base_de_cuentas')?.accion, undefined, 'la base de cuentas no se arregla desde el panel');
    assert.match(problems.get('base_de_cuentas')?.texto ?? '', /revise el servicio de MySQL/, 'el texto dice qué hacer');
    assert.equal(warnings.get('respaldo_ninguno')?.accion, 'respaldar', '«Respaldar ahora»');
    assert.equal(warnings.get('tokens_por_vencer')?.accion, 'usuario:vence', 'la persona cuyo token vence');
    for (const notice of [...server.problemas, ...server.avisos]) {
      assert.match(notice.codigo, /^[a-z_]+$/, notice.texto);
      assert.ok(notice.texto.length > 0);
      if (notice.accion) assert.ok(NOTICE_ACTIONS.includes(notice.accion as never) || notice.accion.startsWith('usuario:'), notice.accion);
    }
    assert.deepEqual(
      linked.status().problemas,
      server.problemas.map((notice) => notice.texto),
      'el estado y el probe siguen con sus textos',
    );
    assert.deepEqual(
      linked.status().avisos,
      server.avisos.map((notice) => notice.texto),
    );
  } finally {
    fx.config.backup.time = before;
  }
});
