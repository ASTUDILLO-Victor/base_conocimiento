import assert from 'node:assert/strict';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { projectOptionsQuery } from '../src/http/admin/schemas.ts';
import { KnowledgeService } from '../src/service/knowledge-service.ts';
import { LocalGit } from '../src/vault/git.ts';
import { VaultRepository } from '../src/vault/repository.ts';
import { KnowledgeIndex } from '../src/vault/search-index.ts';
import { actor, ADMIN, createFixture, type Fixture } from './helpers.ts';

/**
 * SC-2026-054: the search and the pages on the server. Proyectos and the selectors of a project ask the server a page at
 * a time, never every project; the search with text filters by verification, date and author before ranking.
 */

let fx: Fixture;
let service: KnowledgeService;
let server: Server;
let base: string;
let token = '';
let readerToken = '';
const PROJECTS = 2000;
const ana = actor('ana', 'contribuidor', ['ERP']);
const beto = actor('beto', 'contribuidor', ['ERP']);
const ids: Record<string, string> = {};
const WEB = fileURLToPath(new URL('../web/', import.meta.url));

const code = (index: number) => `P${String(index).padStart(4, '0')}`;

/** A project note as the vault keeps it, written straight to disk: 2000 of them through the service would take minutes. */
function projectNote(index: number): string {
  const title = index === 1234 ? 'Sistema de nómina' : `Proyecto número ${index}`;
  return [
    '---',
    `id: PRY-${code(index)}`,
    'tipo: proyecto',
    `titulo: ${title}`,
    'estado: vigente',
    'origen: humano',
    'verificacion: verificado',
    'verificado_por: "[[USR-admin]]"',
    'confidencialidad: interna',
    'creado: 2026-12-01',
    'actualizado: 2026-12-01',
    'creado_por: "[[USR-admin]]"',
    'actualizado_por: "[[USR-admin]]"',
    `codigo: ${code(index)}`,
    `familia: ${index % 2 ? 'alfa' : 'beta'}`,
    ...(index % 10 === 0 ? ['criticidad: alta'] : []),
    ...(index % 7 === 0 ? ['area: Soporte'] : []),
    'descripcion: Un proyecto de la prueba de páginas',
    'tecnologias: []',
    'repositorios: []',
    'estado_proyecto: activo',
    'responsables: []',
    '---',
    '',
    `# ${title}`,
    '',
  ].join('\n');
}

async function call(url: string, as = token) {
  const response = await fetch(`${base}${url}`, { headers: { authorization: `Bearer ${as}` } });
  // biome-ignore lint/suspicious/noExplicitAny: each route answers its own shape.
  return { status: response.status, body: (await response.json()) as any };
}

before(async () => {
  fx = await createFixture();
  await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Bancos', campos: { codigo_modulo: 'BAN' } });
  ids['primera'] = (await fx.service.create(ana, { project: 'ERP', tipo: 'conocimiento', titulo: 'La conciliación bancaria corre de noche' })).id;
  ids['segunda'] = (
    await fx.service.create(beto, { project: 'ERP', tipo: 'conocimiento', titulo: 'La conciliación de tarjetas se cierra al día siguiente' })
  ).id;
  ids['tercera'] = (await fx.service.create(ana, { project: 'ERP', tipo: 'conocimiento', titulo: 'Conciliación de cheques devueltos y su reverso' })).id;
  for (const id of [ids['primera']!, ids['tercera']!]) {
    const current = await fx.service.get(ADMIN, { id });
    await fx.service.update(ADMIN, {
      id,
      expected_version: current.version,
      operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Revisé el contenido contra el código y coincide.' }],
    });
  }
  for (let index = 1; index <= PROJECTS; index++) {
    const folder = path.join(fx.config.vaultDir, 'Proyectos', `p-${index}`);
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, `PRY-${code(index)}.md`), projectNote(index));
  }
  // Without committing the notes written by hand: 2000 of them would take the sync almost a minute.
  service = new KnowledgeService({
    config: fx.config,
    repo: new VaultRepository(fx.config.vaultDir),
    git: new LocalGit(fx.config.vaultDir),
    index: new KnowledgeIndex(),
    audit: fx.audit,
    users: fx.users,
  });
  await service.start({ sync: false });
  token = (await service.createUser(ADMIN, { user: 'adela', name: 'Adela', email: 'adela@test.local', role: 'admin', projects: ['*'], validDays: 30 })).token!;
  readerToken = (await service.createUser(ADMIN, { user: 'lia', name: 'Lía', email: 'lia@test.local', role: 'lector', projects: ['ERP'], validDays: 30 }))
    .token!;
  Object.assign(fx.config, { port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } });
  const listening = listenPanel(createHttpApp(service, fx.users, fx.config, {}), fx.config);
  assert.ok(listening);
  server = listening;
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await fx.cleanup();
});

test('/projects pagina y busca: con 2000 proyectos, una página tarda menos de 300 ms y trae solo los conteos de los suyos (criterio 1)', async () => {
  await service.listProjects(ADMIN, { limit: 50 });
  let start = performance.now();
  const first = await service.listProjects(ADMIN, { limit: 50 });
  let elapsed = performance.now() - start;
  assert.ok(elapsed < 300, `la primera página: ${Math.round(elapsed)} ms`);
  assert.equal(first.total, PROJECTS + 1);
  assert.equal(first.proyectos.length, 50, 'solo los de la página');
  assert.equal(first.next_cursor, '50');
  // What waits in the ERP: its card, its module and the second reconciliation.
  assert.deepEqual(first.totales, { proyectos: PROJECTS + 1, modulos: 1, documentos: 0, pendientes: 3 }, 'los totales de todo, sin todos los proyectos');
  assert.deepEqual(first.pestanas, { todos: PROJECTS + 1, pendientes: 1, 'al-dia': PROJECTS });
  assert.deepEqual(first.familias, ['alfa', 'beta']);
  const erp = first.proyectos.find((project) => project.codigo === 'ERP');
  assert.equal(erp?.modulos, 1);
  assert.equal(erp?.pendientes_de_verificacion, 3, 'como get_project');
  assert.equal(erp?.pendientes_de_verificacion, (await service.project(ADMIN, { project: 'ERP' })).pendientes_de_verificacion);
  assert.equal(first.proyectos[1]?.codigo, 'P0001', 'por código');
  assert.equal(first.proyectos[1]?.modulos, 0);

  start = performance.now();
  const found = await service.listProjects(ADMIN, { q: 'NOMINA', limit: 50 });
  elapsed = performance.now() - start;
  assert.ok(elapsed < 300, `la búsqueda: ${Math.round(elapsed)} ms`);
  assert.deepEqual(
    found.proyectos.map((project) => project.codigo),
    ['P1234'],
    'sin acentos ni mayúsculas',
  );
  assert.equal(found.next_cursor, undefined);

  const last = await service.listProjects(ADMIN, { limit: 50, cursor: '2000' });
  assert.deepEqual(
    last.proyectos.map((project) => project.codigo),
    ['P2000'],
    'la última página',
  );
  const pending = await service.listProjects(ADMIN, { tab: 'pendientes', limit: 50 });
  assert.deepEqual(
    pending.proyectos.map((project) => project.codigo),
    ['ERP'],
  );
  const critical = await service.listProjects(ADMIN, { familia: 'beta', criticidad: 'alta', limit: 50 });
  assert.equal(critical.total, PROJECTS / 10, 'los múltiplos de 10 son de la familia beta y críticos');
  assert.equal(critical.pestanas.todos, PROJECTS / 10, 'las pestañas cuentan con los filtros');
  assert.equal((await service.listProjects(ADMIN, { familia: 'alfa', criticidad: 'alta', limit: 50 })).total, 0);
  assert.equal((await service.listProjects(ADMIN, { q: 'ALFA', limit: 50 })).total, PROJECTS / 2, 'el texto busca también en la familia');
  assert.equal((await service.listProjects(ADMIN, { area: 'Soporte', limit: 50 })).total, Math.floor(PROJECTS / 7), 'por área');
  assert.equal((await service.listProjects(ADMIN, { area: 'Soporte', criticidad: 'alta', limit: 50 })).total, Math.floor(PROJECTS / 70), 'los dos a la vez');
  assert.equal((await service.listProjects(ADMIN, { tab: 'al-dia', q: 'muranov2', limit: 50 })).total, 0, 'el ERP tiene pendientes');

  const page = await call('/projects?limit=20&cursor=20&q=proyecto');
  assert.equal(page.status, 200, JSON.stringify(page.body));
  assert.equal(page.body.data.proyectos.length, 20);
  assert.equal(page.body.data.proyectos[0].codigo, 'P0021');
  assert.equal(page.body.data.total, PROJECTS - 1, 'todos menos el ERP y la nómina');
  assert.equal((await call('/projects?limit=201')).status, 400, 'una página no pasa de 200');
  assert.equal((await call('/projects?tab=otra')).status, 400);
});

test('ninguna página del panel pide /projects entero (criterio 2)', async () => {
  const offenders: string[] = [];
  const walk = async (folder: string): Promise<void> => {
    for (const item of await readdir(folder, { withFileTypes: true })) {
      const full = path.join(folder, item.name);
      if (item.isDirectory()) {
        if (item.name !== 'dist' && item.name !== 'vendor') await walk(full);
      } else if (item.name.endsWith('.js')) {
        const text = await readFile(full, 'utf8');
        if (/useApi\([^)]*['"`]\/projects['"`]/.test(text)) offenders.push(path.relative(WEB, full));
      }
    }
  };
  await walk(WEB);
  assert.deepEqual(offenders, [], 'piden la lista entera de proyectos');
  const select = await readFile(path.join(WEB, 'components', 'molecules', 'ProjectSelect.js'), 'utf8');
  assert.match(select, /useProjectOptions\(text, value \? \[value\] : \[\]\)/, 'el selector pide también el elegido');
  const hook = await readFile(path.join(WEB, 'hooks', 'useProjectOptions.js'), 'utf8');
  assert.match(hook, /\/projects\/opciones\?limit=\$\{PROJECT_OPTIONS_LIMIT\}/);
  assert.match(hook, /\/projects\/opciones\?codigo=/);
});

test('el selector muestra el proyecto elegido aunque no esté entre los 20 primeros (criterio 3)', async () => {
  const listed = await service.projectOptions(ADMIN, { limit: 20 });
  assert.equal(listed.total, PROJECTS + 1);
  assert.equal(listed.opciones.length, 20);
  assert.ok(!listed.opciones.some((option) => option.codigo === 'P1999'), 'no está entre los primeros');
  const chosen = await call('/projects/opciones?codigo=p1999,ERP');
  assert.equal(chosen.status, 200, JSON.stringify(chosen.body));
  assert.deepEqual(chosen.body.data.opciones, [
    { codigo: 'ERP', nombre: 'muranov2_erp' },
    { codigo: 'P1999', nombre: 'Proyecto número 1999' },
  ]);
  const searched = await call('/projects/opciones?q=n%C3%B3mina');
  assert.deepEqual(
    searched.body.data,
    { total: 1, opciones: [{ codigo: 'P1234', nombre: 'Sistema de nómina' }] },
    'busca por nombre, no por «opciones» como código',
  );
  assert.equal((await call('/projects/opciones?codigo=P1;DROP')).status, 400, 'solo códigos');
  assert.equal(projectOptionsQuery.safeParse({ codigo: Array.from({ length: 51 }, (_, index) => code(index + 1)).join(',') }).success, false, 'hasta 50');

  const web = await import(new URL('core/project-options.js', new URL(`file:///${WEB.replaceAll('\\', '/')}`)).href);
  const first = listed.opciones;
  assert.deepEqual(web.missingChoices(first, ['P1999', '*', '', first[0]!.codigo, 'P1999']), ['P1999'], 'pide solo el que falta, una vez');
  assert.deepEqual(web.missingChoices(first, [first[3]!.codigo]), [], 'nada si ya está');
  const options = web.withChosen(first, chosen.body.data.opciones);
  assert.equal(options[0].codigo, 'P1999', 'el elegido, primero');
  assert.equal(options.length, 21, 'el ERP ya estaba: no se repite');
});

test('la búsqueda con texto filtra por verificación, fecha o autor y conserva el orden por relevancia (criterio 4)', async () => {
  const all = await service.search(ADMIN, { query: 'conciliación', limit: 10 });
  const order = all.results.map((hit) => hit.id);
  assert.equal(order.length, 3, JSON.stringify(order));
  const verified = await service.search(ADMIN, { query: 'conciliación', verificacion: 'verificado', limit: 10 });
  assert.deepEqual(
    verified.results.map((hit) => hit.id),
    order.filter((id) => id !== ids['segunda']),
    'solo lo verificado, en el mismo orden',
  );
  assert.equal(verified.total, 2);
  const pending = await service.search(ADMIN, { query: 'conciliación', verificacion: 'pendiente', limit: 10 });
  assert.deepEqual(
    pending.results.map((hit) => hit.id),
    [ids['segunda']],
  );
  const byAna = await service.search(ADMIN, { query: 'conciliación', autor: 'ana', limit: 10 });
  assert.deepEqual(
    byAna.results.map((hit) => hit.id),
    order.filter((id) => id !== ids['segunda']),
    'lo que escribió ana',
  );
  assert.deepEqual((await service.search(ADMIN, { query: 'conciliación', autor: 'an', limit: 10 })).results, [], 'el autor entero, no una parte');
  assert.equal((await service.search(ADMIN, { query: 'conciliación', actualizado_desde: '2099-01-01', limit: 10 })).results.length, 0, 'nada desde el futuro');
  assert.equal((await service.search(ADMIN, { query: 'conciliación', actualizado_desde: '2000-01-01', limit: 10 })).results.length, 3);

  const http = await call(`/entries/search?q=${encodeURIComponent('conciliación')}&verificacion=verificado&autor=ana&actualizado_desde=2000-01-01`);
  assert.equal(http.status, 200, JSON.stringify(http.body));
  assert.deepEqual(
    http.body.data.results.map((hit: { id: string }) => hit.id),
    order.filter((id) => id !== ids['segunda']),
  );
  assert.equal((await call('/entries/search?q=x&verificacion=otra')).status, 400);

  // The panel sends them with the text; only the order stays for the list.
  const filters = await import(new URL('core/entry-filters.js', new URL(`file:///${WEB.replaceAll('\\', '/')}`)).href);
  assert.equal(
    filters.entriesPath({ q: ' cobro ', tipo: 'fix', verificacion: 'verificado', autor: 'ana', desde: '2026-01-01', orden: 'titulo' }, 0),
    '/entries/search?limit=50&tipo=fix&verificacion=verificado&autor=ana&actualizado_desde=2026-01-01&q=cobro',
  );
  const page = await readFile(path.join(WEB, 'pages', 'EntriesPage.js'), 'utf8');
  assert.equal(page.match(/disabled=\$\{searching\}/g)?.length, 1, 'con texto solo el orden queda apagado');
  assert.doesNotMatch(page, /La búsqueda no filtra por autor/);
});

test('un lector o un revisor solo ve sus proyectos en la lista y en el selector, como hoy (criterio 5)', async () => {
  const reader = actor('lia', 'lector', ['ERP']);
  const reviewer = actor('rita', 'revisor', ['P0007', 'P0008']);
  const readerList = await service.listProjects(reader, { limit: 50 });
  assert.deepEqual(
    readerList.proyectos.map((project) => project.codigo),
    ['ERP'],
  );
  assert.deepEqual(readerList.totales, { proyectos: 1, modulos: 1, documentos: 0, pendientes: 3 }, 'los totales, de lo suyo');
  assert.deepEqual(readerList.familias, [], 'ni las familias de los demás');
  const reviewerList = await service.listProjects(reviewer, { limit: 50 });
  assert.deepEqual(
    reviewerList.proyectos.map((project) => project.codigo),
    ['P0007', 'P0008'],
  );
  assert.deepEqual(reviewerList.familias, ['alfa', 'beta']);
  assert.deepEqual(await service.projectOptions(reader, { limit: 20 }), { total: 1, opciones: [{ codigo: 'ERP', nombre: 'muranov2_erp' }] });
  assert.deepEqual(
    await service.projectOptions(reader, { codigos: ['P0001', 'P0007'], limit: 20 }),
    { total: 0, opciones: [] },
    'pedir un código ajeno no lo muestra',
  );
  assert.deepEqual(
    (await service.projectOptions(reviewer, { q: 'proyecto', limit: 20 })).opciones.map((option) => option.codigo),
    ['P0007', 'P0008'],
  );
  assert.equal((await service.listProjects(reviewer, { q: 'nómina', limit: 50 })).total, 0, 'ni buscando');

  // A reader chooses the project of «Consulta» by the panel: only its own.
  const options = await call('/projects/opciones', readerToken);
  assert.equal(options.status, 200, JSON.stringify(options.body));
  assert.deepEqual(options.body.data, { total: 1, opciones: [{ codigo: 'ERP', nombre: 'muranov2_erp' }] });
  assert.deepEqual((await call('/projects/opciones?codigo=P0001', readerToken)).body.data, { total: 0, opciones: [] });
  assert.equal((await call('/projects/P0001/modules', readerToken)).status, 403, 'lo demás de Proyectos, no');
});
