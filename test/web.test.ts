import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, readdir, readFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { hasRole as serverHasRole, ROLES as SERVER_ROLES } from '../src/access/roles.ts';
import { MAX_TOKEN_DAYS, RESERVED_USER_NAMES, UserStore } from '../src/access/users.ts';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { inspectDocument, SUPPORTED_FORMATS, titleFromFileName } from '../src/knowledge/documents.ts';
import { USER_NAME } from '../src/knowledge/ids.ts';
import { AGENT_CREATABLE_TYPES, CHANGE_STATES, DECISION_STATES, STATE_FIELD } from '../src/knowledge/types.ts';
import { getSection, replaceSection } from '../src/knowledge/note.ts';
import { PROCESS_STATES as SERVER_PROCESS_STATES } from '../src/builder/supervisor.ts';
import { CREDENTIAL_STATES as SERVER_CREDENTIAL_STATES } from '../src/graph/credentials.ts';
import { GRAPH_STATES as SERVER_GRAPH_STATES } from '../src/service/graph-panel.ts';
import { installBrowser } from './fake-browser.ts';
import { ADMIN, createFixture, type Fixture } from './helpers.ts';
import { sampleModel } from './schema-models.ts';

/** A creation alike to others of the test on purpose (SC-2026-035): it says why it is not the same. */
const OTHER_CASE = { distinta_porque: 'Otro caso de la prueba, distinto de los parecidos' };
/** The same from the panel's form: «Crearla aunque haya entradas parecidas», «Es distinta de todas» and why. */
const OTHER_PANEL_CASE = { allow_similar: true, parecida: 'distinta', distinta_porque: 'Otro caso de la prueba, distinto de los parecidos' };

/**
 * The panel runs in the browser without a build (ADR-015): what a bundler would catch (syntax, a
 * missing module, a package outside the import map) and what the CSP would block (inline styles,
 * scripts or HTML) is checked here. So is the logic of its pages that does not need a browser, and
 * that what its forms and lists send is what the API accepts.
 */

const run = promisify(execFile);
const WEB = fileURLToPath(new URL('../web/', import.meta.url));
const RELATIVE_IMPORT = /(?:import|export)[^'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]/g;
const BARE_IMPORT = /(?:import|export)[^'"]*?from\s*['"]([^./][^'"]*)['"]/g;
const DAY_MS = 86_400_000;
const ROLES = ['lector', 'contribuidor', 'revisor', 'admin'];

interface PanelUser {
  user: string;
  name: string;
  email: string;
  role: string;
  projects: string[];
  created: string;
  expires: string;
  active: boolean;
}
interface UserValues {
  usuario: string;
  nombre: string;
  email: string;
  rol: string;
  todos: boolean;
  proyectos: string[];
  dias: string;
  vence: string;
}
interface UserCheck {
  mode: 'create' | 'edit';
  roles: string[];
  initial: UserValues;
  today: string;
  latest: string;
  self: boolean;
}
interface UsersModule {
  USER_NAME: RegExp;
  RESERVED_USER_NAMES: Set<string>;
  MAX_DAYS: number;
  userValues(user?: PanelUser): UserValues;
  validateUser(values: UserValues, check: UserCheck): Record<string, string>;
  toNewUser(values: UserValues): Record<string, unknown>;
  toUserPatch(values: UserValues, user: PanelUser): { vence?: string } & Record<string, unknown>;
}
interface ErrorsModule {
  ApiError: new (status: number, code: string, message: string, details?: unknown) => Error;
  describeError(error: unknown): { title: string; detail?: string; problems?: string[] };
  fieldErrors(error: unknown): Record<string, string>;
}
interface HealthCheck {
  key: string;
  kind: 'problem' | 'warning' | 'pending';
  count: number;
  findings: Array<{ refs?: string[]; paths?: string[]; detail?: string }>;
}

interface RouterModule {
  PANEL_HREF: string;
  startFromHistory(): void;
  currentPath(): string;
  navigate(path: string, options?: { replace?: boolean }): void;
  navigateFrom(from: string, path: string): void;
  replaceQuery(path: string, values: Record<string, string | undefined>): void;
  followHistory(onPage: (path: string) => void): () => void;
  linkTo(to: string): (event: MouseEvent) => void;
  setLeaveGuard(guard: (() => boolean) | null): void;
  mayLeave(): boolean;
}

let modules: string[];
let fx: Fixture;
let panel: string;
let server: Server;
let adminToken: string;

async function source(file: string): Promise<string> {
  return readFile(path.join(WEB, file), 'utf8');
}

/** A module of the panel, loaded as the browser does (the library resolves from node_modules). */
async function webModule<T>(file: string): Promise<T> {
  return (await import(pathToFileURL(path.join(WEB, file)).href)) as T;
}

async function callApi(method: string, route: string, json?: unknown): Promise<{ status: number; body: { data?: unknown; error?: { details?: unknown } } }> {
  const response = await fetch(`${panel}/api/admin${route}`, {
    method,
    headers: { authorization: `Bearer ${adminToken}`, ...(json === undefined ? {} : { 'content-type': 'application/json' }) },
    body: json === undefined ? undefined : JSON.stringify(json),
  });
  return { status: response.status, body: (await response.json()) as { data?: unknown; error?: { details?: unknown } } };
}

before(async () => {
  // The panel's own modules; web/dist is built from them, with its packages inside (SC-2026-042, step G).
  modules = (await readdir(WEB, { recursive: true }))
    .map((name) => name.replaceAll('\\', '/'))
    .filter((name) => name.endsWith('.js') && !name.startsWith('dist/'));
  fx = await createFixture();
  const users = new UserStore(fx.config.configDir);
  await users.load();
  adminToken = await users.create({ user: 'jefa', name: 'Jefa de Sistemas', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  const config = { ...fx.config, port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
  server = listenPanel(createHttpApp(fx.service, users, config), config)!;
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  panel = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await fx.cleanup();
});

test('cada módulo de web/ es JavaScript válido y sus imports relativos apuntan a archivos que existen', async () => {
  assert.ok(modules.length >= 15, `se esperaban los módulos del panel, hay ${modules.length}`);
  // One `node --check` per module, a few at a time (one after the other they take half a minute), and
  // every broken module is reported, not only the first.
  const pending = [...modules];
  const broken: string[] = [];
  const checkNext = async (): Promise<void> => {
    for (let file = pending.shift(); file !== undefined; file = pending.shift()) {
      await run(process.execPath, ['--check', path.join(WEB, file)]).catch((error: Error) => broken.push(`${file}: ${error.message}`));
      for (const [, target] of (await source(file)).matchAll(RELATIVE_IMPORT)) {
        await access(path.join(WEB, path.dirname(file), target!)).catch(() => broken.push(`${file} importa ${target}, que no existe`));
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, checkNext));
  assert.deepEqual(broken, []);
});

test('solo core/html.js importa la librería, y lo que importa está en el import map', async () => {
  const importMap = JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(await source('index.html'))![1]!).imports as Record<string, string>;
  for (const file of modules) {
    const bare = [...(await source(file)).matchAll(BARE_IMPORT)].map((found) => found[1]!);
    if (file === 'core/html.js') for (const specifier of bare) assert.ok(importMap[specifier], `${specifier} no está en el import map`);
    else assert.deepEqual(bare, [], `${file} importa la librería directamente`);
  }
});

test('el servidor sirve la página construida y cada archivo que carga, y también cada destino del import map de la fuente', async () => {
  const page = await fetch(`${panel}/admin/`);
  assert.equal(page.status, 200);
  const html = await page.text();
  // The built page (SC-2026-042, step G): the panel in one file, without an import map.
  assert.equal(html, await source('dist/index.html'));
  for (const [, href] of html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) {
    const response = await fetch(new URL(href!, `${panel}/admin/`));
    assert.equal(response.status, 200, href);
    assert.match(response.headers.get('content-type') ?? '', href!.endsWith('.css') ? /text\/css/ : /javascript/, href);
  }
  // web/index.html, the page without the build, still finds its packages.
  const importMap = JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(await source('index.html'))![1]!).imports as Record<string, string>;
  for (const [specifier, target] of Object.entries(importMap)) {
    const response = await fetch(new URL(target, `${panel}/admin/`));
    assert.equal(response.status, 200, `${specifier} → ${target}`);
    assert.match(response.headers.get('content-type') ?? '', /javascript/, specifier);
  }
});

test('el panel no usa estilos, scripts ni HTML en línea, que la CSP bloquea', async () => {
  const html = await source('index.html');
  assert.deepEqual(
    [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>/g)].map((found) => found[1]!.trim()),
    ['type="importmap"'],
    'el único script en línea es el import map, que la CSP admite por su hash',
  );
  assert.doesNotMatch(html, /\son[a-z]+=|\sstyle=/i);
  for (const file of modules) {
    const text = await source(file);
    assert.doesNotMatch(text, /\sstyle=/, `${file}: un atributo style lo bloquea la CSP; use una clase`);
    assert.doesNotMatch(text, /innerHTML|dangerouslySetInnerHTML/, `${file}: el contenido se muestra como texto, nunca como HTML`);
  }
});

test('htm/preact funciona con la Preact instalada', async () => {
  const { html } = await import('htm/preact');
  const node = html`<p class="kb">hola</p>` as unknown as { type: string; props: { class: string } };
  assert.deepEqual([node.type, node.props.class], ['p', 'kb']);
});

test('las rutas: /usuarios/nuevo es el alta y no un usuario, cada página recibe sus parámetros y el menú sigue el orden de la tabla', async () => {
  const { resolveRoute, ROUTES } = await webModule<{
    resolveRoute(path: string, role: string): { page: unknown; params: Record<string, string> } | undefined;
    ROUTES: Array<{ pattern: string; label?: string; role: string }>;
  }>('routes.js');
  const { UserCreatePage } = await webModule<{ UserCreatePage: unknown }>('pages/UserCreatePage.js');
  const { UserDetailPage } = await webModule<{ UserDetailPage: unknown }>('pages/UserDetailPage.js');
  assert.equal(resolveRoute('/usuarios/nuevo', 'admin')?.page, UserCreatePage);
  assert.deepEqual(
    [resolveRoute('/usuarios/ana.perez', 'admin')?.page, resolveRoute('/usuarios/ana.perez', 'admin')?.params],
    [UserDetailPage, { user: 'ana.perez' }],
  );
  assert.equal(resolveRoute('/no-existe', 'admin'), undefined);
  assert.deepEqual(
    ROUTES.filter((route) => route.label).map((route) => route.label),
    [
      'Inicio',
      'Mi día',
      'Consulta',
      'Preguntar',
      'Solicitudes',
      'Proyectos',
      'Documentos',
      'Entradas',
      'Propuestas',
      'Verificación',
      'Seguimiento',
      'Usuarios',
      'Auditoría',
      'Salud',
      'Grafos',
      'Indicadores',
      'Servidor',
      'Vencimientos',
    ],
  );
  const { DocumentRegisterPage } = await webModule<{ DocumentRegisterPage: unknown }>('pages/DocumentRegisterPage.js');
  assert.equal(resolveRoute('/documentos/nuevo?proyecto=ERP', 'admin')?.page, DocumentRegisterPage, '/documentos/nuevo es el alta y no un documento');
  const { EntryDetailPage } = await webModule<{ EntryDetailPage: unknown }>('pages/EntryDetailPage.js');
  const entry = resolveRoute('/entradas/MOD-ERP-CXC?editar=campos&id=OTRA', 'admin');
  assert.equal(entry?.page, EntryDetailPage);
  assert.deepEqual(entry?.params, { id: 'MOD-ERP-CXC', editar: 'campos' }, 'la query llega en los parámetros, y los de la ruta ganan');

  const { withQuery, queryOf } = await webModule<{
    withQuery(path: string, values: Record<string, string | undefined>): string;
    queryOf(path: string): Record<string, string>;
  }>('core/router.js');
  const address = withQuery('/documentos/nuevo', { proyecto: 'ERP', modulo: '', titulo: 'Manual & guía' });
  assert.equal(address, '/documentos/nuevo?proyecto=ERP&titulo=Manual+%26+gu%C3%ADa', 'solo los valores con contenido');
  assert.deepEqual(queryOf(decodeURI(address)), { proyecto: 'ERP', titulo: 'Manual & guía' }, 'sobrevive al decodeURI del router');
  assert.equal(withQuery('/entradas', {}), '/entradas');
});

test('el revisor entra al panel y ve Entradas, Propuestas, Verificación y Grafos; el resto no existe para él, y los roles se ordenan como en el servidor', async () => {
  const roles = await webModule<{ ROLE_LEVEL: Record<string, number>; hasRole(role: string, minimum: string): boolean }>('core/roles.js');
  assert.deepEqual(Object.keys(roles.ROLE_LEVEL), [...SERVER_ROLES], 'los mismos roles, en el mismo orden');
  for (const role of SERVER_ROLES) {
    for (const minimum of SERVER_ROLES) assert.equal(roles.hasRole(role, minimum), serverHasRole(role, minimum), `${role} alcanza ${minimum}`);
  }
  assert.equal(roles.hasRole('superusuario', 'lector'), false, 'un rol desconocido no alcanza nada');

  const { resolveRoute, ROUTES, navFor, homeFor } = await webModule<{
    resolveRoute(path: string, role: string): { page: unknown; params: Record<string, string> } | undefined;
    ROUTES: Array<{ pattern: string; label?: string; role: string }>;
    navFor(role: string): Array<{ path: string; label: string }>;
    homeFor(role: string): string;
  }>('routes.js');
  const { ProposalDetailPage } = await webModule<{ ProposalDetailPage: unknown }>('pages/ProposalDetailPage.js');
  assert.deepEqual(
    navFor('admin').map((item) => item.label),
    ROUTES.filter((route) => route.label).map((route) => route.label),
    'el administrador ve todo el menú',
  );
  assert.deepEqual(
    navFor('revisor').map((item) => item.path),
    ['/mi-dia', '/consulta', '/preguntar', '/solicitudes', '/entradas', '/propuestas', '/verificacion', '/seguimiento', '/grafos', '/indicadores'],
  );
  const { GraphsPage } = await webModule<{ GraphsPage: unknown }>('pages/GraphsPage.js');
  assert.equal(resolveRoute('/grafos', 'revisor')?.page, GraphsPage, 'los grafos, para leerlos (SC-2026-006)');
  assert.deepEqual(
    navFor('contribuidor').map((item) => item.path),
    ['/mi-dia', '/consulta', '/preguntar', '/solicitudes'],
    'quien entra solo a su cuenta tiene «Mi día» (SC-2026-052)',
  );
  assert.deepEqual(
    [homeFor('admin'), homeFor('revisor'), homeFor('contribuidor'), homeFor('lector')],
    ['/', '/propuestas', '/cuenta', '/cuenta'],
    'un contribuidor o un lector empiezan en su cuenta, lo único que alcanzan (SC-2026-033)',
  );
  assert.equal(resolveRoute('/propuestas/PRP-ERP-20261106-0001', 'revisor')?.page, ProposalDetailPage);
  for (const path of ['/', '/usuarios', '/usuarios/ana.perez', '/documentos', '/proyectos', '/auditoria', '/salud']) {
    assert.equal(resolveRoute(path, 'revisor'), undefined, `${path} es del administrador`);
    assert.notEqual(resolveRoute(path, 'admin'), undefined);
  }
  // A document's own page is the reviewer's too since SC-2026-029: it downloads what it verifies.
  assert.notEqual(resolveRoute('/documentos/DOC-ERP-1', 'revisor'), undefined);
  // A project's page too since SC-2026-030: the reviewer describes the tables of its map.
  assert.notEqual(resolveRoute('/proyectos/ERP', 'revisor'), undefined);
  assert.ok(
    ROUTES.every(
      (route) =>
        route.role === 'admin' ||
        route.role === 'revisor' ||
        ['/cuenta', '/avisos', '/mi-dia', '/consulta', '/consulta/:id', '/preguntar', '/solicitudes'].includes(route.pattern),
    ),
    'de las páginas del panel, un lector o un contribuidor alcanzan solo su cuenta (SC-2026-033) sus avisos (SC-2026-051) y su día (SC-2026-052)',
  );
});

test('un administrador de algunos proyectos no tiene en el menú ni alcanza Auditoría, Salud ni Servidor (SC-2026-041)', async () => {
  const { administersServer } = await webModule<{ administersServer(user: { role: string; projects?: string[] } | null | undefined): boolean }>(
    'core/roles.js',
  );
  assert.deepEqual(
    [
      administersServer({ role: 'admin', projects: ['*'] }),
      administersServer({ role: 'admin', projects: ['ERP'] }),
      administersServer({ role: 'revisor', projects: ['*'] }),
      administersServer({ role: 'admin' }),
      administersServer(null),
    ],
    [true, false, false, false, false],
  );
  const { resolveRoute, navFor, navGroups, breadcrumbsFor } = await webModule<{
    resolveRoute(path: string, role: string, wholeServer?: boolean): unknown;
    navFor(role: string, wholeServer?: boolean): Array<{ path: string }>;
    navGroups(role: string, wholeServer?: boolean): Array<{ items: Array<{ path: string }> }>;
    breadcrumbsFor(path: string, role: string, wholeServer?: boolean): Array<{ label: string }>;
  }>('routes.js');
  const server = ['/auditoria', '/salud', '/servidor', '/vencimientos'];
  const limited = navFor('admin', false).map((item) => item.path);
  assert.deepEqual(
    limited,
    navFor('admin')
      .map((item) => item.path)
      .filter((path) => !server.includes(path)),
    'el resto del menú queda',
  );
  assert.ok(!navGroups('admin', false).some((group) => group.items.some((item) => server.includes(item.path))));
  for (const path of server) {
    assert.equal(resolveRoute(path, 'admin', false), undefined, `${path} no se encuentra`);
    assert.notEqual(resolveRoute(path, 'admin', true), undefined);
    assert.deepEqual(breadcrumbsFor(path, 'admin', false), [], `${path} sin rastro`);
  }
  assert.notEqual(resolveRoute('/usuarios', 'admin', false), undefined, 'los usuarios de sus proyectos sí');
});

test('el marco: el menú en sus grupos por rol con un ícono por sección, lo que espera en Propuestas y Verificación, las iniciales y el buscador que lleva a Entradas', async () => {
  type NavItem = { path: string; label: string; group?: string; icon?: string };
  const { navGroups, navFor, resolveRoute } = await webModule<{
    navGroups(role: string): Array<{ group?: string; items: NavItem[] }>;
    navFor(role: string): NavItem[];
    resolveRoute(path: string, role: string): { page: unknown; params: Record<string, string> } | undefined;
  }>('routes.js');
  const shape = (role: string) => navGroups(role).map(({ group, items }) => [group, items.map((item) => item.label)]);
  assert.deepEqual(shape('admin'), [
    [undefined, ['Inicio', 'Mi día', 'Consulta', 'Preguntar', 'Solicitudes']],
    ['Gestión', ['Proyectos', 'Documentos', 'Entradas']],
    ['Revisión', ['Propuestas', 'Verificación', 'Seguimiento']],
    ['Sistema', ['Usuarios', 'Auditoría', 'Salud', 'Grafos', 'Indicadores', 'Servidor', 'Vencimientos']],
  ]);
  assert.deepEqual(shape('revisor'), [
    [undefined, ['Mi día', 'Consulta', 'Preguntar', 'Solicitudes']],
    ['Gestión', ['Entradas']],
    ['Revisión', ['Propuestas', 'Verificación', 'Seguimiento']],
    ['Sistema', ['Grafos', 'Indicadores']],
  ]);
  // «Mi día» (SC-2026-052) is every role's: a contributor sees only it.
  // And «Preguntar» and «Solicitudes» (SC-2026-058).
  assert.deepEqual(shape('contribuidor'), [[undefined, ['Mi día', 'Consulta', 'Preguntar', 'Solicitudes']]]);

  const { Icon } = await webModule<{ Icon(props: { name: string }): { props: { children: unknown } } }>('components/atoms/Icon.js');
  for (const item of navFor('admin')) {
    assert.ok(item.icon, `${item.label} lleva ícono`);
    assert.ok(Icon({ name: item.icon }).props.children, `el ícono ${item.icon} existe`);
  }
  assert.ok(Icon({ name: 'buscar' }).props.children);

  const shell = await webModule<{
    initials(name: string, user?: string): string;
    navCounts(status: Record<string, number> | undefined): Record<string, { value: number; second?: number; text: string }>;
    searchPath(text: string): string;
  }>('core/shell.js');
  assert.deepEqual(
    [shell.initials('Administrador de prueba'), shell.initials('María Fernanda López'), shell.initials('  ana  '), shell.initials('', 'vastudillo')],
    ['AD', 'MF', 'A', 'V'],
  );
  assert.deepEqual(shell.navCounts({ propuestas_pendientes: 2, conocimiento_por_verificar: 1, entradas: 40 }), {
    '/propuestas': { value: 2, text: '2 pendientes' },
    '/verificacion': { value: 1, text: '1 por verificar' },
  });
  assert.deepEqual(
    shell.navCounts({ propuestas_pendientes: 1, conocimiento_por_verificar: 0 }),
    { '/propuestas': { value: 1, text: '1 pendiente' } },
    'lo que está en cero no se muestra',
  );
  assert.deepEqual(
    shell.navCounts({ conocimiento_por_verificar: 19, catalogo_por_aceptar: 620 })['/verificacion'],
    { value: 19, second: 620, text: '19 por verificar; 620 de catálogo por aceptar' },
    'el catálogo, aparte (SC-2026-018)',
  );
  assert.deepEqual(shell.navCounts({ conocimiento_por_verificar: 0, catalogo_por_aceptar: 3 })['/verificacion'], {
    value: 0,
    second: 3,
    text: '3 de catálogo por aceptar',
  });
  assert.deepEqual(shell.navCounts(undefined), {});

  assert.equal(shell.searchPath('  cobro duplicado '), '/entradas?q=cobro+duplicado');
  assert.equal(shell.searchPath('   '), '/entradas', 'sin texto, la lista');
  const { EntriesPage, openingView } = await webModule<{
    EntriesPage: unknown;
    openingView(remembered: { filters: Record<string, string>; offset: number }, q: string | undefined): { filters: Record<string, string>; offset: number };
  }>('pages/EntriesPage.js');
  const found = resolveRoute(decodeURI(shell.searchPath('cobro duplicado')), 'revisor');
  assert.deepEqual([found?.page, found?.params], [EntriesPage, { q: 'cobro duplicado' }], 'el revisor también busca desde la barra');
  const remembered = { filters: { q: '', proyecto: '', familia: 'murano-v2', tipo: 'fix', verificacion: 'pendiente' }, offset: 50 };
  assert.deepEqual(
    openingView(remembered, ' anticipo '),
    {
      filters: {
        q: 'anticipo',
        proyecto: '',
        familia: '',
        tipo: '',
        excluir: '',
        modulo: '',
        estado: '',
        etiqueta: '',
        desde: '',
        orden: '',
        verificacion: '',
        autor: '',
      },
      offset: 0,
    },
    'una búsqueda nueva, sin los filtros de antes',
  );
  assert.equal(openingView(remembered, 'a'), remembered, 'un carácter no se busca');
  assert.equal(openingView(remembered, undefined), remembered);
});

test('las migas de cada página salen de la tabla de rutas: Inicio si el rol lo alcanza, el grupo, la sección y la página, la última sin enlace', async () => {
  const { breadcrumbsFor } = await webModule<{ breadcrumbsFor(path: string, role: string): Array<{ label: string; to?: string }> }>('routes.js');
  assert.deepEqual(breadcrumbsFor('/proyectos', 'admin'), [{ label: 'Inicio', to: '/' }, { label: 'Gestión' }, { label: 'Proyectos' }]);
  assert.deepEqual(breadcrumbsFor('/proyectos/ERP/modulos/nuevo', 'admin'), [
    { label: 'Inicio', to: '/' },
    { label: 'Gestión' },
    { label: 'Proyectos', to: '/proyectos' },
    { label: 'ERP', to: '/proyectos/ERP' },
    { label: 'Nuevo módulo' },
  ]);
  assert.deepEqual(breadcrumbsFor('/usuarios/nuevo', 'admin'), [
    { label: 'Inicio', to: '/' },
    { label: 'Sistema' },
    { label: 'Usuarios', to: '/usuarios' },
    { label: 'Nuevo usuario' },
  ]);
  assert.deepEqual(
    breadcrumbsFor('/entradas/MOD-ERP-CXC?editar=campos', 'revisor'),
    [{ label: 'Gestión' }, { label: 'Entradas', to: '/entradas' }, { label: 'MOD-ERP-CXC' }],
    'el revisor no alcanza Inicio, y la query no es parte de la miga',
  );
  assert.deepEqual(breadcrumbsFor('/', 'admin'), [], 'Inicio no lleva migas');
  assert.deepEqual(breadcrumbsFor('/?recarga=1', 'admin'), [], 'tampoco con una query');
  assert.deepEqual(breadcrumbsFor('/usuarios', 'revisor'), [], 'una página que el rol no alcanza tampoco');
  assert.deepEqual(breadcrumbsFor('/no-existe', 'admin'), []);
});

/** A node of htm/preact as the components return it, without rendering it. */
interface VNode {
  type: unknown;
  props: Record<string, unknown> & { children?: unknown };
}

/** The nodes under `node` (itself included), depth first. */
function nodesOf(node: unknown): VNode[] {
  if (Array.isArray(node)) return node.flatMap(nodesOf);
  if (!node || typeof node !== 'object' || !('props' in node)) return [];
  const vnode = node as VNode;
  return [vnode, ...nodesOf(vnode.props.children)];
}

test('los componentes del sistema de diseño: los estados llevan punto y texto, las pestañas su contador y el botón de una fila es chico', async () => {
  const { Badge } = await webModule<{ Badge(props: { tone?: string; dot?: boolean; children: unknown }): VNode }>('components/atoms/Badge.js');
  const state = Badge({ tone: 'ok', dot: true, children: 'Activo' });
  assert.match(String(state.props.class), /(^| )bg-ok-tenue( |$)/, 'el tono de lo verificado');
  assert.match(String(state.props.class), /(^| )text-ok( |$)/, 'el tono de lo verificado');
  const isDot = (node: VNode) => / rounded-full bg-current( |$)/.test(String(node.props.class ?? ''));
  const dots = nodesOf(state).filter(isDot);
  assert.deepEqual(
    dots.map((dot) => dot.props['aria-hidden']),
    ['true'],
    'un punto, que el lector de pantalla salta: el estado lo dice el texto',
  );
  assert.equal(nodesOf(Badge({ tone: 'info', children: 'ERP' })).filter(isDot).length, 0, 'una etiqueta que no es un estado va sin punto');

  const { QrCode } = await webModule<{ QrCode(props: { side: number; path: string; label: string }): VNode }>('components/atoms/QrCode.js');
  const qr = QrCode({ side: 29, path: 'M4 4h7v1h-7z', label: 'Código QR para agregar KB Viamatica (jefa) a la aplicación' });
  assert.deepEqual(
    [qr.type, qr.props.class, qr.props.viewBox, qr.props.role, qr.props['aria-label']],
    ['svg', 'block h-auto w-44 max-w-full rounded-lg', '0 0 29 29', 'img', 'Código QR para agregar KB Viamatica (jefa) a la aplicación'],
  );
  assert.deepEqual(
    nodesOf(qr)
      .slice(1)
      .map((node) => [node.type, node.props.fill, node.props.d ?? node.props.width]),
    [
      ['rect', '#ffffff', 29],
      ['path', '#000000', 'M4 4h7v1h-7z'],
    ],
    'negro sobre blanco en los dos temas, con la zona en blanco dentro del cuadro',
  );

  const { VerificationBadge } = await webModule<{ VerificationBadge(props: { value: unknown }): VNode }>('components/molecules/VerificationBadge.js');
  const { ConfidenceBadge } = await webModule<{ ConfidenceBadge(props: { value: unknown }): VNode }>('components/molecules/ConfidenceBadge.js');
  const { ProposalState } = await webModule<{ ProposalState(props: { value: unknown }): VNode }>('components/molecules/ProposalState.js');
  const { UserStatus } = await webModule<{ UserStatus(props: { user: { active: boolean; expires: string } }): VNode }>('components/molecules/UserStatus.js');
  for (const shown of [
    VerificationBadge({ value: 'pendiente' }),
    ConfidenceBadge({ value: 'sin-verificar' }),
    ProposalState({ value: 'aprobada' }),
    UserStatus({ user: { active: false, expires: '2027-01-01T00:00:00Z' } }),
  ]) {
    assert.equal(shown.type, Badge);
    assert.equal(shown.props.dot, true, `${String(shown.props.children)} lleva punto`);
  }

  const { Tabs } = await webModule<{
    Tabs(props: {
      id: string;
      label: string;
      tabs: Array<{ key: string; label: string; count?: number }>;
      current: string;
      onChange(key: string): void;
      children: unknown;
    }): VNode;
  }>('components/molecules/Tabs.js');
  const tabs = Tabs({
    id: 'p',
    label: 'Estado',
    tabs: [
      { key: 'todos', label: 'Todos', count: 5 },
      { key: 'otros', label: 'Otros' },
    ],
    current: 'todos',
    onChange: () => {},
    children: null,
  });
  const counts = nodesOf(tabs).filter((node) => /(^| )group-\[\[aria-selected=true\]\]\/tab:bg-accion-tenue( |$)/.test(String(node.props.class ?? '')));
  assert.deepEqual(
    counts.map((count) => count.props.children),
    [5],
    'el contador va solo en la pestaña que lo trae',
  );

  const { Button } = await webModule<{ Button(props: { variant?: string; size?: string; children: unknown }): VNode }>('components/atoms/Button.js');
  // SC-2026-042: the sizes and the looks of the redesign (28 px in a row of a table, 34 px elsewhere).
  const has = (classes: string, ...wanted: string[]) => wanted.every((one) => classes.split(' ').includes(one));
  const small = String(Button({ variant: 'secondary', size: 'sm', children: 'Verificada' }).props.class);
  assert.ok(has(small, 'min-h-7'), 'el de una fila es chico');
  assert.ok(has(small, 'border-control/45', 'bg-superficie'), 'secundario');
  const main = String(Button({ children: 'Guardar' }).props.class);
  assert.ok(has(main, 'min-h-8.5'));
  assert.ok(has(main, 'bg-accion', 'text-accion-texto'), 'principal, por omisión');
});

test('la respuesta de un formulario no saca de su página a quien ya se fue a otra', async () => {
  const router = await webModule<RouterModule>('core/router.js');
  const browser = installBrowser();
  try {
    router.startFromHistory();
    router.navigate('/proyectos/PRB/modulos/nuevo');
    router.navigateFrom('/proyectos/PRB/modulos/nuevo', '/entradas/MOD-PRB-CXC');
    assert.equal(router.currentPath(), '/entradas/MOD-PRB-CXC', 'sigue en el formulario: abre lo que creó');
    router.navigate('/documentos');
    router.navigateFrom('/proyectos/PRB/modulos/nuevo', '/entradas/MOD-PRB-CXP');
    assert.equal(router.currentPath(), '/documentos', 'se fue a Documentos mientras se creaba: ahí se queda');
  } finally {
    browser.restore();
  }
});

test('la dirección del panel no cambia al navegar; Atrás, Adelante y F5 siguen, con los filtros de cada página (SC-2026-043)', async () => {
  const router = await webModule<RouterModule>('core/router.js');
  const { homeFor } = await webModule<{ homeFor(role: string): string }>('routes.js');
  const browser = installBrowser('/admin/');
  const seen: string[] = [];
  try {
    router.startFromHistory();
    assert.equal(router.currentPath(), '/login', 'una pestaña nueva empieza en el ingreso, que lleva al inicio del rol');
    const stop = router.followHistory((page) => seen.push(page));
    router.navigate('/entradas');
    router.replaceQuery('/entradas', { proyecto: 'ERP', estado: '' });
    router.navigate('/entradas/FIX-ERP-20990101-NADA');
    router.navigate('/usuarios/ana');
    assert.equal(browser.address(), '/admin/', 'ni la página, ni los filtros, ni el ID, ni el usuario llegan a la dirección');
    assert.equal(browser.steps(), 4, 'cada página es un paso del historial');
    assert.equal(router.currentPath(), '/usuarios/ana');

    browser.back();
    assert.equal(router.currentPath(), '/entradas/FIX-ERP-20990101-NADA');
    browser.back();
    assert.equal(router.currentPath(), '/entradas?proyecto=ERP', 'Atrás vuelve a la lista con sus filtros');
    browser.forward();
    assert.equal(router.currentPath(), '/entradas/FIX-ERP-20990101-NADA', 'y Adelante también');
    assert.equal(browser.address(), '/admin/');

    router.startFromHistory();
    assert.equal(router.currentPath(), '/entradas/FIX-ERP-20990101-NADA', 'recargar (F5) se queda en la página');
    router.navigate('/documentos', { replace: true });
    assert.equal(browser.steps(), 4, 'una redirección toma el lugar del paso en pantalla');

    router.setLeaveGuard(() => false);
    browser.back();
    assert.equal(router.currentPath(), '/documentos', 'la guardia de salida frena también el Atrás');
    assert.deepEqual(browser.state(), { kb: '/documentos', step: 2 }, 'y el navegador vuelve al paso en pantalla');
    assert.deepEqual(browser.moves().slice(-2), [-1, 1], 'deshaciendo el paso que dio: uno adelante');
    router.navigate('/usuarios');
    assert.equal(router.currentPath(), '/documentos', 'y frena un enlace');
    router.setLeaveGuard(null);
    browser.back();
    assert.equal(router.currentPath(), '/entradas?proyecto=ERP', 'sin la guardia, Atrás vuelve una sola página, no dos');
    router.navigate('/usuarios');
    router.setLeaveGuard(() => false);
    browser.back();
    assert.deepEqual([browser.state(), browser.moves().slice(-2)], [{ kb: '/usuarios', step: 2 }, [-1, 1]], 'el panel sabe en qué paso quedó tras cada Atrás');
    router.setLeaveGuard(null);
    stop();
    router.navigate('/documentos');
    assert.deepEqual(seen, [
      '/entradas',
      '/entradas/FIX-ERP-20990101-NADA',
      '/usuarios/ana',
      '/entradas/FIX-ERP-20990101-NADA',
      '/entradas?proyecto=ERP',
      '/entradas/FIX-ERP-20990101-NADA',
      '/documentos',
      '/entradas?proyecto=ERP',
      '/usuarios',
    ]);
  } finally {
    router.setLeaveGuard(null);
    browser.restore();
  }

  const old = installBrowser('/admin/#/usuarios/ana');
  try {
    router.startFromHistory();
    assert.equal(router.currentPath(), '/login', 'una dirección de antes no abre su página: el ingreso lleva al inicio del rol');
    assert.equal(old.address(), '/admin/', 'y queda sin #');
    assert.equal(homeFor('admin'), '/');
  } finally {
    old.restore();
  }

  const stepless = installBrowser();
  const unfollow = router.followHistory(() => undefined);
  try {
    router.startFromHistory();
    // A step written without its place, as a panel of before wrote them.
    (globalThis as unknown as { history: History }).history.replaceState({ kb: '/entradas' }, '', '/admin/');
    router.navigate('/documentos');
    router.setLeaveGuard(() => false);
    stepless.back();
    assert.equal(router.currentPath(), '/documentos');
    assert.deepEqual(stepless.state(), { kb: '/documentos', step: 1 }, 'un paso sin su lugar pasa a mostrar la página en pantalla');
  } finally {
    unfollow();
    router.setLeaveGuard(null);
    stepless.restore();
  }

  const jump = installBrowser();
  const unfollowJump = router.followHistory(() => undefined);
  try {
    router.startFromHistory();
    router.navigate('/entradas');
    router.navigate('/documentos');
    router.navigate('/entradas');
    // The menu of Back jumps two steps at once, to the same page.
    (globalThis as unknown as { history: History }).history.go(-2);
    assert.equal(router.currentPath(), '/entradas');
    router.setLeaveGuard(() => false);
    jump.back();
    assert.deepEqual(jump.moves().slice(-2), [-1, 1], 'el panel sabe que quedó en el primer paso de Entradas, no en el último');
  } finally {
    unfollowJump();
    router.setLeaveGuard(null);
    jump.restore();
  }
});

test('un enlace del panel va a su página con un clic en esta pestaña; con una tecla o el botón del medio, el navegador abre el panel aparte (SC-2026-043)', async () => {
  const router = await webModule<RouterModule>('core/router.js');
  const browser = installBrowser();
  const click = (init: Record<string, unknown>) => {
    let prevented = false;
    const event = { button: 0, defaultPrevented: false, ...init, preventDefault: () => (prevented = true) };
    router.linkTo('/propuestas')(event as unknown as MouseEvent);
    return prevented;
  };
  try {
    router.startFromHistory();
    assert.equal(router.PANEL_HREF, './', 'el href de todo enlace es el panel mismo');
    for (const init of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }, { defaultPrevented: true }]) {
      assert.equal(click(init), false, JSON.stringify(init));
      assert.equal(router.currentPath(), '/login', JSON.stringify(init));
    }
    assert.equal(click({}), true, 'un clic (o Enter) queda en esta pestaña');
    assert.equal(router.currentPath(), '/propuestas');
    assert.equal(browser.address(), '/admin/');
  } finally {
    browser.restore();
  }
});

test('la paginación calcula el rango de cada página y dónde empiezan la anterior y la siguiente', async () => {
  const { pageRange } = await webModule<{
    pageRange(offset: number, limit: number, total: number): { from: number; to: number; previous?: number; next?: number };
  }>('components/molecules/Pagination.js');
  assert.deepEqual(pageRange(0, 50, 0), { from: 0, to: 0 });
  assert.deepEqual(pageRange(0, 50, 50), { from: 1, to: 50 });
  assert.deepEqual(pageRange(0, 50, 132), { from: 1, to: 50, next: 50 });
  assert.deepEqual(pageRange(50, 50, 132), { from: 51, to: 100, previous: 0, next: 100 });
  assert.deepEqual(pageRange(100, 50, 132), { from: 101, to: 132, previous: 50 });
});

test('el estado de un usuario en el panel coincide con el servidor: el token deja de valer en el instante en que vence', async () => {
  const { userStatus } = await webModule<{ userStatus(user: { active: boolean; expires: string }, now: number): string }>('components/molecules/UserStatus.js');
  const store = new UserStore(fx.config.configDir);
  await store.load();
  const issued = new Date('2026-10-30T12:00:00.000Z');
  const token = await store.create(
    { user: 'efimero', name: 'Usuario Efímero', email: 'efimero@test.local', role: 'lector', projects: ['*'], validDays: 20 },
    issued,
  );
  const record = store.list().find((user) => user.user === 'efimero')!;
  const expires = Date.parse(record.expires);

  assert.ok(store.verify(token, new Date(expires - 1)));
  assert.equal(userStatus(record, expires - 1), 'por-vencer');
  assert.equal(store.verify(token, new Date(expires)), undefined);
  assert.equal(userStatus(record, expires), 'vencido');
  assert.equal(userStatus(record, issued.getTime()), 'activo', '20 días antes de vencer');
  assert.equal(userStatus(record, expires - 14 * DAY_MS), 'por-vencer', 'desde 14 días antes');
  await store.revoke('efimero');
  assert.equal(userStatus(store.list().find((user) => user.user === 'efimero')!, issued.getTime()), 'revocado');
});

test('el formulario de usuarios aplica las reglas del servidor antes de enviar, y las suyas para no dejar al administrador sin acceso', async () => {
  const users = await webModule<UsersModule>('core/users.js');
  assert.equal(users.USER_NAME.source, USER_NAME.source, 'el patrón de usuario es el de src/knowledge/ids.ts');
  assert.equal(users.MAX_DAYS, MAX_TOKEN_DAYS, 'el tope de días de un token es el del servidor');
  const empty = users.userValues();
  assert.deepEqual([empty.rol, empty.todos, empty.dias], ['', false, '180'], 'el rol y los proyectos se eligen; 180 días, como en la CLI');
  const creating: UserCheck = { mode: 'create', roles: ROLES, initial: empty, today: '2026-10-30', latest: '2027-10-30', self: false };
  const valid = { ...empty, usuario: 'ana.perez', nombre: 'Ana Pérez', email: 'ana@test.local', rol: 'contribuidor', todos: true };
  assert.deepEqual(users.validateUser(valid, creating), {});
  const wrong = users.validateUser({ ...valid, usuario: 'Ana', nombre: 'A<', email: 'ana', rol: '', todos: false, dias: '366' }, creating);
  assert.deepEqual(Object.keys(wrong).sort(), ['dias', 'email', 'nombre', 'proyectos', 'rol', 'usuario']);
  assert.ok(users.validateUser({ ...valid, dias: '1.5' }, creating).dias, 'los días son enteros');
  assert.ok(users.validateUser({ ...valid, nombre: 'Ana\tPérez' }, creating).nombre, 'sin caracteres de control, como en el servidor');
  assert.deepEqual([...users.RESERVED_USER_NAMES].sort(), [...RESERVED_USER_NAMES].sort(), 'los nombres reservados son los del servidor');
  assert.ok(users.validateUser({ ...valid, usuario: 'nuevo' }, creating).usuario, '«nuevo» es la página del alta');
  assert.ok(users.validateUser({ ...valid, usuario: 'scheduler' }, creating).usuario, 'y «scheduler», una identidad del sistema');

  const user: PanelUser = {
    user: 'ana',
    name: 'Ana',
    email: 'ana@test.local',
    role: 'lector',
    projects: ['*'],
    created: '2026-01-01T12:00:00.000Z',
    expires: '2026-02-01T12:00:00.000Z',
    active: true,
  };
  const current = users.userValues(user);
  const editing: UserCheck = { mode: 'edit', roles: ROLES, initial: current, today: '2026-10-30', latest: '2027-10-30', self: false };
  assert.deepEqual(users.validateUser({ ...current, nombre: 'Ana María' }, editing), {}, 'un usuario vencido se puede renombrar sin tocar el vencimiento');
  assert.deepEqual(Object.keys(users.validateUser({ ...current, vence: '2026-10-29' }, editing)), ['vence'], 'una fecha nueva no puede haber pasado');
  assert.deepEqual(users.validateUser({ ...current, vence: '2026-10-30' }, editing), {}, 'hoy sí: vence al terminar el día');
  assert.deepEqual(users.validateUser({ ...current, vence: '2027-10-30' }, editing), {});
  assert.deepEqual(Object.keys(users.validateUser({ ...current, vence: '2027-10-31' }, editing)), ['vence'], 'ni pasar del tope con que se emite un token');

  const mine = users.userValues({ ...user, expires: '2027-04-26T12:00:00.000Z' });
  const own: UserCheck = { ...editing, initial: mine, self: true };
  assert.ok(users.validateUser({ ...mine, vence: '2027-04-25' }, own).vence, 'el administrador no adelanta el vencimiento de su propio token');
  assert.deepEqual(users.validateUser({ ...mine, vence: '2027-04-27' }, own), {}, 'sí lo extiende');
  assert.deepEqual(users.validateUser({ ...mine, vence: '2027-04-25' }, { ...own, self: false }), {}, 'el de otra persona, sí');
});

test('lo que envía el formulario de usuarios lo acepta la API, y sus problemas por campo caen en los campos del formulario', async () => {
  const users = await webModule<UsersModule>('core/users.js');
  const { ApiError, fieldErrors } = await webModule<ErrorsModule>('core/errors.js');
  const { toDateInput } = await webModule<{ toDateInput(iso: string): string }>('core/format.js');

  const values = {
    ...users.userValues(),
    usuario: 'ana.perez',
    nombre: '  Ana Pérez ',
    email: 'ana@test.local',
    rol: 'contribuidor',
    todos: false,
    proyectos: ['ERP'],
  };
  const body = users.toNewUser({ ...values, dias: '30' });
  assert.deepEqual(body, { usuario: 'ana.perez', nombre: 'Ana Pérez', email: 'ana@test.local', rol: 'contribuidor', proyectos: ['ERP'], dias: 30 });
  assert.deepEqual(users.toNewUser({ ...values, todos: true }).proyectos, ['*'], '«Todos los proyectos» es *');
  const created = await callApi('POST', '/users', body);
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const user = (created.body.data as { usuario: PanelUser }).usuario;

  const current = users.userValues(user);
  assert.deepEqual(users.toUserPatch(current, user), {}, 'sin cambios, nada que enviar');
  const twoProjects = { ...user, projects: ['ERP', 'CRM'] };
  assert.deepEqual(
    users.toUserPatch({ ...users.userValues(twoProjects), proyectos: ['CRM', 'ERP'] }, twoProjects),
    {},
    'el orden de los proyectos no es un cambio',
  );
  const patch = users.toUserPatch({ ...current, rol: 'revisor', todos: true, vence: '2027-04-26' }, user);
  assert.deepEqual(Object.keys(patch).sort(), ['proyectos', 'rol', 'vence']);
  const edited = await callApi('PATCH', `/users/${user.user}`, patch);
  assert.equal(edited.status, 200, JSON.stringify(edited.body));
  const saved = edited.body.data as PanelUser;
  assert.deepEqual([saved.role, saved.projects], ['revisor', ['*']]);
  assert.equal(toDateInput(saved.expires), '2027-04-26', 'el vencimiento cae en el día elegido');
  assert.ok(Date.parse(saved.expires) > Date.parse('2027-04-26T23:59:00'), 'y al final de ese día');

  const rejected = await callApi('POST', '/users', { ...body, usuario: 'beto', rol: 'superusuario' });
  assert.equal(rejected.status, 400);
  const fields = fieldErrors(new ApiError(400, 'INVALID_ARGUMENT', 'Los datos enviados no son válidos', rejected.body.error?.details));
  assert.deepEqual(Object.keys(fields), ['rol']);
  assert.ok(
    Object.keys(fields).every((field) => field in values),
    'cada problema apunta a un campo del formulario',
  );
  assert.deepEqual(fieldErrors(new Error('otra cosa')), {});
});

test('si el servicio rechaza la ficha del usuario, el aviso dice por qué', async () => {
  const { ApiError, describeError } = await webModule<ErrorsModule>('core/errors.js');
  assert.equal(
    (await callApi('POST', '/users', { usuario: 'clave', nombre: 'Usuario Clave', email: 'clave@test.local', rol: 'lector', proyectos: ['*'] })).status,
    201,
  );
  // An AWS key as the new name: the USR note would carry a secret, and the service rejects it with its findings.
  const answer = await callApi('PATCH', '/users/clave', { nombre: 'AKIAIOSFODNN7EXAMPLE' });
  assert.equal(answer.status, 422, JSON.stringify(answer.body));
  const shown = describeError(new ApiError(422, 'SECRET_DETECTED', 'El contenido parece incluir secretos', answer.body.error?.details));
  assert.ok(
    shown.problems?.some((problem) => problem.includes('posible secreto (clave_aws)')),
    JSON.stringify(shown),
  );
  const invalid = new ApiError(422, 'VALIDATION_FAILED', 'La entrada no cumple', { problemas: [{ field: 'id', message: 'formato de ID inválido' }] });
  assert.deepEqual(describeError(invalid).problems, ['id: formato de ID inválido']);
  const zod = new ApiError(400, 'INVALID_ARGUMENT', 'Los datos enviados no son válidos', { problemas: [{ campo: 'rol', mensaje: 'Invalid option' }] });
  assert.equal(describeError(zod).problems, undefined, 'los de la API van junto a cada campo, no en el aviso');
});

test('la auditoría del panel pide a la API solo los filtros con valor, y la página siguiente empieza donde terminó la anterior', async () => {
  type Filters = { user: string; tool: string; result: string; client: string; request_id: string };
  const { eventsPath, exportPath, monthSpan, referenceOf, NO_FILTERS } = await webModule<{
    eventsPath(month: string, filters: Filters, offset: number): string;
    exportPath(month: string, filters: Filters): string;
    monthSpan(month: string): { from: string; to: string } | undefined;
    referenceOf(text: string): string | undefined;
    NO_FILTERS: Filters;
  }>('core/audit.js');
  const month = new Date().toISOString().slice(0, 7);
  for (const missing of ['no-existe-1', 'no-existe-2']) assert.equal((await callApi('GET', `/users/${missing}`)).status, 404);

  assert.equal(eventsPath(month, { ...NO_FILTERS, tool: ' ver_usuario ' }, 0), `/audit/events?month=${month}&limit=50&tool=ver_usuario`);
  const failed = await callApi('GET', eventsPath(month, { ...NO_FILTERS, user: 'jefa', tool: 'ver_usuario', result: 'error', client: 'panel' }, 0));
  const found = failed.body.data as { total: number; registros: Array<{ user: string; tool: string; result: string; client: string; request_id: string }> };
  assert.ok(found.total >= 2, JSON.stringify(failed.body));
  assert.ok(
    found.registros.every((record) => record.user === 'jefa' && record.tool === 'ver_usuario' && record.result === 'error' && record.client === 'panel'),
  );

  const first = (await callApi('GET', eventsPath(month, NO_FILTERS, 0))).body.data as { registros: Array<{ hash: string }> };
  const second = (await callApi('GET', eventsPath(month, NO_FILTERS, 1))).body.data as { registros: Array<{ hash: string }> };
  assert.equal(second.registros[0]?.hash, first.registros[1]?.hash);

  // A reference pasted from a notice: the id is taken out of the text, and it is looked for in every month.
  const reference = found.registros[0]!.request_id;
  assert.equal(referenceOf(`Referencia: ${reference.toUpperCase()}`), reference);
  assert.deepEqual([referenceOf('  '), referenceOf('Referencia: 1234')], ['', undefined]);
  const byReference = { ...NO_FILTERS, request_id: reference };
  assert.equal(eventsPath(month, byReference, 0), `/audit/events?limit=50&request_id=${reference}`, 'sin el mes');
  const one = (await callApi('GET', eventsPath(month, byReference, 0))).body.data as { total: number; meses: string[] };
  assert.deepEqual([one.total, one.meses], [1, [month]]);

  assert.equal(exportPath(month, NO_FILTERS), `/audit/export?month=${month}`);
  assert.equal(exportPath(month, { ...NO_FILTERS, client: 'panel', result: '' }), `/audit/export?month=${month}&client=panel`);
  const exported = await fetch(`${panel}/api/admin${exportPath(month, byReference)}`, { headers: { authorization: `Bearer ${adminToken}` } });
  assert.equal(exported.status, 200);
  assert.deepEqual(
    (await exported.text())
      .trimEnd()
      .split('\n')
      .map((line) => (JSON.parse(line) as { request_id: string }).request_id),
    [reference],
  );

  const span = monthSpan('2026-10');
  if (span) assert.deepEqual(span, { from: '2026-10-01T00:00:00.000Z', to: '2026-11-01T00:00:00.000Z' }, 'el mes de la auditoría es el mes UTC');
  assert.equal(monthSpan('nada'), undefined);
});

test('Auditoría (SC-2026-032): el canal y la operación se eligen de lo que el servidor registra, con su nombre; la entrada y las fechas buscan en todos los meses; el CSV y «Ver en la auditoría»', async () => {
  type Item = { nombre: string; etiqueta: string };
  type Filters = Record<string, string>;
  const audit = await webModule<{
    catalogOptions(items: Item[] | undefined): Array<{ value: string; label: string }>;
    labelOf(items: Item[] | undefined, name: string | undefined): string;
    eventsPath(month: string, filters: Filters, offset: number): string;
    exportPath(month: string, filters: Filters, format?: 'jsonl' | 'csv'): string;
    filtersFromParams(params: Record<string, string>): Filters;
    auditLink(filters: { entrada?: string; usuario?: string }): string;
    searchesEveryMonth(filters: Filters): boolean;
    NO_FILTERS: Filters;
  }>('core/audit.js');
  // What the filters offer comes from the server: every channel it records, the three the panel did not offer too.
  const catalog = (await callApi('GET', '/audit/operations')).body.data as { operaciones: Item[]; canales: Item[] };
  const channels = audit.catalogOptions(catalog.canales);
  assert.deepEqual(channels[0], { value: '', label: 'Todos' });
  for (const name of ['http', 'stdio', 'cli', 'panel', 'api', 'oauth', 'cuenta', 'scheduler', 'constructor']) {
    assert.ok(
      channels.some((option) => option.value === name),
      `el canal ${name}`,
    );
  }
  const operations = audit.catalogOptions(catalog.operaciones);
  assert.equal(operations.length, catalog.operaciones.length + 1);
  assert.ok(operations.some((option) => option.value === 'verificar_entrada' && option.label === 'Dio un veredicto sobre una entrada'));
  assert.equal(audit.labelOf(catalog.canales, 'cuenta'), 'Cuenta (contraseña y restablecer)');
  assert.equal(audit.labelOf(catalog.operaciones, 'una_vieja'), 'una_vieja', 'una que el catálogo no tiene, por su nombre');
  assert.equal(audit.labelOf(catalog.operaciones, undefined), '—');

  // An entry or some days are looked for in every month: the month is not sent; a day badly written is not sent either.
  const month = '2026-12';
  assert.equal(audit.eventsPath(month, { ...audit.NO_FILTERS, entrada: 'FIX-ERP-20261201-AAAA' }, 0), '/audit/events?limit=50&entrada=FIX-ERP-20261201-AAAA');
  assert.equal(audit.eventsPath(month, { ...audit.NO_FILTERS, desde: '2026-12-01', hasta: 'ayer' }, 0), '/audit/events?limit=50&desde=2026-12-01');
  assert.equal(audit.eventsPath(month, { ...audit.NO_FILTERS, direccion: ' 10.0.0.5 ' }, 0), `/audit/events?month=${month}&limit=50&direccion=10.0.0.5`);
  assert.equal(audit.exportPath(month, audit.NO_FILTERS, 'csv'), `/audit/export?month=${month}&formato=csv`);
  assert.equal(audit.exportPath(month, { ...audit.NO_FILTERS, user: 'jefa' }), `/audit/export?month=${month}&user=jefa`, 'JSONL por omisión');
  const csv = await fetch(`${panel}/api/admin${audit.exportPath(new Date().toISOString().slice(0, 7), audit.NO_FILTERS, 'csv')}`, {
    headers: { authorization: `Bearer ${adminToken}` },
  });
  assert.equal(csv.status, 200, 'la API acepta lo que el panel pide');
  assert.match(csv.headers.get('content-type') ?? '', /^text\/csv/);

  // «Ver en la auditoría» from an entry or a user opens the page filtered.
  assert.equal(audit.auditLink({ entrada: 'FIX-ERP-20261201-AAAA' }), '/auditoria?entrada=FIX-ERP-20261201-AAAA');
  assert.equal(audit.auditLink({ usuario: 'ana' }), '/auditoria?usuario=ana');
  const opened = audit.filtersFromParams({ entrada: 'FIX-ERP-20261201-AAAA', usuario: 'ana', otra: 'x' });
  assert.deepEqual(opened, { ...audit.NO_FILTERS, entrada: 'FIX-ERP-20261201-AAAA', user: 'ana' });
  assert.equal(audit.searchesEveryMonth(opened), true);
  assert.equal(audit.searchesEveryMonth({ ...audit.NO_FILTERS, user: 'ana' }), false);

  // A broken chain offers the month where it breaks, never a repair; in the anchors there is no month to export.
  const { brokenMonth } = await webModule<{ brokenMonth(brokenAt: string | undefined): string | undefined }>('components/organisms/AuditChain.js');
  assert.equal(brokenMonth('2026-11.jsonl:42'), '2026-11');
  assert.equal(brokenMonth('anclas.jsonl:3'), undefined);
  assert.equal(brokenMonth(undefined), undefined);
});

test('Verificación y Salud (SC-2026-035): la tercera pestaña y su número, el veredicto en la entrada vencida, el par de Salud con sus acciones, y crear una parecida diciendo con cuál se relaciona', async () => {
  const verification = await webModule<{
    awaitsVerdict(frontmatter: Record<string, unknown>, role: string, due?: boolean): boolean;
    reviewQueuePath(project: string, offset: number): string;
    reviewNotice(detail: { revisar_en?: string; revision_vencida?: boolean }): { due: boolean; text: string } | undefined;
  }>('core/verification.js');
  const verified = { tipo: 'conocimiento', verificacion: 'verificado' };
  assert.equal(verification.awaitsVerdict(verified, 'revisor'), false, 'verificada y sin vencer: no se ofrece el veredicto');
  assert.equal(verification.awaitsVerdict(verified, 'revisor', true), true, 'vencida: el veredicto otra vez');
  assert.equal(verification.awaitsVerdict(verified, 'contribuidor', true), false);
  assert.equal(verification.reviewNotice({}), undefined, 'lo que no vence no dice nada');
  assert.equal(verification.reviewNotice({ revisar_en: '2027-05-08' })?.due, false);
  assert.match(verification.reviewNotice({ revisar_en: '2027-05-08', revision_vencida: true })?.text ?? '', /verifíquela otra vez/);

  // What the third tab asks for, the API answers, with the number of each of the three tabs.
  assert.equal(verification.reviewQueuePath('', 0), '/verification/review?limit=50');
  assert.equal(verification.reviewQueuePath('ERP', 50), '/verification/review?limit=50&cursor=50&project=ERP');
  const review = await callApi('GET', verification.reviewQueuePath('ERP', 0));
  assert.equal(review.status, 200);
  const due = review.body.data as { total: number; results: unknown[]; por_clase: Record<string, number> };
  assert.equal(typeof due.por_clase['revision'], 'number');
  const knowledgeTab = (await callApi('GET', '/verification/queue?clase=conocimiento')).body.data as { por_clase: Record<string, number> };
  assert.equal(knowledgeTab.por_clase['revision'], due.por_clase['revision'], 'las tres pestañas cuentan lo mismo');
  const { queueTab } = await webModule<{ queueTab(tab: string): string }>('pages/VerificationPage.js');
  assert.deepEqual(['revision', 'catalogo', 'conocimiento', 'otra'].map(queueTab), ['revision', 'catalogo', 'conocimiento', 'conocimiento']);

  // Salud: the pair with what it shares, «Relacionarlas», and the two retirements, which open the entry with the proposal.
  type Action = { kind: string; label: string; body?: Record<string, unknown>; to?: string };
  const { healthChecks } = await webModule<{
    healthChecks(
      report: unknown,
    ): Array<{ key: string; kind: string; count: number; findings: Array<{ refs?: string[]; detail?: string; actions?: Action[] }> }>;
  }>('core/health.js');
  const [a, b] = ['FIX-ASM-20261117-HUSE', 'FIX-BVG-20261127-WDDL'];
  const report = {
    entradas: 2,
    enlaces_rotos: [],
    ids_duplicados: [],
    contenido_duplicado: [],
    metadatos: [],
    adjuntos_sin_ficha: [],
    documentos_sin_archivo: [],
    documentos_modificados: [],
    problemas_de_carga: [],
    pendientes_de_verificacion: 0,
    propuestas_pendientes: [],
    resueltos_sin_evidencia: [],
    resueltos_sin_verificar: [],
    cambios_estancados: [],
    grafos_desactualizados: [],
    entradas_parecidas: [{ a, b, motivos: ['incidencia', 'commits'], incidencia: ['26594'], commits: ['abcdef1234'] }],
  };
  const check = healthChecks(report).find((one) => one.key === 'entradas_parecidas');
  assert.equal(check?.kind, 'warning', 'un aviso: puede ser el mismo trabajo, o no');
  assert.equal(check?.count, 1);
  const [finding] = check!.findings;
  assert.deepEqual(finding?.refs, [a, b]);
  assert.equal(finding?.detail, 'Incidencia 26594; commit abcdef12 en común');
  assert.deepEqual(
    finding?.actions?.map((action) => action.label),
    ['Relacionarlas', `Retirar ${a} a favor de ${b}`, `Retirar ${b} a favor de ${a}`],
  );
  assert.deepEqual(finding?.actions?.[0]?.body, { tipo: 'entradas_parecidas', a, b, accion: 'relacionar' });
  assert.equal(finding?.actions?.[1]?.to, `/entradas/${a}?retirar_a_favor_de=${b}`);
  assert.equal(healthChecks({ ...report, entradas_parecidas: undefined }).find((one) => one.key === 'entradas_parecidas')?.count, 0, 'un informe de antes');
  const { retireInFavourOf } = await webModule<{ retireInFavourOf(frontmatter: object, replacement: string): { tipo: string; reemplazada_por: string } }>(
    'core/proposals.js',
  );
  const retirement = retireInFavourOf({ tipo: 'fix' }, b);
  assert.equal(retirement.tipo, 'retirar');
  assert.equal(retirement.reemplazada_por, b);
  // The API takes the body of «Relacionarlas»: a pair no longer in the report is gone, not a malformed request.
  const repair = await callApi('POST', '/health/repairs', finding?.actions?.[0]?.body);
  assert.equal(repair.status, 409);

  // Creating a look-alike from the panel: the reason or the related one is asked for, and the API takes what it sends.
  type Values = NewEntryValues & { parecida?: string; distinta_porque?: string };
  const entries = await webModule<
    Omit<NewEntryModule, 'toNewEntry'> & {
      toNewEntry(values: Values, sections: string[]): Record<string, unknown>;
      similarProblems(values: Values, similar: Array<{ id: string; titulo: string; motivos?: string[] }>): Record<string, string>;
      similarMotives(motives: string[] | undefined): string;
    }
  >('core/new-entry.js');
  const module = await callApi('POST', '/entries', { project: 'ERP', tipo: 'modulo', titulo: 'Cobros con descuento', campos: { codigo_modulo: 'SIM' } });
  assert.equal(module.status, 201, JSON.stringify(module.body));
  const fix = (titulo: string): Values => ({
    ...entries.entryValues('ERP', 'fix', 'MOD-ERP-SIM'),
    titulo,
    estado: 'en-analisis',
    campos: { ...entries.entryValues('ERP', 'fix', 'MOD-ERP-SIM').campos, incidencia: 'Rm-40035' },
  });
  const first = await callApi('POST', '/entries', entries.toNewEntry(fix('Rm-40035: cobro con descuento redondeado'), []));
  assert.equal(first.status, 201, JSON.stringify(first.body));
  const firstId = (first.body.data as { id: string }).id;
  const second = fix('Cobro con un centavo de más');
  const stopped = await callApi('POST', '/entries', entries.toNewEntry(second, []));
  assert.equal(stopped.status, 409);
  const details = stopped.body.error?.details as { similar?: Array<{ id: string; titulo: string; motivos?: string[] }> } | undefined;
  const similar = details?.similar ?? [];
  assert.deepEqual(similar.find((one) => one.id === firstId)?.motivos, ['incidencia']);
  assert.equal(entries.similarMotives(['incidencia', 'commits']), 'misma incidencia, commits en común');
  assert.ok(entries.similarProblems({ ...second, allow_similar: true }, similar)['parecida'], 'crearla igual pide con cuál se relaciona');
  assert.ok(entries.similarProblems({ ...second, allow_similar: true, parecida: 'distinta', distinta_porque: 'corta' }, similar)['distinta_porque']);
  assert.deepEqual(entries.similarProblems({ ...second, allow_similar: true, parecida: firstId }, similar), {});
  const body = entries.toNewEntry({ ...second, allow_similar: true, parecida: firstId }, []);
  assert.deepEqual(body['allow_similar'], { relacionada_con: firstId });
  assert.deepEqual(
    entries.toNewEntry({ ...second, allow_similar: true, parecida: 'distinta', distinta_porque: ' Es otro cobro, de otra factura. ' }, [])['allow_similar'],
    {
      distinta_porque: 'Es otro cobro, de otra factura.',
    },
  );
  const created = await callApi('POST', '/entries', body);
  assert.equal(created.status, 201, JSON.stringify(created.body));
});

test('el rediseño (SC-2026-036): la ayuda de cada sección, Inicio con lo que espera y lo que está en orden, el buscador de toda la base con el teclado, los contadores del revisor y el ritmo de la cola', async () => {
  // «¿Cómo funciona esta sección?» on each of the 18 sections of the menu, passed by its page; a detail has none.
  const help = await webModule<{ SECTION_HELP: Record<string, string[]>; helpFor(path: string): string[] | undefined }>('core/help.js');
  const { navGroups } = await webModule<{ navGroups(role: string): Array<{ items: Array<{ path: string }> }> }>('routes.js');
  const sections = navGroups('admin').flatMap((group) => group.items.map((item) => item.path));
  assert.equal(sections.length, 18);
  assert.deepEqual(Object.keys(help.SECTION_HELP).sort(), [...sections].sort());
  const pageOf: Record<string, string> = {
    '/': 'DashboardPage',
    '/mi-dia': 'MyDayPage',
    '/consulta': 'ConsultPage',
    '/proyectos': 'ProjectsPage',
    '/documentos': 'DocumentsPage',
    '/entradas': 'EntriesPage',
    '/propuestas': 'ProposalsPage',
    '/verificacion': 'VerificationPage',
    '/seguimiento': 'TrackingPage',
    '/usuarios': 'UsersPage',
    '/auditoria': 'AuditPage',
    '/salud': 'HealthPage',
    '/grafos': 'GraphsPage',
    '/indicadores': 'IndicatorsPage',
    '/servidor': 'ServerPage',
    '/vencimientos': 'ExpiriesPage',
    '/preguntar': 'AskPage',
    '/solicitudes': 'RequestsPage',
  };
  for (const section of sections) {
    const steps = help.helpFor(section) ?? [];
    assert.ok(steps.length >= 3 && steps.length <= 5, `${section}: de 3 a 5 pasos`);
    assert.ok((await source(`pages/${pageOf[section]}.js`)).includes(`helpFor('${section}')`), `${pageOf[section]} muestra su ayuda`);
  }
  assert.equal(help.helpFor('/entradas/:id'), undefined, 'un detalle no la lleva');

  // Inicio: the work that waits, in its order and with where it is solved; what is at zero, apart.
  const { attention } = await webModule<{
    attention(
      status: unknown,
      health: unknown,
      due: number | undefined,
    ): { tasks: Array<{ key: string; count: number; to?: string; action: string }>; quiet: Array<{ key: string; text: string }> };
  }>('core/dashboard.js');
  const status = {
    served_commit: 'abc',
    entradas: 10,
    problemas_de_carga: [],
    problemas: [],
    avisos: [],
    pendientes_de_verificacion: 12,
    conocimiento_por_verificar: 12,
    catalogo_por_aceptar: 0,
    propuestas_pendientes: 2,
    resueltos_sin_evidencia: 0,
    resueltos_sin_verificar: 3,
    resueltos_fuera_de_rama: 0,
    cambios_estancados: 0,
    cambios_sin_commit: 1,
    archivos_sin_commit: ['Proyectos/erp/a.md'],
    tokens_por_vencer: [],
    personas_sin_kit: 0,
    vault_dir: 'C:/kb/vault',
  };
  const health = {
    entradas: 10,
    enlaces_rotos: [],
    ids_duplicados: [],
    contenido_duplicado: [],
    metadatos: [],
    adjuntos_sin_ficha: [],
    documentos_sin_archivo: [],
    documentos_modificados: [],
    problemas_de_carga: [{ path: 'Proyectos/erp/roto.md', message: 'YAML inválido' }],
    pendientes_de_verificacion: 12,
    propuestas_pendientes: [],
    resueltos_sin_evidencia: [],
    resueltos_sin_verificar: [],
    cambios_estancados: [],
    grafos_desactualizados: [],
    entradas_parecidas: [],
  };
  const { tasks, quiet } = attention(status, health, 4);
  assert.deepEqual(
    tasks.map((task) => task.key),
    ['vault', 'conocimiento', 'revision', 'propuestas', 'sin_verificar', 'archivos'],
  );
  assert.deepEqual(
    tasks.map((task) => task.count),
    [1, 12, 4, 2, 3, 1],
  );
  assert.equal(tasks.find((task) => task.key === 'conocimiento')?.to, '/verificacion');
  // The very list it counted (SC-2026-050): the queue with the wait counted from the resolution.
  assert.equal(tasks.find((task) => task.key === 'sin_verificar')?.to, '/verificacion?estado=resuelto&espera=14&espera_desde=resolucion');
  const sync = tasks.find((task) => task.key === 'archivos');
  assert.equal(sync?.to, undefined, 'las ediciones se confirman ahí mismo');
  assert.equal(sync?.action, 'Sincronizar');
  for (const key of ['catalogo', 'fuera_de_rama', 'sin_evidencia', 'estancados', 'parecidas', 'tokens', 'kit', 'grafos']) {
    assert.ok(
      quiet.some((check) => check.key === key),
      `${key} está en orden`,
    );
  }
  const early = attention(status, undefined, undefined);
  for (const key of ['vault', 'revision', 'grafos', 'parecidas']) {
    assert.ok(!early.tasks.some((task) => task.key === key) && !early.quiet.some((check) => check.key === key), `${key}: sin su dato, en ninguna`);
  }
  // What Inicio asks for, the API answers.
  assert.equal((await callApi('GET', '/verification/review?limit=1')).status, 200);

  // The search of the whole base: Ctrl K (⌘ K), the arrows, Enter and Escape; a project, a document and a user open in
  // their own pages; the users, only for the administrator.
  type Result = { kind: string; id: string; path: string };
  const search = await webModule<{
    isSearchShortcut(event: { key: string; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean; shiftKey?: boolean }): boolean;
    entriesSearchPath(text: string): string;
    globalResults(
      entries: Array<{ id: string; titulo: string; tipo: string; proyecto?: string }>,
      users: Array<{ user: string; name: string; role: string }>,
      text: string,
    ): Result[];
    searchKey(
      key: string,
      state: { active: number; results: Result[]; text: string; allPath: (text: string) => string },
    ): { kind: string; index?: number; path?: string };
    searchesUsers(role: string): boolean;
  }>('core/global-search.js');
  assert.equal(search.isSearchShortcut({ key: 'k', ctrlKey: true }), true);
  assert.equal(search.isSearchShortcut({ key: 'K', metaKey: true }), true, '⌘ K en un Mac');
  assert.equal(search.isSearchShortcut({ key: 'k' }), false);
  assert.equal(search.isSearchShortcut({ key: 'k', ctrlKey: true, shiftKey: true }), false);
  assert.equal(search.isSearchShortcut({ key: 'j', ctrlKey: true }), false);
  const results = search.globalResults(
    [
      { id: 'PRY-ERP', titulo: 'muranov2_erp', tipo: 'proyecto', proyecto: 'ERP' },
      { id: 'DOC-ERP-20261201-AAAA', titulo: 'Manual de cobros', tipo: 'documento', proyecto: 'ERP' },
      { id: 'FIX-ERP-20261201-BBBB', titulo: 'Cobro duplicado', tipo: 'fix', proyecto: 'ERP' },
      { id: 'PRP-ERP-20261201-CCCC', titulo: 'Propuesta: renombrar Cobro duplicado', tipo: 'propuesta', proyecto: 'ERP' },
    ],
    [
      { user: 'ana', name: 'Ana Pérez', role: 'revisor' },
      { user: 'luis', name: 'Luis Mora', role: 'lector' },
    ],
    'perez',
  );
  assert.deepEqual(
    results.map((result) => result.path),
    ['/proyectos/ERP', '/documentos/DOC-ERP-20261201-AAAA', '/entradas/FIX-ERP-20261201-BBBB', '/propuestas/PRP-ERP-20261201-CCCC', '/usuarios/ana'],
    'sin tildes ni mayúsculas, «perez» encuentra a Ana Pérez',
  );
  const allPath = (text: string) => `/entradas?q=${text}`;
  const key = (name: string, active: number, text = 'cobro') => search.searchKey(name, { active, results, text, allPath });
  assert.deepEqual(key('ArrowDown', -1), { kind: 'move', index: 0 });
  assert.deepEqual(key('ArrowUp', -1), { kind: 'move', index: 4 });
  assert.deepEqual(key('ArrowDown', 4), { kind: 'move', index: 0 }, 'pasado el final, vuelve al principio');
  assert.deepEqual(key('Enter', 2), { kind: 'go', path: '/entradas/FIX-ERP-20261201-BBBB' });
  assert.deepEqual(search.searchKey('Enter', { active: -1, results: [], text: 'cobro', allPath }), { kind: 'go', path: '/entradas?q=cobro' });
  assert.deepEqual(search.searchKey('Enter', { active: -1, results: [], text: 'c', allPath }), { kind: 'none' });
  assert.deepEqual(key('Escape', 1), { kind: 'close' });
  assert.deepEqual(key('a', 1), { kind: 'none' });
  assert.equal(search.searchesUsers('admin'), true);
  assert.equal(search.searchesUsers('revisor'), false);
  const found = await callApi('GET', search.entriesSearchPath('cobro'));
  assert.equal(found.status, 200, 'la API acepta lo que pide el buscador');
  assert.ok(Array.isArray((found.body.data as { results: unknown[] }).results));

  // The reviewer's counters: the queue, and the pending proposals of others.
  const { reviewerCounts } = await webModule<{
    reviewerCounts(queue: unknown, proposals: unknown, user: string): Record<string, { value: number; second?: number; text: string }>;
  }>('core/shell.js');
  const counts = reviewerCounts(
    { por_clase: { conocimiento: 5, catalogo: 2 } },
    { total: 3, propuestas: [{ solicitante: '[[USR-rev1|Rev]]' }, { solicitante: '[[USR-ana|Ana]]' }, {}] },
    'rev1',
  );
  assert.equal(counts['/verificacion']?.value, 5);
  assert.equal(counts['/verificacion']?.second, 2);
  assert.equal(counts['/propuestas']?.value, 2, 'la suya no la decide');
  assert.deepEqual(reviewerCounts(undefined, undefined, 'rev1'), {});
  assert.equal((await callApi('GET', '/verification/queue?clase=conocimiento&limit=1')).status, 200);
  assert.equal((await callApi('GET', '/proposals?estado=pendiente&limit=200')).status, 200);

  // The rhythm of the queue: the mean of the last full weeks; without verdicts, no date.
  const { rhythmLine } = await webModule<{ rhythmLine(pending: number, weeks: Array<{ curacion: { veredictos: number } }>): string }>('core/verification.js');
  const weeks = (counts: number[]) => counts.map((veredictos) => ({ curacion: { veredictos } }));
  assert.equal(rhythmLine(12, weeks([4, 6, 2, 4, 1])), '12 entradas por verificar · 1 veredicto esta semana · a este ritmo, unas 3 semanas');
  assert.match(rhythmLine(5, weeks([0, 0, 0])), /no hay un plazo que estimar/);
  assert.doesNotMatch(rhythmLine(0, weeks([3, 3])), /ritmo|plazo/);
  const indicators = await callApi('GET', '/indicators');
  assert.equal(indicators.status, 200);
  for (const week of (indicators.body.data as { semanas: Array<{ curacion: { veredictos: unknown } }> }).semanas) {
    assert.equal(typeof week.curacion.veredictos, 'number');
  }
});

test('la sesión sigue con el token renovado del propio administrador, y una página puede pedir confirmación antes de salir', async () => {
  const { appStore } = await webModule<{
    appStore: { get(): { session: { token: string; user: { name: string } } | null }; set(update: object): void };
  }>('core/state.js');
  const { updateSession } = await webModule<{ updateSession(changes: object): void }>('hooks/useSession.js');
  const { mayLeave, setLeaveGuard } = await webModule<{ mayLeave(): boolean; setLeaveGuard(guard: (() => boolean) | null): void }>('core/router.js');

  appStore.set({ session: null });
  updateSession({ token: 'kb_nuevo' });
  assert.equal(appStore.get().session, null, 'sin sesión no hay nada que actualizar');
  appStore.set({ session: { token: 'kb_viejo', user: { name: 'Jefa' } } });
  updateSession({ token: 'kb_nuevo' });
  assert.deepEqual(appStore.get().session, { token: 'kb_nuevo', user: { name: 'Jefa' } });
  updateSession({ user: { name: 'Jefa de Sistemas' } });
  assert.deepEqual(appStore.get().session, { token: 'kb_nuevo', user: { name: 'Jefa de Sistemas' } });
  appStore.set({ session: null });

  assert.equal(mayLeave(), true);
  let asked = 0;
  setLeaveGuard(() => {
    asked++;
    return false;
  });
  assert.equal(mayLeave(), false);
  setLeaveGuard(null);
  assert.deepEqual([mayLeave(), asked], [true, 1]);
});

test('el informe de salud del panel muestra cada comprobación del servidor y cuenta los problemas como kb validar', async () => {
  const { healthChecks, problemCount } = await webModule<{
    healthChecks(report: unknown): HealthCheck[];
    problemCount(report: unknown): number;
  }>('core/health.js');
  const real = (await fx.service.auditVault(ADMIN)) as Record<string, unknown>;
  assert.deepEqual(
    healthChecks(real)
      .map((check) => check.key)
      .sort(),
    Object.keys(real)
      .filter((key) => key !== 'entradas')
      .sort(),
    'si el servidor agrega una comprobación, el panel tiene que mostrarla',
  );

  const report = {
    entradas: 12,
    problemas_de_carga: [{ path: 'roto.md', message: 'sin id' }],
    ids_duplicados: [{ id: 'MOD-ERP-CXC', paths: ['a.md', 'b copia.md'] }],
    enlaces_rotos: [{ id: 'FIX-ERP-20261030-AB12', enlaces: ['MOD-ERP-NADA', 'OPC-X'] }],
    metadatos: [{ id: 'DEC-ERP-20261030-CD34', problemas: [{ field: 'estado', message: 'valor inválido' }] }],
    contenido_duplicado: [['FUN-ERP-20261030-EF56', 'FUN-ERP-20261030-GH78']],
    adjuntos_sin_ficha: [],
    documentos_sin_archivo: ['DOC-ERP-20261030-IJ90'],
    documentos_modificados: [],
    pendientes_de_verificacion: 4,
    propuestas_pendientes: ['PRP-ERP-20261030-KL12', 'PRP-ERP-20261030-MN34'],
    resueltos_sin_evidencia: ['FIX-ERP-20261030-OP56'],
    resueltos_sin_verificar: ['FIX-ERP-20261030-OP56', 'FUN-ERP-20261030-QR78'],
    cambios_estancados: ['FIX-ERP-20261030-ST90'],
    grafos_desactualizados: ['MV3/front@development'],
  };
  // Each broken link is a finding of its own (SC-2026-044): two links of one entry count two.
  assert.equal(problemCount(report), 6, 'el contenido duplicado es un aviso y las colas de cambios son trabajo pendiente, como en kb validar');
  const checks = Object.fromEntries(healthChecks(report).map((check) => [check.key, check]));
  assert.deepEqual([checks['contenido_duplicado']!.kind, checks['contenido_duplicado']!.count], ['warning', 1]);
  assert.deepEqual([checks['grafos_desactualizados']!.kind, checks['grafos_desactualizados']!.findings[0]!.detail], ['warning', 'MV3/front@development']);
  assert.deepEqual([checks['propuestas_pendientes']!.kind, checks['propuestas_pendientes']!.count], ['pending', 2]);
  assert.deepEqual(
    ['resueltos_sin_evidencia', 'resueltos_sin_verificar', 'cambios_estancados'].map((key) => [checks[key]!.kind, checks[key]!.count]),
    [
      ['pending', 1],
      ['pending', 2],
      ['pending', 1],
    ],
  );
  assert.deepEqual([checks['pendientes_de_verificacion']!.kind, checks['pendientes_de_verificacion']!.count], ['pending', 4]);
  // What to do about each one is tested with SC-2026-031 and SC-2026-044: here, what was found.
  const found = (key: string) => JSON.parse(JSON.stringify(checks[key]!.findings, (name, value) => (name === 'actions' ? undefined : value)));
  assert.deepEqual(found('resueltos_sin_verificar'), [{ refs: ['FIX-ERP-20261030-OP56'] }, { refs: ['FUN-ERP-20261030-QR78'] }]);
  assert.deepEqual(found('enlaces_rotos'), [
    { refs: ['FIX-ERP-20261030-AB12'], detail: '[[MOD-ERP-NADA]]' },
    { refs: ['FIX-ERP-20261030-AB12'], detail: '[[OPC-X]]' },
  ]);
  assert.deepEqual(found('ids_duplicados'), [{ refs: ['MOD-ERP-CXC'], paths: ['a.md', 'b copia.md'] }]);
  assert.deepEqual(found('metadatos'), [{ refs: ['DEC-ERP-20261030-CD34'], detail: 'estado: valor inválido' }]);
});

// ---------------------------------------------------------------- entries (F7)

interface EditableField {
  name: string;
  kind: string;
  value: unknown;
  options?: string[];
}
type FieldDraft = string | boolean | string[];
interface EntriesModule {
  ENTRY_ID: RegExp;
  FIELD_OPTIONS: Record<string, string[]>;
  editableFields(type: string, frontmatter: Record<string, unknown>): EditableField[];
  fieldDraft(field: EditableField): FieldDraft;
  fieldProblems(fields: EditableField[], drafts: Record<string, FieldDraft>): Record<string, string>;
  fieldOperations(fields: EditableField[], initial: Record<string, FieldDraft>, drafts: Record<string, FieldDraft>): Array<Record<string, unknown>>;
  bodySections(body: string): Array<{ title: string; level: number; content: string }>;
  editableSections(body: string): Array<{ title: string; level: number; content: string }>;
  linkedId(value: unknown): string | undefined;
  linkAlias(value: unknown): string | undefined;
  isEditable(type: string): boolean;
}
interface EntryData {
  id: string;
  version: string;
  frontmatter: Record<string, unknown>;
  body: string;
  sections: string[];
}

/** Every closed list of values the schema declares, by field name, following its `$ref`s. */
function schemaEnums(schema: Record<string, unknown>): Map<string, unknown[]> {
  const defs = (schema['$defs'] ?? {}) as Record<string, Record<string, unknown>>;
  const found = new Map<string, unknown[]>();
  const visit = (node: unknown): void => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    const properties = (node as Record<string, unknown>)['properties'] as Record<string, Record<string, unknown>> | undefined;
    for (const [name, definition] of Object.entries(properties ?? {})) {
      const ref = typeof definition['$ref'] === 'string' ? defs[definition['$ref'].replace('#/$defs/', '')] : undefined;
      const values = (definition['enum'] ?? ref?.['enum']) as unknown[] | undefined;
      if (values) found.set(name, values);
    }
    for (const value of Object.values(node)) visit(value);
  };
  visit(schema);
  return found;
}

/** A fix of the ERP that affects a module, with a section that has a subsection and a heading inside a code block. */
async function createFix(): Promise<string> {
  if (!(await fx.service.listModules(ADMIN, { project: 'ERP' })).some((module) => module.id === 'MOD-ERP-CXC')) {
    await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Cuentas por cobrar', campos: { codigo_modulo: 'CXC' } });
  }
  const created = await fx.service.create(ADMIN, {
    project: 'ERP',
    tipo: 'fix',
    titulo: `Cobro duplicado al reintentar ${Date.now()}`,
    afecta: ['MOD-ERP-CXC'],
    estado: 'reportado',
    secciones: {
      Problema: 'El cobro se registraba dos veces.\n\n### Detalle\n\nAl reintentar tras un timeout.',
      'Causa raíz': 'Faltaba la clave idempotente.\n\n```markdown\n## No es una sección\n```\n\nFin.',
    },
    allow_similar: OTHER_CASE,
  });
  return created.id;
}

test('los valores de cada campo con lista cerrada son los del esquema, y el panel cubre todos los que se editan', async () => {
  const { FIELD_OPTIONS } = await webModule<EntriesModule>('core/entries.js');
  const schema = JSON.parse(await readFile(fileURLToPath(new URL('../policy/frontmatter.schema.json', import.meta.url)), 'utf8')) as Record<string, unknown>;
  const enums = schemaEnums(schema);
  // These the server sets or another page or command manages: the type, the origin, a proposal's state, kind, proposed
  // origin and proposed restriction (SC-2026-022) and a user's role.
  const managed = new Set([
    'tipo',
    'origen',
    'estado_propuesta',
    'tipo_cambio',
    'origen_propuesto',
    'confidencialidad_propuesta',
    'cumplimiento_propuesto',
    'rol',
    // The state of a request (SC-2026-058): its buttons in Solicitudes change it.
    'estado_solicitud',
  ]);
  // A document's class is edited in the panel (SC-2026-049); a table's, of the same name, kb bd importar writes, and the
  // panel never offers it.
  const branches = schema['allOf'] as Array<{
    if?: { properties?: { tipo?: { const?: string } } };
    then?: { properties?: Record<string, { enum?: unknown[] }> };
  }>;
  enums.set('clase', branches.find((branch) => branch.if?.properties?.tipo?.const === 'documento')?.then?.properties?.['clase']?.enum ?? []);
  assert.deepEqual(Object.keys(FIELD_OPTIONS).sort(), [...enums.keys()].filter((name) => !managed.has(name)).sort());
  for (const [name, values] of Object.entries(FIELD_OPTIONS)) assert.deepEqual(values, enums.get(name), name);
});

test('el panel lee las secciones como el servidor, y guardar una sección sin tocarla no cambia la nota', async () => {
  const entries = await webModule<EntriesModule>('core/entries.js');
  const id = await createFix();
  const read = await callApi('GET', `/entries/${id}`);
  const entry = read.body.data as EntryData;
  assert.deepEqual(
    entries.bodySections(entry.body).map((section) => section.title),
    entry.sections,
    'las mismas secciones que get_entry, sin el encabezado del bloque de código',
  );
  const editable = entries.editableSections(entry.body);
  assert.ok(!editable.some((section) => section.level < 2), 'el título de la nota no es una sección');
  const problem = editable.find((section) => section.title === 'Problema')!;
  assert.equal(problem.content, 'El cobro se registraba dos veces.', 'el texto de una sección termina en su primera subsección');
  assert.equal(editable.find((section) => section.title === 'Detalle')?.content, 'Al reintentar tras un timeout.');
  assert.match(editable.find((section) => section.title === 'Causa raíz')!.content, /## No es una sección/);

  const same = await callApi('PATCH', `/entries/${id}`, {
    expected_version: entry.version,
    operaciones: editable.map((section) => ({ op: 'replace_section', seccion: section.title, contenido: section.content })),
  });
  assert.equal(same.status, 200, JSON.stringify(same.body));
  assert.equal((same.body.data as { sin_cambios: boolean }).sin_cambios, true, 'cada sección, guardada como el panel la lee, deja la nota igual');

  assert.deepEqual(
    entries.editableSections('# T\n\n## Notas\n\nuno\n\n## notas\n\ndos\n').map((section) => section.content),
    ['uno'],
    'de dos secciones con el mismo nombre se edita la primera, la que reemplaza el servidor',
  );
});

test('el editor de campos ofrece lo que el servidor deja cambiar, y lo que envía la API lo acepta', async () => {
  const entries = await webModule<EntriesModule>('core/entries.js');
  const id = await createFix();
  const entry = (await callApi('GET', `/entries/${id}`)).body.data as EntryData;
  const fields = entries.editableFields('fix', entry.frontmatter);
  const names = fields.map((field) => field.name);
  for (const locked of ['id', 'tipo', 'titulo', 'proyecto', 'origen', 'creado', 'creado_por', 'actualizado', 'actualizado_por', 'aliases']) {
    assert.ok(!names.includes(locked), `${locked} no se edita`);
  }
  const byName = Object.fromEntries(fields.map((field) => [field.name, field]));
  assert.equal(byName['estado_cambio']?.kind, 'choice');
  assert.equal(byName['afecta']?.kind, 'links');
  assert.equal(byName['responsable']?.kind, 'link', 'el responsable se elige con el buscador de personas (SC-2026-027)');
  assert.deepEqual(byName['severidad']?.options?.[0], '', 'un campo opcional que falta se ofrece vacío');
  assert.ok(!entries.isEditable('usuario') && !entries.isEditable('propuesta') && !entries.isEditable('indice'));
  assert.deepEqual(entries.editableFields('usuario', { usuario: 'ana', nombre: 'Ana' }), []);

  const initial = Object.fromEntries(fields.map((field) => [field.name, entries.fieldDraft(field)]));
  assert.deepEqual(entries.fieldOperations(fields, initial, initial), [], 'sin cambios, nada que enviar');
  const drafts = { ...initial, estado_cambio: 'en-analisis', severidad: 'alta', commits: 'abc1234\n\n  def5678  ', afecta: [] as string[] };
  assert.deepEqual(entries.fieldProblems(fields, drafts), {});
  assert.deepEqual(entries.fieldProblems(fields, { ...drafts, fecha_resolucion: 'ayer' }), { fecha_resolucion: 'Escriba la fecha como AAAA-MM-DD.' });
  const operations = entries.fieldOperations(fields, initial, drafts);
  assert.deepEqual(
    [...operations].sort((a, b) => String(a['campo']).localeCompare(String(b['campo']))),
    [
      { op: 'set_field', campo: 'afecta', valor: [] },
      { op: 'set_field', campo: 'commits', valor: ['abc1234', 'def5678'] },
      { op: 'set_field', campo: 'estado_cambio', valor: 'en-analisis' },
      { op: 'set_field', campo: 'severidad', valor: 'alta' },
    ],
  );

  const rejected = await callApi('PATCH', `/entries/${id}`, { expected_version: entry.version, operaciones: operations });
  assert.equal(rejected.status, 422, 'un fix sin módulo afectado no cumple las reglas');
  const accepted = await callApi('PATCH', `/entries/${id}`, {
    expected_version: entry.version,
    operaciones: [
      ...operations.filter((operation) => operation['campo'] !== 'afecta'),
      { op: 'add_relation', campo: 'relacionados', destino_id: 'MOD-ERP-CXC' },
    ],
    motivo: 'Prueba del panel',
  });
  assert.equal(accepted.status, 200, JSON.stringify(accepted.body));
  const saved = (await callApi('GET', `/entries/${id}`)).body.data as EntryData;
  assert.deepEqual(
    [saved.frontmatter['estado_cambio'], saved.frontmatter['severidad'], saved.frontmatter['commits']],
    ['en-analisis', 'alta', ['abc1234', 'def5678']],
  );
  assert.equal(entries.linkedId((saved.frontmatter['relacionados'] as string[])[0]), 'MOD-ERP-CXC', 'el enlace que escribe el servidor lleva al ID');

  const cleared = entries.fieldOperations(fields, initial, { ...initial, severidad: '  ' });
  assert.deepEqual(cleared, [], 'un campo que faltaba y sigue vacío no se envía');
  const severity = entries.editableFields('fix', saved.frontmatter).find((field) => field.name === 'severidad')!;
  assert.deepEqual(
    entries.fieldOperations([severity], { severidad: 'alta' }, { severidad: '' }),
    [{ op: 'set_field', campo: 'severidad', valor: null }],
    'vaciarlo lo quita',
  );
});

test('el editor ofrece la evidencia de un cambio, y sus commits enlazan a GitLab por su repositorio o el único del proyecto', async () => {
  const entries = await webModule<
    EntriesModule & {
      commitUrl(repository: unknown, sha: string): string | undefined;
      commitRepository(frontmatter: Record<string, unknown>, projectRepositories: unknown): string | undefined;
    }
  >('core/entries.js');
  const kinds = (type: string, frontmatter: Record<string, unknown>) =>
    Object.fromEntries(entries.editableFields(type, frontmatter).map((field) => [field.name, field.kind]));
  for (const type of ['fix', 'funcionalidad']) {
    const offered = kinds(type, {});
    assert.deepEqual(
      ['repositorio', 'rama', 'commits', 'commits_en_rama', 'fecha_resolucion'].map((name) => offered[name]),
      ['text', 'text', 'list', 'boolean', 'date'],
      type,
    );
  }
  assert.equal(kinds('fix', { commits_en_rama: true })['commits_en_rama'], 'boolean', 'también cuando la nota ya la tiene');

  const page = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp/-/commit/abc1234';
  for (const remote of [
    'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git',
    'https://oauth2:glpat-x@gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp/',
    'git@gitlab.viamatica.com:murano1/murano-v2/erp/muranov2_erp.git',
    'ssh://git@gitlab.viamatica.com:2222/murano1/murano-v2/erp/muranov2_erp.git',
  ]) {
    assert.equal(entries.commitUrl(remote, 'ABC1234'), page, remote);
  }
  assert.equal(entries.commitUrl('http://gitlab.local:8080/grupo/repo.git', 'abc1234'), 'http://gitlab.local:8080/grupo/repo/-/commit/abc1234');
  assert.deepEqual(
    [
      entries.commitUrl('no es un remoto', 'abc1234'),
      entries.commitUrl('https://gitlab.viamatica.com', 'abc1234'),
      entries.commitUrl(page, 'xyz'),
      entries.commitUrl(undefined, 'abc1234'),
    ],
    [undefined, undefined, undefined, undefined],
  );

  const repo = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
  const other = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_asm.git';
  assert.equal(entries.commitRepository({ repositorio: repo }, [other]), repo, 'el que nombra el cambio, primero');
  assert.equal(entries.commitRepository({}, [repo]), repo, 'si no lo nombra, el único del proyecto');
  assert.equal(entries.commitRepository({}, [repo, other]), undefined, 'con varios, ninguno');
});

test('los enlaces del vault llevan al ID de su nota, y solo un ID válido entra en una dirección de la API', async () => {
  const { linkedId, linkAlias, ENTRY_ID } = await webModule<EntriesModule>('core/entries.js');
  assert.equal(linkedId('[[FIX-ERP-20261030-AB12 cobro-duplicado|Cobro duplicado]]'), 'FIX-ERP-20261030-AB12');
  assert.equal(linkAlias('[[FIX-ERP-20261030-AB12 cobro-duplicado|Cobro duplicado]]'), 'Cobro duplicado');
  assert.deepEqual([linkedId('[[MOD-ERP-CXC]]'), linkAlias('[[MOD-ERP-CXC]]')], ['MOD-ERP-CXC', undefined]);
  assert.equal(linkedId('[[Proyectos/erp/PRY-ERP#Objetivo]]'), 'PRY-ERP');
  assert.equal(linkedId('desconocido'), undefined);
  for (const id of ['PRY-ERP', 'MOD-ERP-CXC', 'FIX-ERP-20261030-AB12', 'USR-ana.perez', 'OPC-ERP-CXC-REGISTRO-DE-ANTICIPOS']) assert.match(id, ENTRY_ID);
  for (const id of ['..', 'PRY-..', 'MOD/ERP', 'FIX-ERP?x=1', 'pry-erp', '']) assert.doesNotMatch(id, ENTRY_ID);
});

test('la lista de entradas busca con texto o filtra sin él, y la API acepta las dos direcciones', async () => {
  const { entriesPath } = await webModule<{
    entriesPath(filters: { q: string; proyecto: string; familia?: string; tipo: string; verificacion: string }, offset: number): string;
  }>('pages/EntriesPage.js');
  await createFix();
  const search = entriesPath({ q: ' cobro ', proyecto: 'ERP', tipo: 'fix', verificacion: 'pendiente' }, 50);
  assert.equal(
    search,
    '/entries/search?limit=50&cursor=50&project=ERP&tipo=fix&verificacion=pendiente&q=cobro',
    'la búsqueda filtra por verificación (SC-2026-054)',
  );
  const list = entriesPath({ q: '', proyecto: '', tipo: '', verificacion: 'pendiente' }, 0);
  assert.equal(list, '/entries?limit=50&excluir_tipo=tabla&verificacion=pendiente', 'sin tipo elegido, todo menos las tablas (SC-2026-030)');

  const found = await callApi('GET', entriesPath({ q: 'cobro', proyecto: 'ERP', tipo: 'fix', verificacion: '' }, 0));
  assert.equal(found.status, 200, JSON.stringify(found.body));
  assert.ok((found.body.data as { results: Array<{ tipo: string }> }).results.every((hit) => hit.tipo === 'fix'));
  const listed = await callApi('GET', list);
  assert.equal(listed.status, 200, JSON.stringify(listed.body));
  assert.ok((listed.body.data as { entries: Array<{ verificacion: string }> }).entries.every((entry) => entry.verificacion === 'pendiente'));

  // By family: the selector lists the families the server sends (SC-2026-054), and the API takes the filter alone.
  const created = await callApi('POST', '/projects', {
    codigo: 'FAMW',
    nombre: 'Familia web',
    descripcion: 'Proyecto de una familia de prueba',
    familia: 'murano-web',
  });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const served = (await callApi('GET', '/projects?q=FAMW')).body.data as { proyectos: Array<{ codigo: string; familia?: string }>; familias: string[] };
  assert.equal(served.proyectos.find((project) => project.codigo === 'FAMW')?.familia, 'murano-web', 'la lista de proyectos dice su familia');
  const firstPage = (await callApi('GET', '/projects?limit=1')).body.data as { familias: string[] };
  assert.ok(firstPage.familias.includes('murano-web'), 'y la primera página trae todas las familias');
  const byFamily = entriesPath({ q: '', proyecto: '', familia: 'murano-web', tipo: '', verificacion: '' }, 0);
  assert.equal(byFamily, '/entries?limit=50&familia=murano-web&excluir_tipo=tabla');
  const inFamily = await callApi('GET', byFamily);
  assert.equal(inFamily.status, 200, JSON.stringify(inFamily.body));
  const familyRows = (inFamily.body.data as { entries: Array<{ proyecto?: string }> }).entries;
  assert.ok(familyRows.length > 0 && familyRows.every((entry) => entry.proyecto === 'FAMW'), 'solo lo de los proyectos de la familia');
  const both = entriesPath({ q: 'cobro', proyecto: 'ERP', familia: 'murano-web', tipo: '', verificacion: '' }, 0);
  assert.equal((await callApi('GET', both)).status, 400, 'proyecto y familia no van juntos');
});

test('el diff marca cada línea por su lugar: un comentario SQL quitado no es un encabezado', async () => {
  const { diffLines } = await webModule<{ diffLines(diff: string): Array<{ text: string; kind: string }> }>('components/organisms/DiffView.js');
  const diff = 'diff --git a/x.md b/x.md\nindex 1..2 100644\n--- a/x.md\n+++ b/x.md\n@@ -1,3 +1,2 @@\n-- comentario\n--- sql\n+nuevo\n igual\n';
  assert.deepEqual(
    diffLines(diff).map((line) => line.kind),
    ['meta', 'meta', 'meta', 'meta', 'hunk', 'del', 'del', 'add', 'same'],
  );

  const id = await createFix();
  const entry = (await callApi('GET', `/entries/${id}`)).body.data as EntryData;
  await callApi('PATCH', `/entries/${id}`, {
    expected_version: entry.version,
    operaciones: [{ op: 'replace_section', seccion: 'Lecciones', contenido: 'Usar claves idempotentes.' }],
  });
  const history = (await callApi('GET', `/entries/${id}/history?limit=5`)).body.data as { commits: Array<{ sha: string }> };
  const [newer, older] = history.commits;
  const changes = await callApi('GET', `/entries/${id}/history?limit=1&from=${older!.sha}&to=${newer!.sha}`);
  assert.equal(changes.status, 200, JSON.stringify(changes.body));
  const lines = diffLines((changes.body.data as { diff: { diff: string } }).diff.diff);
  assert.ok(lines.some((line) => line.kind === 'add' && line.text.includes('Usar claves idempotentes.')));
  assert.ok(lines.some((line) => line.kind === 'del' && line.text.includes('_Pendiente._')));
});

test('los avisos muestran los problemas de un archivo y los motivos de un cambio sensible, y los días del vault no se corren', async () => {
  const { ApiError, describeError } = await webModule<ErrorsModule>('core/errors.js');
  const file = new ApiError(400, 'INVALID_ARGUMENT', 'No se acepta virus.exe', { problemas: ['formato .exe no permitido'] });
  assert.deepEqual(describeError(file).problems, ['formato .exe no permitido']);
  const sensitive = new ApiError(422, 'SENSITIVE_CHANGE', 'Cambio sensible', { motivos: ['quita 80 % del contenido'] });
  assert.deepEqual(describeError(sensitive).problems, ['quita 80 % del contenido']);

  const { formatDay } = await webModule<{ formatDay(day: unknown): string }>('core/format.js');
  assert.equal(
    formatDay('2026-10-30'),
    new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(new Date(2026, 9, 30)),
    'el día local, no la medianoche UTC',
  );
  assert.deepEqual([formatDay(undefined), formatDay('sin fecha')], ['—', 'sin fecha']);
});

test('un código del segundo factor equivocado no se titula como contraseña incorrecta, y los códigos de respaldo se cuentan en buen castellano', async () => {
  const { ApiError, describeError } = await webModule<ErrorsModule>('core/errors.js');
  const wrongCode = describeError(new ApiError(401, 'INVALID_CREDENTIALS', 'El código no es correcto o ya se usó', { factor: 'totp' }));
  assert.deepEqual([wrongCode.title, wrongCode.detail], ['Código de verificación incorrecto', 'El código no es correcto o ya se usó']);
  assert.equal(describeError(new ApiError(401, 'INVALID_CREDENTIALS', 'Usuario o contraseña incorrectos')).title, 'Usuario o contraseña incorrectos');
  const down = describeError(new ApiError(503, 'DATABASE_UNAVAILABLE', 'La base de cuentas no responde; intente de nuevo en unos segundos'));
  assert.equal(down.title, 'La base de cuentas no está disponible');

  const { backupCodesLeft } = await webModule<{ backupCodesLeft(count: number): string }>('core/format.js');
  assert.deepEqual(
    [backupCodesLeft(10), backupCodesLeft(1), backupCodesLeft(0)],
    ['Le quedan 10 códigos de respaldo', 'Le queda 1 código de respaldo', 'Le quedan 0 códigos de respaldo'],
  );

  const { accountRoleLabel } = await webModule<{ accountRoleLabel(user: { role: string; service?: boolean }): string }>('core/format.js');
  assert.deepEqual(
    [accountRoleLabel({ role: 'lector', service: true }), accountRoleLabel({ role: 'lector' })],
    ['Lector · cuenta de servicio', 'Lector'],
    'el panel distingue la cuenta de un script de la de una persona',
  );
});

test('el panel solo ofrece las secciones que el servidor reemplaza, y guardar varias a la vez no depende del orden', async () => {
  const entries = await webModule<
    EntriesModule & {
      sectionOperations(
        sections: Array<{ title: string; level: number; content: string }>,
        drafts: Record<string, string>,
      ): Array<{ seccion: string; contenido: string }>;
    }
  >('core/entries.js');
  const bodies = [
    '# Documentos\n\n## Descripción\n\nUno.\n\n## Documentos\n\nLa sección del módulo.\n',
    '# Resumen\n\nIntro.\n\n# Anexo\n\n## Resumen\n\nOtro.\n\n## Notas\n\nDos.\n',
    '# T\n\n## Problema\n\nA.\n\n### Detalle\n\nB.\n\n## Causa\n\n```md\n## no\n```\n',
  ];
  for (const body of bodies) {
    for (const section of entries.editableSections(body)) {
      assert.equal(replaceSection(body, section.title, section.content), body, `«${section.title}» es la que el servidor encuentra por su nombre`);
    }
  }
  assert.deepEqual(
    entries.editableSections(bodies[0]!).map((section) => section.title),
    ['Descripción', 'Documentos'],
    'una sección con el nombre del título se ofrece: el servidor nunca escribe bajo el título',
  );
  assert.deepEqual(
    entries.editableSections('# T\n\n## A\n\n### Pruebas\n\nAnidada.\n\n## Pruebas\n\nP.\n').map((section) => [section.title, section.level]),
    [
      ['A', 2],
      ['Pruebas', 2],
    ],
    'con dos secciones del mismo nombre, se ofrece la menos profunda, que es la que el servidor toma',
  );

  const body = '# T\n\n## Contexto\n\nA.\n\n## Solución\n\nB.\n';
  const sections = entries.editableSections(body);
  const operations = entries.sectionOperations(sections, { Contexto: 'A2.\n\n### Solución\n\nNueva subsección.', Solución: 'B2.' });
  const saved = operations.reduce((current, operation) => replaceSection(current, operation.seccion, operation.contenido), body);
  assert.equal(getSection(saved, 'Contexto'), 'A2.\n\n### Solución\n\nNueva subsección.', 'el encabezado nuevo conserva su texto');
  assert.match(saved, /## Solución\n\nB2\.\n$/, 'y la sección «Solución» recibe el suyo');
  assert.deepEqual(entries.sectionOperations(sections, { Contexto: 'A.', Solución: 'B.' }), [], 'sin cambios, nada que enviar');
});

// ---------------------------------------------------------------- documents (F7)

interface DocumentValues {
  proyecto: string;
  modulo: string;
  titulo: string;
  resumen: string;
  version: string;
  fecha: string;
}
interface DocumentsModule {
  titleFromFileName(name: string): string;
  fileProblem(file: { name: string; size: number }, limits: { formatos: string[]; maxBytes: number }): string | undefined;
  formatBytes(bytes: unknown): string;
  documentValues(proyecto?: string, modulo?: string): DocumentValues;
  validateDocument(
    values: DocumentValues,
    file: { name: string; size: number } | null,
    limits: { formatos: string[]; maxBytes: number },
  ): Record<string, string>;
  nextVersion(current: unknown): string | undefined;
  validateVersion(
    values: { version: string; notas: string },
    file: { name: string; size: number } | null,
    limits: { formatos: string[]; maxBytes: number },
    current: unknown,
  ): Record<string, string>;
  registerPath(values: DocumentValues, fileName: string): string;
  versionPath(id: string, values: { version: string; notas: string }, fileName: string): string;
  fileNameFrom(disposition: string): string;
}

/** Sends a file as the panel does: the bytes as the body, the rest in the query of `route`. */
async function sendFile(route: string, bytes: Buffer): Promise<{ status: number; body: { data?: Record<string, unknown>; error?: { details?: unknown } } }> {
  const response = await fetch(`${panel}/api/admin${route}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${adminToken}`, 'content-type': 'application/octet-stream' },
    body: new Uint8Array(bytes),
  });
  return { status: response.status, body: (await response.json()) as { data?: Record<string, unknown>; error?: { details?: unknown } } };
}

test('antes de subir un archivo, el panel rechaza los formatos y tamaños que rechaza el servidor, y propone el mismo título', async () => {
  const documents = await webModule<DocumentsModule>('core/documents.js');
  const limits = { formatos: SUPPORTED_FORMATS, maxBytes: fx.config.limits.maxDocumentBytes };
  const bytes = new Uint8Array([1, 2, 3]);
  for (const name of ['Manual.pdf', 'Plan.DOCX', 'diagrama.drawio', 'macro.docm', 'planilla.xlsm', 'virus.exe', 'sin-extension', '.pdf']) {
    const server = inspectDocument(name, bytes, limits.maxBytes).problems.some((problem) => /formato|macros/.test(problem));
    assert.equal(documents.fileProblem({ name, size: 3 }, limits) !== undefined, server, name);
  }
  assert.ok(documents.fileProblem({ name: 'vacio.pdf', size: 0 }, limits), 'vacío');
  assert.ok(documents.fileProblem({ name: 'enorme.pdf', size: limits.maxBytes + 1 }, limits), 'demasiado grande');
  assert.equal(documents.fileProblem({ name: 'justo.pdf', size: limits.maxBytes }, limits), undefined, 'el límite mismo entra');
  for (const name of ['Manual_de_usuario v2.docx', 'C:\\docs\\Acta   final.pdf', 'sin-extension', 'a__b.c.pdf']) {
    assert.equal(documents.titleFromFileName(name), titleFromFileName(name), name);
  }
  assert.deepEqual([documents.formatBytes(512), documents.formatBytes(1536), documents.formatBytes(3 * 1024 * 1024)], ['512 B', '1,5 KB', '3 MB']);

  const values = documents.documentValues('ERP');
  assert.deepEqual(documents.validateDocument(values, { name: 'Manual de cobranza.pdf', size: 10 }, limits), {}, 'sin título vale el del archivo');
  assert.deepEqual(Object.keys(documents.validateDocument(values, { name: 'ab.pdf', size: 10 }, limits)), ['titulo'], 'el del archivo es muy corto');
  assert.deepEqual(Object.keys(documents.validateDocument({ ...values, proyecto: '', fecha: 'mañana' }, null, limits)).sort(), [
    'archivo',
    'fecha',
    'proyecto',
  ]);
});

test('una versión que es un número sube sola; si no lo es, hay que darla, y nunca repetir la actual', async () => {
  const documents = await webModule<DocumentsModule>('core/documents.js');
  const limits = { formatos: SUPPORTED_FORMATS, maxBytes: fx.config.limits.maxDocumentBytes };
  const file = { name: 'Manual v2.pdf', size: 10 };
  assert.deepEqual([documents.nextVersion('3'), documents.nextVersion('2.1'), documents.nextVersion(undefined)], ['4', undefined, undefined]);
  assert.deepEqual(documents.validateVersion({ version: '', notas: '' }, file, limits, '3'), {});
  assert.deepEqual(Object.keys(documents.validateVersion({ version: '', notas: '' }, file, limits, '2.1')), ['version']);
  assert.deepEqual(Object.keys(documents.validateVersion({ version: '3', notas: '' }, file, limits, '3')), ['version']);
  assert.deepEqual(Object.keys(documents.validateVersion({ version: '', notas: '' }, null, limits, '3')), ['archivo']);
});

test('lo que envía el panel al registrar un documento, al subir una versión y al descargarlo lo acepta la API', async () => {
  const documents = await webModule<DocumentsModule>('core/documents.js');
  const pdf = Buffer.from(`%PDF-1.4\n% manual ${Date.now()}\n%%EOF\n`);
  const values = { ...documents.documentValues('ERP'), titulo: 'Manual de cobranza', resumen: 'Cobros & anticipos: el capítulo 3.', fecha: '2026-10-01' };
  const route = documents.registerPath(values, 'Manual de cobranza #1.pdf');
  assert.match(route, /^\/documents\?project=ERP&fileName=Manual\+de\+cobranza\+%231\.pdf&titulo=/);
  assert.doesNotMatch(route, /modulo=/, 'sin módulo, no se envía');
  const created = await sendFile(route, pdf);
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const id = String(created.body.data!['id']);
  const entry = (await callApi('GET', `/documents/${id}`)).body.data as EntryData;
  assert.deepEqual([entry.frontmatter['fecha_documento'], entry.frontmatter['version']], ['2026-10-01', '1']);
  assert.match(entry.body, /Cobros & anticipos: el capítulo 3\./);

  const again = await sendFile(documents.registerPath({ ...values, titulo: 'Otra copia' }, 'Copia.pdf'), pdf);
  assert.equal(again.status, 409, 'el mismo archivo dos veces');
  assert.deepEqual((again.body.error!.details as { similar: Array<{ id: string }> }).similar[0]?.id, id, 'el aviso enlaza el documento que ya lo tiene');

  const version = await sendFile(
    documents.versionPath(id, { version: '', notas: 'Agrega anticipos' }, 'Manual de cobranza v2.pdf'),
    Buffer.from(`%PDF-1.4\n% v2 ${Date.now()}\n`),
  );
  assert.equal(version.status, 200, JSON.stringify(version.body));
  assert.equal(version.body.data!['version'], '2', 'sin versión, sube de 1 a 2');

  const download = await fetch(`${panel}/api/admin/documents/${id}/archivo`, { headers: { authorization: `Bearer ${adminToken}` } });
  assert.equal(download.status, 200);
  assert.equal(documents.fileNameFrom(download.headers.get('content-disposition') ?? ''), 'Manual de cobranza v2.pdf');
  assert.equal(download.headers.get('x-kb-integro'), 'true');
  assert.equal(documents.fileNameFrom('attachment'), 'documento');
  assert.equal(documents.fileNameFrom("attachment; filename*=UTF-8''%E0%A4%A"), 'documento', 'un nombre mal codificado no rompe la descarga');
});

test('lo que la API rechazaría por la dirección se rechaza antes de subir el archivo: un nombre largo o textos que no caben', async () => {
  const documents = await webModule<DocumentsModule>('core/documents.js');
  const limits = { formatos: SUPPORTED_FORMATS, maxBytes: fx.config.limits.maxDocumentBytes };
  const name = (length: number) => `${'n'.repeat(length - 4)}.pdf`;
  assert.equal(documents.fileProblem({ name: name(200), size: 10 }, limits), undefined);
  assert.ok(documents.fileProblem({ name: name(201), size: 10 }, limits), 'el esquema de la API admite hasta 200 caracteres');
  const tooLong = await sendFile(documents.registerPath(documents.documentValues('ERP'), name(201)), Buffer.from('%PDF-1.4\n'));
  assert.equal(tooLong.status, 400, 'y la API, en efecto, lo rechaza');

  const values = documents.documentValues('ERP');
  const file = { name: 'Acta.pdf', size: 10 };
  assert.deepEqual(documents.validateDocument({ ...values, resumen: 'a'.repeat(2000) }, file, limits), {});
  assert.deepEqual(
    Object.keys(documents.validateDocument({ ...values, resumen: '“'.repeat(2000) }, file, limits)),
    ['resumen'],
    'codificado no cabe en la dirección',
  );
  const accents = 'á'.repeat(1300);
  assert.deepEqual(documents.validateDocument({ ...values, resumen: accents }, file, limits), {});
  const accepted = await sendFile(
    documents.registerPath({ ...values, resumen: accents }, 'Acta con tildes.pdf'),
    Buffer.from(`%PDF-1.4\n% acta ${Date.now()}\n`),
  );
  assert.equal(accepted.status, 201, 'lo que el panel deja pasar, el servidor lo recibe');
  assert.deepEqual(Object.keys(documents.validateVersion({ version: '', notas: '“'.repeat(2000) }, file, limits, '1')), ['notas']);
});

type DocumentFilters = { proyecto: string; modulo: string; q: string; orden: string; vencidos: string };
type VersionItem = { commit: string; version: string; archivo: string };
type TableColumn = { key: string; render(row: unknown): unknown };

test('Documentos pide el orden y la búsqueda, y la dirección lleva los filtros; la página de un documento lista sus versiones con «Descargar» y vuelve a una solo el administrador (SC-2026-029)', async () => {
  const page = await webModule<{
    documentsPath(filters: DocumentFilters, offset: number): string;
    documentFiltersFrom(params: Record<string, string>): DocumentFilters | undefined;
    documentFiltersQuery(filters: DocumentFilters): Record<string, string>;
    NO_DOCUMENT_FILTERS: DocumentFilters;
  }>('pages/DocumentsPage.js');
  const none = page.NO_DOCUMENT_FILTERS;
  assert.equal(page.documentsPath(none, 0), '/documents?limit=50&orden=reciente', 'lo más reciente primero, aunque no se elija');
  assert.equal(
    page.documentsPath({ ...none, proyecto: 'ERP', q: '  acta firmada ', orden: 'antiguo' }, 50),
    '/documents?limit=50&orden=antiguo&cursor=50&project=ERP&q=acta+firmada',
  );
  assert.equal(page.documentFiltersFrom({}), undefined, 'sin filtros en la dirección, la pestaña recuerda los suyos');
  assert.deepEqual(page.documentFiltersFrom({ proyecto: 'ERP', modulo: 'MOD-ERP-CXC', q: ' acta ', orden: 'antiguo' }), {
    proyecto: 'ERP',
    modulo: 'MOD-ERP-CXC',
    q: 'acta',
    orden: 'antiguo',
    vencidos: '',
  });
  assert.equal(page.documentFiltersFrom({ proyecto: 'erp;x', modulo: 'MOD-ERP-CXC', orden: 'raro' }), undefined, 'lo que la API rechazaría no entra');
  assert.deepEqual(page.documentFiltersQuery({ ...none, proyecto: 'ERP', q: 'acta' }), { proyecto: 'ERP', q: 'acta' });
  // The versions, with the address the page downloads each one from.
  const documents = await webModule<DocumentsModule & { fileOfVersion(id: string, commit?: string): string }>('core/documents.js');
  const v1 = Buffer.from(`%PDF-1.4\n% acta de cierre ${Date.now()}\n`);
  const created = await sendFile(documents.registerPath({ ...documents.documentValues('ERP'), titulo: 'Acta de cierre' }, 'Acta de cierre.pdf'), v1);
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const id = String(created.body.data!['id']);
  // The API takes the search and the order the page sends: another document of the project is left out.
  const other = await sendFile(
    documents.registerPath({ ...documents.documentValues('ERP'), titulo: 'Planilla de costos' }, 'Planilla de costos.pdf'),
    Buffer.from(`%PDF-1.4\n% planilla ${Date.now()}\n`),
  );
  assert.equal(other.status, 201, JSON.stringify(other.body));
  const listed = await callApi('GET', page.documentsPath({ ...none, proyecto: 'ERP', q: 'ACTA cierre', orden: 'antiguo' }, 0));
  assert.equal(listed.status, 200, JSON.stringify(listed.body));
  assert.deepEqual(
    (listed.body.data as { documentos: Array<{ id: string }> }).documentos.map((document) => document.id),
    [id],
  );
  await sendFile(documents.versionPath(id, { version: '', notas: 'Firmada' }, 'Acta de cierre firmada.pdf'), Buffer.concat([v1, Buffer.from('% firmas\n')]));
  const versions = ((await callApi('GET', `/documents/${id}/versions`)).body.data as { versiones: VersionItem[] }).versiones;
  assert.deepEqual(
    versions.map((version) => [version.version, version.archivo]),
    [
      ['2', 'Acta de cierre firmada.pdf'],
      ['1', 'Acta de cierre.pdf'],
    ],
  );
  assert.equal(documents.fileOfVersion(id), `/documents/${id}/archivo`);
  const old = await fetch(`${panel}/api/admin${documents.fileOfVersion(id, versions[1]!.commit)}`, { headers: { authorization: `Bearer ${adminToken}` } });
  assert.equal(old.status, 200);
  assert.ok(Buffer.from(await old.arrayBuffer()).equals(v1), 'la versión 1, estando vigente la 2');

  // «Descargar» on each one; «Volver a esta versión» only when the page passes it (the administrator), never on the current one.
  const { DocumentVersions } = await webModule<{ DocumentVersions(props: object): VNode }>('components/organisms/DocumentVersions.js');
  const { Button } = await webModule<{ Button: unknown }>('components/atoms/Button.js');
  const table = (onRestore?: () => void) => {
    const { columns, rows } = DocumentVersions({ versions, onDownload: () => {}, onRestore }).props as { columns: TableColumn[]; rows: unknown[] };
    const column = (key: string) => columns.find((item) => item.key === key)!;
    return {
      buttons: rows.map((row) =>
        nodesOf(column('actions').render(row))
          .filter((node) => node.type === Button)
          .map((node) => shownText(node.props.children)),
      ),
      versions: rows.map((row) => column('version').render(row)),
    };
  };
  assert.deepEqual(table(() => {}).buttons, [['Descargar'], ['Descargar', 'Volver a esta versión']]);
  assert.deepEqual(table().buttons, [['Descargar'], ['Descargar']], 'un revisor solo descarga');
  assert.deepEqual(table().versions, ['2 (vigente)', '1']);

  // A reviewer reaches a document's page, from its entry; not the list nor the registration.
  const { resolveRoute } = await webModule<{ resolveRoute(path: string, role: string): unknown }>('routes.js');
  assert.ok(resolveRoute(`/documentos/${id}`, 'revisor'));
  assert.equal(resolveRoute('/documentos', 'revisor'), undefined);
  assert.equal(resolveRoute('/documentos/nuevo', 'revisor'), undefined);
  const { managedAt } = await webModule<{ managedAt(entry: object, admin: boolean): unknown }>('pages/EntryDetailPage.js');
  assert.deepEqual(managedAt({ id, frontmatter: { tipo: 'documento' } }, false), { to: `/documentos/${id}`, label: 'Abrir el documento' });

  // The form keeps what was written; the project's tab links to its list.
  assert.match(await source('components/organisms/DocumentForm.js'), /useDraft\(draftKey && `\$\{draftKey\}:valores`, initial\)/);
  assert.match(await source('pages/DocumentRegisterPage.js'), /draftKey=\$\{DRAFT\}/);
  assert.match(await source('pages/ProjectDetailPage.js'), /withQuery\('\/documentos', \{ proyecto: code \}\)/);
});

type HealthActionView = { kind: string; label: string; body?: Record<string, unknown>; confirm?: string; to?: string; ruta?: string; id?: string };
type HealthCheckView = { key: string; kind: string; count: number; findings: Array<{ detail?: string; actions?: HealthActionView[] }> };

test('Salud (SC-2026-031): el vault bloqueado con «Liberar», el certificado por vencer y cada hallazgo con su botón; el informe guardado y las reparaciones por HTTP', async () => {
  const { healthChecks, problemCount } = await webModule<{ healthChecks(report: unknown): HealthCheckView[]; problemCount(report: unknown): number }>(
    'core/health.js',
  );
  const report = {
    entradas: 10,
    enlaces_rotos: [{ id: 'FIX-ERP-1', enlaces: ['NO-EXISTE'] }],
    ids_duplicados: [{ id: 'CON-ERP-1', paths: ['Proyectos/a/CON-ERP-1 uno.md', 'Proyectos/a/CON-ERP-1 dos.md'] }],
    contenido_duplicado: [],
    metadatos: [{ id: 'FIX-ERP-2', problemas: [{ field: 'titulo', message: 'falta' }] }],
    adjuntos_sin_ficha: ['Proyectos/a/doc/suelto.pdf'],
    documentos_sin_archivo: ['DOC-ERP-1'],
    documentos_modificados: ['DOC-ERP-2'],
    problemas_de_carga: [{ path: 'Proyectos/a/roto.md', message: 'YAML inválido' }],
    pendientes_de_verificacion: 0,
    propuestas_pendientes: [],
    resueltos_sin_evidencia: [],
    resueltos_sin_verificar: [],
    cambios_estancados: [],
    grafos_desactualizados: [],
    calculado_en: '2026-12-11T10:00:00.000Z',
    servidor: {
      problemas: ['el vault no admite escrituras: .git/index.lock lleva 5 min', 'la cadena de auditoría se corta en 2026-12'],
      avisos: ['el certificado del panel vence el 2027-01-05, en 25 días'],
      vault: { codigo: 'lock', detalle: '.git/index.lock lleva 5 min', liberable: true },
    },
  };
  const checks = Object.fromEntries(healthChecks(report).map((check) => [check.key, check]));
  const labels = (key: string) => checks[key]!.findings.flatMap((finding) => (finding.actions ?? []).map((action) => action.label));
  assert.deepEqual(labels('vault_bloqueado'), ['Liberar el vault']);
  assert.deepEqual(
    checks['servidor_problemas']!.findings.map((finding) => finding.detail),
    ['la cadena de auditoría se corta en 2026-12'],
    'el bloqueo no se repite',
  );
  assert.deepEqual(
    checks['servidor_avisos']!.findings.map((finding) => finding.detail),
    ['el certificado del panel vence el 2027-01-05, en 25 días'],
  );
  assert.equal(problemCount(report), 9, 'los problemas del servidor cuentan');
  assert.deepEqual(labels('problemas_de_carga'), ['Corregir el texto']);
  assert.deepEqual(labels('ids_duplicados'), ['Conservar el ID en CON-ERP-1 uno.md', 'Conservar el ID en CON-ERP-1 dos.md']);
  assert.deepEqual(checks['ids_duplicados']!.findings[0]!.actions![0]!.body, {
    tipo: 'id_repetido',
    conserva: 'Proyectos/a/CON-ERP-1 uno.md',
    otra: 'Proyectos/a/CON-ERP-1 dos.md',
  });
  assert.deepEqual(labels('enlaces_rotos'), ['Elegir el destino', 'Quitar el enlace']);
  assert.deepEqual(labels('metadatos'), ['Corregir titulo']);
  assert.deepEqual(labels('adjuntos_sin_ficha'), ['Registrarlo como documento', 'Quitar el archivo']);
  assert.deepEqual(labels('documentos_sin_archivo'), ['Subir el archivo', 'Archivar la ficha']);
  assert.deepEqual(labels('documentos_modificados'), ['Aceptarlo como versión nueva', 'Volver al archivo registrado']);
  const owned = healthChecks({ ...report, servidor: { ...report.servidor, vault: { codigo: 'propiedad', detalle: 'dubious ownership', liberable: false } } });
  const block = owned.find((check) => check.key === 'vault_bloqueado')!.findings[0]!;
  assert.deepEqual([block.actions, /consola/.test(block.detail ?? '')], [undefined, true], 'la carpeta de otra cuenta no se libera desde el panel');

  // The buttons ask the page; «Abrir la entrada» is a link.
  const { HealthCheckResult } = await webModule<{ HealthCheckResult(props: object): VNode }>('components/molecules/HealthCheckResult.js');
  const { Button } = await webModule<{ Button: unknown }>('components/atoms/Button.js');
  const { Link } = await webModule<{ Link: unknown }>('components/atoms/Link.js');
  const shown = (key: string, onAction?: () => void) => nodesOf(HealthCheckResult({ check: checks[key], onAction }));
  assert.equal(shown('adjuntos_sin_ficha', () => {}).filter((node) => node.type === Button).length, 2);
  assert.equal(shown('adjuntos_sin_ficha').filter((node) => node.type === Button).length, 0, 'sin acción (Inicio), sin botones');
  assert.equal(shown('enlaces_rotos', () => {}).filter((node) => node.type === Button).length, 2, 'se arreglan en la página');
  assert.equal(shown('pendientes_de_verificacion').filter((node) => node.type === Link).length, 0, 'en cero, nada');
  const page = await webModule<{ missingFilePath(id: string): string; brokenNotePath(ruta: string): string }>('pages/HealthPage.js');
  assert.equal(page.missingFilePath('DOC-ERP-1'), '/health/repairs/documents/DOC-ERP-1/archivo');
  assert.equal(page.brokenNotePath('Proyectos/a/roto nota.md'), '/health/notes?ruta=Proyectos%2Fa%2Froto+nota.md');

  // Over HTTP: the kept report says when it was made and what the server says; refresh makes it now.
  const kept = (await callApi('GET', '/health')).body.data as { calculado_en: string; servidor: { problemas: string[]; avisos: string[] } };
  assert.ok(kept.calculado_en && Array.isArray(kept.servidor.problemas));
  assert.equal(((await callApi('GET', '/health')).body.data as { calculado_en: string }).calculado_en, kept.calculado_en);
  const refreshed = await callApi('POST', '/health/refresh', {});
  assert.equal(refreshed.status, 200);
  assert.notEqual((refreshed.body.data as { calculado_en: string }).calculado_en, kept.calculado_en, '«Revisar de nuevo» lo rehace');
  const gone = await callApi('POST', '/health/repairs', { tipo: 'vault_bloqueado' });
  assert.deepEqual([gone.status, (gone.body.error as { code?: string } | undefined)?.code], [409, 'FINDING_GONE'], 'un vault sin bloqueo no se libera');
  assert.equal((await callApi('POST', '/health/repairs', { tipo: 'inventado' })).status, 400);
});

type TableFilters = { q: string; prefijo: string; sinDescripcion: boolean };

test('Proyecto → Base de datos (SC-2026-030): la pestaña, lo que pide la lista y la importación, y Entradas sin las tablas por omisión', async () => {
  const database = await webModule<{
    tablesPath(code: string, filters: TableFilters, offset: number): string;
    importPath(code: string, options: { simular: boolean; reemplaza?: string }): string;
    importLines(result: object): Array<{ label: string; value: string }>;
    NO_TABLE_FILTERS: TableFilters;
  }>('core/database.js');
  const none = database.NO_TABLE_FILTERS;
  assert.equal(database.tablesPath('BDW', none, 0), '/projects/BDW/database/tables?limit=50');
  assert.equal(
    database.tablesPath('BDW', { q: ' cuentas ', prefijo: 'con', sinDescripcion: true }, 50),
    '/projects/BDW/database/tables?limit=50&cursor=50&q=cuentas&prefijo=con&sin_descripcion=true',
  );
  assert.equal(database.importPath('BDW', { simular: true }), '/projects/BDW/database/import?simular=true');
  assert.equal(database.importPath('BDW', { simular: false, reemplaza: ' maestra_vieja ' }), '/projects/BDW/database/import?reemplazar_esquema=maestra_vieja');
  assert.equal(database.importPath('BDW', { simular: false }), '/projects/BDW/database/import');

  // A project of its own, so the other tests count what they always counted.
  assert.equal((await callApi('POST', '/projects', { codigo: 'BDW', nombre: 'Base web', descripcion: 'Proyecto de prueba del mapa en el panel' })).status, 201);
  const summary = async () => (await callApi('GET', '/projects/BDW/database')).body.data as { tablas: number; con_descripcion: number };
  assert.equal((await summary()).tablas, 0, 'sin mapa todavía');
  const model = Buffer.from(JSON.stringify(sampleModel()));
  const simulated = await sendFile(database.importPath('BDW', { simular: true }), model);
  assert.equal(simulated.status, 200, JSON.stringify(simulated.body));
  const lines = database.importLines(simulated.body.data!);
  assert.deepEqual(
    lines.find((line) => line.label === 'Nuevas'),
    { label: 'Nuevas', value: '4' },
  );
  assert.equal((await summary()).tablas, 0, 'la simulación no importa');
  const imported = await sendFile(database.importPath('BDW', { simular: false }), model);
  assert.equal(imported.status, 200, JSON.stringify(imported.body));
  assert.ok(imported.body.data!['commit']);
  assert.equal((await summary()).tablas, 4);
  const listed = (await callApi('GET', database.tablesPath('BDW', { ...none, prefijo: 'con' }, 0))).body.data as { total: number };
  assert.equal(listed.total, 2);
  const broken = await sendFile(database.importPath('BDW', { simular: true }), Buffer.from('{"esto": "no es un modelo"}'));
  assert.deepEqual(
    [broken.status, (broken.body.error as { code?: string } | undefined)?.code],
    [400, 'INVALID_ARGUMENT'],
    'un archivo que no es un modelo se rechaza diciendo qué falla',
  );

  // The table: each row opens its entry, says whether it has a description and who names it.
  const { DatabaseTables } = await webModule<{ DatabaseTables(props: object): VNode }>('components/organisms/DatabaseTables.js');
  const { columns } = DatabaseTables({ tables: [] }).props as { columns: TableColumn[] };
  const row = { id: 'TBL-BDW-CON_ASIENTOS', nombre: 'con_asientos', clase: 'tabla', prefijo: 'con', columnas: 6, descripcion: false, nombrada_por: 2 };
  const cell = (key: string) => columns.find((column) => column.key === key)!.render(row);
  assert.equal((cell('tabla') as VNode).props['to'], '/entradas/TBL-BDW-CON_ASIENTOS');
  assert.deepEqual([cell('descripcion'), cell('nombrada')], ['Pendiente', '2 entradas']);
  const { MapSummary } = await webModule<{ MapSummary(props: object): VNode }>('pages/ProjectDatabaseTab.js');
  assert.match(shownText(MapSummary({ summary: { tablas: 0 } })), /kb bd extraer/);
  const items = nodesOf(
    MapSummary({ summary: { proyecto: 'BDW', esquema: 'maestra_empresa', generado_en: '2026-11-17', tablas: 4, con_descripcion: 1, nombradas: 1 } }),
  )
    .flatMap((node) => (Array.isArray(node.props['items']) ? (node.props['items'] as Array<{ label: string; value: unknown }>) : []))
    .find((item) => item.label === 'Con descripción');
  assert.equal(items?.value, '1 de 4 (25 %)');

  // The tab is in the project; the reviewer reaches the project from its entry.
  assert.match(await source('pages/ProjectDetailPage.js'), /\{ key: 'basedatos', label: 'Base de datos' \}/);
  const { managedAt } = await webModule<{ managedAt(entry: object, admin: boolean): unknown }>('pages/EntryDetailPage.js');
  assert.deepEqual(managedAt({ id: 'PRY-BDW', frontmatter: { tipo: 'proyecto', codigo: 'BDW' } }, false), { to: '/proyectos/BDW', label: 'Abrir el proyecto' });

  // Entradas: by default every type but the tables; the type, or «Todos, también las tablas», brings them.
  const filters = await webModule<{ entriesPath(filters: Record<string, string>, offset: number): string; NO_FILTERS: Record<string, string> }>(
    'core/entry-filters.js',
  );
  const tipos = async (tipo: string) =>
    (
      (await callApi('GET', filters.entriesPath({ ...filters.NO_FILTERS, proyecto: 'BDW', tipo }, 0))).body.data as { entries: Array<{ tipo: string }> }
    ).entries.map((entry) => entry.tipo);
  assert.ok(!(await tipos('')).includes('tabla'), 'por omisión, sin las tablas');
  assert.equal((await tipos('tabla')).length, 4);
  assert.ok((await tipos('*')).includes('tabla'));
});

interface SignIn {
  reason: 'expired';
  returnTo: string;
  user?: string;
}
interface PanelStore {
  appStore: { get(): { session: unknown; signIn: SignIn | null }; set(update: object): void };
}
interface DraftsModule {
  draftOr<T>(key: string, initial: T): T;
  keepDraft(key: string, value: unknown): void;
  leaveDraft(key: string): void;
  discardDrafts(): void;
}

test('si el token deja de valer, la sesión termina sin preguntar antes de salir de la página, y la misma persona vuelve a donde estaba con lo escrito', async () => {
  const { api } = await webModule<{ api: { get(path: string): Promise<unknown> } }>('core/api.js');
  const { currentPath, mayLeave, navigate, setLeaveGuard, startFromHistory } = await webModule<RouterModule>('core/router.js');
  const { appStore } = await webModule<PanelStore>('core/state.js');
  const drafts = await webModule<DraftsModule>('hooks/useDraft.js');
  const { signOut } = await webModule<{ signOut(): void }>('hooks/useSession.js');
  const { returnFor } = await webModule<{ returnFor(user: { user: string; role: string }, signIn: SignIn | null): string | undefined }>('routes.js');
  const saved = { fetch: globalThis.fetch };
  globalThis.fetch = async () => new Response(JSON.stringify({ ok: false, error: { code: 'UNAUTHORIZED' } }), { status: 401 });
  const browser = installBrowser();
  startFromHistory();
  navigate('/documentos/nuevo');
  try {
    appStore.set({ session: { token: 'kb_viejo', user: { user: 'jefa', role: 'admin' } } });
    setLeaveGuard(() => false);
    drafts.keepDraft('modulo-nuevo:ERP', { codigo: 'CXC' });
    await assert.rejects(api.get('/me'), { status: 401 });
    assert.equal(mayLeave(), true, 'la página que pedía confirmación ya no la pide');
    assert.equal(currentPath(), '/login');
    assert.deepEqual([browser.address(), browser.steps()], ['/admin/', 2], 'el ingreso toma el lugar de la página en el historial, sin cambiar la dirección');
    assert.equal(appStore.get().session, null);
    const ended = appStore.get().signIn;
    assert.deepEqual(ended, { reason: 'expired', returnTo: '/documentos/nuevo', user: 'jefa' });
    // The form leaves the screen with the session already gone.
    drafts.leaveDraft('modulo-nuevo:ERP');
    assert.deepEqual(drafts.draftOr('modulo-nuevo:ERP', {}), { codigo: 'CXC' }, 'lo escrito espera a la próxima sesión');

    assert.equal(returnFor({ user: 'jefa', role: 'admin' }, ended), '/documentos/nuevo');
    assert.equal(returnFor({ user: 'otra', role: 'admin' }, ended), undefined, 'otra persona empieza en su inicio');
    assert.equal(returnFor({ user: 'jefa', role: 'revisor' }, ended), undefined, 'ni vuelve a una página que su rol ya no alcanza');
    assert.equal(returnFor({ user: 'jefa', role: 'admin' }, null), undefined);
    assert.equal(
      returnFor({ user: 'otra', role: 'revisor' }, { reason: 'expired', returnTo: '/entradas/MOD-ERP-CXC?editar=campos' }),
      '/entradas/MOD-ERP-CXC?editar=campos',
      'si el token guardado falló al recargar la pestaña, no se sabe de quién era: vuelve quien alcance la página, con su query',
    );

    navigate('/documentos');
    setLeaveGuard(() => false);
    signOut();
    assert.equal(currentPath(), '/login', '«Salir» ya preguntó: la guardia de la página no lo frena');
    assert.equal(mayLeave(), true);
    assert.equal(appStore.get().signIn, null, '«Salir» no deja a dónde volver');
    assert.equal(drafts.draftOr('modulo-nuevo:ERP', 'nada'), 'nada', 'ni lo escrito');
  } finally {
    globalThis.fetch = saved.fetch;
    browser.restore();
    setLeaveGuard(null);
    appStore.set({ session: null, signIn: null });
    drafts.discardDrafts();
  }
});

test('Inicio muestra los avisos de seguridad de la semana, del más nuevo al más viejo; sin avisos, nada (SC-2026-016)', async () => {
  type Notice = { texto: string; en: string; por: string };
  const { SecurityNotices } = await webModule<{ SecurityNotices(props: { notices: Notice[] }): VNode | null }>('components/organisms/SecurityNotices.js');
  assert.equal(SecurityNotices({ notices: [] }), null);
  const shown = SecurityNotices({
    notices: [
      { texto: 'vastudillo creó el administrador lperez', en: '2026-11-28T15:00:00.000Z', por: 'vastudillo' },
      { texto: 'vastudillo quitó el segundo factor de dfranco', en: '2026-11-27T19:30:00.000Z', por: 'vastudillo' },
    ],
  });
  assert.ok(shown);
  assert.equal(shown.props.role, 'status');
  const items = nodesOf(shown).filter((node) => node.type === 'li');
  assert.deepEqual(
    items.map((item) => (item.props.children as unknown[]).slice(0, 2)),
    [
      ['vastudillo creó el administrador lperez', ', '],
      ['vastudillo quitó el segundo factor de dfranco', ', '],
    ],
    'cada aviso con su fecha, en el orden que llega',
  );
});

test('Inicio muestra quién no tiene el segundo factor con el panel en la red, y las sesiones del panel del último día con su dirección (SC-2026-017)', async () => {
  type Missing = { usuario: string; rol: string };
  type Recent = { usuario: string; rol: string; direccion: string; desde: string };
  const { SecurityNotices } = await webModule<{ SecurityNotices(props: { notices: unknown[]; missing?: Missing[] }): VNode | null }>(
    'components/organisms/SecurityNotices.js',
  );
  const banner = SecurityNotices({
    notices: [],
    missing: [
      { usuario: 'mcardenas', rol: 'revisor' },
      { usuario: 'lperez', rol: 'admin' },
    ],
  });
  assert.ok(banner, 'sin avisos de la semana igual se muestra');
  assert.equal(nodesOf(banner).filter((node) => node.type === 'li').length, 0);
  const detail = nodesOf(banner).find((node) => node.type === 'p' && JSON.stringify(node.props.children).includes('mcardenas'));
  assert.match(JSON.stringify(detail?.props.children), /mcardenas \(Revisor\), lperez \(Administrador\)/);

  const { RecentSessions } = await webModule<{ RecentSessions(props: { sessions: Recent[] }): VNode | null }>('components/organisms/RecentSessions.js');
  assert.equal(RecentSessions({ sessions: [] }), null);
  const shown = RecentSessions({
    sessions: [
      { usuario: 'jagurto', rol: 'lector', direccion: '10.10.80.71', desde: '2026-11-30T15:01:00.000Z' },
      { usuario: 'jefa', rol: 'admin', direccion: '', desde: '2026-11-30T15:00:00.000Z' },
    ],
  });
  assert.ok(shown);
  const items = nodesOf(shown).filter((node) => node.type === 'li');
  assert.equal(items.length, 2, 'una por sesión, en el orden que llega');
  assert.deepEqual(
    items.map((item) => nodesOf(item).find((node) => typeof node.props.to === 'string')?.props.to),
    ['/usuarios/jagurto', '/usuarios/jefa'],
  );
  assert.deepEqual(
    items.map((item) => nodesOf(item).find((node) => node.type === 'code')?.props.children),
    ['10.10.80.71', 'dirección desconocida'],
  );
  assert.match(JSON.stringify(items[0]?.props.children), /Lector/);
});

test('una operación de alto riesgo que pide confirmar pide el código y, confirmada, se repite con el mismo cuerpo; cancelada, queda rechazada (SC-2026-016)', async () => {
  const api = await webModule<{
    request(method: string, path: string, options?: { json?: unknown }): Promise<unknown>;
    setConfirmer(ask: (() => Promise<boolean>) | undefined): void;
    confirmSession(code: string): Promise<unknown>;
  }>('core/api.js');
  const { appStore } = await webModule<PanelStore>('core/state.js');
  const saved = globalThis.fetch;
  const sent: Array<{ method: string; path: string; body: unknown; idle: string | null }> = [];
  let confirmed = false;
  const answer = (status: number, payload: unknown) => new Response(JSON.stringify(payload), { status });
  globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
    const path = String(input).replace('/api/admin', '');
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    sent.push({ method: init?.method ?? 'GET', path, body, idle: new Headers(init?.headers).get('x-kb-inactivo') });
    if (path === '/me/confirmar') {
      confirmed = body.codigo === '123456';
      return confirmed
        ? answer(200, { ok: true, data: { confirmada_hasta: '2026-11-30T21:05:00.000Z' } })
        : answer(401, { ok: false, error: { code: 'INVALID_CREDENTIALS', message: 'El código no es correcto o ya se usó', details: { factor: 'totp' } } });
    }
    return confirmed
      ? answer(200, { ok: true, data: { usuario: 'dfranco' } })
      : answer(403, { ok: false, error: { code: 'CONFIRMATION_REQUIRED', message: 'Confirme con su segundo factor', sugerencia: 'confirmar' } });
  };
  try {
    appStore.set({ session: { token: 'kbp_sesion', user: { user: 'jefa', role: 'admin' } } });
    let asked = 0;
    api.setConfirmer(async () => {
      asked++;
      await assert.rejects(api.confirmSession('000000'), { code: 'INVALID_CREDENTIALS' });
      assert.equal((appStore.get().session as { token?: string } | null)?.token, 'kbp_sesion', 'un código equivocado no termina la sesión');
      await api.confirmSession(' 123456 ');
      return true;
    });
    const body = { segundo_factor: true };
    assert.deepEqual(await api.request('POST', '/users/dfranco/restablecer', { json: body }), { usuario: 'dfranco' });
    assert.equal(asked, 1);
    assert.deepEqual(
      sent.map((one) => [one.method, one.path, one.body]),
      [
        ['POST', '/users/dfranco/restablecer', body],
        ['POST', '/me/confirmar', { codigo: '000000' }],
        ['POST', '/me/confirmar', { codigo: '123456' }],
        ['POST', '/users/dfranco/restablecer', body],
      ],
      'la misma acción, con el mismo cuerpo, después de confirmar',
    );
    assert.ok(
      sent.every((one) => /^\d+$/.test(one.idle ?? '')),
      'cada pedido dice cuántos segundos lleva la persona sin tocar el panel',
    );

    confirmed = false;
    sent.length = 0;
    api.setConfirmer(async () => false);
    await assert.rejects(api.request('DELETE', '/users/dfranco/segundo-factor'), { code: 'CONFIRMATION_REQUIRED' });
    assert.equal(sent.length, 1, 'cancelada, no se repite');
    assert.equal((appStore.get().session as { token?: string } | null)?.token, 'kbp_sesion', 'y la sesión sigue');
  } finally {
    globalThis.fetch = saved;
    api.setConfirmer(undefined);
    appStore.set({ session: null });
  }
});

test('un borrador sobrevive solo al fin de la sesión: salir del formulario de otra manera lo descarta, y dos formularios no se mezclan', async () => {
  const { appStore } = await webModule<PanelStore>('core/state.js');
  const drafts = await webModule<DraftsModule>('hooks/useDraft.js');
  try {
    appStore.set({ session: { token: 'kb_vigente', user: { user: 'jefa', role: 'admin' } } });
    drafts.keepDraft('entrada:MOD-ERP-CXC@abc#campos:motivo', 'Corrijo la severidad');
    drafts.keepDraft('propuesta:PRP-ERP-20261106-0001', 'Aprobada: el cambio es correcto');
    assert.equal(drafts.draftOr('entrada:MOD-ERP-CXC@abc#campos:motivo', ''), 'Corrijo la severidad');
    assert.equal(drafts.draftOr('entrada:MOD-ERP-CXC@otra#campos:motivo', ''), '', 'el de otra versión de la nota no se lee');
    // Saving, cancelling or going to another page, with the session alive.
    drafts.leaveDraft('entrada:MOD-ERP-CXC@abc#campos:motivo');
    assert.equal(drafts.draftOr('entrada:MOD-ERP-CXC@abc#campos:motivo', 'vacío'), 'vacío');
    assert.equal(drafts.draftOr('propuesta:PRP-ERP-20261106-0001', ''), 'Aprobada: el cambio es correcto', 'el otro formulario conserva lo suyo');
    appStore.set({ session: null });
    drafts.leaveDraft('propuesta:PRP-ERP-20261106-0001');
    assert.equal(drafts.draftOr('propuesta:PRP-ERP-20261106-0001', ''), 'Aprobada: el cambio es correcto');
    drafts.discardDrafts();
    assert.equal(drafts.draftOr('propuesta:PRP-ERP-20261106-0001', 'vacío'), 'vacío');
  } finally {
    appStore.set({ session: null });
    drafts.discardDrafts();
  }
});

test('el aviso del vencimiento del propio token cuenta los días como el servidor para el MCP', async () => {
  const { tokenNotice, TOKEN_NOTICE_DAYS } = await webModule<{
    tokenNotice(expires: string | undefined, now: number): string | undefined;
    TOKEN_NOTICE_DAYS: number;
  }>('core/session.js');
  const server = await import('../src/service/health.ts');
  assert.equal(TOKEN_NOTICE_DAYS, server.TOKEN_NOTICE_DAYS);
  const now = Date.parse('2026-11-06T15:00:00.000Z');
  for (const days of [0, 0.5, 1, 1.5, 14, 14.9, 15, 200]) {
    const expires = new Date(now + days * DAY_MS).toISOString();
    // The server adds what to do («pida al administrador…»); the panel says it its own way, by role.
    const expected = server.tokenNotice(expires, new Date(now)).aviso_token?.split(':')[0];
    assert.equal(tokenNotice(expires, now), expected, `${days} días`);
  }
  assert.equal(tokenNotice(new Date(now + 3 * DAY_MS).toISOString(), now), 'Su token vence en 3 día(s)');
  assert.equal(tokenNotice(undefined, now), undefined);
});

// ---------------------------------------------------------------- projects and modules (F7)

interface ProjectValues {
  codigo: string;
  nombre: string;
  descripcion: string;
  slug: string;
  tecnologias: string;
  repositorios: string;
  rama_principal: string;
  familia: string;
}
interface ModuleValues {
  codigo: string;
  titulo: string;
  descripcion: string;
  repositorio: string;
  rama_principal: string;
}
interface ProjectsModule {
  PROJECT_CODE: RegExp;
  MODULE_CODE: RegExp;
  slugify(text: string): string;
  projectValues(): ProjectValues;
  validateProject(values: ProjectValues): Record<string, string>;
  toNewProject(values: ProjectValues): Record<string, unknown>;
  moduleValues(): ModuleValues;
  validateModule(values: ModuleValues, maxBodyBytes?: number, repositories?: string[]): Record<string, string>;
  toNewModule(values: ModuleValues): Record<string, unknown>;
}

test('el formulario de proyectos aplica las reglas del servidor, y lo que envía lo acepta la API', async () => {
  const projects = await webModule<ProjectsModule>('core/projects.js');
  const ids = await import('../src/knowledge/ids.ts');
  assert.equal(projects.PROJECT_CODE.source, ids.PROJECT_CODE.source);
  assert.equal(projects.MODULE_CODE.source, ids.MODULE_CODE.source);
  for (const name of ['Murano ERP', 'Facturación electrónica SRI', '  Año 2026 / Ñandú  ', '***', 'x'.repeat(80), `${'a'.repeat(49)} bcd`]) {
    assert.equal(projects.slugify(name), ids.slugify(name), name);
  }

  const empty = projects.projectValues();
  assert.deepEqual(Object.keys(projects.validateProject(empty)).sort(), ['codigo', 'descripcion', 'nombre']);
  const values = {
    ...empty,
    codigo: 'crm',
    nombre: 'Murano CRM',
    descripcion: 'CRM de Murano para clientes.',
    tecnologias: 'Node 24\n\n  Angular 20 ',
    repositorios: 'https://gitlab.test/crm.git\n',
    rama_principal: ' develop ',
  };
  assert.deepEqual(projects.validateProject(values), {});
  assert.ok(projects.validateProject({ ...values, rama_principal: 'rama con espacios' }).rama_principal, 'la rama va sin espacios');
  assert.ok(projects.validateProject({ ...values, slug: 'Con Espacios' }).slug, 'la carpeta es un slug');
  assert.ok(projects.validateProject({ ...values, descripcion: 'Corta' }).descripcion, 'el esquema pide al menos 10 caracteres');
  assert.ok(projects.validateProject({ ...values, repositorios: 'https://a b' }).repositorios, 'una dirección no tiene espacios');
  const body = projects.toNewProject(values);
  assert.deepEqual(body, {
    codigo: 'CRM',
    nombre: 'Murano CRM',
    descripcion: 'CRM de Murano para clientes.',
    tecnologias: ['Node 24', 'Angular 20'],
    repositorios: ['https://gitlab.test/crm.git'],
    rama_principal: 'develop',
  });
  const created = await callApi('POST', '/projects', body);
  assert.equal(created.status, 201, JSON.stringify(created.body));
  assert.equal((await callApi('POST', '/projects', body)).status, 409, 'el mismo código otra vez');
  const project = (await callApi('GET', '/projects/CRM')).body.data as { ficha: { frontmatter: Record<string, unknown> } };
  assert.deepEqual([project.ficha.frontmatter['tecnologias'], project.ficha.frontmatter['rama_principal']], [['Node 24', 'Angular 20'], 'develop']);

  const blank = projects.moduleValues();
  assert.deepEqual(Object.keys(projects.validateModule({ ...blank, codigo: 'c', titulo: 'ab' })).sort(), ['codigo', 'titulo']);
  const module = projects.toNewModule({ ...blank, codigo: 'cli', titulo: ' Clientes ' });
  assert.deepEqual(module, { codigo: 'CLI', titulo: 'Clientes' }, 'sin descripción, repositorio ni rama, no se envían');
  const createdModule = await callApi('POST', '/projects/CRM/modules', module);
  assert.equal(createdModule.status, 201, JSON.stringify(createdModule.body));
  assert.equal((createdModule.body.data as { id: string }).id, 'MOD-CRM-CLI');

  // The repository of a module is one of its project's; the panel offers only those, and the server checks it.
  const crm = ['https://gitlab.test/crm.git'];
  const located = { ...blank, codigo: 'VEN', titulo: 'Ventas', repositorio: crm[0]!, rama_principal: ' main ' };
  assert.deepEqual(projects.validateModule(located, undefined, crm), {});
  assert.deepEqual(
    Object.keys(projects.validateModule({ ...located, repositorio: 'https://gitlab.test/otro.git', rama_principal: 'a b' }, undefined, crm)).sort(),
    ['rama_principal', 'repositorio'],
  );
  const locatedBody = projects.toNewModule(located);
  assert.deepEqual([locatedBody['repositorio'], locatedBody['rama_principal']], [crm[0], 'main']);
  assert.equal((await callApi('POST', '/projects/CRM/modules', locatedBody)).status, 201);
  const listed = (await callApi('GET', '/projects/CRM/modules')).body.data as Array<{ id: string; repositorio?: string; rama_principal?: string }>;
  assert.deepEqual(
    listed.filter((row) => row.id === 'MOD-CRM-VEN').map((row) => [row.repositorio, row.rama_principal]),
    [[crm[0], 'main']],
  );
  const foreign = await callApi('POST', '/projects/CRM/modules', {
    ...locatedBody,
    codigo: 'COB',
    titulo: 'Cobros',
    repositorio: 'https://gitlab.test/otro.git',
  });
  assert.equal(foreign.status, 404, 'un repositorio que ninguna ficha declara');
  const again = await callApi('POST', '/projects/CRM/modules', { ...module, titulo: 'Clientes y prospectos' });
  assert.equal(again.status, 409);
  assert.deepEqual(
    (again.body.error?.details as { similar: Array<{ id: string }> } | undefined)?.similar.map((item) => item.id),
    ['MOD-CRM-CLI'],
    'el aviso lista el módulo que ya tiene ese código',
  );

  const { resolveRoute } = await webModule<{ resolveRoute(path: string, role: string): { page: unknown; params: Record<string, string> } | undefined }>(
    'routes.js',
  );
  const { ProjectCreatePage } = await webModule<{ ProjectCreatePage: unknown }>('pages/ProjectCreatePage.js');
  const { ModuleCreatePage } = await webModule<{ ModuleCreatePage: unknown }>('pages/ModuleCreatePage.js');
  assert.equal(resolveRoute('/proyectos/nuevo', 'admin')?.page, ProjectCreatePage, '/proyectos/nuevo es el alta y no un proyecto');
  assert.deepEqual(
    [resolveRoute('/proyectos/CRM/modulos/nuevo', 'admin')?.page, resolveRoute('/proyectos/CRM/modulos/nuevo', 'admin')?.params],
    [ModuleCreatePage, { codigo: 'CRM' }],
  );
});

test('un proyecto que el servidor rechaza por su carpeta o su nombre lo marca en el campo, y un módulo repetido en el suyo', async () => {
  const projects = await webModule<
    ProjectsModule & {
      MAX_PROJECT_NAME: number;
      MAX_REPOSITORIES: number;
      validateModule(values: object, maxBodyBytes?: number): Record<string, string>;
    }
  >('core/projects.js');
  const { MAX_PROJECT_NAME, MAX_REPOSITORIES } = await import('../src/service/projects.ts');
  assert.equal(projects.MAX_PROJECT_NAME, MAX_PROJECT_NAME);
  assert.equal(projects.MAX_REPOSITORIES, MAX_REPOSITORIES);
  const { ApiError, fieldErrors } = await webModule<ErrorsModule>('core/errors.js');
  const values = { ...projects.projectValues(), codigo: 'OTR', descripcion: 'Otro proyecto de prueba.' };
  assert.deepEqual(projects.validateProject({ ...values, nombre: 'n'.repeat(MAX_PROJECT_NAME) }), {});
  assert.ok(projects.validateProject({ ...values, nombre: 'n'.repeat(MAX_PROJECT_NAME + 1) }).nombre);

  // A multi-repo project such as Murano V3 has a dozen repositories.
  const repositories = (count: number) => Array.from({ length: count }, (_, i) => `https://gitlab.test/mv/repo${i}.git`).join('\n');
  assert.deepEqual(projects.validateProject({ ...values, nombre: 'Otro', repositorios: repositories(MAX_REPOSITORIES) }), {});
  assert.ok(projects.validateProject({ ...values, nombre: 'Otro', repositorios: repositories(MAX_REPOSITORIES + 1) }).repositorios);
  const tooMany = await callApi('POST', '/projects', {
    ...projects.toNewProject({ ...values, nombre: 'Otro' }),
    repositorios: repositories(MAX_REPOSITORIES + 1).split('\n'),
  });
  assert.equal(tooMany.status, 400, 'el servidor tiene la última palabra');

  const sameFolder = await callApi('POST', '/projects', projects.toNewProject({ ...values, nombre: 'Otro', slug: 'muranov2-erp' }));
  assert.equal(sameFolder.status, 409);
  const fields = fieldErrors(new ApiError(409, 'POSSIBLE_DUPLICATE', 'carpeta', sameFolder.body.error?.details));
  assert.deepEqual(Object.keys(fields), ['slug'], 'la carpeta repetida cae en el campo «Carpeta»');

  const blank = projects.moduleValues();
  assert.deepEqual(
    projects.validateModule({ ...blank, codigo: 'CLI', titulo: 'Clientes', descripcion: 'á'.repeat(150_000) }, 200 * 1024).descripcion !== undefined,
    true,
    '150 000 «á» son 300 000 bytes',
  );
  assert.deepEqual(projects.validateModule({ ...blank, codigo: 'CLI', titulo: 'Clientes', descripcion: 'a'.repeat(150_000) }, 200 * 1024), {});

  const { explainFor } = await webModule<{
    explainFor(
      project: string,
    ): (error: unknown, failure: { error: object; fields: Record<string, string>; similar: Array<{ id: string }> }) => { fields: Record<string, string> };
  }>('pages/ModuleCreatePage.js');
  const explain = explainFor('ERP');
  const failure = { error: {}, fields: {}, similar: [] as Array<{ id: string }> };
  const file = new ApiError(409, 'POSSIBLE_DUPLICATE', 'Ya existe el archivo Proyectos/x/Modulos/tes/MOD-ERP-TES.md');
  assert.deepEqual(Object.keys(explain(file, failure).fields), ['codigo'], 'el archivo empieza con el ID: es el código');
  const similar = new ApiError(409, 'POSSIBLE_DUPLICATE', 'Hay entradas muy similares a esta');
  assert.deepEqual(Object.keys(explain(similar, { ...failure, similar: [{ id: 'MOD-ERP-CXC' }] }).fields), ['titulo']);
  assert.deepEqual(explain(similar, failure).fields, {}, 'sin lista ni ID, no culpa a ningún campo');
});

interface ProjectRow {
  id: string;
  codigo: string;
  titulo: string;
  repositorios?: string[];
  modulos?: number;
  documentos?: number;
  pendientes_de_verificacion?: number;
}
interface ProjectListModule {
  projectLine(project: ProjectRow): string;
  repositoryLabel(address: string): string;
}

test('la lista de proyectos muestra el código y el repositorio bajo el nombre; el servidor da las cifras, las pestañas y las familias (SC-2026-054)', async () => {
  const projects = await webModule<ProjectListModule>('core/projects.js');
  const rows: ProjectRow[] = [
    {
      id: 'PRY-ERP',
      codigo: 'ERP',
      titulo: 'Murano ERP',
      modulos: 3,
      documentos: 2,
      pendientes_de_verificacion: 4,
      repositorios: ['https://gitlab.test/murano/erp/muranov2_erp.git', 'git@gitlab.test:murano/erp/otro.git'],
    },
    { id: 'PRY-FAC', codigo: 'FAC', titulo: 'Facturación electrónica', modulos: 1, documentos: 0, pendientes_de_verificacion: 0, repositorios: [] },
    { id: 'PRY-CRM', codigo: 'CRM', titulo: 'Clientes' },
  ];
  assert.equal(projects.projectLine(rows[0]!), 'ERP · murano/erp/muranov2_erp y 1 más');
  assert.equal(projects.projectLine(rows[1]!), 'FAC', 'sin repositorio, solo el código');
  assert.equal(projects.repositoryLabel('git@gitlab.test:murano/erp/otro.git'), 'murano/erp/otro');
  assert.equal(projects.repositoryLabel('https://gitlab.test/'), 'https://gitlab.test/', 'sin ruta, la dirección entera');

  const page = (await callApi('GET', '/projects?limit=50')).body.data as {
    proyectos: ProjectRow[];
    totales: Record<string, number>;
    pestanas: Record<string, number>;
    familias: string[];
  };
  const served = page.proyectos;
  assert.ok(served.length > 0);
  assert.deepEqual(Object.keys(page.totales), ['proyectos', 'modulos', 'documentos', 'pendientes']);
  assert.deepEqual(Object.keys(page.pestanas), ['todos', 'pendientes', 'al-dia']);
  assert.equal(page.pestanas['todos'], page.pestanas['pendientes']! + page.pestanas['al-dia']!, 'cada proyecto, en una de las dos');
  assert.ok(Array.isArray(page.familias));
  for (const row of served) {
    assert.deepEqual(
      [typeof row.modulos, typeof row.documentos, typeof row.pendientes_de_verificacion, Array.isArray(row.repositorios)],
      ['number', 'number', 'number', true],
      `la API da las cifras que la lista suma (${row.codigo})`,
    );
  }
});

// ---------------------------------------------------------------- proposals and verification (F7)

interface ProposalsModule {
  changeLabel(kind: unknown): string;
  proposedContent(body: string): string | undefined;
  proposedEntry(body: string): Record<string, unknown> | undefined;
  isOwnProposal(frontmatter: Record<string, unknown>, user: string): boolean;
  isOutdated(proposal: { vigencia?: { al_dia: boolean } }): boolean;
  differenceText(difference: { campos: string[]; cuerpo: boolean } | null | undefined): string;
  mayRefresh(frontmatter: Record<string, unknown>, user: { user: string; role: string }): boolean;
  commentProblem(text: string): string | undefined;
  lineDiff(before: string, after: string): string;
}

/** Calls the API with another user's token. */
async function callAs(token: string, method: string, route: string, json?: unknown): Promise<{ status: number; body: { data?: unknown } }> {
  const response = await fetch(`${panel}/api/admin${route}`, {
    method,
    headers: { authorization: `Bearer ${token}`, ...(json === undefined ? {} : { 'content-type': 'application/json' }) },
    body: json === undefined ? undefined : JSON.stringify(json),
  });
  return { status: response.status, body: (await response.json()) as { data?: unknown } };
}

test('el panel muestra lo mismo que aplica el servidor al aprobar, y quién no puede revisar una propuesta', async () => {
  const proposals = await webModule<ProposalsModule>('core/proposals.js');
  const store = new UserStore(fx.config.configDir);
  await store.load();
  const other = await store.create({
    user: 'otra.admin',
    name: 'Otra Administradora',
    email: 'otra@test.local',
    role: 'admin',
    projects: ['*'],
    validDays: 30,
  });

  const id = await createFix();
  const entry = (await callApi('GET', `/entries/${id}`)).body.data as EntryData;
  const content = `${entry.body.replace('El cobro se registraba dos veces.', 'El cobro se registraba dos veces.\n\n```sql\nSELECT 1;\n```')}`;
  const made = await callApi('POST', '/proposals', {
    id,
    tipo_cambio: 'reemplazar_cuerpo',
    expected_version: entry.version,
    contenido_propuesto: content,
    motivo: 'Agregar la consulta.',
  });
  assert.equal(made.status, 201, JSON.stringify(made.body));
  const proposalId = (made.body.data as { id: string }).id;
  const proposal = (await callApi('GET', `/proposals/${proposalId}`)).body.data as EntryData;

  assert.equal(proposals.isOwnProposal(proposal.frontmatter, 'jefa'), true, 'la hizo la sesión de la prueba');
  assert.equal(proposals.isOwnProposal(proposal.frontmatter, 'otra.admin'), false);
  const own = await callApi('POST', `/proposals/${proposalId}/review`, { decision: 'aprobar', comentario: 'Mía.' });
  assert.equal(own.status, 403, 'el servidor tampoco deja revisar la propia');
  assert.equal(proposals.isOutdated(proposal as { vigencia?: { al_dia: boolean } }), false, 'recién hecha, sigue al día');

  const shown = proposals.proposedContent(proposal.body);
  const approved = await callAs(other, 'POST', `/proposals/${proposalId}/review`, { decision: 'aprobar', comentario: 'De acuerdo.' });
  assert.equal(approved.status, 200, JSON.stringify(approved.body));
  const after = (await callApi('GET', `/entries/${id}`)).body.data as EntryData;
  assert.equal(after.body, shown, 'lo que el panel muestra como propuesto es lo que queda');
  const resolved = (await callApi('GET', `/proposals/${proposalId}`)).body.data as { vigencia?: unknown };
  assert.equal(resolved.vigencia, undefined, 'resuelta, ya no se compara con la entrada');

  assert.equal(proposals.commentProblem('ok'), proposals.commentProblem(''), 'menos de 3 caracteres, como reviewInput');
  assert.equal(proposals.commentProblem('Bien'), undefined);
  assert.ok(proposals.commentProblem('x'.repeat(2001)));
});

test('una propuesta cuya entrada cambió de contenido avisa qué cambió y se actualiza desde el panel en lugar de rechazarla (SC-2026-022), y una lista que se achica vuelve a una página con filas', async () => {
  const proposals = await webModule<ProposalsModule>('core/proposals.js');
  const { OutdatedProposal } = await webModule<{ OutdatedProposal(props: Record<string, unknown>): VNode }>('components/organisms/OutdatedProposal.js');
  const { Button } = await webModule<{ Button: unknown }>('components/atoms/Button.js');
  const isButton = (label: string) => (node: VNode) => node.type === Button && JSON.stringify(node.props.children).includes(label);
  const store = new UserStore(fx.config.configDir);
  await store.load();
  const other = await store.create({
    user: 'otro.admin',
    name: 'Otro Administrador',
    email: 'otro@test.local',
    role: 'admin',
    projects: ['*'],
    validDays: 30,
  });
  const id = await createFix();
  const entry = (await callApi('GET', `/entries/${id}`)).body.data as EntryData;
  const made = await callApi('POST', '/proposals', {
    id,
    tipo_cambio: 'renombrar',
    nuevo_titulo: `Cobro duplicado al reintentar ${Date.now()}`,
    expected_version: entry.version,
    motivo: 'Precisar el título.',
  });
  assert.equal(made.status, 201, JSON.stringify(made.body));
  const proposalId = (made.body.data as { id: string }).id;
  await callApi('PATCH', `/entries/${id}`, { expected_version: entry.version, operaciones: [{ op: 'set_field', campo: 'severidad', valor: 'baja' }] });

  type Shown = { frontmatter: Record<string, unknown>; vigencia?: { al_dia: boolean; diferencia?: { campos: string[]; cuerpo: boolean } | null } };
  const outdated = (await callApi('GET', `/proposals/${proposalId}`)).body.data as Shown;
  assert.equal(proposals.isOutdated(outdated), true);
  assert.deepEqual(outdated.vigencia?.diferencia, { campos: ['severidad'], cuerpo: false });
  assert.equal(proposals.differenceText(outdated.vigencia?.diferencia), 'Cambió el campo Severidad.');
  assert.equal(proposals.differenceText(null), 'La versión que vio la propuesta ya no está en el historial de la entrada.');
  assert.equal(proposals.mayRefresh(outdated.frontmatter, { user: 'jefa', role: 'contribuidor' }), true, 'quien la hizo');
  assert.equal(proposals.mayRefresh(outdated.frontmatter, { user: 'otra', role: 'contribuidor' }), false);
  assert.equal(proposals.mayRefresh(outdated.frontmatter, { user: 'otra', role: 'revisor' }), true, 'un revisor');
  const notice = (canRefresh: boolean) =>
    nodesOf(OutdatedProposal({ difference: outdated.vigencia?.diferencia, canRefresh, busy: false, onRefresh: () => undefined }));
  assert.ok(notice(true).some(isButton('Actualizar la propuesta')));
  assert.ok(!notice(false).some(isButton('Actualizar la propuesta')), 'sin permiso, dice a quién pedírselo');
  assert.match(shownText(notice(false)), /pida a un revisor o a quien la hizo/);

  const refused = await callAs(other, 'POST', `/proposals/${proposalId}/review`, { decision: 'aprobar', comentario: 'Anotado.' });
  assert.equal(refused.status, 409, 'aprobarla ahora fallaría');
  const refreshed = await callApi('POST', `/proposals/${proposalId}/refresh`);
  assert.equal(refreshed.status, 200, JSON.stringify(refreshed.body));
  assert.equal(proposals.isOutdated((await callApi('GET', `/proposals/${proposalId}`)).body.data as Shown), false);
  const review = await callAs(other, 'POST', `/proposals/${proposalId}/review`, { decision: 'aprobar', comentario: 'Anotado.' });
  assert.equal(review.status, 200, JSON.stringify(review.body));

  const { offsetWithin } = await webModule<{ offsetWithin(offset: number, limit: number, total: number): number }>('components/molecules/Pagination.js');
  assert.equal(offsetWithin(50, 50, 51), 50, 'la página sigue teniendo filas');
  assert.equal(offsetWithin(0, 50, 101), 0, 'la primera página de una lista larga se queda donde está');
  assert.equal(offsetWithin(50, 50, 50), 0, 'se fue la única fila de la última página');
  assert.equal(offsetWithin(150, 50, 101), 100);
  assert.equal(offsetWithin(50, 50, 0), 0);
});

test('una propuesta de crear muestra la entrada tal como la guardó el servidor, y al aprobarla enlaza la entrada creada', async () => {
  const { changeLabel, proposedEntry } = await webModule<ProposalsModule>('core/proposals.js');
  assert.equal(changeLabel('crear'), 'Crear una entrada');
  assert.equal(proposedEntry('# Sin bloque\n\n## Cambio propuesto\n\ncrear'), undefined);
  assert.equal(proposedEntry('````json\n{no es json}\n````'), undefined);
  assert.equal(proposedEntry('````json\n{"tipo": "fix"}\n````'), undefined, 'sin título no es una entrada');

  const nueva_entrada = {
    tipo: 'conocimiento',
    titulo: 'Claves de prueba del SRI',
    campos: { confidencialidad: 'restringida' },
    secciones: { Descripción: 'Se piden a infraestructura; nunca se guardan aquí.' },
  };
  const made = await callApi('POST', '/proposals', { project: 'ERP', tipo_cambio: 'crear', nueva_entrada, motivo: 'Documentar el circuito.' });
  assert.equal(made.status, 201, JSON.stringify(made.body));
  const proposalId = (made.body.data as { id: string }).id;
  const proposal = (await callApi('GET', `/proposals/${proposalId}`)).body.data as EntryData;
  assert.deepEqual(proposedEntry(proposal.body), nueva_entrada, 'lo que el panel muestra es lo que el servidor guardó');
  assert.equal(proposal.frontmatter['entrada'], undefined);
  const listed = (await callApi('GET', '/proposals?estado=pendiente')).body.data as { propuestas: Array<{ id: string; titulo_propuesto?: string }> };
  assert.equal(
    listed.propuestas.find((row) => row.id === proposalId)?.titulo_propuesto,
    nueva_entrada.titulo,
    'la tabla muestra el título en vez de la entrada',
  );

  const store = new UserStore(fx.config.configDir);
  await store.load();
  const other = await store.create({
    user: 'tercera.admin',
    name: 'Tercera Administradora',
    email: 'tercera@test.local',
    role: 'admin',
    projects: ['*'],
    validDays: 30,
  });
  const approved = await callAs(other, 'POST', `/proposals/${proposalId}/review`, { decision: 'aprobar', comentario: 'De acuerdo.' });
  assert.equal(approved.status, 200, JSON.stringify(approved.body));
  const entryId = (approved.body.data as { entrada: string }).entrada;
  assert.match(entryId, /^CON-ERP-/);
  const after = (await callApi('GET', `/proposals/${proposalId}`)).body.data as EntryData;
  assert.equal(after.frontmatter['entrada'], entryId, 'la propuesta enlaza la entrada creada');
  const created = (await callApi('GET', `/entries/${entryId}`)).body.data as EntryData;
  assert.deepEqual(
    [created.frontmatter['creado_por'], created.frontmatter['actualizado_por'], created.frontmatter['origen'], created.frontmatter['confidencialidad']],
    ['[[USR-jefa]]', '[[USR-tercera.admin]]', 'humano', 'restringida'],
    'a nombre de quien la propuso desde el panel, escrita por quien la aprobó',
  );
});

test('una propuesta de archivar se acepta por la API y, aprobada, deja la entrada archivada pero visible en el panel', async () => {
  const { changeLabel } = await webModule<ProposalsModule>('core/proposals.js');
  assert.equal(changeLabel('archivar'), 'Archivar la entrada');
  const id = await createFix();
  const entry = (await callApi('GET', `/entries/${id}`)).body.data as EntryData;
  const made = await callApi('POST', '/proposals', { id, tipo_cambio: 'archivar', expected_version: entry.version, motivo: 'Ya no aplica.' });
  assert.equal(made.status, 201, JSON.stringify(made.body));

  const store = new UserStore(fx.config.configDir);
  await store.load();
  const other = await store.create({
    user: 'cuarta.admin',
    name: 'Cuarta Administradora',
    email: 'cuarta@test.local',
    role: 'admin',
    projects: ['*'],
    validDays: 30,
  });
  const approved = await callAs(other, 'POST', `/proposals/${(made.body.data as { id: string }).id}/review`, { decision: 'aprobar', comentario: 'Retirada.' });
  assert.equal(approved.status, 200, JSON.stringify(approved.body));
  const after = (await callApi('GET', `/entries/${id}`)).body.data as EntryData;
  assert.equal(after.frontmatter['estado'], 'archivado');
  const listed = (await callApi('GET', '/entries?tipo=fix&limit=200')).body.data as { entries: Array<{ id: string }> };
  assert.ok(
    listed.entries.some((row) => row.id === id),
    'el panel pide todo, también lo archivado',
  );
});

test('el diff entre el contenido actual y el propuesto marca cada línea como lo lee DiffView', async () => {
  const { lineDiff } = await webModule<ProposalsModule>('core/proposals.js');
  const { diffLines } = await webModule<{ diffLines(diff: string): Array<{ text: string; kind: string }> }>('components/organisms/DiffView.js');
  const diff = lineDiff('# T\nuno\ndos\ntres\n', '# T\nuno\nDOS\ntres\ncuatro\n');
  assert.deepEqual(
    diffLines(diff).map((line) => [line.kind, line.text]),
    [
      ['hunk', '@@ contenido actual → contenido propuesto @@'],
      ['same', ' # T'],
      ['same', ' uno'],
      ['del', '-dos'],
      ['add', '+DOS'],
      ['same', ' tres'],
      ['add', '+cuatro'],
    ],
  );
  assert.equal(lineDiff('igual\n', 'igual\n').split('\n').length, 2, 'sin cambios, solo la línea que abre el bloque');
});

test('la cola de conocimiento trae solo el conocimiento pendiente, con autor y días en espera, y el veredicto que envía la entrada lo acepta la API (SC-2026-018)', async () => {
  type Filters = { proyecto: string; modulo: string; autor: string; tipo: string; estado: string; espera: string; evidencia: string; espera_desde: string };
  const verification = await webModule<{
    knowledgeQueuePath(filters: Filters, offset: number): string;
    verdictBody(entry: { version: string }, verdict: string, note: string): unknown;
    KNOWLEDGE_TYPES: string[];
    CATALOG_TYPES: string[];
    VERIFIABLE_TYPES: string[];
    NO_KNOWLEDGE_FILTERS: Filters;
  }>('core/verification.js');
  const { openingQueue } = await webModule<{
    openingQueue(remembered: { tab: string; filters: Filters; offset: number; catalogProject: string }, params: Record<string, string>): unknown;
  }>('pages/VerificationPage.js');
  const server = await import('../src/knowledge/types.ts');
  assert.deepEqual(verification.KNOWLEDGE_TYPES, [...server.KNOWLEDGE_TYPES], 'las mismas clases que el servidor');
  assert.deepEqual(verification.CATALOG_TYPES, [...server.CATALOG_TYPES]);
  assert.deepEqual([...verification.VERIFIABLE_TYPES].sort(), [...server.VERIFIABLE_TYPES].sort(), 'la cola trae lo mismo que cuenta Inicio');
  const none = verification.NO_KNOWLEDGE_FILTERS;
  const mine = [await createFix(), await createFix()];
  // Only fixes: a restricted note another test left in the queue cannot be verified from the panel (every edit on it is sensitive).
  const queue = await callApi('GET', verification.knowledgeQueuePath({ ...none, proyecto: 'ERP', tipo: 'fix' }, 0));
  assert.equal(queue.status, 200, JSON.stringify(queue.body));
  const data = queue.body.data as {
    results: Array<{ id: string; tipo: string; autor: string; dias_en_espera: number; version: string }>;
    por_clase: Record<string, number>;
  };
  assert.ok(data.results.length > 1);
  assert.ok(data.results.every((row) => row.tipo === 'fix' && typeof row.autor === 'string' && typeof row.dias_en_espera === 'number'));
  // The two classes, and since SC-2026-035 what is due for review again: the three tabs.
  assert.deepEqual(Object.keys(data.por_clase).sort(), ['catalogo', 'conocimiento', 'revision']);

  // The two this test made: the queue also holds fixes other tests edited from the panel, and whoever edited one last does not
  // verify it (SC-2026-019); same-day entries go by ID, whose suffix is random, so "the first ones" are anyone's.
  const [first, second] = data.results.filter((row) => mine.includes(row.id));
  assert.ok(first && second, `las dos de esta prueba están en la primera página: ${JSON.stringify(data.results.map((row) => row.id))}`);
  const verified = await callApi(
    'PATCH',
    `/entries/${first!.id}`,
    verification.verdictBody(first!, 'verificado', 'Revisé el commit y el cambio está donde dice.'),
  );
  assert.equal(verified.status, 200, JSON.stringify(verified.body));
  assert.equal(((await callApi('GET', `/entries/${first!.id}`)).body.data as EntryData).frontmatter['verificado_por'], '[[USR-jefa]]');
  const stale = await callApi('PATCH', `/entries/${first!.id}`, verification.verdictBody(first!, 'no-verificable', 'No hay forma de reproducirlo en pruebas.'));
  assert.equal(stale.status, 409, 'con la versión de la lista vieja, el servidor lo rechaza');
  const unverifiable = await callApi(
    'PATCH',
    `/entries/${second!.id}`,
    verification.verdictBody(second!, 'no-verificable', 'No hay forma de reproducirlo en pruebas.'),
  );
  assert.equal(unverifiable.status, 200, JSON.stringify(unverifiable.body));
  const again = (await callApi('GET', verification.knowledgeQueuePath({ ...none, proyecto: 'ERP' }, 0))).body.data as { results: Array<{ id: string }> };
  assert.ok(!again.results.some((row) => row.id === first!.id || row.id === second!.id), 'las dos salen de la cola');
  const waited = await callApi('GET', verification.knowledgeQueuePath({ ...none, espera: '30', autor: 'nadie' }, 0));
  assert.equal(waited.status, 200, 'la espera y el autor los acepta la API');
  const inicio = await callApi('GET', verification.knowledgeQueuePath({ ...none, espera: '14', espera_desde: 'resolucion', evidencia: 'no-encontrada' }, 0));
  assert.equal(inicio.status, 200, 'la evidencia y la espera desde la resolución también (SC-2026-050)');

  // By state: «Resueltos sin verificar» of Inicio opens the queue at ?estado=resuelto, which replaces what the tab remembered.
  await createFix();
  const reported = (await callApi('GET', verification.knowledgeQueuePath({ ...none, proyecto: 'ERP', estado: 'reportado' }, 0))).body.data as {
    results: Array<{ estado?: string }>;
  };
  assert.ok(reported.results.length > 0 && reported.results.every((row) => row.estado === 'reportado'));
  const remembered = { tab: 'catalogo', filters: { ...none, proyecto: 'ERP', tipo: 'decision' }, offset: 50, catalogProject: 'ERP' };
  assert.deepEqual(openingQueue(remembered, { estado: 'resuelto' }), {
    tab: 'conocimiento',
    filters: { ...none, estado: 'resuelto' },
    offset: 0,
    catalogProject: '',
  });
  assert.deepEqual(openingQueue(remembered, { estado: 'listo' }), remembered, 'un estado que no existe no cambia la cola');
  assert.deepEqual(
    openingQueue(remembered, { evidencia: 'otra', espera: '15', espera_desde: 'ayer' }),
    remembered,
    'ni un filtro con un valor que la cola no conoce',
  );

  const { proposalsPath } = await webModule<{ proposalsPath(filters: { estado: string; proyecto: string }, offset: number): string }>('pages/ProposalsPage.js');
  assert.equal(proposalsPath({ estado: '', proyecto: '' }, 0), '/proposals?limit=50');
  assert.equal((await callApi('GET', proposalsPath({ estado: 'aprobada', proyecto: 'ERP' }, 0))).status, 200);
});

test('cada alerta de Inicio abre exactamente lo que cuenta: la cola con su evidencia o su espera desde la resolución, y Usuarios con «Sin actividad» marcado (SC-2026-050, criterio 2)', async () => {
  const { attention } = await webModule<{
    attention(status: unknown, health: unknown, due: unknown): { tasks: Array<{ key: string; to?: string }> };
  }>('core/dashboard.js');
  const { queryOf } = await webModule<{ queryOf(path: string): Record<string, string> }>('core/router.js');
  const { openingQueue } = await webModule<{
    openingQueue(remembered: unknown, params: Record<string, string>): { tab: string; filters: Record<string, string> };
  }>('pages/VerificationPage.js');
  const status = { resueltos_fuera_de_rama: 2, resueltos_sin_verificar: 3, personas_sin_kit: 1, tokens_por_vencer: [], archivos_sin_commit: [] };
  const to = Object.fromEntries(attention(status, undefined, undefined).tasks.map((task) => [task.key, task.to]));
  assert.equal(to['fuera_de_rama'], '/verificacion?estado=resuelto&evidencia=no-encontrada');
  assert.equal(to['sin_verificar'], '/verificacion?estado=resuelto&espera=14&espera_desde=resolucion');
  assert.equal(to['kit'], '/usuarios?sin_actividad=si');
  // The queue opens with those filters alone, whatever the tab remembered: the same selection Inicio counted with.
  const remembered = { tab: 'catalogo', filters: { proyecto: 'ERP' }, offset: 50, catalogProject: 'ERP' };
  const opened = (path: string) => openingQueue(remembered, queryOf(path));
  assert.deepEqual(opened(to['fuera_de_rama']!).filters, {
    proyecto: '',
    modulo: '',
    autor: '',
    tipo: '',
    estado: 'resuelto',
    espera: '',
    evidencia: 'no-encontrada',
    espera_desde: '',
    orden: '',
  });
  assert.deepEqual(opened(to['sin_verificar']!).filters, {
    proyecto: '',
    modulo: '',
    autor: '',
    tipo: '',
    estado: 'resuelto',
    espera: '14',
    evidencia: '',
    espera_desde: 'resolucion',
    orden: '',
  });
  assert.equal(opened(to['sin_verificar']!).tab, 'conocimiento');
  // Usuarios reads it from its route: «Sin actividad» starts marked, the criterion Inicio counts people without the kit by.
  assert.ok((await source('pages/UsersPage.js')).includes("useState(params['sin_actividad'] === 'si')"), 'Usuarios toma el filtro de su ruta');
});

test('Entradas filtra por autor, Propuestas muestra la espera, «Mi cuenta» pide lo propio a todos los roles y la ayuda de Entradas ya no manda a copiar la dirección (SC-2026-050, criterios 3 a 6)', async () => {
  const filters = await webModule<{
    entriesPath(filters: Record<string, string>, offset: number): string;
    moreFiltersSet(filters: Record<string, string>): boolean;
    NO_FILTERS: Record<string, string>;
  }>('core/entry-filters.js');
  const listPath = filters.entriesPath({ autor: ' jefa ' }, 0);
  assert.equal(new URLSearchParams(listPath.split('?')[1]).get('autor'), 'jefa');
  assert.equal(
    new URLSearchParams(filters.entriesPath({ autor: 'jefa', q: 'cobro' }, 0).split('?')[1]).get('autor'),
    'jefa',
    'con texto, el autor llega con SC-2026-054',
  );
  assert.equal(filters.moreFiltersSet({ ...filters.NO_FILTERS, autor: 'jefa' }), true, '«Más filtros» se abre con el autor');
  const nobody = await callApi('GET', filters.entriesPath({ autor: 'nadie-escribio-esto' }, 0));
  assert.equal(nobody.status, 200);
  assert.equal((nobody.body.data as { total: number }).total, 0, 'la API filtra por autor: nadie escribió nada');

  const proposals = await source('components/organisms/ProposalTable.js');
  assert.ok(proposals.includes("label: 'Espera'") && proposals.includes('row.dias_en_espera'), 'la columna de la espera');
  const account = await source('pages/AccountPage.js');
  assert.ok(account.includes("useApi(full ? '/me/propuestas' : null)") && account.includes("useApi(full ? '/me/devueltas' : null)"), 'para todos los roles');
  const entries = await source('pages/EntriesPage.js');
  assert.ok(!/cópiela|copie la dirección|copiar la dirección/.test(entries), 'la dirección del panel es fija desde SC-2026-043');
  assert.ok(entries.includes('id="entradas-autor"'), 'el campo del autor');
});

test('la fila de conocimiento no ofrece veredicto, el veredicto está en la entrada, y «Aceptar el grupo» se habilita recién con toda la muestra abierta (SC-2026-018)', async () => {
  type Row = {
    id: string;
    titulo: string;
    tipo: string;
    proyecto?: string;
    autor: string;
    estado?: string;
    creado: string;
    dias_en_espera: number;
    version: string;
  };
  type Group = { grupo: string; proyecto?: string; modulo?: string; autor: string; dia: string; total: number; muestra: Array<{ id: string; titulo: string }> };
  const { Button } = await webModule<{ Button: unknown }>('components/atoms/Button.js');
  const isButton = (label: string) => (node: VNode) => node.type === Button && JSON.stringify(node.props.children).includes(label);

  const { VerificationQueueTable } = await webModule<{ VerificationQueueTable(props: { rows: Row[] }): VNode }>(
    'components/organisms/VerificationQueueTable.js',
  );
  const row = {
    id: 'FIX-ERP-0001',
    titulo: 'Cobro duplicado',
    tipo: 'fix',
    proyecto: 'ERP',
    autor: 'dev2',
    estado: 'resuelto',
    creado: '2026-10-01',
    dias_en_espera: 61,
    version: 'v1',
  };
  const columns = VerificationQueueTable({ rows: [row] }).props.columns as Array<{ label: string; render(row: Row): unknown }>;
  assert.deepEqual(
    columns.map((column) => column.label),
    ['Entrada', 'Tipo', 'Proyecto', 'Módulo', 'Autor', 'Estado', 'En espera', 'Asignado'],
  );
  assert.ok(!columns.flatMap((column) => nodesOf(column.render(row))).some((node) => node.type === Button), 'la fila no tiene botones: se abre la entrada');
  assert.match(JSON.stringify(columns.find((column) => column.label === 'En espera')!.render(row)), /61 días/);

  const { CatalogGroups } = await webModule<{
    CatalogGroups(props: { groups: Group[]; seen: string[]; onOpen(id: string): void; onAccept(group: Group): void; preview?: unknown }): VNode;
  }>('components/organisms/CatalogGroups.js');
  const group = {
    grupo: 'ERP|MOD-ERP-CXC|dev1|2026-11-12#abc',
    proyecto: 'ERP',
    modulo: 'MOD-ERP-CXC',
    autor: 'dev1',
    dia: '2026-11-12',
    total: 120,
    muestra: [
      { id: 'OPC-ERP-CXC-UNA', titulo: 'Una' },
      { id: 'OPC-ERP-CXC-DOS', titulo: 'Dos' },
    ],
  };
  const rendered = (seen: string[], preview?: unknown) =>
    nodesOf(CatalogGroups({ groups: [group], seen, preview, onOpen: () => undefined, onAccept: () => undefined }));
  assert.equal(rendered(['OPC-ERP-CXC-UNA']).find(isButton('Aceptar el grupo'))?.props.disabled, true, 'falta abrir una de la muestra');
  assert.equal(rendered(['OPC-ERP-CXC-UNA', 'OPC-ERP-CXC-DOS']).find(isButton('Aceptar el grupo'))?.props.disabled, false);
  assert.equal(rendered([]).filter(isButton('Abrir')).length, 2);
  const { sampleLine } = await webModule<{ sampleLine(group: Group, opened: number, ready: boolean): string }>('components/organisms/CatalogGroups.js');
  assert.equal(sampleLine(group, 1, false), '120 entradas; muestra de 2, abiertas 1. Abra cada una antes de aceptar el grupo.', 'con su espacio');
  assert.equal(sampleLine(group, 2, true), '120 entradas; muestra de 2, abiertas 2.');
  const shown = rendered(['OPC-ERP-CXC-UNA'], { id: 'OPC-ERP-CXC-UNA', titulo: 'Una', tipo: 'opcion', cuerpo: '# Una\n\nLa pantalla.' });
  assert.ok(
    shown.some((node) => node.type === 'pre' && node.props.children === '# Una\n\nLa pantalla.'),
    'la abierta se lee ahí mismo',
  );

  const verification = await webModule<{
    sampleSeen(group: Group, seen: string[]): boolean;
    acceptBody(group: Group, seen: string[]): { grupo: string; vistas: string[] };
    awaitsVerdict(frontmatter: Record<string, unknown>, role: string): boolean;
    groupsPath(project: string): string;
  }>('core/verification.js');
  assert.deepEqual(
    verification.acceptBody(group, ['OPC-ERP-CXC-DOS', 'OTRA']),
    { grupo: group.grupo, vistas: ['OPC-ERP-CXC-DOS'] },
    'solo lo abierto de la muestra',
  );
  assert.equal(verification.sampleSeen(group, ['OPC-ERP-CXC-DOS']), false);
  assert.deepEqual(
    [
      verification.awaitsVerdict({ tipo: 'fix', verificacion: 'pendiente' }, 'revisor'),
      verification.awaitsVerdict({ tipo: 'fix', verificacion: 'pendiente' }, 'contribuidor'),
      verification.awaitsVerdict({ tipo: 'fix', verificacion: 'verificado' }, 'admin'),
      verification.awaitsVerdict({ tipo: 'usuario', verificacion: 'pendiente' }, 'admin'),
    ],
    [true, false, false, false],
  );
  // The verdict on the entry's page (SC-2026-019): three of them, each with a note of 20 characters or more.
  type BoxProps = {
    choice: string;
    note: string;
    busy?: boolean;
    error?: string;
    onChoice(choice: string): void;
    onNote(note: string): void;
    onSubmit(): void;
  };
  const { VerdictBox } = await webModule<{ VerdictBox(props: BoxProps): VNode }>('components/organisms/VerdictBox.js');
  const { Select } = await webModule<{ Select: unknown }>('components/atoms/Select.js');
  const box = (choice: string, note: string) =>
    nodesOf(VerdictBox({ choice, note, onChoice: () => undefined, onNote: () => undefined, onSubmit: () => undefined }));
  const select = box('', '').find((node) => node.type === Select);
  assert.ok(select);
  const choices = (select.props.options as Array<{ value: string }>).map((one) => one.value);
  assert.deepEqual(choices, ['', 'verificado', 'devuelta', 'no-verificable']);
  const send = (choice: string, note: string) => box(choice, note).find(isButton('Dar el veredicto'))?.props.disabled;
  assert.deepEqual(
    [
      send('', 'Una nota con bastante texto para pasar.'),
      send('devuelta', 'Corta'),
      send('devuelta', '   diecinueve letras   '),
      send('devuelta', 'Falta el commit que lo resuelve.'),
    ],
    [true, true, true, false],
    'sin veredicto, o con menos de 20 caracteres de nota, no se envía',
  );

  // What the panel sends to accept a group, the API takes; without the whole sample it answers INCOMPLETE_SAMPLE.
  const groups = (await callApi('GET', verification.groupsPath('ERP'))).body.data as { grupos: Group[] };
  assert.ok(Array.isArray(groups.grupos));
  const waiting = groups.grupos.find((one) => one.muestra.length > 0);
  if (waiting) {
    const refused = await callApi('POST', '/verification/groups/accept', verification.acceptBody(waiting, []));
    assert.equal(refused.status, 400, JSON.stringify(refused.body));
    assert.equal((refused.body as { error?: { code?: string } }).error?.code, 'INCOMPLETE_SAMPLE');
  }
});

type ProposalValues = {
  tipo: string;
  nuevo_titulo: string;
  destino_modulo: string;
  contenido_propuesto: string;
  operaciones: Operation[];
  reemplazada_por: string;
  restringida: boolean;
  cumplimiento: string[];
  motivo: string;
};
type ProposalTarget = { id: string; version: string; title: string; module?: string; body: string; frontmatter: Record<string, unknown> };
type Operation = Record<string, unknown> & { op: string };
interface ProposeModule {
  NO_PROPOSAL: ProposalValues;
  PROPOSABLE_KINDS: string[];
  allowedKinds(frontmatter: Record<string, unknown>, role: string, truncated?: boolean): string[];
  kindFor(suggestion: string | undefined, operations: Operation[]): string | undefined;
  proposalFromChange(kind: string, change: { operaciones: Operation[]; motivo: string }, body: string, frontmatter?: Record<string, unknown>): ProposalValues;
  isSensitiveNote(frontmatter: Record<string, unknown>): boolean;
  proposalStart(kind: string, frontmatter: Record<string, unknown>): ProposalValues;
  validateProposal(values: ProposalValues, target: ProposalTarget): Record<string, string>;
  proposalBody(values: ProposalValues, target: ProposalTarget): Record<string, unknown>;
}
interface SectionsModule {
  replaceSection(body: string, title: string, content: string): string;
  applySections(body: string, operations: Operation[]): string;
  sectionOperations(sections: Array<{ title: string; level: number; content: string }>, drafts: Record<string, string>): Operation[];
  editableSections(body: string): Array<{ title: string; level: number; content: string }>;
  projectCodeOf(frontmatter: Record<string, unknown>): string | undefined;
  linkedId(value: unknown): string | undefined;
}

/** A module of ERP by its code, created the first time a test asks for it. */
async function ensureModule(code: string, titulo: string): Promise<string> {
  const id = `MOD-ERP-${code}`;
  if (!(await fx.service.listModules(ADMIN, { project: 'ERP' })).some((module) => module.id === id)) {
    await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo, campos: { codigo_modulo: code } });
  }
  return id;
}

test('el panel reemplaza una sección como el servidor: la elige igual, conserva sus subsecciones y los bloques de código, y agrega la que falta', async () => {
  const entries = await webModule<SectionsModule>('core/entries.js');
  const id = await createFix();
  const fixBody = ((await callApi('GET', `/entries/${id}`)).body.data as EntryData).body;
  const bodies = [
    fixBody,
    '# Título\n\n## Contexto\n\nAntes.\n\n### Pruebas\n\nAnidada.\n\n## Pruebas\n\nLa de nivel dos.\n\n```\n## Pruebas\n```\n',
    '# Título\n\n## Solución\n\n\n\nCon líneas en blanco de más.\n\n```js\nconst a = 1;\n\n\nconst b = 2;\n```\n\n## Lecciones\n\n_Pendiente._\n',
    '# Sólo el título\n',
  ];
  const changes: Array<[string, string]> = [
    ['Problema', 'Otro problema.\n\n- con una lista'],
    ['Causa raíz', ''],
    ['pruebas', 'Reemplazada por el nombre sin mayúsculas.'],
    ['Solucion', 'Sin tilde también la encuentra.'],
    ['Lecciones', '```sql\nSELECT 1;\n```'],
    ['Sección nueva', 'Se agrega al final.'],
    ['Título', 'El título nunca es una sección.'],
  ];
  for (const body of bodies) {
    for (const [title, content] of changes)
      assert.equal(entries.replaceSection(body, title, content), replaceSection(body, title, content), `${title} en ${body.slice(0, 30)}`);
  }

  // Several sections at once, in the order the panel sends them: the server's result.
  const sections = entries.editableSections(fixBody);
  const operations = entries.sectionOperations(sections, {
    Problema: 'Nuevo problema.\n\n### Solución\n\nUn encabezado que agrega el texto.',
    Pruebas: 'Probado en QA.',
  });
  const expected = operations.reduce((body, operation) => replaceSection(body, String(operation['seccion']), String(operation['contenido'])), fixBody);
  assert.equal(entries.applySections(fixBody, operations), expected);
  assert.equal(entries.projectCodeOf({ proyecto: '[[PRY-ERP|ERP]]' }), 'ERP');
  assert.equal(entries.projectCodeOf({}), undefined);
});

test('qué se puede proponer sobre una entrada, y qué propuesta arma el panel con un cambio que el servidor pidió proponer', async () => {
  const proposals = await webModule<ProposeModule>('core/proposals.js');
  const { api } = await webModule<{ api: { patch(path: string, json: unknown): Promise<unknown> } }>('core/api.js');
  const { appStore } = await webModule<PanelStore>('core/state.js');
  const { ApiError } = await webModule<{ ApiError: new (...args: unknown[]) => Error & { suggestion?: string } }>('core/errors.js');

  const all = proposals.PROPOSABLE_KINDS;
  assert.deepEqual(proposals.allowedKinds({ tipo: 'usuario' }, 'revisor'), [], 'lo que administra el administrador');
  const without = (...kinds: string[]) => all.filter((kind) => !kinds.includes(kind));
  assert.ok(!all.includes('otro'), '«otro» ya no se propone (SC-2026-022)');
  assert.deepEqual(proposals.allowedKinds({ tipo: 'proyecto' }, 'admin'), without('mover', 'reactivar'));
  assert.deepEqual(proposals.allowedKinds({ tipo: 'fix', estado: 'archivado' }, 'revisor'), without('archivar', 'retirar'), 'lo retirado se reactiva');
  assert.deepEqual(proposals.allowedKinds({ tipo: 'fix', estado: 'obsoleto' }, 'revisor'), without('archivar', 'retirar'));
  assert.deepEqual(proposals.allowedKinds({ tipo: 'modulo' }, 'revisor'), without('mover', 'reactivar'));
  assert.deepEqual(proposals.allowedKinds({ tipo: 'fix' }, 'revisor', true), without('reemplazar_cuerpo', 'reactivar'), 'con el cuerpo cortado');
  assert.deepEqual(
    proposals.allowedKinds({ tipo: 'documento' }, 'revisor'),
    without('reactivar', 'cambiar_campos'),
    'los campos de un documento los edita el administrador',
  );
  assert.deepEqual(
    [{ confidencialidad: 'restringida' }, { datos_pago: true }, { confidencialidad: 'interna' }, {}].map(proposals.isSensitiveNote),
    [true, true, false, false],
    'donde todo cambio de campos se propone',
  );
  assert.deepEqual(
    [
      proposals.proposalStart('marcar_restringida', { confidencialidad: 'restringida', datos_pago: true }).restringida,
      proposals.proposalStart('marcar_restringida', { confidencialidad: 'restringida', datos_pago: true }).cumplimiento,
    ],
    [true, ['datos_pago']],
    'restringir empieza por lo que la entrada tiene',
  );

  // The suggestion reaches the panel: archiving by its field is refused, and the proposal is «archivar».
  const id = await createFix();
  const entry = (await callApi('GET', `/entries/${id}`)).body.data as EntryData;
  const change = { operaciones: [{ op: 'set_field', campo: 'estado', valor: 'archivado' }], motivo: 'Ya no aplica.' };
  const saved = globalThis.fetch;
  globalThis.fetch = (input, init) => saved(`${panel}${String(input)}`, init);
  appStore.set({ session: { token: adminToken, user: { user: 'jefa', role: 'admin' } } });
  try {
    const refused = await api.patch(`/entries/${id}`, { expected_version: entry.version, ...change }).then(
      () => undefined,
      (error: unknown) => error,
    );
    assert.ok(refused instanceof ApiError, String(refused));
    assert.equal(refused.suggestion, 'proponer_archivar');
    assert.equal(proposals.kindFor(refused.suggestion, change.operaciones), 'archivar');
  } finally {
    globalThis.fetch = saved;
    appStore.set({ session: null, signIn: null });
  }
  assert.deepEqual(proposals.proposalFromChange('archivar', change, entry.body), { ...proposals.NO_PROPOSAL, tipo: 'archivar', motivo: 'Ya no aplica.' });

  const sectionChange = { operaciones: [{ op: 'replace_section', seccion: 'Pruebas', contenido: 'Probado.' }], motivo: '' };
  assert.equal(proposals.kindFor('proponer', sectionChange.operaciones), 'reemplazar_cuerpo');
  assert.equal(
    proposals.proposalFromChange('reemplazar_cuerpo', sectionChange, entry.body).contenido_propuesto,
    replaceSection(entry.body, 'Pruebas', 'Probado.'),
  );
  const fieldChange = { operaciones: [{ op: 'set_field', campo: 'severidad', valor: 'alta' }], motivo: 'Afecta a todos los cobros.' };
  assert.equal(proposals.kindFor('proponer', fieldChange.operaciones), 'cambiar_campos');
  const fields = proposals.proposalFromChange('cambiar_campos', fieldChange, entry.body);
  assert.deepEqual([fields.operaciones, fields.motivo], [fieldChange.operaciones, 'Afecta a todos los cobros.'], 'lleva los cambios, que aprobarla aplica');
  assert.equal(proposals.kindFor('proponer_retirar', []), 'retirar');
  assert.equal(proposals.kindFor('proponer_reactivar', []), 'reactivar');
  assert.equal(
    proposals.proposalFromChange('mover', { operaciones: [{ op: 'set_field', campo: 'modulo', valor: '[[MOD-ERP-BAN]]' }], motivo: '' }, '').destino_modulo,
    'MOD-ERP-BAN',
  );
  assert.equal(proposals.kindFor('releer', []), undefined, 'otra sugerencia no es una propuesta');
  // Lowering the restriction from «Editar campos» opens the proposal to lift it, with what the person changed (SC-2026-041).
  assert.equal(proposals.kindFor('proponer_restringir', []), 'marcar_restringida');
  const lift = proposals.proposalFromChange(
    'marcar_restringida',
    {
      operaciones: [
        { op: 'set_field', campo: 'confidencialidad', valor: 'interna' },
        { op: 'set_field', campo: 'datos_pago', valor: false },
        { op: 'set_field', campo: 'toca_autenticacion', valor: true },
      ],
      motivo: 'Ya no lleva datos de pago.',
    },
    '',
    { confidencialidad: 'restringida', datos_pago: true, datos_personales: true },
  );
  assert.deepEqual(
    [lift.tipo, lift.restringida, lift.cumplimiento, lift.motivo],
    ['marcar_restringida', false, ['datos_personales', 'toca_autenticacion'], 'Ya no lleva datos de pago.'],
  );
  const raise = proposals.proposalFromChange(
    'marcar_restringida',
    { operaciones: [{ op: 'set_field', campo: 'confidencialidad', valor: 'restringida' }], motivo: '' },
    '',
    {},
  );
  assert.deepEqual([raise.restringida, raise.cumplimiento], [true, []]);
  assert.equal(
    proposals.proposalFromChange('cambiar_campos', { operaciones: [{ op: 'set_field', campo: 'confidencialidad', valor: 'interna' }], motivo: '' }, '', {
      confidencialidad: 'restringida',
    }).restringida,
    true,
    'otro tipo de propuesta no toma la restricción del cambio',
  );
});

test('lo que envía el panel para proponer cada cambio lo acepta la API, una persona queda como origen humano, y el cuerpo que calcula es el que queda al aprobarlo', async () => {
  const proposals = await webModule<ProposeModule>('core/proposals.js');
  const entries = await webModule<SectionsModule>('core/entries.js');
  const store = new UserStore(fx.config.configDir);
  await store.load();
  const other = await store.create({
    user: 'aprueba.admin',
    name: 'Otro Administrador',
    email: 'aprueba@test.local',
    role: 'admin',
    projects: ['*'],
    validDays: 30,
  });

  const id = await createFix();
  const read = async (entryId: string) => {
    const data = (await callApi('GET', `/entries/${entryId}`)).body.data as EntryData;
    return {
      data,
      target: {
        id: data.id,
        version: data.version,
        title: String(data.frontmatter['titulo']),
        module: entries.linkedId(data.frontmatter['modulo']),
        body: data.body,
        frontmatter: data.frontmatter,
      },
    };
  };
  const { target } = await read(id);
  const propose = async (values: ProposalValues, on = target) => {
    assert.deepEqual(proposals.validateProposal(values, on), {}, JSON.stringify(values));
    const made = await callApi('POST', '/proposals', proposals.proposalBody(values, on));
    assert.equal(made.status, 201, JSON.stringify(made.body));
    return made.body.data as { id: string; enlaces_entrantes?: string[]; sugerencia?: string };
  };

  const renamed = await propose({
    ...proposals.NO_PROPOSAL,
    tipo: 'renombrar',
    nuevo_titulo: 'Cobro duplicado al reintentar el pago',
    motivo: 'El título no decía qué se reintenta.',
  });
  const stored = (await callApi('GET', `/proposals/${renamed.id}`)).body.data as EntryData;
  assert.deepEqual([stored.frontmatter['nuevo_titulo'], stored.frontmatter['origen']], ['Cobro duplicado al reintentar el pago', 'humano']);
  await propose({ ...proposals.NO_PROPOSAL, tipo: 'archivar', motivo: 'Lo reemplaza un fix más completo.' });
  // Retiring it with the entry that replaces it, and restricting it (SC-2026-022).
  const newer = await createFix();
  assert.ok(proposals.validateProposal({ ...proposals.NO_PROPOSAL, tipo: 'retirar', reemplazada_por: id, motivo: 'A sí misma.' }, target)['reemplazada_por']);
  const retiring = await propose({ ...proposals.NO_PROPOSAL, tipo: 'retirar', reemplazada_por: newer, motivo: 'Lo reemplaza un fix más completo.' });
  assert.equal(((await callApi('GET', `/proposals/${retiring.id}`)).body.data as EntryData).frontmatter['reemplazo'], newer);
  assert.ok(
    proposals.validateProposal(
      { ...proposals.NO_PROPOSAL, tipo: 'marcar_restringida', restringida: false, cumplimiento: [], motivo: 'Igual que ahora.' },
      target,
    )['restringida'],
    'la propuesta tiene que cambiar algo',
  );
  await propose({ ...proposals.NO_PROPOSAL, tipo: 'marcar_restringida', restringida: true, cumplimiento: ['datos_pago'], motivo: 'Tiene números de tarjeta.' });
  assert.ok(
    proposals.validateProposal({ ...proposals.NO_PROPOSAL, tipo: 'cambiar_campos', motivo: 'Sin cambios.' }, target)['operaciones'],
    'sin cambios de campos no hay propuesta',
  );

  const short = { ...proposals.NO_PROPOSAL, tipo: 'archivar', motivo: 'Algo' };
  assert.ok(proposals.validateProposal(short, target)['motivo'], 'el panel lo marca antes de enviarlo');
  const refused = await callApi('POST', '/proposals', proposals.proposalBody(short, target));
  assert.equal(refused.status, 400);
  const problems = refused.body.error?.details as { problemas?: Array<{ campo: string }> } | undefined;
  assert.equal(problems?.problemas?.[0]?.campo, 'motivo', 'y la API, en el mismo campo');
  assert.ok(
    proposals.validateProposal({ ...proposals.NO_PROPOSAL, tipo: 'renombrar', nuevo_titulo: target.title, motivo: 'Sin cambios.' }, target)['nuevo_titulo'],
  );

  // Moving an option to another module of its project.
  await ensureModule('CXC', 'Cuentas por cobrar');
  const banks = await ensureModule('BAN', 'Bancos');
  const option = await fx.service.create(ADMIN, {
    project: 'ERP',
    tipo: 'opcion',
    titulo: `Conciliación de anticipos ${Date.now()}`,
    modulo: 'MOD-ERP-CXC',
    secciones: { 'Descripción funcional': 'Concilia los anticipos con el banco.' },
  });
  const onOption = (await read(option.id)).target;
  assert.equal(onOption.module, 'MOD-ERP-CXC');
  assert.ok(
    proposals.validateProposal({ ...proposals.NO_PROPOSAL, tipo: 'mover', destino_modulo: 'MOD-ERP-CXC', motivo: 'Mismo módulo.' }, onOption)['destino_modulo'],
  );
  await propose({ ...proposals.NO_PROPOSAL, tipo: 'mover', destino_modulo: banks, motivo: 'La conciliación es de Bancos.' }, onOption);

  // Deleting an entry another one links to: the server warns, and suggests archiving.
  const linking = await fx.service.create(ADMIN, {
    project: 'ERP',
    repositorio: 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git',
    tipo: 'fix',
    estado: 'resuelto',
    titulo: `Cobro triple ${Date.now()}`,
    afecta: ['MOD-ERP-CXC'],
    relacionados: [id],
    campos: { rama: 'master', commits: ['abc1234'] },
    allow_similar: OTHER_CASE,
  });
  const deleted = await propose({ ...proposals.NO_PROPOSAL, tipo: 'eliminar', motivo: 'Duplicado de otro fix.' });
  assert.deepEqual([deleted.enlaces_entrantes, deleted.sugerencia], [[linking.id], 'archivar_en_vez_de_eliminar']);

  // Replacing the body with the sections the server refused: approved by someone else, it is what the panel computed.
  const operations = entries.sectionOperations(entries.editableSections(target.body), {
    Problema: 'El cobro se registraba dos veces.\n\n```sql\nSELECT 1;\n```',
  });
  const values = proposals.proposalFromChange('reemplazar_cuerpo', { operaciones: operations, motivo: 'Agregar la consulta.' }, target.body);
  const replaced = await propose(values);
  const approved = await callAs(other, 'POST', `/proposals/${replaced.id}/review`, { decision: 'aprobar', comentario: 'De acuerdo.' });
  assert.equal(approved.status, 200, JSON.stringify(approved.body));
  assert.equal((await read(id)).data.body, values.contenido_propuesto);
});

test('los formularios de propuesta y la página de la propuesta no mandan a Obsidian; los avisos de propuesta pendiente y el buscador del reemplazo (SC-2026-022)', async () => {
  for (const file of [
    'components/organisms/ProposeForm.js',
    'components/organisms/ProposalDetails.js',
    'components/organisms/OutdatedProposal.js',
    'components/organisms/ReplacementPicker.js',
    'components/molecules/FieldChanges.js',
    'pages/ProposalDetailPage.js',
    'core/proposals.js',
  ]) {
    assert.ok(!(await source(file)).includes('Obsidian'), file);
  }

  const { PendingProposals } = await webModule<{ PendingProposals(props: { ids: string[] }): VNode | null }>('components/organisms/PendingProposals.js');
  assert.equal(PendingProposals({ ids: [] }), null, 'sin propuestas, nada');
  const one = PendingProposals({ ids: ['PRP-ERP-20261204-AAAA'] });
  assert.match(shownText(one), /una propuesta pendiente/);
  assert.ok(
    nodesOf(one).some((node) => node.props['to'] === '/propuestas/PRP-ERP-20261204-AAAA'),
    'con su enlace',
  );

  const { pendingProposalMark } = await webModule<{ pendingProposalMark(id: string | undefined): VNode | null }>(
    'components/organisms/VerificationQueueTable.js',
  );
  assert.equal(pendingProposalMark(undefined), null);
  assert.ok(nodesOf(pendingProposalMark('PRP-ERP-20261204-BBBB')).some((node) => node.props['to'] === '/propuestas/PRP-ERP-20261204-BBBB'));

  const { ReplacementPicker } = await webModule<{ ReplacementPicker(props: Record<string, unknown>): VNode }>('components/organisms/ReplacementPicker.js');
  const hit = (id: string, estado = 'vigente') => ({ id, titulo: `Entrada ${id}`, tipo: 'fix', estado, version: 'v', score: 1, fragmento: '' });
  const picker = (selected: string) =>
    shownText(
      ReplacementPicker({
        id: 'reemplazo',
        query: 'cobro',
        results: [hit('FIX-ERP-1'), hit('FIX-ERP-2'), hit('FIX-ERP-3', 'obsoleto')],
        selected,
        exclude: 'FIX-ERP-1',
        busy: false,
        onQuery: () => undefined,
        onSearch: () => undefined,
        onPick: () => undefined,
      }),
    );
  const offered = picker('');
  assert.ok(offered.includes('FIX-ERP-2') && !offered.includes('FIX-ERP-1 ·') && !offered.includes('FIX-ERP-3'), 'ni la que se retira ni una retirada');
  assert.match(offered, /Ninguna entrada la reemplaza todavía/);

  const proposals = await webModule<{ operationRows(operations: Operation[], current?: Record<string, unknown>): Array<Record<string, string>> }>(
    'core/proposals.js',
  );
  assert.deepEqual(
    proposals.operationRows(
      [
        { op: 'set_field', campo: 'severidad', valor: 'alta' },
        { op: 'add_relation', campo: 'relacionados', destino_id: 'FIX-ERP-2' },
      ],
      { severidad: 'baja', relacionados: ['[[FIX-ERP-9 Otro|Otro]]'] },
    ),
    [
      { field: 'Severidad', before: 'baja', after: 'alta' },
      { field: 'Relacionados', before: 'FIX-ERP-9', after: 'agregar FIX-ERP-2' },
    ],
    'cada cambio con el valor de ahora al lado',
  );
});

type NewEntryValues = {
  proyecto: string;
  tipo: string;
  titulo: string;
  modulo: string;
  opcion: string;
  estado: string;
  afecta: string;
  relacionados: string;
  campos: Record<string, unknown>;
  secciones: Record<string, string>;
  allow_similar: boolean;
  parecida?: string;
  distinta_porque?: string;
};
interface NewEntryModule {
  STATES: Record<string, string[]>;
  entryTypes(creatable: string[]): string[];
  typeNeeds(type: string): { modulo: string; estado?: string; afecta: boolean; opcion: boolean };
  entryValues(proyecto: string, tipo: string, modulo?: string): NewEntryValues;
  withType(values: NewEntryValues, tipo: string): NewEntryValues;
  validateNewEntry(values: NewEntryValues, context: { types: string[]; sections: string[]; maxBodyBytes?: number }): Record<string, string>;
  toNewEntry(values: NewEntryValues, sections: string[]): Record<string, unknown> & { project: string };
  toNewEntryProposal(values: NewEntryValues, sections: string[], motivo: string): Record<string, unknown> & { nueva_entrada: Record<string, unknown> };
  formFieldOf(path: string): string;
}
type PanelConfigData = { tipos_creables: string[]; secciones: Record<string, string[]>; limites: { maxBodyBytes: number } };

test('lo que envía el panel para crear cada tipo de entrada lo acepta la API, con el estado que elige la persona', async () => {
  const entries = await webModule<NewEntryModule>('core/new-entry.js');
  const config = (await callApi('GET', '/config')).body.data as PanelConfigData;
  const types = entries.entryTypes(config.tipos_creables);
  await ensureModule('CXC', 'Cuentas por cobrar');
  const create = async (values: NewEntryValues) => {
    const sections = config.secciones[values.tipo] ?? [];
    assert.deepEqual(entries.validateNewEntry(values, { types, sections, maxBodyBytes: config.limites.maxBodyBytes }), {}, JSON.stringify(values));
    const made = await callApi('POST', '/entries', entries.toNewEntry(values, sections));
    assert.equal(made.status, 201, JSON.stringify(made.body));
    const id = (made.body.data as { id: string }).id;
    return (await callApi('GET', `/entries/${id}`)).body.data as EntryData;
  };
  const stamp = Date.now();

  const fixValues = {
    ...entries.entryValues('ERP', 'fix', 'MOD-ERP-CXC'),
    titulo: `Nota de crédito sin impuesto ${stamp}`,
    estado: 'reportado',
    ...OTHER_PANEL_CASE,
  };
  fixValues.campos = { ...fixValues.campos, severidad: 'alta', commits: 'a1b2c3d\n' };
  fixValues.secciones = { Problema: 'La nota de crédito sale sin el IVA.', Lecciones: '  ' };
  const fix = await create(fixValues);
  assert.deepEqual(
    [fix.id.slice(0, 8), fix.frontmatter['estado_cambio'], fix.frontmatter['severidad'], fix.frontmatter['commits'], fix.frontmatter['origen']],
    ['FIX-ERP-', 'reportado', 'alta', ['a1b2c3d'], 'humano'],
  );
  assert.ok(
    (fix.frontmatter['afecta'] as string[]).some((link) => link.includes('MOD-ERP-CXC')),
    'el módulo elegido queda en afecta',
  );
  assert.ok(fix.body.includes('La nota de crédito sale sin el IVA.'));

  assert.equal(entries.entryValues('ERP', 'decision').estado, '', 'ningún estado viene elegido: lo dice quien registra');
  const decision = await create({
    ...entries.entryValues('ERP', 'decision'),
    titulo: `Cobrar por lotes nocturnos ${stamp}`,
    estado: 'aceptada',
    ...OTHER_PANEL_CASE,
  });
  assert.equal(decision.frontmatter['estado_decision'], 'aceptada');

  // A change declared resolved carries its evidence: the panel asks for it before sending, and the note keeps it.
  const resolvedValues = {
    ...entries.entryValues('ERP', 'funcionalidad', 'MOD-ERP-CXC'),
    titulo: `Cobro por lotes con tarjeta ${stamp}`,
    estado: 'resuelto',
    ...OTHER_PANEL_CASE,
  };
  const sections = config.secciones['funcionalidad'] ?? [];
  assert.deepEqual(Object.keys(entries.validateNewEntry(resolvedValues, { types, sections })).sort(), ['commits', 'rama', 'repositorio']);
  resolvedValues.campos = {
    ...resolvedValues.campos,
    repositorio: 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git',
    rama: 'feature/lotes x',
  };
  assert.deepEqual(Object.keys(entries.validateNewEntry(resolvedValues, { types, sections })).sort(), ['commits', 'rama'], 'la rama va sin espacios');
  const unchecked = entries.toNewEntry({ ...resolvedValues, estado: 'en-analisis' }, sections)['campos'] as Record<string, unknown>;
  assert.deepEqual([resolvedValues.campos['commits_en_rama'], 'commits_en_rama' in unchecked], [false, false], 'una casilla sin marcar no se envía');
  resolvedValues.campos = { ...resolvedValues.campos, rama: 'feature/lotes', commits: 'a1b2c3d\nb2c3d4e', commits_en_rama: true };
  const resolved = await create(resolvedValues);
  assert.deepEqual(
    ['repositorio', 'rama', 'commits', 'commits_en_rama', 'estado_cambio'].map((name) => resolved.frontmatter[name]),
    ['https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git', 'feature/lotes', ['a1b2c3d', 'b2c3d4e'], true, 'resuelto'],
  );
  const knowledge = await create({ ...entries.entryValues('ERP', 'conocimiento'), titulo: `El banco corta a las 18 horas ${stamp}`, ...OTHER_PANEL_CASE });
  assert.deepEqual([knowledge.id.slice(0, 4), knowledge.frontmatter['subtipo'], knowledge.frontmatter['confidencialidad']], ['CON-', 'hallazgo', 'interna']);
  const architecture = await create({ ...entries.entryValues('ERP', 'arquitectura'), titulo: `Cola de cobros ${stamp}`, ...OTHER_PANEL_CASE });
  assert.equal(architecture.id.slice(0, 8), 'ARQ-ERP-');
  const option = await create({ ...entries.entryValues('ERP', 'opcion', 'MOD-ERP-CXC'), titulo: `Cobro por lotes ${stamp}`, ...OTHER_PANEL_CASE });
  assert.equal(option.id.slice(0, 12), 'OPC-ERP-CXC-');
  const added = await create({
    ...entries.entryValues('ERP', 'opcion-nueva'),
    titulo: `Opción de cobro por lotes ${stamp}`,
    opcion: option.id,
    afecta: option.id,
    ...OTHER_PANEL_CASE,
  });
  assert.equal(added.frontmatter['modulo'], option.frontmatter['modulo'], 'la opción nueva toma el módulo de la opción');
  assert.deepEqual(entries.toNewEntry(entries.entryValues('ERP', 'conocimiento'), []).estado, undefined, 'sin estado donde el tipo no lo tiene');

  const withState = await callApi('POST', '/entries', { project: 'ERP', tipo: 'conocimiento', titulo: `Con estado ${stamp}`, estado: 'resuelto' });
  assert.equal(withState.status, 400, 'la API rechaza un estado en un tipo que no lo tiene');
});

test('una entrada nueva que el servidor rechaza: el panel la marca antes o en su campo, y una sensible se propone y se muestra igual', async () => {
  const entries = await webModule<NewEntryModule>('core/new-entry.js');
  const { ApiError, fieldErrors } = await webModule<ErrorsModule>('core/errors.js');
  const { explainNewEntry } = await webModule<{
    explainNewEntry(error: unknown, failure: { error: unknown; fields: Record<string, string>; similar: unknown[] }): { fields: Record<string, string> };
  }>('pages/EntryCreatePage.js');
  const { proposedEntry } = await webModule<ProposalsModule>('core/proposals.js');
  const config = (await callApi('GET', '/config')).body.data as PanelConfigData;
  const types = entries.entryTypes(config.tipos_creables);
  const check = (values: NewEntryValues) => entries.validateNewEntry(values, { types, sections: config.secciones[values.tipo] ?? [] });

  // A fix without what it affects: the panel marks it; the vault refuses it, and the problem goes to the same field.
  const orphan = { ...entries.entryValues('ERP', 'fix'), titulo: 'Factura sin impuesto en notas', estado: 'reportado' };
  assert.ok(check(orphan)['afecta']);
  assert.ok(check({ ...orphan, estado: '' })['estado'], 'sin estado elegido, el panel lo pide');
  const refused = await callApi('POST', '/entries', entries.toNewEntry(orphan, []));
  assert.equal(refused.status, 422, JSON.stringify(refused.body));
  const error = new ApiError(422, 'VALIDATION_FAILED', 'No cumple', refused.body.error?.details);
  assert.ok(explainNewEntry(error, { error: {}, fields: fieldErrors(error), similar: [] }).fields['afecta']);

  assert.ok(check({ ...entries.entryValues('ERP', 'fix'), titulo: 'Cort' })['titulo']);
  assert.ok(check({ ...entries.entryValues('ERP', 'opcion'), titulo: 'Opción sin módulo' })['modulo']);
  assert.ok(check({ ...entries.entryValues('ERP', 'opcion-nueva'), titulo: 'Opción nueva mal', opcion: 'MOD-ERP-CXC', afecta: 'MOD-ERP-CXC' })['opcion']);
  assert.ok(check({ ...entries.entryValues('ERP', 'decision'), titulo: 'Decisión sin estado', estado: '' })['estado']);
  assert.ok(check({ ...entries.entryValues('ERP', 'conocimiento'), titulo: 'Relación mal escrita', relacionados: 'no es un id' })['relacionados']);
  assert.deepEqual(
    entries.withType({ ...entries.entryValues('ERP', 'fix'), titulo: 'Se conserva', estado: 'resuelto' }, 'decision').estado,
    '',
    'el estado se elige otra vez',
  );
  assert.equal(entries.withType({ ...entries.entryValues('ERP', 'fix'), titulo: 'Se conserva' }, 'decision').titulo, 'Se conserva');
  assert.deepEqual(['campos.severidad', 'afecta.0', 'estado_cambio', 'titulo'].map(entries.formFieldOf), ['severidad', 'afecta', 'estado', 'titulo']);

  // A restricted entry is not published: the panel offers to propose it, with the same entry.
  const secret = { ...entries.entryValues('ERP', 'conocimiento'), titulo: `Accesos a la base de QA ${Date.now()}`, ...OTHER_PANEL_CASE };
  secret.campos = { ...secret.campos, confidencialidad: 'restringida' };
  secret.secciones = { Descripción: 'Se piden a infraestructura por ticket.' };
  const sections = config.secciones['conocimiento'] ?? [];
  const sensitive = await callApi('POST', '/entries', entries.toNewEntry(secret, sections));
  assert.equal(sensitive.status, 422);
  assert.equal((sensitive.body.error as { code?: string; sugerencia?: string } | undefined)?.sugerencia, 'proponer_crear');
  const body = entries.toNewEntryProposal(secret, sections, '  Solo para el equipo de infraestructura.  ');
  const made = await callApi('POST', '/proposals', body);
  assert.equal(made.status, 201, JSON.stringify(made.body));
  const proposal = (await callApi('GET', `/proposals/${(made.body.data as { id: string }).id}`)).body.data as EntryData;
  assert.deepEqual(proposedEntry(proposal.body), body.nueva_entrada, 'la propuesta muestra la entrada que armó el panel');
  assert.equal(proposal.frontmatter['origen'], 'humano');
});

test('la página de una entrada nueva está antes que la de una entrada, también para un revisor, y el panel ofrece los tipos y estados del servidor', async () => {
  const entries = await webModule<NewEntryModule>('core/new-entry.js');
  const { resolveRoute } = await webModule<{
    resolveRoute(path: string, role: string): { page: { name: string }; params: Record<string, string> } | undefined;
  }>('routes.js');
  const created = resolveRoute('/entradas/nueva?proyecto=ERP&tipo=fix', 'revisor');
  assert.deepEqual([created?.page.name, created?.params['proyecto'], created?.params['tipo']], ['EntryCreatePage', 'ERP', 'fix']);
  assert.equal(resolveRoute('/entradas/MOD-ERP-CXC', 'revisor')?.page.name, 'EntryDetailPage');

  const config = (await callApi('GET', '/config')).body.data as PanelConfigData;
  const types = entries.entryTypes(config.tipos_creables);
  assert.deepEqual(
    types,
    AGENT_CREATABLE_TYPES.filter((type) => type !== 'modulo'),
    'todo lo creable menos los módulos, que tienen su página',
  );
  for (const type of types) assert.equal(entries.typeNeeds(type).estado, STATE_FIELD[type as keyof typeof STATE_FIELD], type);
  assert.deepEqual(
    entries.STATES,
    { estado_cambio: [...CHANGE_STATES], estado_decision: [...DECISION_STATES] },
    'los estados que ofrece son los que el servidor acepta',
  );
});

test('con contraseña: el ingreso no manda token, la sesión kbp_ con contraseña temporal solo va a Mi cuenta, un 401 por la contraseña no la cierra y «Salir» la cierra en el servidor', async () => {
  const { api } = await webModule<{ api: { get(path: string): Promise<unknown> } }>('core/api.js');
  const { appStore } = await webModule<PanelStore>('core/state.js');
  const { isPasswordSession } = await webModule<{ isPasswordSession(session: { token: string } | null): boolean }>('core/session.js');
  const session = await webModule<{
    signInMode(): Promise<string>;
    signInWithPassword(usuario: string, contrasena: string, codigo?: string): Promise<{ user: string }>;
    changePassword(actual: string, nueva: string): Promise<void>;
    confirmSecondFactor(codigo: string): Promise<string[]>;
    signOut(): void;
  }>('hooks/useSession.js');
  const { resolveRoute, navFor } = await webModule<{
    resolveRoute(path: string, role: string): { page: unknown } | undefined;
    navFor(role: string): Array<{ path: string }>;
  }>('routes.js');
  const { AccountPage } = await webModule<{ AccountPage: unknown }>('pages/AccountPage.js');
  const jefa = { user: 'jefa', name: 'Jefa', role: 'admin' };
  const replies: Record<string, () => Response> = {
    'GET /api/admin/session': () => Response.json({ ok: true, data: { modo: 'contrasena' } }),
    'POST /api/admin/session': () =>
      Response.json({ ok: true, data: { token: 'kbp_temporal', debe_cambiar: true, configurar_segundo_factor: false, usuario: jefa } }, { status: 201 }),
    'GET /api/admin/users': () =>
      Response.json({ ok: false, error: { code: 'PASSWORD_CHANGE_REQUIRED', message: 'Cambie la contraseña temporal antes de seguir' } }, { status: 403 }),
    'PUT /api/admin/me/contrasena': () =>
      Response.json({ ok: false, error: { code: 'INVALID_CREDENTIALS', message: 'La contraseña actual no es correcta' } }, { status: 401 }),
    'DELETE /api/admin/session': () => Response.json({ ok: true, data: { cerrada: true } }),
  };
  const sent: Array<{ call: string; authorization: string | null; body: unknown }> = [];
  const saved = { fetch: globalThis.fetch };
  globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
    const call = `${init?.method ?? 'GET'} ${String(input)}`;
    sent.push({ call, authorization: new Headers(init?.headers).get('authorization'), body: init?.body ? JSON.parse(String(init.body)) : undefined });
    const reply = replies[call];
    if (!reply) throw new TypeError('sin servidor');
    return reply();
  };
  const router = await webModule<RouterModule>('core/router.js');
  const browser = installBrowser();
  router.startFromHistory();
  try {
    assert.equal(await session.signInMode(), 'contrasena');
    assert.equal(sent.at(-1)?.authorization, null, 'preguntar cómo se entra no manda token');

    assert.equal((await session.signInWithPassword('jefa', 'una frase larga')).user, 'jefa');
    assert.deepEqual(sent.at(-1), { call: 'POST /api/admin/session', authorization: null, body: { usuario: 'jefa', contrasena: 'una frase larga' } });
    assert.deepEqual(appStore.get().session, { token: 'kbp_temporal', user: jefa, mustChange: true, mustEnroll: false });
    assert.equal(isPasswordSession(appStore.get().session as { token: string }), true);
    assert.equal(isPasswordSession({ token: 'kb_personal' }), false);

    appStore.set({ session: { token: 'kbp_temporal', user: jefa } });
    await assert.rejects(api.get('/users'), { code: 'PASSWORD_CHANGE_REQUIRED' });
    assert.equal(router.currentPath(), '/cuenta', 'el servidor pide cambiarla: va a Mi cuenta');
    assert.equal(browser.steps(), 1, 'en lugar del paso en pantalla: Atrás no vuelve a lo que la pidió');
    assert.equal((appStore.get().session as { mustChange?: boolean }).mustChange, true);

    await assert.rejects(session.changePassword('equivocada', 'una frase nueva'), {
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'La contraseña actual no es correcta',
    });
    assert.notEqual(appStore.get().session, null, 'un 401 por la contraseña enviada no cierra la sesión');
    replies['PUT /api/admin/me/contrasena'] = () =>
      Response.json({ ok: true, data: { token: 'kbp_propia', debe_cambiar: false, configurar_segundo_factor: true, usuario: jefa } });
    await session.changePassword('una frase larga', 'una frase nueva');
    assert.deepEqual(
      appStore.get().session,
      { token: 'kbp_propia', user: jefa, mustChange: false, mustEnroll: true },
      'el panel sigue con la sesión nueva, que solo configura el segundo factor',
    );
    replies['GET /api/admin/proposals'] = () =>
      Response.json({ ok: false, error: { code: 'SECOND_FACTOR_REQUIRED', message: 'Configure el segundo factor antes de seguir' } }, { status: 403 });
    appStore.set({ session: { token: 'kbp_propia', user: jefa } });
    router.navigate('/propuestas');
    await assert.rejects(api.get('/proposals'), { code: 'SECOND_FACTOR_REQUIRED' });
    assert.equal(router.currentPath(), '/cuenta', 'sin el factor que su rol exige: a Mi cuenta');
    assert.equal(browser.steps(), 2, 'también en lugar del paso en pantalla');
    assert.equal((appStore.get().session as { mustEnroll?: boolean }).mustEnroll, true);
    replies['POST /api/admin/me/segundo-factor/confirmar'] = () =>
      Response.json({
        ok: true,
        data: { token: 'kbp_completa', debe_cambiar: false, configurar_segundo_factor: false, usuario: jefa, codigos_respaldo: ['abcd-efgh'] },
      });
    assert.deepEqual(await session.confirmSecondFactor('123456'), ['abcd-efgh']);
    assert.deepEqual(appStore.get().session, { token: 'kbp_completa', user: jefa, mustChange: false, mustEnroll: false });
    replies['POST /api/admin/session'] = () =>
      Response.json({ ok: false, error: { code: 'TOTP_REQUIRED', message: 'Escriba el código de su aplicación de autenticación' } }, { status: 401 });
    await assert.rejects(session.signInWithPassword('jefa', 'una frase larga'), { status: 401, code: 'TOTP_REQUIRED' });
    assert.equal((appStore.get().session as { token: string }).token, 'kbp_completa', 'pedir el código no toca la sesión que hay');
    replies['POST /api/admin/session'] = () =>
      Response.json({ ok: true, data: { token: 'kbp_propia', debe_cambiar: false, configurar_segundo_factor: false, usuario: jefa } }, { status: 201 });
    await session.signInWithPassword('jefa', 'una frase larga', '654321');
    assert.deepEqual(sent.at(-1)?.body, { usuario: 'jefa', contrasena: 'una frase larga', codigo: '654321' }, 'con el código, va en el mismo pedido');

    session.signOut();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.deepEqual(sent.at(-1), { call: 'DELETE /api/admin/session', authorization: 'Bearer kbp_propia', body: undefined });
    assert.equal(appStore.get().session, null);

    delete replies['GET /api/admin/session'];
    assert.equal(await session.signInMode(), 'token', 'un servidor que no responde: el token, como siempre');
    assert.equal(resolveRoute('/cuenta', 'revisor')?.page, AccountPage);
    assert.equal(resolveRoute('/cuenta', 'lector')?.page, AccountPage, 'cada uno descarga su kit desde su cuenta (SC-2026-033)');
    assert.equal(resolveRoute('/entradas', 'lector'), undefined, 'y nada más');
    assert.ok(!navFor('admin').some((item) => item.path === '/cuenta'), 'Mi cuenta se abre desde el pie del menú, no desde la navegación');
  } finally {
    globalThis.fetch = saved.fetch;
    browser.restore();
    appStore.set({ session: null, signIn: null });
  }
});

interface GraphRowLike {
  proyecto: string;
  repo: string;
  rama: string;
  estado: string;
  grafo?: object;
}
interface RepoValues {
  repositorio: string;
  configurado: boolean;
  activo: boolean;
  rama: string;
  rama_efectiva: string | null;
  perfil: string;
  excluir: string;
}
interface GraphsModule {
  REFRESH_MS: number;
  PROCESS_STATES: Record<string, { label: string; tone: string }>;
  processState(state: string): { label: string; tone: string };
  shouldRefreshProcess(process?: { estado: string }): boolean;
  EMPTY_CREDENTIAL: Record<'alcance' | 'usuario' | 'token' | 'nota' | 'vence_en', string>;
  CREDENTIAL_STATES: Record<string, { label: string; tone: string }>;
  credentialState(state?: string): { label: string; tone: string };
  validateCredential(values: Record<string, string>, options?: { replacing?: boolean }): Record<string, string>;
  toCredentialBody(values: Record<string, string>): Record<string, string>;
  toCredentialChange(values: Record<string, string>): Record<string, string | null>;
  GRAPH_STATES: Record<string, { label: string; tone: string }>;
  graphState(state: string): { label: string; tone: string };
  shouldRefresh(overview?: { grafos: GraphRowLike[] }, builder?: { cola: unknown[]; en_curso?: Array<{ fase: string }> }): boolean;
  durationText(ms: number): string;
  runningText(work: { desde: string; fase: string; carril?: string; de_cero?: boolean; estimado_ms?: number }, now?: number, lastMs?: number): string;
  queueReason(reason: string): string;
  builderFrequency(settings: Record<string, unknown>): string;
  REVISION_LABELS: Record<string, string>;
  revisionValues(revision?: { modo: string; minutos?: number }): { modo: string; minutos: string };
  validateRevision(values: { modo: string; minutos: string }): string | undefined;
  toRevision(values: { modo: string; minutos: string }): { modo: string; minutos?: number };
  builderValues(settings: Record<string, unknown>): Record<string, string>;
  validateBuilder(values: Record<string, string>): Record<string, string>;
  toBuilderBody(values: Record<string, string>): Record<string, unknown>;
  ago(iso: string | undefined, now?: number): string;
  formatBytes(bytes: number | undefined): string;
  gitlabState(gitlab: { estado: string; en: string } | undefined, now?: number): { label: string; tone: string; detail: string };
  hasContracts(rows: GraphRowLike[], code: string): boolean;
  graphTiles(overview: unknown, builder: unknown, now?: number): Array<{ key: string; value: string; detail: string; to: string; tone: string }>;
  repoValues(repos: unknown[]): RepoValues[];
  validateRepos(rows: RepoValues[]): Record<number, Record<string, string>>;
  toProjectGraphs(rows: RepoValues[], contracts?: unknown, revision?: unknown): { repos: Record<string, unknown>; contratos?: unknown; revision?: unknown };
  toProjectContracts(repos: unknown[], contracts: unknown): { repos: Record<string, unknown>; contratos: unknown };
  ruleValues(rules: object): Record<string, string>;
  validateRules(values: Record<string, string>): Record<string, string>;
  toContractRules(values: Record<string, string>): Record<string, unknown>;
  sourcesNote(groups: string[]): string | undefined;
}

test('los grafos en el panel: cada estado con su palabra y su tono, cuándo se refresca solo, cuándo hay contratos y qué muestra Inicio', async () => {
  const graphs = await webModule<GraphsModule>('core/graphs.js');
  assert.deepEqual(Object.keys(graphs.GRAPH_STATES).sort(), [...SERVER_GRAPH_STATES].sort(), 'los mismos estados que el servidor');
  assert.deepEqual(
    SERVER_GRAPH_STATES.map((state) => [state, graphs.graphState(state).label, graphs.graphState(state).tone]),
    [
      ['construyendo', 'Construyendo', 'info'],
      ['en_cola', 'En cola', 'info'],
      ['fallido', 'Falló', 'danger'],
      ['sin_enviar', 'Sin enviar', 'warn'],
      ['construido', 'Al día', 'ok'],
    ],
  );
  assert.deepEqual(graphs.graphState('otro'), { label: 'otro', tone: 'neutral' });
  assert.equal(graphs.graphState('constructor').tone, 'neutral', 'una clave heredada no es un estado');

  const row = (estado: string, fields: Partial<GraphRowLike> = {}): GraphRowLike => ({
    proyecto: 'MV3',
    repo: 'gateway',
    rama: 'master',
    estado,
    grafo: {},
    ...fields,
  });
  assert.equal(graphs.REFRESH_MS, 15_000);
  assert.equal(graphs.shouldRefresh({ grafos: [row('construido'), row('en_cola')] }, { cola: [] }), true, 'algo en cola');
  assert.equal(graphs.shouldRefresh({ grafos: [row('construyendo')] }, undefined), true, 'algo construyéndose');
  assert.equal(graphs.shouldRefresh({ grafos: [row('construido'), row('fallido'), row('sin_enviar')] }, { cola: [] }), false, 'nada en curso: se detiene');
  assert.equal(graphs.shouldRefresh({ grafos: [] }, { cola: [{}] }), true, 'un pedido que el constructor todavía tiene');
  assert.equal(graphs.shouldRefresh(undefined, undefined), false);

  const two = [row('construido'), row('construido', { repo: 'financiero' }), row('construido', { repo: '_contratos' })];
  assert.equal(graphs.hasContracts(two, 'MV3'), true);
  assert.equal(
    graphs.hasContracts([row('construido'), row('construido', { rama: 'qa' }), row('construido', { repo: '_contratos' })], 'MV3'),
    false,
    'dos ramas de un repositorio',
  );
  assert.equal(graphs.hasContracts([row('construido'), row('sin_enviar', { repo: 'ventas', grafo: undefined })], 'MV3'), false, 'uno sin grafo');
  assert.equal(graphs.hasContracts(two, 'ERP'), false, 'de otro proyecto');

  const now = Date.parse('2026-11-25T12:00:00Z');
  const before = (minutes: number) => new Date(now - minutes * 60_000).toISOString();
  assert.deepEqual(
    [before(0.5), before(5), before(180), before(1500), before(4400), undefined].map((iso) => graphs.ago(iso, now)),
    ['hace un momento', 'hace 5 min', 'hace 3 h', 'hace 1 día', 'hace 3 días', 'nunca'],
  );
  assert.deepEqual([512, 1536, 5 * 1024 ** 3, undefined].map(graphs.formatBytes), ['512 B', '1,5 KB', '5 GB', '—']);
  assert.deepEqual(
    [undefined, { estado: 'ok', en: before(3) }, { estado: 'falla', en: before(3) }].map((gitlab) => graphs.gitlabState(gitlab, now).tone),
    ['neutral', 'ok', 'danger'],
  );
  assert.equal(graphs.gitlabState(undefined).label, 'Sin datos');

  const quiet = {
    resumen: {
      grafos: 11,
      mas_viejo: { proyecto: 'MV3', repo: 'gateway', rama: 'master', enviado_en: before(120) },
      construyendo: 0,
      en_cola: 0,
      fallidos: 0,
      sin_enviar: 0,
    },
  };
  const alive = { sin_latido: false, latido: before(2), minutos_sin_latido: 60, cola: [] };
  assert.deepEqual(
    graphs.graphTiles(quiet, alive, now).map((tile) => [tile.key, tile.value, tile.detail, tile.to]),
    [['grafos', '11', 'el más viejo, enviado hace 2 h', '/grafos']],
    'aunque todo esté al día',
  );
  const troubled = { resumen: { ...quiet.resumen, fallidos: 2, sin_enviar: 3 } };
  assert.deepEqual(
    graphs.graphTiles(troubled, { ...alive, sin_latido: true, latido: before(200) }, now).map((tile) => [tile.key, tile.to, tile.tone]),
    [
      ['grafos', '/grafos', 'neutral'],
      ['sin_enviar', '/salud', 'warn'],
      ['fallidos', '/grafos', 'danger'],
      ['sin_latido', '/grafos?pestana=constructor', 'danger'],
    ],
    'cada aviso, a su pantalla',
  );
  assert.equal(graphs.graphTiles({ resumen: { ...quiet.resumen, grafos: 0, mas_viejo: undefined } }, undefined, now)[0]!.detail, 'ninguno todavía');
});

test('lo que envía el panel para configurar los grafos y los contratos de un proyecto lo acepta la API, y rechaza lo mismo que el servidor', async () => {
  const graphs = await webModule<GraphsModule>('core/graphs.js');
  const erp = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
  type View = { proyectos: Record<string, { repos: unknown[]; contratos?: unknown }> };
  const read = async () => (await callApi('GET', '/graphs/config')).body.data as View;
  const rows = graphs.repoValues((await read()).proyectos['ERP']!.repos);
  assert.deepEqual(
    rows.map((one) => [one.repositorio, one.configurado, one.activo, one.rama, one.perfil]),
    [[erp, false, false, '', 'php']],
    'sin configurar: inactivo, con el perfil sugerido (ERP es PHP)',
  );
  assert.deepEqual(graphs.toProjectGraphs(rows, undefined), { repos: {} }, 'uno que quedó como vino sigue sin configurar');

  const edited = [{ ...rows[0]!, activo: true, rama: ' master ', excluir: 'vendor/\n\n  tmp/ ' }];
  assert.deepEqual(graphs.validateRepos(edited), {});
  const body = graphs.toProjectGraphs(edited, undefined);
  assert.deepEqual(body, { repos: { [erp]: { activo: true, rama: 'master', perfil: 'php', excluir: ['vendor/', 'tmp/'] } } });
  assert.equal((await callApi('PUT', '/graphs/config/proyectos/ERP', body)).status, 200);
  const saved = graphs.repoValues((await read()).proyectos['ERP']!.repos)[0]!;
  assert.deepEqual([saved.configurado, saved.activo, saved.rama, saved.excluir], [true, true, 'master', 'vendor/\ntmp/']);

  for (const branch of ['feature..x', 'con espacio', 'rama/', '/rama', 'a~b']) {
    assert.ok(graphs.validateRepos([{ ...saved, rama: branch }])[0]?.rama, `${branch}: el panel la marca`);
    const refused = await callApi('PUT', '/graphs/config/proyectos/ERP', { repos: { [erp]: { activo: true, rama: branch, perfil: 'personalizado' } } });
    assert.equal(refused.status, 400, `${branch}: el servidor también`);
  }
  assert.ok(graphs.validateRepos([{ ...saved, excluir: 'x'.repeat(301) }])[0]?.excluir);

  const values = { ...graphs.ruleValues({}) };
  assert.ok(
    Object.values(values).every((value) => value === ''),
    'sin reglas, todo toma el valor detectado',
  );
  Object.assign(values, {
    servicios: 'inventario = financiero',
    anclas: 'financiero = src/modules/routes.ts',
    gateway_ruta: '/v1/<servicio>/*',
    consumidores_extensiones: '.ts, .mjs',
    proxy_claves: '/api = gateway\n/files = archivo',
  });
  assert.deepEqual(graphs.validateRules(values), {});
  const rules = graphs.toContractRules(values);
  assert.deepEqual(rules, {
    servicios: { inventario: 'financiero' },
    consumidores: { extensiones: ['.ts', '.mjs'] },
    anclas: { financiero: 'src/modules/routes.ts' },
    gateway: { ruta: '/v1/<servicio>/*' },
    proxy: { claves: { '/api': 'gateway', '/files': 'archivo' } },
  });
  assert.deepEqual(graphs.ruleValues(rules), values, 'ida y vuelta');
  const preview = await callApi('POST', '/graphs/contracts/preview', { project: 'ERP', reglas: rules });
  assert.equal(preview.status, 200, JSON.stringify(preview.body));
  assert.deepEqual((preview.body.data as { fuentes_cambian: string[] }).fuentes_cambian, ['consumidores', 'gateway']);
  assert.match(graphs.sourcesNote(['consumidores', 'gateway']) ?? '', /el código que usa las variables, las rutas del gateway/);
  assert.equal(graphs.sourcesNote([]), undefined);

  const contracts = graphs.toProjectContracts((await read()).proyectos['ERP']!.repos, rules);
  assert.deepEqual(contracts.repos, body.repos, 'guardar las reglas conserva los repositorios');
  assert.equal((await callApi('PUT', '/graphs/config/proyectos/ERP', contracts)).status, 200);
  assert.deepEqual((await read()).proyectos['ERP']!.contratos, rules);
  const again = graphs.toProjectGraphs(graphs.repoValues((await read()).proyectos['ERP']!.repos), rules);
  assert.deepEqual(again.contratos, rules, 'y guardar los repositorios conserva las reglas');

  const wrong: Record<string, string> = {
    servicios: 'Inventario = financiero',
    anclas: 'financiero = ../fuera.ts',
    variables_archivo: 'variables.env',
    variables_patron: 'URL_MS_([A-Z]+)',
    gateway_ruta: '/api/*',
    consumidores_extensiones: 'ts',
    proxy_claves: 'api = gateway',
    gateway_repo: 'Gateway',
    proxy_archivo: '/proxy.conf.js',
  };
  for (const [field, text] of Object.entries(wrong)) {
    const one = { ...graphs.ruleValues({}), [field]: text };
    assert.ok(graphs.validateRules(one)[field], `${field}: el panel lo marca`);
    const sent = graphs.toContractRules(one);
    assert.equal((await callApi('POST', '/graphs/contracts/preview', { project: 'ERP', reglas: sent })).status, 400, `${field}: el servidor también`);
  }
  await callApi('PUT', '/graphs/config/proyectos/ERP', { repos: {} });
});

test('los defectos del panel de SC-2026-038: «Reintentar» en Contratos vuelve a pedir la vista previa, Inicio dice que no pudo leer los grafos y Entradas marca como ocupadas las filas del filtro anterior', async () => {
  // Contratos: the preview is asked by a piece of its own, and «Reintentar» sends the last request again.
  type PreviewState = { preview: unknown; failure: unknown; asking: boolean };
  const { createPreviewer, PREVIEW_PATH } = await webModule<{
    PREVIEW_PATH: string;
    createPreviewer(
      post: (path: string, body: unknown) => Promise<unknown>,
      onChange: (state: PreviewState) => void,
    ): { ask(request: unknown, delay: number): void; retry(): void; stop(): void };
  }>('core/graphs.js');
  const sent: Array<{ path: string; body: unknown; resolve(value: unknown): void; reject(error: unknown): void }> = [];
  const post = (path: string, body: unknown) => new Promise<unknown>((resolve, reject) => sent.push({ path, body, resolve, reject }));
  const states: PreviewState[] = [];
  const previewer = createPreviewer(post, (state) => states.push(state));
  const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
  const last = () => states.at(-1)!;

  const request = { project: 'MV3', reglas: { gateway: { ruta: '/v1/<servicio>/*' } } };
  previewer.ask(request, 0);
  await wait(15);
  assert.equal(PREVIEW_PATH, '/graphs/contracts/preview');
  assert.deepEqual(
    sent.map((one) => [one.path, one.body]),
    [[PREVIEW_PATH, request]],
  );
  assert.equal(last().asking, true);
  const failure = new Error('el constructor no responde');
  sent[0]!.reject(failure);
  await wait(15);
  assert.deepEqual(last(), { preview: undefined, failure, asking: false }, 'sin vista previa: solo queda el error');

  previewer.retry();
  assert.deepEqual(
    sent.map((one) => [one.path, one.body]),
    [
      [PREVIEW_PATH, request],
      [PREVIEW_PATH, request],
    ],
    '«Reintentar» manda de nuevo el mismo pedido; antes volvía a leer la configuración y la vista previa no llegaba nunca',
  );
  assert.equal(last().asking, true, 'mientras reintenta, la pestaña muestra que espera');
  sent[1]!.resolve({ fuentes_cambian: [] });
  await wait(15);
  assert.deepEqual(last(), { preview: { fuentes_cambian: [] }, failure: null, asking: false });

  // Two changes in a row: only the last one leaves, and a late answer to an earlier request is dropped.
  previewer.ask({ project: 'MV3', reglas: { servicios: { a: 'uno' } } }, 40);
  previewer.ask({ project: 'MV3', reglas: { servicios: { a: 'dos' } } }, 0);
  await wait(15);
  assert.equal(sent.length, 3, 'el primero no llegó a salir');
  assert.deepEqual(sent[2]!.body, { project: 'MV3', reglas: { servicios: { a: 'dos' } } });
  previewer.ask({ project: 'MV3' }, 0);
  await wait(15);
  sent[3]!.resolve({ fuentes_cambian: ['de-ahora'] });
  sent[2]!.resolve({ fuentes_cambian: ['de-antes'] });
  await wait(15);
  assert.deepEqual(last().preview, { fuentes_cambian: ['de-ahora'] }, 'cuenta la respuesta del último pedido');

  // Leaving the tab drops what had not left; a preview that fails later keeps the last good one on screen.
  previewer.ask({ project: 'MV3' }, 30);
  previewer.stop();
  await wait(60);
  assert.equal(sent.length, 4, 'lo que estaba por salir no sale');
  previewer.retry();
  sent[4]!.reject(failure);
  await wait(15);
  assert.deepEqual([last().preview, last().failure, last().asking], [{ fuentes_cambian: ['de-ahora'] }, failure, false]);

  const contractsPage = await source('pages/ProjectContractsTab.js');
  assert.equal(contractsPage.match(/onRetry=\$\{previewer\.retry\}/g)?.length, 2, 'los dos avisos de la vista previa la vuelven a pedir');
  assert.equal(contractsPage.match(/onRetry=\$\{config\.reload\}/g)?.length, 1, 'solo el aviso de la configuración la vuelve a leer');

  // Inicio: an error of the graphs or of the builder's state is said, with «Reintentar» for what failed.
  const { ErrorBanner } = await webModule<{ ErrorBanner: unknown }>('components/molecules/ErrorBanner.js');
  const { GraphTiles } = await webModule<{ GraphTiles: unknown }>('components/organisms/GraphTiles.js');
  const { DashboardGraphs } = await webModule<{ DashboardGraphs(props: Record<string, unknown>): unknown }>('components/organisms/DashboardGraphs.js');
  const reloaded: string[] = [];
  const answer = (name: string, fields: Record<string, unknown>) => ({
    data: undefined,
    error: null,
    loading: false,
    reload: () => reloaded.push(name),
    ...fields,
  });
  const down = { title: 'No se pudo conectar con el servidor', detail: 'Compruebe que esté en marcha.' };
  const overview = { resumen: { grafos: 2 }, grafos: [] };
  const state = { cola: [] };
  const shown = (graphs: Record<string, unknown>, builder: Record<string, unknown>) => {
    const nodes = nodesOf(DashboardGraphs({ graphs: answer('grafos', graphs), builder: answer('constructor', builder), now: 0 }));
    return { banners: nodes.filter((node) => node.type === ErrorBanner), tiles: nodes.filter((node) => node.type === GraphTiles) };
  };

  const noGraphs = shown({ error: down }, { data: state });
  assert.deepEqual([noGraphs.banners.length, noGraphs.tiles.length], [1, 0], 'antes las fichas desaparecían sin aviso');
  assert.equal(noGraphs.banners[0]!.props.title, down.title);
  assert.equal(noGraphs.banners[0]!.props.detail, 'No se pudieron leer los grafos de código. Compruebe que esté en marcha.');
  (noGraphs.banners[0]!.props.onRetry as () => void)();
  assert.deepEqual(reloaded, ['grafos'], 'reintenta lo que falló, no lo que respondió');

  const noBuilder = shown({ data: overview }, { error: { title: 'El servidor falló' } });
  assert.deepEqual([noBuilder.banners.length, noBuilder.tiles.length], [1, 1], 'las fichas quedan con lo que sí llegó');
  assert.equal(noBuilder.banners[0]!.props.detail, 'No se pudo leer el estado del constructor de grafos.');
  assert.deepEqual([noBuilder.tiles[0]!.props.overview, noBuilder.tiles[0]!.props.builder], [overview, undefined]);

  reloaded.length = 0;
  const nothing = shown({ error: down }, { error: down });
  assert.equal(nothing.banners.length, 1, 'un solo aviso cuando fallan los dos por lo mismo');
  (nothing.banners[0]!.props.onRetry as () => void)();
  assert.deepEqual(reloaded, ['grafos', 'constructor']);

  const well = shown({ data: overview }, { data: state });
  assert.deepEqual([well.banners.length, well.tiles.length], [0, 1]);
  assert.deepEqual([well.tiles[0]!.props.overview, well.tiles[0]!.props.builder], [overview, state]);
  assert.match(await source('pages/DashboardPage.js'), /<\$\{DashboardGraphs\} graphs=\$\{graphs\} builder=\$\{builder\}/);

  // Entradas: while another filter loads, the rows on screen are the previous filter's and say so.
  const { plural } = await webModule<{ plural(count: number, one: string, many: string): string }>('core/format.js');
  const { Spinner } = await webModule<{ Spinner: unknown }>('components/atoms/Spinner.js');
  const { Pagination } = await webModule<{ Pagination: unknown }>('components/molecules/Pagination.js');
  const { EntryTable } = await webModule<{ EntryTable: unknown }>('components/organisms/EntryTable.js');
  const { EntryResults, LOADING_ENTRIES } = await webModule<{
    LOADING_ENTRIES: string;
    EntryResults(props: Record<string, unknown>): VNode | null;
  }>('components/organisms/EntryResults.js');
  const entries = [{ id: 'FIX-ERP-0001', titulo: 'Cobro duplicado', tipo: 'fix', verificacion: 'pendiente' }];
  const props = { data: { total: 120, entries }, loading: false, searching: false, offset: 0, limit: 50, onPage: () => undefined };
  const count = (node: VNode) => nodesOf(node).find((one) => one.props['aria-live'] === 'polite')?.props.children;
  const part = (node: VNode, type: unknown) => nodesOf(node).find((one) => one.type === type);

  const quiet = EntryResults(props)!;
  assert.deepEqual([quiet.props['aria-busy'], count(quiet)], [undefined, plural(120, 'entrada', 'entradas')]);
  assert.equal(part(quiet, Pagination)?.props.busy, false);

  const busy = EntryResults({ ...props, loading: true })!;
  assert.match(String(busy.props.class), /(^| )group\/results( |$)/, 'las filas y el vacío se atenúan por el grupo de los resultados');
  assert.deepEqual(
    [busy.props['aria-busy'], count(busy)],
    ['true', LOADING_ENTRIES],
    'ocupada y lo anuncia: antes seguía mostrando el total del filtro anterior',
  );
  assert.match(LOADING_ENTRIES, /^Cargando/);
  assert.deepEqual(part(busy, EntryTable)?.props.entries, entries, 'las filas anteriores siguen a la vista, atenuadas');
  assert.equal(part(busy, Pagination)?.props.busy, true);
  // The table and the empty state dim inside the busy results (SC-2026-042: by the group of the results, not by a rule).
  const { DataTable } = await webModule<{ DataTable(props: Record<string, unknown>): VNode }>('components/organisms/DataTable.js');
  const frame = DataTable({ caption: 'Entradas', columns: [], rows: [{}], rowKey: () => 'a', empty: 'Nada' });
  assert.match(String(frame.props.class), /(^| )group-\[\[aria-busy=true\]\]\/results:opacity-60( |$)/);
  const { EmptyState } = await webModule<{ EmptyState(props: { title: string }): VNode }>('components/molecules/EmptyState.js');
  assert.match(String(EmptyState({ title: 'Nada' }).props.class), /(^| )group-\[\[aria-busy=true\]\]\/results:opacity-60( |$)/);

  const found = EntryResults({ ...props, searching: true, data: { total: 1, results: entries } })!;
  assert.equal(count(found), plural(1, 'resultado', 'resultados'));
  assert.equal(part(found, Pagination), undefined, 'una sola página no lleva paginación');
  // SC-2026-021: a search shows how far to lean on each row, and counts apart those with only most of the words.
  assert.deepEqual([part(found, EntryTable)?.props.confidence, part(quiet, EntryTable)?.props.confidence], [true, false]);
  const partial = EntryResults({ ...props, searching: true, data: { total: 1, results: [...entries, ...entries, ...entries] } })!;
  assert.equal(count(partial), '1 resultado con todas las palabras y 2 con la mayoría de ellas');
  const { resultsCount } = await webModule<{ resultsCount(total: number, shown: number, searching: boolean): string }>('components/organisms/EntryResults.js');
  assert.deepEqual(
    [resultsCount(0, 3, true), resultsCount(120, 50, true), resultsCount(120, 50, false)],
    ['Ningún resultado con todas las palabras; 3 con la mayoría de ellas', '120 resultados', '120 entradas'],
  );
  const table = (confidence: boolean) =>
    (EntryTable as (props: Record<string, unknown>) => VNode)({ entries: [{ ...entries[0], confianza: 'devuelta' }], confidence });
  const columns = (node: VNode) => (node.props.columns as Array<{ key: string; render: (row: unknown) => VNode }>).map((column) => column.key);
  assert.deepEqual(columns(table(true)), ['entrada', 'tipo', 'proyecto', 'estado', 'confianza', 'actualizado'], 'la confianza en lugar de la verificación');
  assert.ok(columns(table(false)).includes('verificacion'));
  const { ConfidenceBadge } = await webModule<{ ConfidenceBadge: unknown }>('components/molecules/ConfidenceBadge.js');
  const confidenceColumn = (table(true).props.columns as Array<{ key: string; render: (row: unknown) => VNode }>).find((column) => column.key === 'confianza')!;
  assert.equal(confidenceColumn.render({ confianza: 'devuelta' }).type, ConfidenceBadge);
  assert.equal(EntryResults({ ...props, data: undefined, loading: true })?.type, Spinner, 'la primera carga, sin filas, muestra la espera');
  assert.equal(EntryResults({ ...props, data: undefined }), null, 'tras un error no queda nada: el aviso lo pone la página');
  assert.match(await source('pages/EntriesPage.js'), /<\$\{EntryResults\}\s+data=\$\{list\.data\}\s+loading=\$\{list\.loading\}/);
});

test('Inicio dice de qué commit corre el servidor, y si su carpeta tenía archivos sin confirmar al arrancar (SC-2026-037)', async () => {
  type Code = { kb_mcp: string; carpeta: string; commit?: string; rama?: string; commits?: number; sin_confirmar?: number; problema?: string };
  const { codeSummary } = await webModule<{ codeSummary(code: Code | undefined): string }>('core/format.js');
  const clean: Code = {
    kb_mcp: '0.1.0',
    carpeta: 'C:\\kb\\kb-mcp',
    commit: 'aac219c2f0e4d5b6a7c8d9e0f1a2b3c4d5e6f7a8',
    rama: 'main',
    commits: 184,
    sin_confirmar: 0,
  };
  assert.equal(codeSummary(clean), 'kb-mcp 0.1.0, commit aac219c (rama main)');
  assert.equal(
    codeSummary({ ...clean, sin_confirmar: 3 }),
    'kb-mcp 0.1.0, commit aac219c (rama main); 3 archivos sin confirmar: lo que corre no es exactamente ese commit',
  );
  assert.match(codeSummary({ ...clean, sin_confirmar: 1 }), /; 1 archivo sin confirmar: /);
  assert.equal(codeSummary({ ...clean, rama: '' }), 'kb-mcp 0.1.0, commit aac219c (sin rama)', 'un clon dejado en un commit conocido');
  assert.equal(
    codeSummary({ kb_mcp: '0.1.0', carpeta: 'C:\\kb\\kb-mcp', problema: 'no es la carpeta de un repositorio git' }),
    'kb-mcp 0.1.0, sin commit que mostrar (no es la carpeta de un repositorio git)',
  );
  assert.equal(codeSummary(undefined), '—', 'un servidor anterior no lo dice');

  // The report of the server carries it as the panel reads it: this server, started by the test, was not told.
  const report = (await callApi('GET', '/status')).body.data as { codigo?: Code; served_commit: string };
  assert.equal(report.codigo, undefined);
  // Inicio says it in the line of the server at its foot (SC-2026-042, D3).
  assert.match(await source('components/molecules/ServerLine.js'), /const code = codeSummary\(report\.codigo\)/);
});

test('en Grafos el revisor solo lee: sin las acciones no hay columna de acciones, y con ellas, actualizar y reconstruir van solo en un repositorio activo y borrar solo donde hay grafo', async () => {
  type Column = { key: string; render(row: unknown): unknown };
  type Node = { type: unknown; props: Record<string, unknown> & { children?: unknown } };
  const { GraphsOverview } = await webModule<{ GraphsOverview(props: Record<string, unknown>): { props: { columns: Column[] } } }>(
    'components/organisms/GraphsOverview.js',
  );
  const { Button } = await webModule<{ Button: unknown }>('components/atoms/Button.js');
  /** The labels of the buttons in a cell, walking the nodes htm built without rendering them. */
  const buttons = (node: unknown): string[] => {
    if (Array.isArray(node)) return node.flatMap(buttons);
    if (!node || typeof node !== 'object') return [];
    const { type, props } = node as Node;
    if (type === Button) return [String(props.children)];
    return buttons(props?.children);
  };
  const row = (fields: Record<string, unknown>) => ({
    proyecto: 'MV3',
    repo: 'gateway',
    rama: 'master',
    activo: true,
    estado: 'construido',
    grafo: {},
    ...fields,
  });
  const rows = [
    row({}),
    row({ repo: '_contratos', rama: 'development' }),
    row({ repo: 'viejo', activo: false }),
    row({ repo: 'ventas', estado: 'sin_enviar', grafo: undefined }),
  ];

  const reader = GraphsOverview({ rows, now: Date.now() });
  assert.ok(!reader.props.columns.some((column) => column.key === 'acciones'), 'el revisor no tiene botones');
  assert.deepEqual(
    GraphsOverview({ rows, now: Date.now(), showProject: false }).props.columns.map((column) => column.key),
    ['repositorio', 'commit', 'enviado', 'nodos', 'estado'],
  );

  const admin = GraphsOverview({ rows, now: Date.now(), onUpdate: () => undefined, onRebuild: () => undefined, onRemove: () => undefined });
  const actions = admin.props.columns.find((column) => column.key === 'acciones')!;
  assert.deepEqual(
    rows.map((one) => buttons(actions.render(one))),
    [['Actualizar', 'Reconstruir de cero', 'Borrar'], ['Borrar'], ['Borrar'], ['Actualizar', 'Reconstruir de cero']],
    'los contratos y una rama fuera del plan no se actualizan ni se reconstruyen; sin grafo no hay qué borrar',
  );
  /** Which buttons of a cell are off. */
  const off = (node: unknown): string[] => {
    if (Array.isArray(node)) return node.flatMap(off);
    if (!node || typeof node !== 'object') return [];
    const { type, props } = node as Node;
    if (type === Button) return props['disabled'] ? [String(props.children)] : [];
    return off(props?.children);
  };
  const asked = (modo: string) => row({ pedido: { proyecto: 'MV3', repo: 'gateway', pedido_en: new Date().toISOString(), pedido_por: 'admin', modo } });
  assert.deepEqual(off(actions.render(asked('actualizar'))), ['Actualizar'], 'una actualización pedida todavía puede pasar a reconstrucción de cero');
  assert.deepEqual(off(actions.render(asked('reconstruir'))), ['Actualizar', 'Reconstruir de cero'], 'una reconstrucción de cero cubre las dos');

  const { BuilderStatus } = await webModule<{ BuilderStatus(props: Record<string, unknown>): unknown }>('components/organisms/BuilderStatus.js');
  const builder = {
    esperado: true,
    sin_latido: false,
    minutos_sin_latido: 3,
    cola: [],
    en_curso: [{ proyecto: 'ERP', repo: 'muranov2_erp', desde: new Date().toISOString(), fase: 'construir', carril: 'pesado', de_cero: true }],
    en_espera: [{ proyecto: 'ASM', repo: 'muranov2_erp_asm', motivo: 'cambio', fase: 'construir', desde: new Date().toISOString() }],
    trabajos: [],
    webhook: { activo: false },
    constructor: {
      intervaloMinutos: 5,
      paralelo: 4,
      pesados: 1,
      umbralPesadoMinutos: 10,
      ventana: { desde: '20:00', hasta: '06:00' },
      registros: 50,
      reconstruirCadaDias: 7,
      horaReconstruccion: 2,
    },
  };
  const status = BuilderStatus({ builder, now: Date.now() }) as Node;
  assert.deepEqual(buttons(status), [], 'el estado del constructor no tiene acciones: el secreto del webhook espera a SC-2026-005');
  const items = (status.props['items'] as Array<{ label: string }>).map((item) => item.label);
  assert.ok(items.includes('GitLab') && items.includes('Webhook de GitLab'));
  assert.ok(
    ['Construyendo', 'En espera', 'Cómo trabaja'].every((label) => items.includes(label)),
    'lo que corre, lo que espera y cómo trabaja (SC-2026-013)',
  );
});

test('el constructor por repositorio en el panel (SC-2026-013): duraciones, lo que corre y por qué espera, cómo trabaja, y lo que envía para la revisión de un proyecto y los ajustes lo acepta la API', async () => {
  const graphs = await webModule<GraphsModule>('core/graphs.js');
  assert.deepEqual([40_000, 12 * 60_000, 125 * 60_000, 120 * 60_000].map(graphs.durationText), ['40 s', '12 min', '2 h 5 min', '2 h']);
  const now = Date.parse('2026-11-27T15:00:00Z');
  const since = new Date(now - 23 * 60_000).toISOString();
  assert.equal(
    graphs.runningText({ desde: since, fase: 'construir', carril: 'pesado', de_cero: true, estimado_ms: 45 * 60_000 }, now),
    'construyendo de cero desde hace 23 min (la última vez tardó 45 min, pesado)',
  );
  assert.equal(
    graphs.runningText({ desde: since, fase: 'construir' }, now, 90_000),
    'construyendo desde hace 23 min (la última vez tardó 2 min)',
    'la duración de la fila, si el trabajo no la trae',
  );
  assert.equal(graphs.runningText({ desde: since, fase: 'revisar' }, now), 'revisando GitLab');
  assert.deepEqual(['pedido', 'cambio', 'revision', 'programada', 'otro'].map(graphs.queueReason), [
    'pedido del panel',
    'cambió en GitLab',
    'le toca revisar',
    'reconstrucción de cero programada',
    'otro',
  ]);
  assert.equal(graphs.shouldRefresh({ grafos: [] }, { cola: [], en_curso: [{ fase: 'construir' }] }), true, 'algo construyéndose');
  assert.equal(graphs.shouldRefresh({ grafos: [] }, { cola: [], en_curso: [{ fase: 'revisar' }] }), false, 'una revisión dura segundos');

  type Config = { constructor: Record<string, unknown> };
  const config = (await callApi('GET', '/graphs/config')).body.data as Config;
  assert.equal(
    graphs.builderFrequency(config.constructor),
    'revisa cada repositorio cada 5 min; 4 a la vez, 1 pesado (más de 10 min); de cero cada 7 días desde las 2 h, las pesadas solo de 20:00 a 06:00',
  );
  const values = graphs.builderValues(config.constructor);
  assert.deepEqual(graphs.validateBuilder(values), {});
  assert.deepEqual(graphs.validateBuilder({ ...values, pesados: '5', ventana_desde: '25:00', intervaloMinutos: '0' }), {
    intervaloMinutos: 'Cada cuántos minutos, de 1 a 1440.',
    pesados: 'No más que los que trabajan a la vez.',
    ventana_desde: 'Una hora HH:MM, como 20:00.',
  });
  const changed = { ...values, pesados: '2', umbralPesadoMinutos: '20', ventana_desde: '21:00' };
  const saved = await callApi('PUT', '/graphs/config/constructor', graphs.toBuilderBody(changed));
  assert.equal(saved.status, 200, JSON.stringify(saved.body));
  const after = ((await callApi('GET', '/graphs/config')).body.data as Config).constructor;
  assert.deepEqual(
    [after['pesados'], after['umbralPesadoMinutos'], after['ventana']],
    [2, 20, { desde: '21:00', hasta: '06:00' }],
    'el servidor guardó lo que mandó el formulario',
  );
  assert.equal(
    (await callApi('PUT', '/graphs/config/constructor', { ventana: { desde: '25:00', hasta: '06:00' } })).status,
    400,
    'y rechaza la misma hora inválida',
  );
  await callApi('PUT', '/graphs/config/constructor', graphs.toBuilderBody(values));

  assert.deepEqual(graphs.revisionValues(undefined), { modo: 'periodica', minutos: '' });
  assert.deepEqual(graphs.revisionValues({ modo: 'a_pedido' }), { modo: 'a_pedido', minutos: '' });
  assert.equal(graphs.validateRevision({ modo: 'periodica', minutos: '' }), undefined, 'vacío: los minutos del constructor');
  assert.equal(graphs.validateRevision({ modo: 'periodica', minutos: '0' }), 'De 1 a 1440 minutos.');
  assert.equal(graphs.validateRevision({ modo: 'periodica', minutos: 'diez' }), 'Un número de minutos, de 1 a 1440, o vacío para el del constructor.');
  assert.equal(graphs.validateRevision({ modo: 'a_pedido', minutos: 'diez' }), undefined, 'solo a pedido no usa los minutos');
  assert.deepEqual(graphs.toRevision({ modo: 'periodica', minutos: ' 30 ' }), { modo: 'periodica', minutos: 30 });
  assert.deepEqual(graphs.toRevision({ modo: 'periodica', minutos: '' }), { modo: 'periodica' });
  assert.deepEqual(graphs.toRevision({ modo: 'a_pedido', minutos: '30' }), { modo: 'a_pedido' });
  assert.deepEqual(Object.keys(graphs.REVISION_LABELS), ['periodica', 'a_pedido'], 'los mismos modos que el servidor');

  type View = { proyectos: Record<string, { repos: unknown[]; revision?: unknown }> };
  const read = async () => (await callApi('GET', '/graphs/config')).body.data as View;
  const rows = graphs.repoValues((await read()).proyectos['ERP']!.repos).map((one) => ({ ...one, activo: true }));
  const body = graphs.toProjectGraphs(rows, undefined, graphs.toRevision({ modo: 'a_pedido', minutos: '' }));
  assert.deepEqual(body.revision, { modo: 'a_pedido' });
  const stored = await callApi('PUT', '/graphs/config/proyectos/ERP', body);
  assert.equal(stored.status, 200, JSON.stringify(stored.body));
  assert.deepEqual((await read()).proyectos['ERP']!.revision, { modo: 'a_pedido' }, 'el panel la lee como la guardó');
  assert.equal((await callApi('PUT', '/graphs/config/proyectos/ERP', { ...body, revision: { modo: 'nunca' } })).status, 400);
  assert.equal((await callApi('PUT', '/graphs/config/proyectos/ERP', { repos: {} })).status, 200);
});

test('el constructor que corre el servidor: cada estado con su palabra y su tono, cuándo se refresca, los botones solo para el administrador y lo que envía lo acepta la API', async () => {
  const graphs = await webModule<GraphsModule>('core/graphs.js');
  assert.deepEqual(Object.keys(graphs.PROCESS_STATES).sort(), [...SERVER_PROCESS_STATES].sort(), 'los mismos estados que el servidor');
  assert.deepEqual(
    SERVER_PROCESS_STATES.map((state) => [state, graphs.processState(state).label, graphs.processState(state).tone]),
    [
      ['encendido', 'Encendido', 'ok'],
      ['detenido', 'Detenido', 'neutral'],
      ['reiniciando', 'Reiniciándose', 'warn'],
      ['fallo', 'No arrancó', 'danger'],
    ],
  );
  assert.equal(graphs.processState('constructor').tone, 'neutral', 'una clave heredada no es un estado');
  assert.deepEqual(
    ['encendido', 'reiniciando', 'detenido', 'fallo'].map((estado) => graphs.shouldRefreshProcess({ estado })),
    [true, true, false, false],
    'se refresca mientras corre o espera para arrancar otra vez',
  );
  assert.equal(graphs.shouldRefreshProcess(undefined), false);

  type Node = { type: unknown; props: Record<string, unknown> & { children?: unknown } };
  const { BuilderProcess } = await webModule<{ BuilderProcess(props: Record<string, unknown>): unknown }>('components/organisms/BuilderProcess.js');
  const { Button } = await webModule<{ Button: unknown }>('components/atoms/Button.js');
  const buttons = (node: unknown): string[] => {
    if (Array.isArray(node)) return node.flatMap(buttons);
    if (!node || typeof node !== 'object') return [];
    const { type, props } = node as Node;
    if (type === Button) return [String(props.children)];
    return buttons(props?.children);
  };
  const view = (estado: string, fields: Record<string, unknown> = {}) => ({
    estado,
    espejos: 'C:\\kb-grafos\\espejos',
    graphify: { programa: 'graphify', version: '0.9.57' },
    registro: ['2026-11-26T15:00:00.000Z constructor en C:\\kb-grafos\\espejos, gestionado por el servidor'],
    ...fields,
  });
  const onAction = () => undefined;
  const now = Date.now();
  assert.deepEqual(buttons(BuilderProcess({ process: view('encendido', { pid: 10 }), now })), [], 'el revisor solo lee');
  assert.deepEqual(
    ['detenido', 'fallo', 'encendido', 'reiniciando'].map((estado) => buttons(BuilderProcess({ process: view(estado, { pid: 10 }), now, onAction }))),
    [['Encender'], ['Encender'], ['Reiniciar', 'Detener'], ['Reiniciar', 'Detener']],
  );

  const read = await callApi('GET', '/graphs/builder/process');
  assert.equal(read.status, 200, JSON.stringify(read.body));
  assert.equal((read.body.data as { estado: string }).estado, 'detenido');
  assert.equal((await callApi('POST', '/graphs/builder/process', { accion: 'apagar' })).status, 400, 'solo las tres acciones');
  const stopped = await callApi('POST', '/graphs/builder/process', { accion: 'detener' });
  assert.equal(stopped.status, 200, JSON.stringify(stopped.body));
  assert.equal((stopped.body.data as { estado: string }).estado, 'detenido');
  assert.equal((await callApi('PUT', '/graphs/config/constructor', { encendido: true })).status, 400, 'se enciende solo con el botón');
});

test('las credenciales de GitLab en el panel: el formulario rechaza lo mismo que el servidor, lo que envía lo acepta la API, ninguna respuesta trae el token, e Inicio avisa (SC-2026-011)', async () => {
  const graphs = await webModule<GraphsModule>('core/graphs.js');
  assert.deepEqual(Object.keys(graphs.CREDENTIAL_STATES).sort(), [...SERVER_CREDENTIAL_STATES].sort(), 'los mismos estados que el servidor');
  assert.deepEqual(
    ['aceptada', 'rechazada', 'sin_respuesta', undefined].map((state) => graphs.credentialState(state).tone),
    ['ok', 'danger', 'warn', 'neutral'],
  );
  const base = { ...graphs.EMPTY_CREDENTIAL, alcance: 'https://gitlab.viamatica.com/murano1/murano-v2/', token: 'glpat-del-panel-1234' };
  assert.deepEqual(graphs.validateCredential(base), {});
  const created = await callApi('POST', '/graphs/credentials', graphs.toCredentialBody(base));
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const id = (created.body.data as { id: string }).id;
  const list = await callApi('GET', '/graphs/credentials');
  assert.equal(list.status, 200, JSON.stringify(list.body));
  assert.doesNotMatch(JSON.stringify([created.body, list.body]), /glpat-del-panel/, 'ninguna respuesta trae el token');

  const wrong: Record<string, string> = { alcance: 'http://gitlab.viamatica.com/x/', token: 'con espacio', usuario: 'a:b', vence_en: '25/11/2027' };
  for (const [field, text] of Object.entries(wrong)) {
    const values = { ...base, alcance: 'https://gitlab.viamatica.com/otro/', [field]: text };
    assert.ok(graphs.validateCredential(values)[field], `${field}: el panel lo marca`);
    assert.equal((await callApi('POST', '/graphs/credentials', graphs.toCredentialBody(values))).status, 400, `${field}: el servidor también`);
  }
  assert.ok(graphs.validateCredential({ ...base, token: '' }, { replacing: true })['token'], 'reemplazar pide el token');
  assert.equal(graphs.validateCredential({ ...base, alcance: '' }, { replacing: true })['alcance'], undefined, 'y no el alcance');
  const replaced = await callApi('PUT', `/graphs/credentials/${id}`, graphs.toCredentialChange({ ...base, token: 'glpat-otro-5678', nota: '' }));
  assert.equal(replaced.status, 200, JSON.stringify(replaced.body));
  assert.doesNotMatch(JSON.stringify(replaced.body), /glpat-/);
  assert.equal((await callApi('DELETE', `/graphs/credentials/${id}`)).status, 200);

  const quiet = { resumen: { grafos: 1, construyendo: 0, en_cola: 0, fallidos: 0, sin_enviar: 0 } };
  const builder = { sin_latido: false, minutos_sin_latido: 60, cola: [], credenciales: { cargadas: 2, rechazadas: 1, por_vencer: 1 } };
  assert.deepEqual(
    graphs.graphTiles(quiet, builder).map((tile) => [tile.key, tile.to, tile.tone]),
    [
      ['grafos', '/grafos', 'neutral'],
      ['credenciales_rechazadas', '/grafos?pestana=credenciales', 'danger'],
      ['credenciales_por_vencer', '/grafos?pestana=credenciales', 'warn'],
    ],
  );
});

interface WizardModule {
  WIZARD_STEPS: ReadonlyArray<{ paso: number; label: string }>;
  PROBE_STATES: Record<string, { label: string; tone: string }>;
  RELATION_LABELS: Record<string, string>;
  CLAUDE_COMMAND: string;
  wizardRows(view: unknown): WizardRowLike[];
  addRepository(rows: WizardRowLike[], text: string): { rows: WizardRowLike[] } | { error: string };
  cannotLeaveRepos(rows: WizardRowLike[]): string | undefined;
  cannotLeaveBranches(rows: WizardRowLike[]): string | undefined;
  cannotLeaveIgnores(rows: WizardRowLike[]): string | undefined;
  hasContractsStep(rows: WizardRowLike[]): boolean;
  defaultBuild(rows: WizardRowLike[]): string;
  previewWarnings(preview: unknown): string[];
  toWizardSave(rows: WizardRowLike[], revision: unknown, construir: string): Record<string, unknown> & { repos: Record<string, unknown>; nuevos?: string[] };
  manualProblems(values: unknown): Record<string, string>;
  toContractsSave(rules: unknown, manuales: unknown[]): { paso: number; contratos: Record<string, unknown> };
  pathToTry(manuales: unknown[]): { source: string; target: string } | undefined;
  previewKey(row: WizardRowLike): string;
  previewToRefresh(rows: WizardRowLike[]): WizardRowLike | undefined;
  changesOf(row: WizardRowLike, saved: unknown): string[];
  buildEstimate(lastMs: number | undefined, files: number | undefined): string;
  extraExclusions(count: number): string;
}

type WizardRowLike = {
  repositorio: string;
  nombre: string;
  nuevo: boolean;
  configurado: boolean;
  marcado: boolean;
  rama: string;
  perfil: string;
  excluir: string;
  probe?: { estado: string; mensaje?: string };
  ramas?: { ramas: string[]; por_omision: string | null; sugerida: string | null };
  preview?: unknown;
  preview_de?: string;
  grafo?: { rama: string; commit: string; nodos: number };
  pedido_de?: string;
};

test('el asistente de grafos (SC-2026-014): no deja pasar del paso 1 sin un repositorio marcado y con GitLab respondiendo, ni del paso 3 con una exclusión inválida; el paso 5 solo con dos o más; y lo que envía lo acepta la API', async () => {
  const wizard = await webModule<WizardModule>('core/wizard.js');
  const { MANUAL_RELATIONS } = await import('../src/graph/contracts/rules.ts');
  assert.deepEqual(
    wizard.WIZARD_STEPS.map((step) => step.paso),
    [1, 2, 3, 4, 5, 6],
  );
  assert.deepEqual(Object.keys(wizard.RELATION_LABELS), [...MANUAL_RELATIONS], 'las mismas relaciones que el servidor');
  assert.deepEqual(Object.keys(wizard.PROBE_STATES), ['responde', 'sin_rama', 'sin_credencial', 'rechazada', 'sin_respuesta']);

  const view = await callApi('GET', '/graphs/wizard/ERP');
  assert.equal(view.status, 200, JSON.stringify(view.body));
  const rows = wizard.wizardRows(view.body.data);
  assert.deepEqual(
    rows.map((row) => [row.nombre, row.marcado, row.nuevo]),
    [['muranov2_erp', true, false]],
    'sin nada configurado, todos marcados',
  );

  // Step 1.
  assert.equal(wizard.cannotLeaveRepos(rows.map((row) => ({ ...row, marcado: false }))), 'Marque al menos un repositorio.');
  assert.equal(wizard.cannotLeaveRepos(rows), 'Toque «Probar GitLab» para comprobar que el servidor llega a muranov2_erp.');
  assert.equal(wizard.cannotLeaveRepos(rows.map((row) => ({ ...row, probe: { estado: 'sin_credencial' } }))), 'muranov2_erp: Sin credencial para su grupo.');
  assert.equal(wizard.cannotLeaveRepos(rows.map((row) => ({ ...row, probe: { estado: 'responde' } }))), undefined);
  assert.equal(
    wizard.cannotLeaveRepos(rows.map((row) => ({ ...row, probe: { estado: 'sin_rama' } }))),
    undefined,
    'GitLab respondió: la rama se elige después',
  );
  assert.match((wizard.addRepository(rows, 'git@gitlab:grupo/x.git') as { error: string }).error, /dirección https/);
  assert.match((wizard.addRepository(rows, rows[0]!.repositorio.replace(/\.git$/, '')) as { error: string }).error, /ya está en la lista/);
  const added = wizard.addRepository(rows, 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_api.git') as { rows: WizardRowLike[] };
  assert.deepEqual(
    added.rows.map((row) => [row.nombre, row.nuevo, row.marcado]),
    [
      ['muranov2_erp', false, true],
      ['muranov2_erp_api', true, true],
    ],
  );

  // Steps 2 and 3.
  const branches = { ramas: ['development', 'testing'], por_omision: 'testing', sugerida: 'development' };
  assert.equal(wizard.cannotLeaveBranches(rows.map((row) => ({ ...row, rama: 'qa', ramas: branches }))), 'Elija la rama de muranov2_erp.');
  assert.equal(wizard.cannotLeaveBranches(rows.map((row) => ({ ...row, rama: 'development', ramas: branches }))), undefined);
  const many = Array.from({ length: 201 }, (_, at) => `x${at}/`).join('\n');
  assert.match(wizard.cannotLeaveIgnores(rows.map((row) => ({ ...row, excluir: many }))) ?? '', /200 líneas/);
  assert.match(wizard.cannotLeaveIgnores(rows.map((row) => ({ ...row, excluir: `a${String.fromCharCode(7)}b` }))) ?? '', /caracteres de control/);
  assert.equal(wizard.cannotLeaveIgnores(rows.map((row) => ({ ...row, excluir: 'vendor/\n\n tmp/ ' }))), undefined);
  assert.deepEqual(
    wizard.previewWarnings({ entran: 0, bytes_estimados: 190 * 1024 * 1024, tope_bytes: 200 * 1024 * 1024, terceros: [{ patron: 'vendor/', archivos: 3 }] }),
    [
      'Entrarían 3 archivos de vendor/: casi siempre es código de terceros.',
      'El grafo pesaría unos 190 MB, cerca del tope de 200 MB: sume exclusiones.',
      'No entra ningún archivo de código: revise el perfil y las exclusiones.',
    ],
  );
  assert.equal(wizard.hasContractsStep(rows), false, 'un solo repositorio: sin contratos');
  assert.equal(wizard.hasContractsStep(added.rows), true);
  // The preview is asked again after a change of its values, once (also when it failed), and not with invalid exclusions.
  const shown = { ...rows[0]!, rama: 'development', perfil: 'php', excluir: 'tmp/', preview: { entran: 3 } };
  const asked = { ...shown, pedido_de: wizard.previewKey(shown), preview_de: wizard.previewKey(shown) };
  assert.equal(wizard.previewToRefresh([asked]), undefined, 'al día');
  const changed = { ...asked, excluir: 'tmp/\nvendor/' };
  assert.equal(wizard.previewToRefresh([changed]), changed, 'otra exclusión: se pide de nuevo');
  assert.equal(wizard.previewToRefresh([{ ...changed, pedido_de: wizard.previewKey(changed) }]), undefined, 'ya pedida, aunque no haya respondido');
  assert.equal(wizard.previewToRefresh([{ ...changed, excluir: many }]), undefined, 'con exclusiones inválidas, no');
  assert.equal(wizard.previewToRefresh([{ ...changed, preview: undefined }]), undefined, 'la primera la pide el botón');
  assert.equal(wizard.previewKey({ ...asked, excluir: ' tmp/ \n\n' }), wizard.previewKey(asked), 'los blancos no cuentan');

  // Step 4: what saving changes, against the configuration it found, and how long a build may take.
  const repo = (view.body.data as { repos: Array<Record<string, unknown>> }).repos[0]!;
  const configured = { ...repo, configurado: true, activo: true, rama: 'testing', perfil: 'node-ts', excluir: [] };
  assert.deepEqual(wizard.changesOf({ ...rows[0]!, rama: 'development', perfil: 'php', excluir: 'tmp/' }, configured), [
    'rama: testing → development',
    'perfil: node-ts → php',
    'exclusiones extra: 0 → 1',
  ]);
  assert.deepEqual(wizard.changesOf({ ...rows[0]!, rama: 'testing', perfil: 'node-ts', excluir: '' }, configured), ['sin cambios']);
  assert.deepEqual(wizard.changesOf({ ...rows[0]!, marcado: false }, configured), ['deja de graficarse']);
  assert.deepEqual(wizard.changesOf({ ...rows[0]!, rama: 'testing', perfil: 'node-ts', excluir: '' }, { ...configured, activo: false }), [
    'vuelve a graficarse',
  ]);
  assert.deepEqual(wizard.changesOf(rows[0]!, repo), ['empieza a graficarse'], 'sin configurar');
  assert.deepEqual(wizard.changesOf(added.rows[1]!, undefined), ['nuevo en la ficha']);
  assert.equal(wizard.buildEstimate(12 * 60_000, 900), 'La última construcción tardó 12 min.');
  assert.equal(
    wizard.buildEstimate(undefined, 900),
    'Primera construcción, con 900 archivos de código: de unos minutos a casi una hora en un repositorio grande.',
  );
  assert.deepEqual([wizard.extraExclusions(1), wizard.extraExclusions(0)], ['1 exclusión extra', '0 exclusiones extra']);

  // Tonight by default while a marked repository has no graph; now once they all have one.
  assert.equal(wizard.defaultBuild(rows), 'esta_noche', 'sin grafo todavía: su primera construcción es de cero');
  const graphed = rows.map((row) => ({ ...row, grafo: { rama: 'development', commit: 'abc1234', nodos: 120 } }));
  assert.equal(wizard.defaultBuild(graphed), 'ahora', 'con grafo, una actualización sin novedades tarda segundos');
  const unmarked = { ...rows[0]!, repositorio: 'https://gitlab.viamatica.com/murano1/otro.git', nombre: 'otro', marcado: false };
  assert.equal(wizard.defaultBuild([...graphed, unmarked]), 'ahora', 'uno sin marcar no cuenta');

  // What it sends, the server takes; the new repositories go apart, for the card.
  const ready = rows.map((row) => ({ ...row, rama: 'development', perfil: 'php', excluir: 'tmp/' }));
  const body = wizard.toWizardSave(ready, { modo: 'a_pedido' }, 'ahora');
  assert.deepEqual(body.repos, { [rows[0]!.repositorio]: { activo: true, rama: 'development', perfil: 'php', excluir: ['tmp/'] } });
  assert.deepEqual(wizard.toWizardSave(added.rows, { modo: 'periodica' }, 'esta_noche').nuevos, [
    'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp_api.git',
  ]);
  const { construir: _construir, ...withoutBuild } = body;
  const saved = await callApi('PUT', '/graphs/wizard/ERP', withoutBuild);
  assert.equal(saved.status, 200, JSON.stringify(saved.body));
  assert.equal(((await callApi('GET', '/graphs/wizard/ERP')).body.data as { paso: number }).paso, 4);

  // Step 5.
  const manual = { desde: { repo: 'a', nodo: 'x' }, hacia: { repo: 'b', nodo: 'y' }, relacion: 'QUEUE' };
  assert.deepEqual(wizard.manualProblems({ relacion: 'RPC', nota: '' }), {
    desde: 'Elija el nodo de origen entre los que encuentra la búsqueda.',
    hacia: 'Elija el nodo de destino entre los que encuentra la búsqueda.',
    relacion: 'Elija la relación.',
  });
  assert.deepEqual(wizard.manualProblems({ ...manual, hacia: manual.desde, nota: '' }), { hacia: 'El destino es el mismo nodo que el origen.' });
  assert.deepEqual(wizard.manualProblems({ ...manual, nota: 'cola de pedidos' }), {});
  assert.deepEqual(wizard.toContractsSave({ anclas: { a: 'src/r.ts' } }, [manual]), { paso: 5, contratos: { anclas: { a: 'src/r.ts' }, manuales: [manual] } });
  assert.deepEqual(wizard.pathToTry([manual]), { source: 'a::x', target: 'b::y' });
  assert.equal(wizard.pathToTry([]), undefined);
  assert.equal(wizard.CLAUDE_COMMAND, '/kb:contexto <la tarea>');

  // The steps' bar: the contracts left out with a single repository; the steps reached can be opened again.
  const { WizardSteps } = await webModule<{ WizardSteps(props: Record<string, unknown>): unknown }>('components/organisms/WizardSteps.js');
  const bar = JSON.stringify(WizardSteps({ current: 4, reached: 4, skip: [5], onOpen: () => undefined }), (key, value) =>
    typeof value === 'function' || key === 'type' ? undefined : value,
  );
  assert.ok(!bar.includes('5. Contratos') && bar.includes('6. Probar') && bar.includes('4. Revisar y construir'), bar);

  await callApi('PUT', '/graphs/config/proyectos/ERP', { repos: {} });
});

/** The text a node shows, its children's in order. */
function shownText(node: unknown): string {
  if (Array.isArray(node)) return node.map(shownText).join('');
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  return node && typeof node === 'object' && 'props' in node ? shownText((node as VNode).props.children) : '';
}

test('«Instalar en mi PC» y Usuarios: el kit con sus pasos y la línea de hosts cuando falta el DNS, y quién lo tiene, lo usa o lo tiene viejo (SC-2026-033)', async () => {
  type KitInfo = { version: string; archivo: string; servidor: string | null; modo: 'oauth' | 'token' };
  type KitUser = {
    usuario: string;
    kit?: string;
    ultima_actividad?: string;
    entradas_30d: number;
    servicio?: boolean;
    desactualizado: boolean;
    sin_actividad: boolean;
  };
  const kit = await webModule<{
    hostsLineFor(server: string | null, openedAt: string): string | undefined;
    kitSteps(modo: string): string[];
    withKitUsage<U extends { user: string }>(users: U[], usage: { usuarios: KitUser[] } | null): Array<U & { kitUsage?: KitUser }>;
    filterByKit<U extends { kitUsage?: KitUser }>(users: U[], filters: { idle: boolean; outdated: boolean }): U[];
    kitLabel(row: KitUser | undefined, current: string): string;
  }>('core/kit.js');
  assert.equal(
    kit.hostsLineFor('https://kb-murano.viamatica.com:8787', '10.10.80.5'),
    '10.10.80.5 kb-murano.viamatica.com',
    'abierto por la dirección: falta el nombre',
  );
  assert.equal(kit.hostsLineFor('https://kb-murano.viamatica.com:8787', 'kb-murano.viamatica.com'), undefined, 'por el nombre, ya resuelve');
  assert.equal(kit.hostsLineFor('https://10.10.80.5:8787', '10.10.80.5'), undefined, 'un servidor sin nombre no necesita hosts');
  assert.equal(kit.hostsLineFor(null, '10.10.80.5'), undefined);
  assert.match(kit.kitSteps('oauth')[2] ?? '', /\/mcp.*usuario y su contraseña/);
  assert.match(kit.kitSteps('token')[2] ?? '', /token/);

  const { KitInstall } = await webModule<{ KitInstall(props: Record<string, unknown>): VNode }>('components/organisms/KitInstall.js');
  const { Button } = await webModule<{ Button: unknown }>('components/atoms/Button.js');
  const info: KitInfo = { version: '0.10.0', archivo: 'kb-kit-0.10.0.zip', servidor: 'https://kb-murano.viamatica.com:8787', modo: 'oauth' };
  let downloads = 0;
  const ready = KitInstall({ info, hostsLine: '10.10.80.5 kb-murano.viamatica.com', onDownload: () => downloads++ });
  const button = nodesOf(ready).find((node) => node.type === Button);
  assert.ok(button);
  assert.deepEqual([shownText(button), button.props['disabled']], ['Descargar kb-kit-0.10.0.zip', false]);
  (button.props['onClick'] as () => void)();
  assert.equal(downloads, 1);
  assert.equal(nodesOf(ready).filter((node) => node.type === 'li').length, 3, 'los tres pasos');
  assert.equal(shownText(nodesOf(ready).find((node) => node.type === 'code')), '10.10.80.5 kb-murano.viamatica.com');
  const waiting = KitInstall({ info: { ...info, servidor: null }, onDownload: () => downloads++ });
  assert.equal(nodesOf(waiting).find((node) => node.type === Button)?.props['disabled'], true, 'sin la dirección del servidor no hay qué descargar');
  assert.match(shownText(waiting), /falta la dirección del servidor/);
  assert.equal(nodesOf(waiting).filter((node) => node.type === 'li').length, 0);

  // Usuarios: each person with their kit, their last activity and what they wrote; the filters leave who does not use it.
  const usage = {
    usuarios: [
      { usuario: 'ana', kit: '0.10.0', ultima_actividad: '2026-12-02T15:00:00.000Z', entradas_30d: 4, desactualizado: false, sin_actividad: false },
      { usuario: 'beto', kit: '0.9.0', ultima_actividad: '2026-11-01T15:00:00.000Z', entradas_30d: 0, desactualizado: true, sin_actividad: true },
      { usuario: 'carla', entradas_30d: 1, desactualizado: false, sin_actividad: true },
      { usuario: 'robot', entradas_30d: 0, servicio: true, desactualizado: false, sin_actividad: false },
    ],
  };
  const rows = kit.withKitUsage([{ user: 'ana' }, { user: 'beto' }, { user: 'carla' }, { user: 'robot' }, { user: 'dora' }], usage);
  assert.deepEqual(
    kit.filterByKit(rows, { idle: true, outdated: false }).map((row) => row.user),
    ['beto', 'carla'],
  );
  assert.deepEqual(
    kit.filterByKit(rows, { idle: false, outdated: true }).map((row) => row.user),
    ['beto'],
  );
  assert.equal(kit.filterByKit(rows, { idle: false, outdated: false }).length, 5);
  assert.deepEqual(
    rows.map((row) => kit.kitLabel(row.kitUsage, '0.10.0')),
    ['0.10.0', '0.9.0 (hay 0.10.0)', 'sin kit', '—', '—'],
  );

  const { UserTable } = await webModule<{ UserTable(props: Record<string, unknown>): VNode }>('components/organisms/UserTable.js');
  type Column = { key: string; label: string; render(row: unknown): unknown };
  const plain = UserTable({ users: [] }).props['columns'] as Column[];
  assert.ok(!plain.some((column) => column.key === 'kit'), 'sin los datos del kit, la tabla de siempre');
  const columns = UserTable({ users: [], kitVersion: '0.10.0' }).props['columns'] as Column[];
  assert.deepEqual(
    columns.map((column) => column.label),
    // The redesign (SC-2026-042): the name goes in the first cell over the user, and the area (SC-2026-049) waits as «—».
    ['Usuario', 'Área', 'Rol', 'Estado', 'Proyectos', 'Vence', 'Kit', 'Última actividad', 'Entradas, 30 días'],
  );
  const cell = (key: string, row: unknown) => shownText(columns.find((column) => column.key === key)?.render(row));
  const beto = rows[1];
  assert.deepEqual([cell('kit', beto), cell('entradas', beto)], ['0.9.0 (hay 0.10.0)', '0']);
  assert.match(cell('actividad', beto), /2026/);
  assert.equal(cell('actividad', rows[2]), '—', 'sin actividad registrada');
});

test('Indicadores: los pedidos con sus filtros, lo que falta dice qué spec lo trae, el ritmo apurado en rojo, lo reportado en la cola y el uso en la entrada (SC-2026-034)', async () => {
  const indicators = await webModule<{
    indicatorsPath(filters: Record<string, string>): string;
    previousMonth(today: Date): string;
    measureLabel(value: unknown, unit?: string): string;
    shareLabel(part: number, total: number): string;
    reportsLabel(reports: Record<string, number>): string;
  }>('core/indicators.js');
  assert.equal(indicators.indicatorsPath({}), '/indicators');
  assert.equal(
    indicators.indicatorsPath({ desde: '2026-11-01', hasta: '2026-11-30', proyecto: ' erp ' }),
    '/indicators?desde=2026-11-01&hasta=2026-11-30&project=ERP',
  );
  assert.deepEqual([indicators.previousMonth(new Date(2026, 0, 15)), indicators.previousMonth(new Date(2026, 11, 3))], ['2025-12', '2026-11']);
  assert.equal(indicators.measureLabel({ sin_dato: true, spec: 'SC-2026-020' }), 'Sin dato (llega con SC-2026-020)');
  assert.deepEqual([indicators.measureLabel(null), indicators.measureLabel(151.54, 's'), indicators.measureLabel(3, 'días')], ['—', '151.5 s', '3 días']);
  assert.equal(indicators.shareLabel(21, 24), '21 de 24 (88 %)');
  assert.equal(indicators.reportsLabel({ util: 1, incorrecta: 2 }), '1 útil, 2 incorrectas, 0 desactualizadas');

  const { IndicatorsWeeks } = await webModule<{ IndicatorsWeeks(props: Record<string, unknown>): unknown }>('components/organisms/IndicatorsWeeks.js');
  const { Badge } = await webModule<{ Badge: unknown }>('components/atoms/Badge.js');
  type Column = { key: string; render(row: unknown): unknown };
  const week = (apurado: boolean, por_revisor?: Record<string, unknown>) => ({
    semana: '2026-11-23',
    adopcion: { escribieron: 2, leyeron: 3, entradas_conocimiento: 24 },
    curacion: { veredictos: 22, devueltas: 1, segundos_entre_veredictos: apurado ? 3 : 300, apurado, ...(por_revisor ? { por_revisor } : {}) },
    uso: { busquedas: 5, lecturas: 9, consultas_grafos: 2, reportes: { util: 1 } },
  });
  const tables = nodesOf(IndicatorsWeeks({ weeks: [week(true, { quique: { veredictos: 20, segundos_entre_veredictos: 3 } })] })).filter(
    (node) => (node.props['caption'] as string | undefined) !== undefined,
  );
  assert.deepEqual(
    tables.map((table) => table.props['caption']),
    ['Por semana', 'Veredictos por revisor'],
    'el administrador ve también a cada revisor',
  );
  const pace = (tables[0]!.props['columns'] as Column[]).find((column) => column.key === 'ritmo')!;
  const rushed = pace.render(week(true)) as VNode;
  assert.deepEqual([rushed.type, rushed.props['tone'], shownText(rushed)], [Badge, 'danger', '3 s: apurado']);
  assert.equal(pace.render(week(false)), '300 s');
  assert.equal(
    nodesOf(IndicatorsWeeks({ weeks: [week(false)] })).filter((node) => node.props['caption'] === 'Veredictos por revisor').length,
    0,
    'un revisor ve los totales, sin nombres',
  );

  const { reportedMark } = await webModule<{ reportedMark(reports: unknown): VNode | null }>('components/organisms/VerificationQueueTable.js');
  assert.equal(reportedMark(undefined), null);
  const mark = reportedMark([{ resultado: 'incorrecta', nota: 'El banco devuelve 51.', por: 'lee', en: '2026-12-03T10:00:00.000Z' }])!;
  assert.deepEqual([mark.type, mark.props['tone'], shownText(mark)], [Badge, 'warn', 'Reportada']);

  const { EntryUsage } = await webModule<{ EntryUsage(props: Record<string, unknown>): VNode | null }>('components/organisms/EntryUsage.js');
  assert.equal(EntryUsage({}), null, 'a quien no revisa, nada');
  assert.match(shownText(EntryUsage({ reads: 0 })), /Nadie la leyó todavía/);
  const used = EntryUsage({
    reads: 3,
    lastRead: '2026-12-03T11:00:00.000Z',
    reports: [
      {
        resultado: 'incorrecta',
        nota: 'El banco devuelve 51.',
        por: 'lee',
        en: '2026-12-03T10:00:00.000Z',
        atendido: { por: 'rita', en: '2026-12-03T12:00:00.000Z' },
      },
    ],
  })!;
  assert.match(shownText(used), /Leída 3 veces/);
  assert.match(shownText(used), /Incorrecta.*lee.*El banco devuelve 51\..*atendido por rita/);
});

test('la evidencia en el panel: la marca de cada estado, lo que falta, el porqué y «Comprobar ahora»; el indicador con números (SC-2026-020)', async () => {
  const { EvidenceBox, evidenceBadge } = await webModule<{
    EvidenceBox(props: Record<string, unknown>): VNode | null;
    evidenceBadge(evidence: unknown): VNode | null;
  }>('components/organisms/EvidenceBox.js');
  const { Badge } = await webModule<{ Badge: unknown }>('components/atoms/Badge.js');
  const { Button } = await webModule<{ Button: unknown }>('components/atoms/Button.js');
  assert.equal(evidenceBadge(undefined), null, 'sin commits declarados, nada');
  assert.deepEqual(
    ['comprobada', 'no-encontrada', 'sin-acceso', 'sin-comprobar'].map((estado) => {
      const badge = evidenceBadge({ estado })!;
      return [badge.type === Badge, badge.props['tone'], shownText(badge)];
    }),
    [
      [true, 'ok', 'Commits en la rama'],
      [true, 'danger', 'Commits que no están en la rama'],
      [true, 'warn', 'Sin acceso al repositorio'],
      [true, 'neutral', 'Sin comprobar todavía'],
    ],
  );
  assert.equal(EvidenceBox({ onCheck: () => undefined }), null);
  let checks = 0;
  const box = EvidenceBox({ evidence: { estado: 'no-encontrada', faltan: ['abc1234'], comprobada_en: '2026-12-03T15:00:00.000Z' }, onCheck: () => checks++ })!;
  assert.match(shownText(box), /No están en la rama: abc1234/);
  assert.match(shownText(box), /devuélvala a su autor/);
  const button = nodesOf(box).find((node) => node.type === Button)!;
  assert.equal(shownText(button), 'Comprobar ahora');
  (button.props['onClick'] as () => void)();
  assert.equal(checks, 1);
  assert.match(
    shownText(EvidenceBox({ evidence: { estado: 'sin-acceso', motivo: 'el constructor está detenido' }, onCheck: () => undefined })),
    /el constructor está detenido/,
  );

  const { evidenceLabel } = await webModule<{ evidenceLabel(value: unknown): string }>('core/indicators.js');
  assert.equal(evidenceLabel({ comprobados: 3, resueltos: 4 }), '3 de 4 (75 %)');
  assert.equal(evidenceLabel({ sin_dato: true, spec: 'SC-2026-020' }), 'Sin dato (llega con SC-2026-020)');
});

test('Sistema → Servidor: las causas de un reinicio, los secretos que no se muestran y la espera hasta que el servidor vuelve (SC-2026-023)', async () => {
  type View = { pid: number; memoria_mb: number; supervisado: boolean; reinicios: Array<{ en: string; causa: string; detalle?: string }>; registro: string[] };
  const server = await webModule<{
    restartLabel(cause: string): string;
    secretProblem(value: string): string | undefined;
    SECRET_FIELDS: Array<{ name: string; label: string; hint: string }>;
    waitForServer(probe: () => Promise<unknown>, options: Record<string, unknown>): Promise<boolean>;
  }>('core/server.js');
  assert.deepEqual(['pedido', 'caida', 'configuracion_revertida'].map(server.restartLabel), ['Pedido', 'Caída', 'Configuración revertida']);
  assert.deepEqual(
    server.SECRET_FIELDS.map((field) => field.name),
    ['db', 'respaldo'],
  );
  assert.ok(server.secretProblem('   ') && server.secretProblem('x'.repeat(501)) && !server.secretProblem('una clave'));

  // The server goes down and comes back: the page waits for an answer after a failure, not the last one of the old server.
  let clock = 0;
  const advance = async (ms: number) => {
    clock += ms;
  };
  const answers = [true, false, false, true];
  const back = await server.waitForServer(
    async () => {
      if (!answers.shift()) throw new Error('no responde');
    },
    { intervalMs: 1000, settleMs: 60_000, timeoutMs: 180_000, sleep: advance, now: () => clock },
  );
  assert.deepEqual([back, clock], [true, 4000], 'vuelve en la respuesta que sigue a la caída');
  clock = 0;
  assert.equal(
    await server.waitForServer(
      async () => {
        throw new Error('no responde');
      },
      { intervalMs: 30_000, timeoutMs: 180_000, sleep: advance, now: () => clock },
    ),
    false,
    'a los tres minutos deja de esperar',
  );

  const { ServerStatus } = await webModule<{ ServerStatus(props: { view: View }): VNode }>('components/organisms/ServerStatus.js');
  const { KeyValueList } = await webModule<{ KeyValueList: unknown }>('components/molecules/KeyValueList.js');
  const byHandView: View = { pid: 10, memoria_mb: 200, supervisado: false, reinicios: [], registro: [] };
  const facts = nodesOf(ServerStatus({ view: byHandView })).find((node) => node.type === KeyValueList)?.props['items'] as Array<{
    label: string;
    value: unknown;
  }>;
  assert.equal(facts.find((item) => item.label === 'Supervisor')?.value, 'No: este servidor se lanzó a mano');
  assert.equal(facts.find((item) => item.label === 'Memoria')?.value, '200 MB');
  const byHand = shownText(ServerStatus({ view: byHandView }));
  assert.match(byHand, /Sin supervisor no se anotan/);
  const supervised = shownText(
    ServerStatus({
      view: {
        pid: 10,
        memoria_mb: 200,
        supervisado: true,
        reinicios: [{ en: '2026-12-04T15:00:00.000Z', causa: 'configuracion_revertida', detalle: 'kb.config.json no dejó arrancar el servidor' }],
        registro: ['2026-12-04T15:00:01.000Z supervisor: servidor listo (proceso 10)'],
      },
    }),
  );
  assert.match(supervised, /Configuración revertida/);
  assert.match(supervised, /servidor listo \(proceso 10\)/);

  const { SecretForm } = await webModule<{ SecretForm(props: Record<string, unknown>): VNode }>('components/organisms/SecretForm.js');
  const { Input } = await webModule<{ Input: unknown }>('components/atoms/Input.js');
  const form = (disabled: boolean) =>
    nodesOf(SecretForm({ field: server.SECRET_FIELDS[0], value: '', busy: false, disabled, onInput: () => undefined, onSubmit: () => undefined }));
  const input = form(false).find((node) => node.type === Input);
  assert.deepEqual([input?.props['type'], input?.props['value'], input?.props['disabled']], ['password', '', false], 'vacío: el valor actual nunca se muestra');
  assert.equal(form(true).find((node) => node.type === Input)?.props['disabled'], true, 'sin supervisor no hay quién lo guarde');
});

test('Sistema → Servidor → Configuración: las claves en tres grupos, lo pendiente de reinicio, cada campo convertido en su valor y el certificado (SC-2026-024)', async () => {
  type Key = { clave: string; valor: unknown; origen: string; aplica: string; tipo: string; ayuda: string; en_uso?: unknown };
  const server = await webModule<{
    CONFIG_GROUPS: ReadonlyArray<{ applies: string; title: string }>;
    configValueText(value: unknown): string;
    configDraft(key: Key): string;
    configValueOf(kind: string, text: string): { value?: unknown; error?: string };
    editable(key: Key): boolean;
    originLabel(origin: string): string;
    daysUntil(iso: string, now?: number): number;
    certificateProblem(text: string): string | undefined;
  }>('core/server.js');
  assert.deepEqual(
    server.CONFIG_GROUPS.map((group) => group.applies),
    ['caliente', 'reinicio', 'instalacion'],
  );
  assert.deepEqual(
    [server.configValueText(null), server.configValueText(['a', 'b']), server.configValueText([]), server.configValueText(true), server.configValueText(120)],
    ['—', 'a, b', '—', 'Sí', '120'],
  );
  const key = (over: Partial<Key>): Key => ({
    clave: 'limits.requestsPerMinute',
    valor: 120,
    origen: 'omision',
    aplica: 'caliente',
    tipo: 'numero',
    ayuda: 'x',
    ...over,
  });
  assert.equal(server.configDraft(key({ valor: ['10.0.0.0/8', '127.0.0.0/8'], tipo: 'lista' })), '10.0.0.0/8\n127.0.0.0/8', 'una lista, una por línea');
  assert.equal(server.configDraft(key({ valor: null })), '');
  assert.deepEqual(server.configValueOf('numero', ' 60 '), { value: 60 });
  assert.match(server.configValueOf('numero', '1.000').error ?? '', /entero/);
  assert.match(server.configValueOf('numero', '  ').error ?? '', /Volver al valor por omisión/, 'vacío no es un valor');
  assert.deepEqual(server.configValueOf('decimal', '0,5'), { value: 0.5 });
  assert.deepEqual(server.configValueOf('lista', '10.0.0.0/8\n 127.0.0.0/8 ,\n'), { value: ['10.0.0.0/8', '127.0.0.0/8'] });
  assert.deepEqual(server.configValueOf('fecha', '2027-03-01'), { value: '2027-03-01' });
  assert.ok(server.configValueOf('fecha', '01/03/2027').error);
  assert.deepEqual(server.configValueOf('texto', ' https://kb.empresa:8787 '), { value: 'https://kb.empresa:8787' });
  assert.deepEqual(
    [key({}), key({ aplica: 'reinicio' }), key({ aplica: 'instalacion' }), key({ clave: 'port', origen: 'entorno', aplica: 'reinicio' })].map(server.editable),
    [true, true, false, false],
    'ni las de la instalación ni las que fija una variable de entorno',
  );
  assert.equal(server.originLabel('omision'), 'Por omisión');
  assert.equal(server.daysUntil('2027-01-28T00:00:00.000Z', Date.parse('2026-12-04T00:00:00.000Z')), 55);
  assert.match(server.certificateProblem('-----BEGIN PRIVATE KEY-----\nabc') ?? '', /clave privada/);
  assert.match(server.certificateProblem('un texto cualquiera') ?? '', /PEM/);
  assert.equal(server.certificateProblem('-----BEGIN CERTIFICATE-----\nabc\n-----END CERTIFICATE-----\n'), undefined);

  const { ConfigKeys } = await webModule<{ ConfigKeys(props: Record<string, unknown>): VNode }>('components/organisms/ConfigKeys.js');
  const { Button } = await webModule<{ Button: unknown }>('components/atoms/Button.js');
  const view = {
    claves: [
      key({ origen: 'archivo', valor: 60 }),
      key({ clave: 'auth.personalTokensUntil', valor: null, tipo: 'fecha' }),
      key({ clave: 'admin.allowedNetworks', aplica: 'reinicio', tipo: 'lista', valor: ['10.0.0.0/8'], origen: 'archivo', en_uso: null }),
      key({ clave: 'vaultDir', aplica: 'instalacion', tipo: 'texto', valor: 'C:\\kb\\vault', origen: 'archivo' }),
    ],
    pendiente_de_reinicio: ['admin.allowedNetworks'],
    sin_contrasena: 3,
  };
  const props = (editing: string | null) => ({
    view,
    editing,
    draft: '',
    busy: false,
    onEdit: () => undefined,
    onDraft: () => undefined,
    onSave: () => undefined,
    onDefault: () => undefined,
    onCancel: () => undefined,
  });
  const table = ConfigKeys(props(null));
  const text = shownText(table);
  for (const title of ['Se aplican al guardar', 'Se aplican al reiniciar', 'Solo en la instalación']) assert.match(text, new RegExp(title));
  assert.match(text, /Pendiente de reinicio/);
  assert.match(text, /en uso: —/, 'el servidor corre sin redes: solo esta máquina');
  const changeButtons = nodesOf(table).filter((node) => node.type === Button && shownText(node.props.children) === 'Cambiar');
  assert.equal(changeButtons.length, 3, 'la de la instalación no se cambia');
  // While the cut of the personal tokens is being changed, the form says who loses the access.
  const editingCut = nodesOf(ConfigKeys(props('auth.personalTokensUntil'))).find(
    (node) => (node.props['item'] as Key | undefined)?.clave === 'auth.personalTokensUntil' && typeof node.type === 'function',
  );
  assert.ok(editingCut);
  const form = (editingCut.type as (props: Record<string, unknown>) => VNode)(editingCut.props);
  assert.match(shownText(form), /3 persona\(s\) activa\(s\) no tienen contraseña/);
  assert.ok(!nodesOf(form).some((node) => shownText(node.props.children) === 'Volver al valor por omisión'), 'sin valor en el archivo, no hay a qué volver');

  const { CertificateBox } = await webModule<{ CertificateBox(props: Record<string, unknown>): VNode }>('components/organisms/CertificateBox.js');
  const now = Date.parse('2026-12-04T12:00:00.000Z');
  const box = (current?: { vence: string; sujeto: string }, next?: { vence: string; sujeto: string }) =>
    CertificateBox({ current, next, file: null, busy: false, now, onFile: () => undefined, onSubmit: () => undefined });
  assert.match(shownText(box()), /no usa TLS/);
  const { KeyValueList } = await webModule<{ KeyValueList: unknown }>('components/molecules/KeyValueList.js');
  const withNext = box({ vence: '2027-01-28T12:00:00.000Z', sujeto: 'CN=kb-murano.viamatica.com' }, { vence: '2027-04-28T12:00:00.000Z', sujeto: 'CN=kb' });
  const facts = nodesOf(withNext).find((node) => node.type === KeyValueList)?.props['items'] as Array<{ label: string; value: string }>;
  assert.match(facts.find((item) => item.label === 'Vence')?.value ?? '', /en 55 día\(s\)/);
  assert.match(facts.find((item) => item.label === 'Al reiniciar')?.value ?? '', /Toma el certificado nuevo/);
  const submit = nodesOf(box({ vence: '2027-01-28T12:00:00.000Z', sujeto: 'CN=kb' })).find((node) => node.type === Button);
  assert.equal(submit?.props['disabled'], true, 'sin archivo elegido no hay qué enviar');
});

test('Sistema → Servidor → Respaldo: la programación, los respaldos con su prueba, y sin clave nada corre (SC-2026-025)', async () => {
  type BackupRow = {
    id: string;
    en: string;
    origen: string;
    por: string;
    resultado: 'ok' | 'fallo';
    motivo?: string;
    duracion_s: number;
    tamano?: number;
    prueba?: unknown;
  };
  const backups = await webModule<{
    scheduleText(schedule: { hora: string | null; conservar: number }): string;
    scheduleProblems(hour: string, kept: string): { hora?: string; conservar?: string };
    scheduleBody(hour: string, kept: string): unknown;
    backupResultText(record: BackupRow): string;
    testText(test: unknown): string;
    canTest(view: unknown, record: BackupRow): boolean;
  }>('core/backups.js');
  assert.equal(backups.scheduleText({ hora: '13:00', conservar: 30 }), 'Todos los días a las 13:00; conserva los 30 más nuevos');
  assert.match(backups.scheduleText({ hora: null, conservar: 30 }), /^Sin programar/);
  assert.deepEqual(backups.scheduleProblems('', '30'), {}, 'sin hora es válido: no respalda solo');
  assert.deepEqual(Object.keys(backups.scheduleProblems('25:00', '0')).sort(), ['conservar', 'hora']);
  assert.deepEqual(backups.scheduleBody(' ', '7'), { hora: null, conservar: 7 });
  const good: BackupRow = {
    id: 'kb-respaldo-20261207-1300',
    en: '2026-12-07T18:00:00.000Z',
    origen: 'programado',
    por: 'servidor',
    resultado: 'ok',
    duracion_s: 12.5,
    tamano: 2_097_152,
  };
  const failed: BackupRow = {
    id: 'fallo-20261208T180000',
    en: '2026-12-08T18:00:00.000Z',
    origen: 'programado',
    por: 'servidor',
    resultado: 'fallo',
    motivo: 'sin clave',
    duracion_s: 0,
  };
  assert.equal(backups.backupResultText(failed), 'Falló: sin clave');
  assert.equal(backups.testText(undefined), 'Sin probar');
  assert.match(
    backups.testText({
      en: '2026-12-07T19:00:00.000Z',
      resultado: 'ok',
      notas: 2040,
      commits: 980,
      problemas: [],
      hallazgos: ['3 enlace(s) roto(s)'],
      por: 'jefa',
    }),
    /2040 notas, 980 commits; el vault trae 3 enlace\(s\) roto\(s\)/,
  );
  const view = { programacion: { hora: '13:00', conservar: 30 }, destino: 'C:\\kb\\respaldos', clave_cargada: true, respaldos: [failed, good] };
  assert.deepEqual(
    [backups.canTest(view, good), backups.canTest(view, failed), backups.canTest({ ...view, clave_cargada: false }, good)],
    [true, false, false],
  );
  assert.equal(backups.canTest({ ...view, en_curso: { tipo: 'respaldo', desde: '2026-12-08T18:00:00.000Z' } }, good), false, 'uno a la vez');

  const { BackupBox } = await webModule<{ BackupBox(props: Record<string, unknown>): VNode }>('components/organisms/BackupBox.js');
  const { Button } = await webModule<{ Button: unknown }>('components/atoms/Button.js');
  const props = (over: Record<string, unknown> = {}) => ({
    view,
    hour: '13:00',
    kept: '30',
    errors: {},
    busy: { start: false, schedule: false, test: false },
    onHour: () => undefined,
    onKept: () => undefined,
    onSchedule: () => undefined,
    onStart: () => undefined,
    onTest: () => undefined,
    ...over,
  });
  const buttons = (node: VNode) => nodesOf(node).filter((one) => one.type === Button);
  const start = (node: VNode) => buttons(node).find((one) => shownText(one.props.children) === 'Respaldar ahora');
  assert.equal(start(BackupBox(props()))?.props['disabled'], false);
  assert.equal(buttons(BackupBox(props())).filter((one) => shownText(one.props.children) === 'Probar la restauración').length, 1, 'solo el correcto se prueba');
  const keyless = BackupBox(props({ view: { ...view, clave_cargada: false } }));
  assert.equal(start(keyless)?.props['disabled'], true, 'sin clave no se respalda');
  assert.match(shownText(keyless), /Falta la clave del respaldo/);
  assert.match(
    shownText(BackupBox(props({ view: { ...view, en_curso: { tipo: 'prueba', desde: '2026-12-08T18:00:00.000Z', id: good.id } } }))),
    /Probando la restauración/,
  );
});

test('Sistema → Servidor → Respaldo con una clave corta no respalda y lo dice; la pestaña muestra la huella de descifrar.mjs; el formulario no envía una clave del respaldo corta (SC-2026-040)', async () => {
  const backups = await webModule<{
    canBackUp(view: unknown): boolean;
    cipherText(view: unknown): string;
    testText(test: unknown): string;
  }>('core/backups.js');
  const fingerprint = 'e4'.repeat(32);
  const view = {
    programacion: { hora: '13:00', conservar: 30 },
    destino: 'C:\\kb\\respaldos',
    clave_cargada: true,
    clave_corta: false,
    descifrador_sha256: fingerprint,
    respaldos: [],
  };
  const short = { ...view, clave_corta: true };
  const keyless = { ...view, clave_cargada: false };
  const busy = { ...view, en_curso: { tipo: 'prueba', desde: '2026-12-08T18:00:00.000Z' } };
  assert.deepEqual([view, short, keyless, busy].map(backups.canBackUp), [true, false, false, false]);
  assert.deepEqual([view, short, keyless].map(backups.cipherText), [
    'Siempre, con la clave del respaldo',
    'La clave es demasiado corta: no se respalda',
    'Falta la clave: no se respalda',
  ]);
  assert.match(
    backups.testText({
      en: '2026-12-17T18:51:00.000Z',
      resultado: 'ok',
      notas: 2082,
      commits: 1778,
      problemas: [],
      avisos: ['no se comprobó X'],
      por: 'admin',
    }),
    /2082 notas, 1778 commits; no se comprobó X$/,
  );

  const { BackupBox } = await webModule<{ BackupBox(props: Record<string, unknown>): VNode }>('components/organisms/BackupBox.js');
  const { Button } = await webModule<{ Button: unknown }>('components/atoms/Button.js');
  const box = (shown: unknown) =>
    BackupBox({
      view: shown,
      hour: '13:00',
      kept: '30',
      errors: {},
      busy: { start: false, schedule: false, test: false },
      onHour: () => undefined,
      onKept: () => undefined,
      onSchedule: () => undefined,
      onStart: () => undefined,
      onTest: () => undefined,
    });
  const start = (node: VNode) => nodesOf(node).find((one) => one.type === Button && shownText(one.props.children) === 'Respaldar ahora');
  assert.equal(start(box(short))?.props['disabled'], true, 'con la clave corta no se respalda');
  assert.match(shownText(box(short)), /La clave del respaldo es demasiado corta/);
  assert.doesNotMatch(shownText(box(view)), /demasiado corta/);
  assert.doesNotMatch(shownText(box(keyless)), /demasiado corta/, 'sin clave, el aviso es el de la falta');
  const { KeyValueList } = await webModule<{ KeyValueList: unknown }>('components/molecules/KeyValueList.js');
  const facts = nodesOf(box(view)).find((one) => one.type === KeyValueList)?.props['items'] as Array<{ label: string; value: unknown }>;
  assert.equal(shownText(facts.find((fact) => fact.label === 'Huella de descifrar.mjs (sha256)')?.value), fingerprint, 'la huella, para guardarla aparte');
  assert.equal(shownText(facts.find((fact) => fact.label === 'Cifrado')?.value), 'Siempre, con la clave del respaldo');

  const server = await webModule<{ secretProblem(value: string, name?: string): string | undefined }>('core/server.js');
  assert.equal(server.secretProblem('diecinueve-letras-x', 'respaldo'), 'La clave del respaldo lleva 20 caracteres o más.');
  assert.equal(server.secretProblem(`${'a'.repeat(18)}n\u0303`, 'respaldo'), 'La clave del respaldo lleva 20 caracteres o más.', 'la ñ cuenta una');
  assert.equal(server.secretProblem('diecinueve-letras-xy', 'respaldo'), undefined);
  assert.equal(server.secretProblem('corta', 'db'), undefined, 'el mínimo es solo de la clave del respaldo');
});

test('cuentas desde el panel (SC-2026-026): un lector llega a «Mi cuenta», la ficha propia no ofrece quitar el segundo factor, el aviso del token no sale con contraseña, y el alta, las sesiones y las aplicaciones', async () => {
  const { homeFor, resolveRoute } = await webModule<{ homeFor(role: string): string; resolveRoute(path: string, role: string): { page: unknown } | undefined }>(
    'routes.js',
  );
  const { AccountPage } = await webModule<{ AccountPage: unknown }>('pages/AccountPage.js');
  for (const role of ['lector', 'contribuidor']) {
    assert.equal(homeFor(role), '/cuenta', `${role}: empieza en su cuenta`);
    assert.equal(resolveRoute(homeFor(role), role)?.page, AccountPage, `${role}: no es «Página no encontrada»`);
  }

  const { expiryNotice } = await webModule<{
    expiryNotice(session: { token: string; user: Record<string, unknown> } | null, now: number): { text: string; action?: { to: string } } | undefined;
  }>('core/session.js');
  const now = Date.parse('2026-12-08T12:00:00Z');
  const user = { user: 'jefa', name: 'Jefa', role: 'admin', expires: '2026-12-12T12:00:00Z' };
  assert.deepEqual(expiryNotice({ token: 'kb_personal', user }, now), {
    text: 'Su token vence en 4 día(s).',
    action: { to: '/usuarios/jefa', label: 'Renovar el token' },
  });
  assert.equal(expiryNotice({ token: 'kbp_sesion', user }, now), undefined, 'una sesión con contraseña no vino con ese token');
  assert.equal(expiryNotice(null, now), undefined);

  const { AccountCard } = await webModule<{ AccountCard(props: Record<string, unknown>): VNode }>('components/organisms/AccountCard.js');
  const { Button } = await webModule<{ Button: unknown }>('components/atoms/Button.js');
  const { Link } = await webModule<{ Link: unknown }>('components/atoms/Link.js');
  const status = { usuario: 'jefa', contrasena: 'propia', fallos: 0, segundo_factor: 'activo', segundo_factor_obligatorio: true, codigos_respaldo: 9 };
  const noop = () => undefined;
  const handlers = { onTemporary: noop, onReset: noop, onUnlock: noop, onRemoveFactor: noop };
  const buttons = (node: VNode) =>
    nodesOf(node)
      .filter((child) => child.type === Button)
      .map(shownText);
  assert.ok(buttons(AccountCard({ status, ...handlers })).includes('Quitar segundo factor'), 'sobre otro, sí');
  const own = AccountCard({ status, self: true, ...handlers });
  assert.equal(buttons(own).includes('Quitar segundo factor'), false, 'sobre uno mismo, no');
  assert.equal(nodesOf(own).find((node) => node.type === Link)?.props['to'], '/cuenta', 'lleva a «Mi cuenta»');

  const users = await webModule<{
    toNewUser(values: Record<string, unknown>): Record<string, unknown>;
    validateUser(values: Record<string, unknown>, check: Record<string, unknown>): Record<string, string | undefined>;
  }>('core/users.js');
  const values = {
    usuario: 'nora',
    nombre: 'Nora Nueva',
    email: 'nora@test.local',
    rol: 'contribuidor',
    todos: false,
    proyectos: ['ERP'],
    dias: '30',
    vence: '',
  };
  assert.deepEqual(users.toNewUser({ ...values, entrega: 'enlace' }), {
    usuario: 'nora',
    nombre: 'Nora Nueva',
    email: 'nora@test.local',
    rol: 'contribuidor',
    proyectos: ['ERP'],
    dias: 30,
    entrega: 'enlace',
  });
  assert.equal(users.toNewUser({ ...values, servicio: true, entrega: 'enlace' })['servicio'], true);
  assert.equal('entrega' in users.toNewUser({ ...values, servicio: true, entrega: 'enlace' }), false, 'una de servicio recibe solo su token');
  const check = {
    mode: 'create',
    roles: ['lector', 'contribuidor', 'revisor', 'admin'],
    initial: values,
    today: '2026-12-08',
    latest: '2027-12-08',
    self: false,
  };
  assert.match(users.validateUser({ ...values, servicio: true, rol: 'revisor' }, check)['rol'] ?? '', /como mucho a contribuidor/);
  assert.match(users.validateUser({ ...values, servicio: true, dias: '' }, check)['dias'] ?? '', /número entero de días/, 'los días, elegidos a mano');
  assert.deepEqual(users.validateUser({ ...values, servicio: true }, check), {});

  const { NewUserReveal } = await webModule<{ NewUserReveal(props: Record<string, unknown>): VNode }>('components/organisms/NewUserReveal.js');
  const person = { user: 'nora', name: 'Nora Nueva', role: 'contribuidor', expires: '2027-01-07T12:00:00Z', service: false };
  const ids = (node: VNode) =>
    nodesOf(node)
      .map((child) => child.props['id'])
      .filter((id) => typeof id === 'string' && /^(enlace|token)-/.test(id));
  const link = 'https://kb.test:8787/cuenta/restablecer?codigo=abc';
  assert.deepEqual(ids(NewUserReveal({ created: { usuario: person, enlace: link, vence: '2026-12-09T12:00:00Z' }, onDone: noop })), ['enlace-primer-ingreso']);
  assert.deepEqual(ids(NewUserReveal({ created: { usuario: person, enlace: link, vence: '2026-12-09T12:00:00Z', token: 'kb_x' }, onDone: noop })), [
    'enlace-primer-ingreso',
    'token-emitido',
  ]);
  assert.match(shownText(NewUserReveal({ created: { usuario: { ...person, service: true }, token: 'kb_x' }, onDone: noop })), /secretos del script/);

  const { OwnSessions } = await webModule<{ OwnSessions(props: Record<string, unknown>): VNode }>('components/organisms/OwnSessions.js');
  const here = { direccion: '10.10.80.70', abierta: '2026-12-08T11:00:00Z', vence: '2026-12-08T12:30:00Z', actual: true };
  const alone = nodesOf(OwnSessions({ sessions: [here], busy: false, failure: null, onCloseOthers: noop })).find((node) => node.type === Button);
  assert.deepEqual([shownText(alone), alone?.props['disabled']], ['No hay otras sesiones', true]);
  const two = OwnSessions({
    sessions: [here, { ...here, direccion: '10.10.80.5', actual: false }],
    tokenExpires: '2027-01-07T12:00:00Z',
    busy: false,
    failure: null,
    onCloseOthers: noop,
  });
  assert.deepEqual(
    [shownText(nodesOf(two).find((node) => node.type === Button)), nodesOf(two).find((node) => node.type === Button)?.props['disabled']],
    ['Cerrar las demás (1)', false],
  );
  assert.match(shownText(two), /Esta sesión/);
  assert.match(shownText(two), /Su token personal vence el/);

  const { OwnWork } = await webModule<{ OwnWork(props: Record<string, unknown>): VNode }>('components/organisms/OwnWork.js');
  const work = shownText(
    OwnWork({
      returned: [
        { id: 'FIX-ERP-1', titulo: 'Cobro duplicado', proyecto: 'ERP', motivo: 'El commit no está en la rama', devuelta_por: 'rita', fecha: '2026-12-07' },
      ],
      proposals: [
        {
          id: 'PRP-ERP-20261207-ABCD',
          titulo: 'Corregir el módulo',
          estado_propuesta: 'rechazada',
          fecha_revision: '2026-12-07',
          resolucion: 'Ya estaba corregido',
        },
      ],
      total: 1,
    }),
  );
  assert.match(work, /Devuelta por rita.*El commit no está en la rama/);
  assert.match(work, /Rechazada.*PRP-ERP-20261207-ABCD.*Ya estaba corregido/);

  const clients = await webModule<{ clientProblems(nombre: string, puerto: string): Record<string, string> }>('core/oauth-clients.js');
  assert.deepEqual(clients.clientProblems('Claude Code de Jorge', '8080'), {});
  assert.deepEqual(Object.keys(clients.clientProblems(' ', '80')), ['nombre', 'puerto'], 'sin nombre ni un puerto reservado');
});

test('«Editar campos» ofrece lo que el esquema permite aunque falte: la rama principal, el repositorio del módulo entre los del proyecto, los responsables y los decisores; los enlaces se agregan con el buscador (SC-2026-027)', async () => {
  const entries = await webModule<
    EntriesModule & {
      editableFields(type: string, frontmatter: Record<string, unknown>, project?: { repositorios?: string[] }): EditableField[];
      addableLinks(fields: EditableField[]): Array<{ name: string; people: boolean; single: boolean }>;
      wikilinkTo(id: string): string;
    }
  >('core/entries.js');
  const repos = ['https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git', 'https://gitlab.viamatica.com/murano1/murano-v2/erp/erp_reportes.git'];
  const module = Object.fromEntries(entries.editableFields('modulo', { tipo: 'modulo' }, { repositorios: repos }).map((field) => [field.name, field]));
  assert.equal(module['repositorio']?.kind, 'choice', 'el repositorio del módulo se elige');
  assert.deepEqual(module['repositorio']?.options, ['', ...repos], 'entre los del proyecto');
  assert.equal(module['rama_principal']?.kind, 'text');
  assert.equal(module['responsables']?.kind, 'links');
  assert.equal(
    entries.editableFields('modulo', { tipo: 'modulo' }).find((field) => field.name === 'repositorio')?.kind,
    'text',
    'sin los del proyecto, se escribe',
  );
  assert.equal(entries.editableFields('proyecto', { tipo: 'proyecto' }).find((field) => field.name === 'rama_principal')?.kind, 'text');
  assert.equal(entries.editableFields('decision', { tipo: 'decision' }).find((field) => field.name === 'decisores')?.kind, 'links');

  const fix = entries.editableFields('fix', { tipo: 'fix', responsable: 'desconocido' });
  const responsible = fix.find((field) => field.name === 'responsable');
  assert.equal(responsible?.kind, 'link', 'el responsable es un enlace solo');
  const initial = { responsable: entries.fieldDraft(responsible!) };
  assert.deepEqual(initial, { responsable: [] }, '«desconocido» se lee como nadie');
  assert.deepEqual(entries.fieldOperations([responsible!], initial, initial), [], 'sin elegir, queda como estaba');
  assert.deepEqual(entries.fieldOperations([responsible!], initial, { responsable: [entries.wikilinkTo('USR-jagurto')] }), [
    { op: 'set_field', campo: 'responsable', valor: '[[USR-jagurto]]' },
  ]);
  const named = entries.editableFields('fix', { tipo: 'fix', responsable: '[[USR-jagurto]]' }).find((field) => field.name === 'responsable')!;
  assert.deepEqual(
    entries.fieldOperations([named], { responsable: ['[[USR-jagurto]]'] }, { responsable: [] }),
    [{ op: 'set_field', campo: 'responsable', valor: null }],
    'quitarlo lo borra',
  );

  const targets = entries.addableLinks(entries.editableFields('modulo', { tipo: 'modulo' }));
  assert.deepEqual(
    targets.map((target) => [target.name, target.people, target.single]),
    [
      ['afecta', false, false],
      ['relacionados', false, false],
      ['reemplaza', false, false],
      ['tablas', false, false],
      ['responsables', true, false],
    ],
  );
  assert.ok(entries.addableLinks(fix).some((target) => target.name === 'responsable' && target.people && target.single));

  // The fields form no longer asks for an ID: it searches.
  const form = await source('components/organisms/FieldsForm.js');
  assert.ok(form.includes('EntryPicker') && !form.includes('ID de la entrada'), 'buscar, no escribir el ID');
  const create = await source('components/organisms/EntryForm.js');
  assert.ok(create.includes('EntryPicker') && !create.includes('Un ID por línea'), 'al crear, también');

  const { EntryPicker } = await webModule<{ EntryPicker(props: Record<string, unknown>): VNode }>('components/molecules/EntryPicker.js');
  const hit = (id: string, estado = 'vigente') => ({ id, titulo: `Entrada ${id}`, tipo: 'usuario', estado, version: 'v', score: 1, fragmento: '' });
  const picked: string[] = [];
  const picker = EntryPicker({
    id: 'enlace',
    query: 'jag',
    results: [hit('USR-jagurto'), hit('USR-mcardenas'), hit('USR-viejo', 'archivado')],
    exclude: ['USR-mcardenas'],
    busy: false,
    onQuery: () => undefined,
    onSearch: () => undefined,
    onPick: (id: string) => picked.push(id),
  });
  const text = shownText(picker);
  assert.ok(text.includes('USR-jagurto') && !text.includes('USR-mcardenas') && !text.includes('USR-viejo'), 'ni lo ya elegido ni lo retirado');
  const button = nodesOf(picker).find((node) => shownText(node).includes('USR-jagurto ·') && typeof node.props['onClick'] === 'function');
  assert.ok(button, 'cada encontrada se elige con un botón');
  (button.props['onClick'] as () => void)();
  assert.deepEqual(picked, ['USR-jagurto']);
});

test('Entradas filtra por módulo, estado, etiqueta y fecha, excluye un tipo, elige el orden y deja los filtros en la dirección (SC-2026-027)', async () => {
  const filters = await webModule<{
    entriesPath(filters: Record<string, string>, offset: number, types?: string[]): string;
    filtersQuery(filters: Record<string, string>): Record<string, string>;
    filtersFromQuery(params: Record<string, string>): Record<string, string> | undefined;
    NO_FILTERS: Record<string, string>;
  }>('core/entry-filters.js');
  const chosen = {
    ...filters.NO_FILTERS,
    proyecto: 'ERP',
    modulo: 'MOD-ERP-CXC',
    estado: 'resuelto',
    etiqueta: ' cobranza ',
    desde: '2026-11-01',
    orden: 'titulo',
  };
  const list = filters.entriesPath(chosen, 0);
  assert.equal(
    list,
    '/entries?limit=50&project=ERP&excluir_tipo=tabla&modulo=MOD-ERP-CXC&estado=resuelto&tags=cobranza&actualizado_desde=2026-11-01&orden=titulo',
  );
  assert.equal(
    filters.entriesPath({ ...chosen, q: 'anticipo' }, 0),
    '/entries/search?limit=50&project=ERP&excluir_tipo=tabla&modulo=MOD-ERP-CXC&estado=resuelto&tags=cobranza&actualizado_desde=2026-11-01&q=anticipo',
    'la búsqueda filtra por módulo, estado y etiqueta, no por fecha ni orden',
  );
  assert.equal(
    filters.entriesPath({ ...filters.NO_FILTERS, tipo: 'tabla', excluir: '1' }, 0, ['fix', 'tabla', 'modulo']),
    '/entries?limit=50&tipo=fix%2Cmodulo',
    'todos menos las tablas',
  );
  assert.equal(filters.entriesPath({ ...filters.NO_FILTERS, desde: 'ayer' }, 0), '/entries?limit=50&excluir_tipo=tabla', 'una fecha mal escrita no se envía');
  assert.equal(
    filters.entriesPath({ ...filters.NO_FILTERS, tipo: '*' }, 0),
    '/entries?limit=50',
    '«Todos, también las tablas» no filtra por tipo (SC-2026-030)',
  );

  const query = filters.filtersQuery({ ...chosen, etiqueta: 'cobranza' });
  assert.deepEqual(
    query,
    { proyecto: 'ERP', modulo: 'MOD-ERP-CXC', estado: 'resuelto', etiqueta: 'cobranza', desde: '2026-11-01', orden: 'titulo' },
    'solo lo que tiene valor',
  );
  assert.deepEqual(filters.filtersFromQuery(query), { ...filters.NO_FILTERS, ...query }, 'la dirección copiada abre la misma lista');
  assert.equal(filters.filtersFromQuery({ id: 'x' }), undefined, 'sin filtros en la dirección, lo recordado');

  const { openingView } = await webModule<{
    openingView(
      remembered: { filters: Record<string, string>; offset: number },
      q: string | undefined,
      params?: Record<string, string>,
    ): { filters: Record<string, string>; offset: number };
  }>('pages/EntriesPage.js');
  const remembered = { filters: { ...filters.NO_FILTERS, tipo: 'fix' }, offset: 50 };
  assert.deepEqual(openingView(remembered, undefined, { estado: 'resuelto', orden: 'creado' }), {
    filters: { ...filters.NO_FILTERS, estado: 'resuelto', orden: 'creado' },
    offset: 0,
  });

  await createFix();
  const answered = await callApi(
    'GET',
    filters.entriesPath({ ...filters.NO_FILTERS, proyecto: 'ERP', estado: 'reportado', etiqueta: 'cobro', desde: '2026-01-01', orden: 'creado' }, 0),
  );
  assert.equal(answered.status, 200, JSON.stringify(answered.body));
  const searched = await callApi(
    'GET',
    filters.entriesPath({ ...filters.NO_FILTERS, q: 'cobro', modulo: 'MOD-ERP-CXC', estado: 'reportado', etiqueta: 'cobro' }, 0),
  );
  assert.equal(searched.status, 200, JSON.stringify(searched.body));
  const page = await source('pages/EntriesPage.js');
  assert.ok(page.includes('replaceQuery') && page.includes('/entradas/eliminadas'), 'la dirección lleva los filtros y la página enlaza la papelera');
});

test('ante un conflicto de versión el panel conserva lo escrito, dice qué cambió el otro y ofrece aplicar lo suyo si no choca; el borrador sobrevive a una recarga (SC-2026-027)', async () => {
  const conflicts = await webModule<{
    conflictOf(
      base: { frontmatter: Record<string, unknown>; body: string },
      current: { frontmatter: Record<string, unknown>; body: string },
      operations: Operation[],
    ): { other: { fields: string[]; sections: string[] }; clashes: Array<{ part: string; label: string; mine: string; theirs: string }> };
  }>('core/conflicts.js');
  const base = {
    frontmatter: { severidad: 'baja', estado_cambio: 'reportado', actualizado: '2026-12-01' },
    body: '# Cobro\n\n## Problema\n\nSe cobra dos veces.\n\n## Solución\n\nPendiente.\n',
  };
  const current = {
    frontmatter: { severidad: 'alta', estado_cambio: 'reportado', actualizado: '2026-12-09' },
    body: '# Cobro\n\n## Problema\n\nSe cobra dos veces al confirmar.\n\n## Solución\n\nPendiente.\n',
  };
  const apart = conflicts.conflictOf(base, current, [
    { op: 'set_field', campo: 'estado_cambio', valor: 'en-analisis' },
    { op: 'replace_section', seccion: 'Solución', contenido: 'Se valida antes de cobrar.' },
  ]);
  assert.deepEqual(apart.other, { fields: ['severidad'], sections: ['Problema'] }, 'lo que cambió el otro, sin la fecha de actualización');
  assert.deepEqual(apart.clashes, [], 'lo de cada uno toca partes distintas');
  const clash = conflicts.conflictOf(base, current, [
    { op: 'set_field', campo: 'severidad', valor: 'media' },
    { op: 'replace_section', seccion: 'problema', contenido: 'Se cobra dos veces con tarjeta.' },
  ]);
  assert.deepEqual(clash.clashes, [
    { part: 'campo:severidad', label: 'Severidad', mine: 'media', theirs: 'alta' },
    { part: 'seccion:problema', label: 'problema', mine: 'Se cobra dos veces con tarjeta.', theirs: 'Se cobra dos veces al confirmar.' },
  ]);

  const { ConflictPanel } = await webModule<{ ConflictPanel(props: Record<string, unknown>): VNode }>('components/organisms/ConflictPanel.js');
  const panelOf = (conflict: unknown) => ConflictPanel({ conflict, busy: false, onApply: () => undefined, onDiscard: () => undefined });
  const calm = shownText(panelOf(apart));
  assert.match(calm, /Lo que usted escribió sigue en el formulario/);
  assert.match(calm, /Severidad/);
  assert.match(calm, /Aplicar lo mío sobre la versión nueva/);
  const hard = shownText(panelOf(clash));
  assert.match(hard, /compare y decida/);
  assert.ok(hard.includes('media') && hard.includes('alta'), 'las dos versiones lado a lado');
  assert.match(hard, /Aplicar lo mío de todos modos/);
  const page = await source('pages/EntryDetailPage.js');
  assert.ok(!page.includes('Cancele para ver la versión actual'), 'ya no pide cancelar y rehacer');

  // The draft is kept in the tab's storage, for the person signed in: a reload keeps it, and one typed over another
  // version shows instead of being lost.
  const memory = new Map<string, string>();
  const storage = {
    getItem: (name: string) => memory.get(name) ?? null,
    setItem: (name: string, value: string) => void memory.set(name, value),
    removeItem: (name: string) => void memory.delete(name),
    key: (index: number) => [...memory.keys()][index] ?? null,
    get length() {
      return memory.size;
    },
  };
  const proxy = new Proxy(storage, {
    ownKeys: () => [...memory.keys()],
    getOwnPropertyDescriptor: (_target, name) =>
      memory.has(String(name)) ? { enumerable: true, configurable: true, value: memory.get(String(name)) } : undefined,
  });
  const saved = (globalThis as { sessionStorage?: unknown }).sessionStorage;
  Object.assign(globalThis, { sessionStorage: proxy });
  const { appStore } = await webModule<{ appStore: { set(update: Record<string, unknown>): void } }>('core/state.js');
  const drafts = await webModule<{
    keepDraft(key: string, value: unknown, initial?: unknown): void;
    draftOr<T>(key: string, initial: T): T;
    draftsElsewhere(prefix: string, current: string): Array<{ key: string; value: unknown }>;
    discardDrafts(): void;
  }>('hooks/useDraft.js');
  const { staleText } = await webModule<{ staleText(drafts: Array<{ key: string; value: unknown }>): string }>('pages/EntryDetailPage.js');
  try {
    appStore.set({ session: { token: 'kbp_x', user: { user: 'ana', name: 'Ana', role: 'revisor' } } });
    drafts.keepDraft('entrada:FIX-ERP-1@v1#campos:valores', { severidad: 'alta' }, { severidad: 'baja' });
    drafts.keepDraft('entrada:FIX-ERP-1@v1#campos:motivo', '', '');
    assert.deepEqual([...memory.keys()], ['kb-borrador:ana|entrada:FIX-ERP-1@v1#campos:valores'], 'solo lo que cambió, y de esta persona');
    const stale = drafts.draftsElsewhere('entrada:FIX-ERP-1@', 'entrada:FIX-ERP-1@v2');
    assert.deepEqual(stale, [{ key: 'entrada:FIX-ERP-1@v1#campos:valores', value: { severidad: 'alta' } }], 'escrito sobre otra versión');
    assert.equal(staleText(stale), 'campos:valores · severidad: alta');
    assert.deepEqual(drafts.draftsElsewhere('entrada:FIX-ERP-1@', 'entrada:FIX-ERP-1@v1'), [], 'la misma versión no es de otra');
    appStore.set({ session: { token: 'kbp_y', user: { user: 'beto', name: 'Beto', role: 'revisor' } } });
    assert.deepEqual(drafts.draftsElsewhere('entrada:FIX-ERP-1@', 'entrada:FIX-ERP-1@v2'), [], 'otra persona no ve el borrador de Ana');
    drafts.discardDrafts();
    assert.equal(memory.size, 0, '«Salir» los borra');
  } finally {
    appStore.set({ session: null });
    Object.assign(globalThis, { sessionStorage: saved });
  }
});

test('la papelera, las opciones del módulo, el historial con «Ver más» y «Eliminar» oculto con contenido (SC-2026-027)', async () => {
  const { DeletedEntriesTable } = await webModule<{ DeletedEntriesTable(props: Record<string, unknown>): VNode }>(
    'components/organisms/DeletedEntriesTable.js',
  );
  const row = {
    id: 'CON-ERP-20261209-AB12',
    titulo: 'Retención de anticipos',
    tipo: 'conocimiento',
    proyecto: 'ERP',
    eliminada_por: 'Revisora',
    eliminada_en: '2026-12-09T10:00:00-05:00',
    commit: 'abc',
    propuesta: 'PRP-ERP-20261209-CD34',
    motivo: 'Duplicada.',
  };
  const restored: string[] = [];
  type Column = { key: string; label: string; render(row: unknown): unknown };
  const columnsOf = (table: VNode) => table.props['columns'] as Column[];
  const cells = (table: VNode, data: unknown) => columnsOf(table).map((column) => column.render(data));
  const withAction = DeletedEntriesTable({ rows: [row], onRestore: (entry: { id: string }) => restored.push(entry.id) });
  const text = shownText(cells(withAction, row));
  assert.ok(
    ['Retención de anticipos', 'Revisora', 'Duplicada.', 'PRP-ERP-20261209-CD34'].every((part) => text.includes(part)),
    'qué, quién y por qué',
  );
  assert.ok(
    nodesOf(cells(withAction, row)).some((node) => node.props['to'] === '/propuestas/PRP-ERP-20261209-CD34'),
    'con su propuesta',
  );
  const restore = nodesOf(cells(withAction, row)).find((node) => typeof node.props['onClick'] === 'function');
  assert.ok(restore, 'con «Restaurar»');
  (restore.props['onClick'] as () => void)();
  assert.deepEqual(restored, [row.id]);
  assert.ok(!columnsOf(DeletedEntriesTable({ rows: [row] })).some((column) => column.label === 'Acción'), 'el revisor no restaura');

  const { ModuleOptionsTable } = await webModule<{ ModuleOptionsTable(props: Record<string, unknown>): VNode }>('components/organisms/ModuleOptionsTable.js');
  const option = { id: 'OPC-ERP-CXC-ANT', titulo: 'Registro de anticipos', estado: 'vigente', verificacion: 'pendiente', nombrada_por: 3 };
  const options = ModuleOptionsTable({ options: [option] });
  assert.deepEqual(
    columnsOf(options).map((column) => column.label),
    ['Opción', 'Estado', 'Verificación', 'La nombran'],
  );
  assert.equal(shownText(cells(options, option).at(-1)), '3 entradas');

  const { resolveRoute } = await webModule<{ resolveRoute(path: string, role: string): { page: unknown } | undefined }>('routes.js');
  const { DeletedEntriesPage } = await webModule<{ DeletedEntriesPage: unknown }>('pages/DeletedEntriesPage.js');
  assert.equal(resolveRoute('/entradas/eliminadas', 'revisor')?.page, DeletedEntriesPage, 'antes que la ruta de una entrada');

  const proposals = await webModule<{ allowedKinds(frontmatter: Record<string, unknown>, role: string, truncated?: boolean, holds?: number): string[] }>(
    'core/proposals.js',
  );
  const module = { tipo: 'modulo', estado: 'vigente' };
  assert.ok(proposals.allowedKinds(module, 'admin', false, 0).includes('eliminar'), 'vacío, se elimina');
  assert.ok(!proposals.allowedKinds(module, 'admin', false, 4).includes('eliminar'), 'con contenido, se archiva');
  assert.ok(proposals.allowedKinds(module, 'admin', false, 4).includes('archivar'));

  for (const file of ['pages/EntryDetailPage.js', 'pages/ProjectDetailPage.js']) {
    const page = await source(file);
    assert.ok(
      page.includes('useHistoryPages') && page.includes('Ver más') && !page.includes('commits más recientes'),
      `${file}: el historial sigue hasta el primero`,
    );
  }
});

test('el panel deja de esperar un pedido a los 30 s y lo dice; un pedido que espera a otro proceso lleva un plazo mayor (SC-2026-041)', async () => {
  const { api, REQUEST_TIMEOUT_MS, LONG_WAIT_MS } = await webModule<{
    api: { get(path: string, options?: { timeoutMs?: number }): Promise<unknown> };
    REQUEST_TIMEOUT_MS: number;
    LONG_WAIT_MS: number;
  }>('core/api.js');
  const { ApiError } = await webModule<{ ApiError: new (...args: unknown[]) => Error & { code?: string } }>('core/errors.js');
  assert.deepEqual([REQUEST_TIMEOUT_MS, LONG_WAIT_MS], [30_000, 300_000]);
  const saved = globalThis.fetch;
  const waits: number[] = [];
  // A server that never answers: the request ends only when its signal says so.
  globalThis.fetch = (_input, init) =>
    new Promise((_resolve, reject) => {
      const signal = init?.signal;
      assert.ok(signal, 'cada pedido lleva su plazo');
      signal.addEventListener('abort', () => reject(signal.reason));
    });
  const timeout = AbortSignal.timeout;
  AbortSignal.timeout = (ms: number) => {
    waits.push(ms);
    return timeout.call(AbortSignal, 50);
  };
  try {
    const refused = await api.get('/status').then(
      () => undefined,
      (error: unknown) => error,
    );
    assert.ok(refused instanceof ApiError, String(refused));
    assert.equal(refused.code, 'TIMEOUT');
    assert.match(refused.message, /no respondió en 30 s/);
    await api.get('/graphs', { timeoutMs: 75_000 }).catch(() => undefined);
    assert.deepEqual(waits, [30_000, 75_000]);
  } finally {
    globalThis.fetch = saved;
    AbortSignal.timeout = timeout;
  }
});

test('«Consulta» (SC-2026-053): para todos los roles; un enlace a una entrada, para quien no llega a Entradas, abre la entrada en solo lectura', async () => {
  const { resolveRoute } = await webModule<{ resolveRoute(path: string, role: string): { page: unknown; params: Record<string, string> } | undefined }>(
    'routes.js',
  );
  const { ConsultPage } = await webModule<{ ConsultPage: unknown }>('pages/ConsultPage.js');
  const { ConsultEntryPage } = await webModule<{ ConsultEntryPage: unknown }>('pages/ConsultEntryPage.js');
  const { EntryDetailPage } = await webModule<{ EntryDetailPage: unknown }>('pages/EntryDetailPage.js');
  for (const role of ['lector', 'contribuidor', 'revisor', 'admin']) assert.equal(resolveRoute('/consulta', role)?.page, ConsultPage, role);
  assert.deepEqual(resolveRoute('/consulta/CON-ERP-20990101-AAAA', 'lector'), { page: ConsultEntryPage, params: { id: 'CON-ERP-20990101-AAAA' } });
  assert.deepEqual(resolveRoute('/entradas/CON-ERP-20990101-AAAA', 'lector'), { page: ConsultEntryPage, params: { id: 'CON-ERP-20990101-AAAA' } });
  assert.equal(resolveRoute('/entradas/CON-ERP-20990101-AAAA', 'revisor')?.page, EntryDetailPage, 'el revisor sigue en Entradas');
  assert.equal(resolveRoute('/entradas/nueva', 'lector'), undefined, 'crear no');
  assert.equal(resolveRoute('/entradas/%E0%A4%A', 'lector')?.page, ConsultEntryPage, 'un escape roto no rompe el panel');
  const source = await readFile(fileURLToPath(new URL('../web/pages/ConsultEntryPage.js', import.meta.url)), 'utf8');
  assert.doesNotMatch(source, /api\.(patch|put|del)\(|\/proposals|set_verdict/, 'la consulta no edita, no propone ni verifica');
  assert.match(source, /\/entries\/\$\{id\}\/report/, 'reporta con report_entry');
});

test('Salud: cada comprobación con un hallazgo tiene qué hacer con él; en cero, la lista corta; con 120, muestra 50 y «Ver más» (SC-2026-044, criterio 3)', async () => {
  type Action = { kind: string; label: string; body?: Record<string, unknown>; to?: string; path?: string; opciones?: string[]; motivo?: string };
  type Check = { key: string; count: number; findings: Array<{ actions?: Action[]; detail?: string }> };
  const health = await webModule<{
    healthChecks(report: unknown): Check[];
    splitChecks(checks: Check[]): { found: Check[]; clean: Check[] };
    ruleActions(found: { id: string; ruta?: string; problemas: Array<{ field: string; message: string }> }): Action[];
    noticeActions(action: string | undefined): Action[];
    graphActions(graph: string): Action[];
    NO_EVIDENCE_REASON: string;
    STALLED_REASON: string;
  }>('core/health.js');
  const id = (kind: string) => `${kind}-ERP-20261030-AB12`;
  const one = {
    entradas: 30,
    problemas_de_carga: [{ path: 'Proyectos/a/roto.md', message: 'YAML inválido' }],
    ids_duplicados: [{ id: id('CON'), paths: ['a.md', 'b.md'] }],
    enlaces_rotos: [{ id: id('FIX'), enlaces: ['MOD-ERP-NADA'] }],
    metadatos: [{ id: id('DEC'), ruta: 'Proyectos/a/DEC.md', problemas: [{ field: 'estado', message: 'valor no permitido; opciones: propuesta, aceptada' }] }],
    contenido_duplicado: [[id('FUN'), 'FUN-ERP-20261030-CD34']],
    entradas_parecidas: [{ a: id('FIX'), b: 'FIX-ERP-20261030-CD34', motivos: ['incidencia'], incidencia: ['1'] }],
    adjuntos_sin_ficha: ['Proyectos/a/doc/suelto.pdf'],
    documentos_sin_archivo: [id('DOC')],
    documentos_modificados: ['DOC-ERP-20261030-CD34'],
    documentos_para_revisar: ['DOC-ERP-20261030-EF56'],
    vencidos: [id('FIX')],
    pendientes_de_verificacion: 1,
    propuestas_pendientes: [id('PRP')],
    resueltos_sin_evidencia: [id('FIX')],
    resueltos_sin_verificar: [id('FUN')],
    cambios_estancados: ['FIX-ERP-20261030-GH78'],
    grafos_desactualizados: ['ERP/muranov2_erp@master'],
    accesos_sin_revisar: ['ana'],
    ruta_con_elementos_no_vigentes: [{ proyecto: 'ERP', elementos: ['CON-ERP-20261101-AAAA'] }],
    mapa_viejo: [{ proyecto: 'ERP', importado_en: '2026-01-10', dias: 120 }],
    integraciones_sin_entrada: [
      { merge: 'a'.repeat(40), proyecto: 'ERP', rama_origen: 'fix/x', autor_correo: 'x@otra.com', titulo: 'Arreglo', fecha: '2026-12-20' },
    ],
    integraciones_sin_acceso: [
      { repositorio: 'https://gitlab.viamatica.com/a/b.git', proyecto: 'ERP', motivo: 'el constructor está detenido', desde: '2026-12-20T10:00:00.000Z' },
    ],
    servidor: {
      problemas: [
        { codigo: 'vault_bloqueado', texto: 'el vault no admite escrituras: lock' },
        { codigo: 'sincronizacion_fallida', texto: 'las ediciones manuales no se pueden confirmar', accion: 'sincronizar' },
      ],
      avisos: [{ codigo: 'tokens_por_vencer', texto: '1 token(s) vencen', accion: 'usuario:eli' }],
      vault: { codigo: 'lock', detalle: 'lock', liberable: true },
    },
  };
  const checks = health.healthChecks(one);
  assert.ok(checks.length >= 18, `las dieciocho de la spec y las que se sumaron después: ${checks.length}`);
  for (const check of checks) {
    assert.ok(check.findings.length > 0, `${check.key}: su hallazgo`);
    for (const finding of check.findings) assert.ok(finding.actions?.length, `${check.key}: sin acción para «${finding.detail ?? ''}»`);
  }
  const by = Object.fromEntries(checks.map((check) => [check.key, check]));
  const labels = (key: string) => by[key]!.findings.flatMap((finding) => (finding.actions ?? []).map((action) => action.label));
  assert.deepEqual(labels('contenido_duplicado'), [
    'Relacionarlas',
    `Retirar ${id('FUN')} a favor de FUN-ERP-20261030-CD34`,
    `Retirar FUN-ERP-20261030-CD34 a favor de ${id('FUN')}`,
  ]);
  assert.deepEqual(by['contenido_duplicado']!.findings[0]!.actions![0]!.body, {
    tipo: 'contenido_duplicado',
    a: id('FUN'),
    b: 'FUN-ERP-20261030-CD34',
    accion: 'relacionar',
  });
  assert.deepEqual(labels('enlaces_rotos'), ['Elegir el destino', 'Quitar el enlace']);
  assert.deepEqual(labels('propuestas_pendientes'), ['Revisar']);
  assert.deepEqual(labels('resueltos_sin_evidencia'), ['Devolver al autor', 'Completar la evidencia', 'Asignar'], 'devolver, primero');
  assert.equal(by['resueltos_sin_evidencia']!.findings[0]!.actions![0]!.motivo, health.NO_EVIDENCE_REASON, 'el motivo ya escrito');
  assert.deepEqual(labels('resueltos_sin_verificar'), ['Verificar']);
  assert.equal(by['resueltos_sin_verificar']!.findings[0]!.actions![0]!.to, `/entradas/${id('FUN')}?veredicto=1`);
  assert.deepEqual(labels('cambios_estancados'), ['Pedir una actualización', 'Descartar', 'Asignar']);
  assert.equal(by['cambios_estancados']!.findings[0]!.actions![0]!.motivo, health.STALLED_REASON);
  assert.deepEqual(health.graphActions('ERP/muranov2_erp@master')[0]?.body, { project: 'ERP', repositorio: 'muranov2_erp' });
  assert.deepEqual(labels('pendientes_de_verificacion'), ['Ir a la cola']);
  assert.deepEqual(labels('servidor_problemas'), ['Sincronizar ahora'], 'el bloqueo va en su propia comprobación');
  assert.deepEqual(labels('servidor_avisos'), ['Ver a eli']);
  assert.deepEqual(labels('metadatos'), ['Corregir estado']);
  assert.deepEqual(by['metadatos']!.findings[0]!.actions![0]!.opciones, ['propuesta', 'aceptada'], 'las opciones del esquema');
  assert.deepEqual(
    health
      .ruleActions({
        id: id('DEC'),
        ruta: 'Proyectos/a/DEC.md',
        problemas: [
          { field: 'cuerpo', message: 'contiene marcadores de conflicto de merge' },
          { field: 'tecnologias.0', message: 'x' },
        ],
      })
      .map((action) => [action.kind, action.label]),
    [
      ['campo', 'Corregir tecnologias'],
      ['editar', 'Corregir el texto'],
    ],
    'un campo de una lista, por su nombre; el texto, en el editor',
  );
  assert.deepEqual(
    ['sincronizar', 'respaldar', 'respaldo', 'certificado', 'clave_respaldo', 'auditoria', 'usuarios'].map((action) => health.noticeActions(action)[0]?.label),
    [
      'Sincronizar ahora',
      'Respaldar ahora',
      'Ir al respaldo',
      'Cambiar el certificado',
      'Ir a la clave del respaldo',
      'Comprobar la auditoría',
      'Ver los usuarios',
    ],
  );
  assert.deepEqual(health.noticeActions(undefined), [], 'lo que no se arregla desde el panel lo dice el texto');
  // A server of before sends texts: they still show.
  assert.deepEqual(
    health
      .healthChecks({ ...one, servidor: { problemas: ['el vault no admite escrituras: x', 'otro'], avisos: [] } })
      .find((check) => check.key === 'servidor_problemas')!
      .findings.map((finding) => finding.detail),
    ['otro'],
  );

  // Everything at zero: the short list.
  const zero = {
    ...Object.fromEntries(Object.entries(one).map(([key, value]) => [key, Array.isArray(value) ? [] : value])),
    entradas: 30,
    pendientes_de_verificacion: 0,
    servidor: { problemas: [], avisos: [] },
  };
  const split = health.splitChecks(health.healthChecks(zero));
  assert.deepEqual(
    split.found.map((check) => check.key),
    [],
    'nada entero',
  );
  assert.equal(split.clean.length, checks.length, 'todas en «Todo en orden»');

  // 120 findings: 50, and «Ver más» with the other 70.
  const many = health.healthChecks({
    ...zero,
    propuestas_pendientes: Array.from({ length: 120 }, (_, index) => `PRP-ERP-20261030-${String(index).padStart(4, '0')}`),
  });
  const proposals = many.find((check) => check.key === 'propuestas_pendientes')!;
  const { HealthCheckResult, FINDINGS_PAGE } = await webModule<{ HealthCheckResult(props: object): VNode; FINDINGS_PAGE: number }>(
    'components/molecules/HealthCheckResult.js',
  );
  const nodes = nodesOf(HealthCheckResult({ check: proposals, onAction: () => {} }));
  assert.equal(FINDINGS_PAGE, 50);
  assert.equal(nodes.filter((node) => node.type === 'li').length, 50, 'los primeros 50');
  const more = nodes.find((node) => typeof node.type === 'function' && (node.type as { name: string }).name === 'MoreFindings');
  assert.equal((more?.props['findings'] as unknown[] | undefined)?.length, 70, '«Ver más» tiene los otros 70');
  assert.equal(proposals.count, 120, 'el contador dice todos');

  // The dialog builds what it sends: a repair, or an edit with the rules of any edit.
  const { fixRequest } = await webModule<{ fixRequest(fix: object, values: object, entry?: object): Record<string, unknown> }>(
    'components/organisms/HealthFixDialog.js',
  );
  const values = { text: '', choice: '', repository: '', branch: '', commits: '' };
  const entry = { id: id('FIX'), version: 'v1', frontmatter: { tags: ['a'] } };
  assert.deepEqual(fixRequest({ kind: 'enlace', id: id('FIX'), enlace: 'MOD-ERP-NADA' }, { ...values, choice: 'MOD-ERP-CXC' }), {
    method: 'post',
    path: '/health/repairs',
    body: { tipo: 'enlace_roto', id: id('FIX'), enlace: 'MOD-ERP-NADA', accion: 'reemplazar', destino: 'MOD-ERP-CXC' },
  });
  assert.ok('problem' in fixRequest({ kind: 'enlace', id: id('FIX'), enlace: 'X' }, { ...values, text: 'no es un id' }));
  assert.deepEqual(fixRequest({ kind: 'campo', id: id('FIX'), campo: 'tags' }, { ...values, text: 'uno\n\ndos' }, entry)['body'], {
    tipo: 'campo_invalido',
    id: id('FIX'),
    campo: 'tags',
    valor: ['uno', 'dos'],
  });
  assert.equal(
    (fixRequest({ kind: 'campo', id: id('FIX'), campo: 'estado' }, { ...values, text: '  ' }, entry)['body'] as { valor: unknown }).valor,
    null,
    'vacío lo quita',
  );
  assert.deepEqual(fixRequest({ kind: 'devolver', id: id('FIX'), motivo: '' }, { ...values, text: health.NO_EVIDENCE_REASON }, entry), {
    method: 'patch',
    path: `/entries/${id('FIX')}`,
    body: { expected_version: 'v1', operaciones: [{ op: 'set_verdict', veredicto: 'devuelta', nota: health.NO_EVIDENCE_REASON }] },
  });
  assert.ok(
    'problem' in fixRequest({ kind: 'devolver', id: id('FIX'), motivo: '' }, { ...values, text: 'corto' }, entry),
    'una nota de veredicto, de 20 caracteres o más',
  );
  const discard = fixRequest({ kind: 'descartar', id: id('FIX') }, { ...values, text: 'Ya no aplica' }, entry);
  assert.deepEqual(discard['body'], {
    expected_version: 'v1',
    operaciones: [{ op: 'set_field', campo: 'estado_cambio', valor: 'descartado' }],
    motivo: 'Ya no aplica',
  });
  const evidence = fixRequest(
    { kind: 'evidencia', id: id('FIX') },
    { ...values, repository: 'https://gitlab.test/erp.git', branch: 'main', commits: 'abc1234\n' },
    entry,
  );
  assert.deepEqual((evidence['body'] as { operaciones: unknown[] }).operaciones, [
    { op: 'set_field', campo: 'repositorio', valor: 'https://gitlab.test/erp.git' },
    { op: 'set_field', campo: 'rama', valor: 'main' },
    { op: 'set_field', campo: 'commits', valor: ['abc1234'] },
  ]);
  assert.ok('problem' in fixRequest({ kind: 'evidencia', id: id('FIX') }, values, entry), 'los tres datos');
});

test('el ciclo con compuerta en el panel: la trazabilidad de una entrada, la página Seguimiento y los dos números de Inicio (SC-2026-045, criterio 5)', async () => {
  const { resolveRoute } = await webModule<{ resolveRoute(path: string, role: string): { page: unknown } | undefined }>('routes.js');
  const tracking = await webModule<{ TrackingPage: unknown; workPath(project: string): string; workCell(items: unknown[], label: string): VNode }>(
    'pages/TrackingPage.js',
  );
  assert.equal(resolveRoute('/seguimiento', 'revisor')?.page, tracking.TrackingPage);
  assert.equal(resolveRoute('/seguimiento', 'admin')?.page, tracking.TrackingPage);
  assert.equal(resolveRoute('/seguimiento', 'contribuidor'), undefined, 'para revisores y administradores');
  assert.deepEqual([tracking.workPath(''), tracking.workPath('ERP')], ['/work', '/work?proyecto=ERP']);
  const { Link } = await webModule<{ Link: unknown }>('components/atoms/Link.js');
  const items = [
    { id: 'FIX-ERP-20261201-AAAA', titulo: 'La caja', proyecto: 'ERP', desde: '2026-12-01', dias: 3 },
    { id: 'FIX-ERP-20261201-BBBB', titulo: 'El cierre', proyecto: 'ERP', desde: '2026-12-02', dias: 1, detalle: 'faltan abc1234' },
  ];
  const cell = nodesOf(tracking.workCell(items, 'esperan a QA'));
  assert.equal(cell.filter((node) => node.type === Link).length, 2, 'cada número abre su lista, con un enlace por entrada');
  assert.ok(cell.some((node) => node.type === 'details'));
  assert.equal(nodesOf(tracking.workCell([], 'devueltas')).filter((node) => node.type === 'details').length, 0, 'en cero, nada que abrir');

  const timeline = await webModule<{ EVENT_LABELS: Record<string, string>; timelineItem(event: object, index: number): VNode }>(
    'components/organisms/EntryTimeline.js',
  );
  assert.deepEqual(Object.keys(timeline.EVENT_LABELS), ['registrada', 'estado', 'commits', 'evidencia', 'veredicto', 'correccion', 'decision', 'integracion']);
  const line = nodesOf(
    timeline.timelineItem(
      {
        tipo: 'veredicto',
        en: '2026-12-20T15:00:00.000Z',
        quien: 'rita',
        commit: 'abcdef1234567890',
        detalle: 'Verificada',
        nota: 'Probado con datos reales.',
      },
      0,
    ),
  );
  const text = JSON.stringify(line.map((node) => node.props.children));
  for (const words of ['Veredicto', 'rita', 'Verificada', 'abcdef12', 'Probado con datos reales.']) assert.ok(text.includes(words), words);
  const box = await webModule<{ integrationBadge(integration: object | undefined): VNode | null }>('components/organisms/IntegrationBox.js');
  assert.equal(box.integrationBadge(undefined), null, 'un cambio sin verificar no muestra integración');
  assert.equal(box.integrationBadge({ estado: 'integrada' })?.props['tone'], 'ok');
  assert.equal(box.integrationBadge({ estado: 'pendiente' })?.props['tone'], 'warn');

  const { attention } = await webModule<{
    attention(status: object, health: undefined, due: undefined): { tasks: Array<{ key: string; count: number; to?: string }>; quiet: Array<{ key: string }> };
  }>('core/dashboard.js');
  const base = { tokens_por_vencer: [], archivos_sin_commit: [] };
  const busy = attention({ ...base, personas_frenadas: 2, sin_integrar: 1 }, undefined, undefined);
  assert.deepEqual(
    busy.tasks.filter((task) => task.key === 'frenadas' || task.key === 'sin_integrar').map((task) => [task.key, task.count, task.to]),
    [
      ['frenadas', 2, '/seguimiento'],
      ['sin_integrar', 1, '/seguimiento'],
    ],
  );
  const calm = attention({ ...base, personas_frenadas: 0, sin_integrar: 0 }, undefined, undefined);
  assert.ok(calm.quiet.some((check) => check.key === 'frenadas') && calm.quiet.some((check) => check.key === 'sin_integrar'), 'en cero, en «Todo en orden»');

  // The server answers the page: a row per person with something open.
  const work = await callApi('GET', '/work');
  assert.equal(work.status, 200, JSON.stringify(work.body));
  const data = work.body.data as { personas: Array<{ usuario: string; frenado: boolean }>; tope: number };
  assert.equal(data.tope, 3);
  assert.ok(Array.isArray(data.personas));
  const page = await readFile(fileURLToPath(new URL('../web/pages/EntryDetailPage.js', import.meta.url)), 'utf8');
  assert.match(page, /<\$\{IntegrationBox\}/, 'la entrada muestra la integración junto a la evidencia');
  assert.match(page, /<\$\{EntryTimeline\} id=\$\{data\.id\} \/>/, 'y su trazabilidad');
});

test('la revisión de los accesos en el panel: revocar pide un destino por grupo, la ficha dice cuándo vence, Salud e Inicio la cuentan (SC-2026-055)', async () => {
  const dialog = await webModule<{
    revokeRequest(charge: object, choices: object): { problem?: string; destinos?: Record<string, string | null> };
    NOBODY: string;
  }>('components/organisms/RevokeDialog.js');
  const charge = { cambios: [{ id: 'FIX-ERP-1', titulo: 'x' }], proyectos_y_modulos: [], asignaciones: [{ id: 'PRP-ERP-1', titulo: 'y' }] };
  assert.match(dialog.revokeRequest(charge, { cambios: 'beto' }).problem ?? '', /Asignaciones de las colas/, 'falta un grupo');
  assert.deepEqual(
    dialog.revokeRequest(charge, { cambios: 'beto', asignaciones: dialog.NOBODY }).destinos,
    { cambios: 'beto', asignaciones: null },
    'sin responsable, explícito',
  );
  assert.deepEqual(dialog.revokeRequest({ cambios: [], proyectos_y_modulos: [], asignaciones: [] }, {}).destinos, {}, 'sin nada a cargo, nada que elegir');
  const card = await webModule<{ reviewLine(review: object): string }>('components/organisms/AccessReviewCard.js');
  assert.match(card.reviewLine({ vence_el: '2027-04-04', vencida: true, dias_vencida: 3 }), /^Nunca se revisó\. La revisión venció el .*, hace 3 días\.$/);
  assert.match(
    card.reviewLine({ revisado_en: '2027-01-04T10:00:00.000Z', revisado_por: 'rita', vence_el: '2027-04-04', vencida: false, dias_vencida: 0 }),
    /por rita\. La próxima revisión vence el/,
  );
  const { healthChecks } = await webModule<{
    healthChecks(report: object): Array<{ key: string; kind: string; findings: Array<{ actions?: Array<{ to?: string }> }> }>;
  }>('core/health.js');
  const late = healthChecks({ ...EMPTY_HEALTH, accesos_sin_revisar: ['ana'] }).find((check) => check.key === 'accesos_sin_revisar');
  assert.deepEqual([late?.kind, late?.findings[0]?.actions?.[0]?.to], ['problem', '/usuarios/ana']);
  const { attention } = await webModule<{ attention(status: object, health: undefined, due: undefined): { tasks: Array<{ key: string; to?: string }> } }>(
    'core/dashboard.js',
  );
  const task = attention({ tokens_por_vencer: [], archivos_sin_commit: [], accesos_por_revisar: 2 }, undefined, undefined).tasks.find(
    (one) => one.key === 'accesos',
  );
  assert.equal(task?.to, '/usuarios?por_revisar=si');
});

/** A report of Salud with nothing found. */
const EMPTY_HEALTH = {
  entradas: 1,
  problemas_de_carga: [],
  ids_duplicados: [],
  enlaces_rotos: [],
  metadatos: [],
  contenido_duplicado: [],
  adjuntos_sin_ficha: [],
  documentos_sin_archivo: [],
  documentos_modificados: [],
  pendientes_de_verificacion: 0,
  propuestas_pendientes: [],
  resueltos_sin_evidencia: [],
  resueltos_sin_verificar: [],
  cambios_estancados: [],
  grafos_desactualizados: [],
};

test('Propuestas en el panel: lo delicado dice cuántas aprobaciones le faltan, y quien ya aprobó no da la segunda (SC-2026-063)', async () => {
  const proposals = await webModule<{
    approvalsLeft(proposal: object): string | undefined;
    approvedBy(approvals: Array<{ por: string }> | undefined, user: string): boolean;
  }>('core/proposals.js');
  assert.equal(proposals.approvalsLeft({ delicada: true, aprobaciones: 0, estado_propuesta: 'pendiente' }), 'Necesita dos aprobaciones');
  assert.equal(proposals.approvalsLeft({ delicada: true, aprobaciones: [{ por: 'rev1' }], estado_propuesta: 'pendiente' }), 'Falta una aprobación');
  assert.equal(proposals.approvalsLeft({ delicada: false, estado_propuesta: 'pendiente' }), undefined, 'lo demás, con una');
  assert.equal(proposals.approvalsLeft({ delicada: true, aprobaciones: 2, estado_propuesta: 'aprobada' }), undefined, 'resuelta, nada');
  assert.equal(proposals.approvedBy([{ por: 'rev1' }], 'rev1'), true);
  assert.equal(proposals.approvedBy([{ por: 'rev1' }], 'rev2'), false);
  const page = await readFile(fileURLToPath(new URL('../web/pages/ProposalDetailPage.js', import.meta.url)), 'utf8');
  assert.match(page, /Ya la aprobó/, 'el primer aprobador ve su aprobación, sin la segunda');
  assert.match(page, /Aprobada 1 de 2/);
  const table = await readFile(fileURLToPath(new URL('../web/components/organisms/ProposalTable.js', import.meta.url)), 'utf8');
  assert.match(table, /approvalsLeft\(row\)/, 'la tabla dice lo que falta');
});

test('Sistema → Vencimientos: lo vencido en rojo, lo que su clase ya avisa en ámbar, los filtros en la dirección y el resumen de Inicio (SC-2026-057)', async () => {
  const page = await webModule<{
    distance(days: number): string;
    expiryTone(row: { dias: number; avisa: boolean }): string;
    expiriesPath(filter: { clase: string; proyecto: string }): string;
    EXPIRY_LABELS: Record<string, string>;
  }>('pages/ExpiriesPage.js');
  assert.equal(page.distance(-3), 'venció hace 3 días');
  assert.equal(page.distance(-1), 'venció ayer');
  assert.equal(page.distance(0), 'vence hoy');
  assert.equal(page.distance(1), 'mañana');
  assert.equal(page.distance(10), 'en 10 días');
  assert.equal(page.expiryTone({ dias: -1, avisa: true }), 'danger');
  assert.equal(page.expiryTone({ dias: 5, avisa: true }), 'warn', 'el servidor dice si su clase ya avisa');
  assert.equal(page.expiryTone({ dias: 5, avisa: false }), 'neutral');
  assert.equal(page.expiriesPath({ clase: '', proyecto: '' }), '/expiries?dias=90');
  assert.equal(page.expiriesPath({ clase: 'token', proyecto: 'ERP' }), '/expiries?dias=90&clase=token&proyecto=ERP');
  assert.deepEqual(Object.keys(page.EXPIRY_LABELS), ['token', 'certificado', 'credencial_git', 'revision', 'documento', 'fin_acceso', 'prueba_respaldo']);
  const routes = await readFile(fileURLToPath(new URL('../web/routes.js', import.meta.url)), 'utf8');
  assert.match(
    routes,
    /pattern: '\/vencimientos', label: 'Vencimientos', group: 'Sistema'.*role: 'admin', server: true/,
    'del administrador de todo el servidor',
  );
  const dashboard = await readFile(fileURLToPath(new URL('../web/core/dashboard.js', import.meta.url)), 'utf8');
  assert.match(dashboard, /status\?\.vencen_este_mes/, 'Inicio dice cuántas cosas vencen este mes');
  assert.match(dashboard, /to: '\/vencimientos'/);
});

test('Verificación por prioridad: el motivo de cada fila, el orden «Más antiguas primero» y la lista de control del veredicto (SC-2026-062)', async () => {
  const verification = await webModule<{
    priorityReason(row: { motivo?: string[] }): string;
    knowledgeQueuePath(filters: Record<string, string>, offset: number): string;
    NO_KNOWLEDGE_FILTERS: Record<string, string>;
    QUEUE_ORDERS: Array<{ value: string; label: string }>;
    checklistProblem(list: string[], answers: Record<string, string>): string | undefined;
    verdictProblem(choice: string, note: string, list?: string[], answers?: Record<string, string>): string | undefined;
    verdictBody(
      entry: { version: string },
      verdict: string,
      note: string,
      list?: string[],
      answers?: Record<string, string>,
    ): { operaciones: Array<Record<string, unknown>> };
  }>('core/verification.js');
  assert.equal(verification.priorityReason({ motivo: ['crítica', '12 lecturas', '1 reporte abierto'] }), 'crítica · 12 lecturas · 1 reporte abierto');
  assert.equal(verification.priorityReason({}), '');
  assert.deepEqual(
    verification.QUEUE_ORDERS.map((one) => one.value),
    ['', 'antiguedad'],
  );
  assert.match(verification.knowledgeQueuePath({ ...verification.NO_KNOWLEDGE_FILTERS, orden: 'antiguedad' }, 0), /orden=antiguedad/);
  assert.doesNotMatch(verification.knowledgeQueuePath(verification.NO_KNOWLEDGE_FILTERS, 0), /orden=/, 'por prioridad, el orden del servidor');
  const list = ['Se reprodujo el síntoma', 'Hay una prueba'];
  const note = 'Comprobado contra el código del cierre.';
  assert.match(verification.checklistProblem(list, { [list[0]!]: 'si' }) ?? '', /Responda cada punto/);
  assert.match(verification.checklistProblem(list, { [list[0]!]: 'si', [list[1]!]: 'no' }) ?? '', /Devuélvala/);
  assert.equal(verification.checklistProblem(list, { [list[0]!]: 'si', [list[1]!]: 'no_aplica' }), undefined);
  assert.match(verification.verdictProblem('verificado', note, list, {}) ?? '', /lista de control/);
  assert.equal(verification.verdictProblem('devuelta', note, list, {}), undefined, 'devolverla no pide la lista');
  assert.deepEqual(
    verification.verdictBody({ version: 'v1' }, 'verificado', note, list, { [list[0]!]: 'si', [list[1]!]: 'no_aplica' }).operaciones[0]?.['control'],
    [
      { punto: list[0], respuesta: 'si' },
      { punto: list[1], respuesta: 'no_aplica' },
    ],
  );
  assert.equal(verification.verdictBody({ version: 'v1' }, 'devuelta', note).operaciones[0]?.['control'], undefined);
  const box = await readFile(fileURLToPath(new URL('../web/components/organisms/VerdictBox.js', import.meta.url)), 'utf8');
  assert.match(box, /Lista de control/);
  assert.match(box, /Devolverla al autor/, 'un «No» ofrece devolverla');
  const table = await readFile(fileURLToPath(new URL('../web/components/organisms/VerificationQueueTable.js', import.meta.url)), 'utf8');
  assert.match(table, /priorityReason\(row\)/, 'cada fila dice por qué está arriba');
  const page = await readFile(fileURLToPath(new URL('../web/pages/VerificationPage.js', import.meta.url)), 'utf8');
  assert.match(page, /options=\$\{QUEUE_ORDERS\}/);
});

test('Auditoría → Alertas: las sin ver por omisión, quién y desde dónde, el enlace a sus líneas, la nota para marcarla vista y el aviso de Inicio (SC-2026-056)', async () => {
  const alerts = await webModule<{
    ALERT_RULE_LABELS: Record<string, string>;
    alertsPath(withSeen: boolean): string;
    alertWho(alert: Record<string, unknown>): string;
    alertLink(alert: Record<string, unknown>): string | undefined;
    seenProblem(note: string): string | undefined;
  }>('core/alerts.js');
  assert.deepEqual(Object.keys(alerts.ALERT_RULE_LABELS), ['descarga_masiva', 'lectura_masiva', 'fuera_de_horario', 'fallos_repetidos']);
  assert.equal(alerts.alertsPath(false), '/audit/alerts?vistas=false');
  assert.equal(alerts.alertsPath(true), '/audit/alerts');
  assert.equal(alerts.alertWho({ usuario: 'ana', direccion: '10.0.0.5' }), 'ana · 10.0.0.5');
  assert.equal(alerts.alertWho({ direccion: '10.0.0.66' }), '10.0.0.66');
  assert.equal(alerts.alertLink({ usuario: 'ana', lineas_auditoria: ['r1'] }), '/auditoria?referencia=r1', 'una línea: esa misma');
  assert.equal(alerts.alertLink({ usuario: 'ana', lineas_auditoria: ['r1', 'r2'] }), '/auditoria?usuario=ana', 'varias: los registros de la persona');
  assert.equal(alerts.alertLink({ direccion: '10.0.0.77', lineas_auditoria: [] }), undefined);
  assert.match(alerts.seenProblem('corta') ?? '', /10 caracteres/);
  assert.equal(alerts.seenProblem('Hablé con la persona: era una migración.'), undefined);
  const page = await webModule<{ AUDIT_TABS: Array<{ key: string }> }>('pages/AuditPage.js');
  assert.deepEqual(
    page.AUDIT_TABS.map((tab) => tab.key),
    ['registro', 'alertas'],
  );
  assert.match(await source('pages/AuditPage.js'), /params\['pestana'\] === 'alertas'/, '?pestana=alertas abre las alertas');
  assert.match(await source('components/organisms/AuditAlerts.js'), /\/vista`, \{ nota: note\.trim\(\) \}/, 'marcarla vista manda la nota');
  const dashboard = await source('core/dashboard.js');
  assert.match(dashboard, /status\?\.alertas_sin_ver/);
  assert.match(dashboard, /to: '\/auditoria\?pestana=alertas'/);
});

test('Preguntar y Solicitudes: la pregunta pide dos letras, pedir el tema pide proyecto y título, y cada botón aparece a quien puede usarlo (SC-2026-058)', async () => {
  const requests = await webModule<{
    askPath(question: string, project: string): string | null;
    requestsPath(filter: { proyecto: string; estado: string }): string;
    requestProblem(draft: { proyecto: string; titulo: string }): string | undefined;
    canTake(request: Record<string, unknown>, role: string): boolean;
    canResolve(request: Record<string, unknown>, who: { user: string; role: string }): boolean;
    canDiscard(request: Record<string, unknown>, role: string): boolean;
  }>('core/requests.js');
  assert.equal(requests.askPath(' a ', ''), null);
  assert.equal(requests.askPath('cheques', 'ERP'), '/ask?q=cheques&proyecto=ERP');
  assert.equal(requests.requestsPath({ proyecto: '', estado: 'abierta' }), '/requests?limit=100&estado=abierta');
  assert.match(requests.requestProblem({ proyecto: '', titulo: 'Cómo se concilia' }) ?? '', /proyecto/);
  assert.match(requests.requestProblem({ proyecto: 'ERP', titulo: 'ab' }) ?? '', /5 a 120/);
  assert.equal(requests.requestProblem({ proyecto: 'ERP', titulo: 'Cómo se concilia' }), undefined);
  const open = { estado: 'abierta' };
  const taken = { estado: 'tomada', tomada_por: 'dev1' };
  assert.deepEqual([requests.canTake(open, 'lector'), requests.canTake(open, 'contribuidor'), requests.canTake(taken, 'contribuidor')], [false, true, false]);
  assert.deepEqual(
    [
      requests.canResolve(taken, { user: 'dev1', role: 'contribuidor' }),
      requests.canResolve(taken, { user: 'dev2', role: 'contribuidor' }),
      requests.canResolve(taken, { user: 'rev1', role: 'revisor' }),
    ],
    [true, false, true],
  );
  assert.equal(requests.canResolve({ estado: 'resuelta' }, { user: 'rev1', role: 'revisor' }), false);
  assert.deepEqual(
    [requests.canDiscard(open, 'contribuidor'), requests.canDiscard(open, 'revisor'), requests.canDiscard({ estado: 'descartada' }, 'admin')],
    [false, true, false],
  );
  assert.match(await source('pages/AskPage.js'), /Pedir este tema/);
  assert.match(await source('pages/AskPage.js'), /Su búsqueda no se guarda/);
  assert.match(await source('core/dashboard.js'), /status\?\.solicitudes_viejas/);
});

test('Indicadores: las metas en palabras, lo que falta documentar y los informes guardados, que se abren tal como se generaron (SC-2026-059)', async () => {
  const indicators = await webModule<{
    goalText(goal: Record<string, unknown>): string;
    savedReportLink(month: string): string;
    reportPath(month: string, saved: boolean): string;
  }>('core/indicators.js');
  assert.equal(
    indicators.goalText({ clave: 'verificadas_pct', comparacion: '>=', valor: 80, actual: 72, cumple: false }),
    '% de conocimiento verificado ≥ 80: hoy 72',
  );
  assert.equal(
    indicators.goalText({ clave: 'cola_dias_max', comparacion: '<=', valor: 14, actual: null, cumple: false }),
    'Días máximos en la cola ≤ 14: hoy sin dato',
  );
  assert.equal(indicators.savedReportLink('2027-05'), '/indicadores/informe?mes=2027-05&guardado=1');
  assert.equal(indicators.reportPath('2027-05', true), '/indicators/reports/2027-05');
  assert.equal(indicators.reportPath('2027-05', false), '/indicators/report?mes=2027-05');
  assert.match(await source('pages/MonthReportPage.js'), /params\['guardado'\] === '1'/);
  const page = await source('pages/IndicatorsPage.js');
  assert.match(page, /IndicatorsMissing/);
  assert.match(page, /useApi\(admin \? '\/indicators\/reports' : null\)/, 'los informes guardados, del administrador');
});

test('Para empezar: la ruta se ordena y se valida antes de guardarla, el proyecto tiene su pestaña y Mi cuenta la muestra (SC-2026-061)', async () => {
  const induction = await webModule<{
    moveRow(rows: Array<{ entrada: string; por_que: string }>, index: number, delta: -1 | 1): Array<{ entrada: string; por_que: string }>;
    routeProblem(rows: Array<{ entrada: string; por_que: string }>): string | undefined;
    routeBody(rows: Array<{ entrada: string; por_que: string }>): { elementos: Array<Record<string, string>> };
    rowsOf(route: Array<{ entrada: string; por_que?: string }>): Array<{ entrada: string; por_que: string }>;
  }>('core/induction.js');
  const rows = [
    { entrada: 'A', por_que: '' },
    { entrada: 'B', por_que: 'b' },
  ];
  assert.deepEqual(
    induction.moveRow(rows, 1, -1).map((row) => row.entrada),
    ['B', 'A'],
  );
  assert.deepEqual(induction.moveRow(rows, 0, -1), rows, 'en el borde no se mueve');
  assert.match(induction.routeProblem(Array.from({ length: 16 }, () => ({ entrada: 'A', por_que: '' }))) ?? '', /hasta 15/);
  assert.match(induction.routeProblem([{ entrada: ' ', por_que: '' }]) ?? '', /ID/);
  assert.match(induction.routeProblem([{ entrada: 'A', por_que: 'x'.repeat(161) }]) ?? '', /160/);
  assert.equal(induction.routeProblem(rows), undefined);
  assert.deepEqual(
    induction.routeBody([
      { entrada: ' A ', por_que: ' ' },
      { entrada: 'B', por_que: 'porque sí' },
    ]),
    { elementos: [{ entrada: 'A' }, { entrada: 'B', por_que: 'porque sí' }] },
  );
  assert.deepEqual(induction.rowsOf([{ entrada: 'A' }]), [{ entrada: 'A', por_que: '' }]);
  assert.match(await source('pages/ProjectDetailPage.js'), /key: 'ruta', label: 'Para empezar'/);
  assert.match(await source('pages/AccountPage.js'), /useApi\('\/me\/rutas'\)/);
  assert.match(await source('components/organisms/InductionRoute.js'), /Sugerir una ruta/);
});

test('Grafos → Impacto: la pestaña, el cuerpo del pedido, los niveles agrupados por relación y el enlace desde la ficha del módulo (SC-2026-065)', async () => {
  const graphs = await webModule<{
    graphTabs(wholeServer: boolean, requested?: string): { tabs: Array<{ key: string }>; opening: string };
    impactBody(form: { project: string; node: string; depth: string }): Record<string, unknown>;
    impactRows(
      levels: Array<Array<{ label: string; id: string; file: string; line: string; relation: string }>>,
    ): Array<{ nivel: number; cuantos: number; grupos: Array<{ relation: string; items: unknown[] }> }>;
    impactLink(project: string, node: string): string;
  }>('core/graphs.js');
  assert.ok(
    graphs.graphTabs(false).tabs.some((tab) => tab.key === 'impacto'),
    'un revisor también',
  );
  assert.equal(graphs.graphTabs(false, 'impacto').opening, 'impacto');
  assert.deepEqual(graphs.impactBody({ project: 'ERP', node: ' consultar() ', depth: '9' }), { project: 'ERP', node: 'consultar()', depth: 3 });
  assert.deepEqual(graphs.impactBody({ project: 'ERP', node: 'x', depth: '' }).depth, 1);
  const rows = graphs.impactRows([
    [
      { label: 'a', id: 'a', file: 'f', line: 'L1', relation: 'calls' },
      { label: 'b', id: 'b', file: 'f', line: 'L2', relation: 'imports_from' },
      { label: 'c', id: 'c', file: 'f', line: 'L3', relation: 'calls' },
    ],
  ]);
  assert.deepEqual(
    rows.map((row) => [row.nivel, row.cuantos, row.grupos.map((group) => [group.relation, group.items.length])]),
    [
      [
        1,
        3,
        [
          ['calls', 2],
          ['imports_from', 1],
        ],
      ],
    ],
  );
  assert.equal(graphs.impactLink('ERP', 'src/db.ts'), '/grafos?pestana=impacto&proyecto=ERP&nodo=src%2Fdb.ts');
  assert.match(await source('pages/EntryDetailPage.js'), /impactLink\(projectCode, moduleRoutes\[0\]\)/);
  assert.match(await source('pages/GraphsPage.js'), /tab === 'impacto'/);
});

test('Proyecto: la madurez en palabras, el cierre que no se confirma con pendientes ni sin nota, y la marca de un proyecto retirado en Consulta (SC-2026-064)', async () => {
  const maturity = await webModule<{
    MATURITY_LABELS: Record<string, string>;
    pointValue(point: Record<string, unknown>): string;
    closingProblem(plan: Record<string, unknown> | null | undefined, note: string): string | undefined;
  }>('core/maturity.js');
  assert.deepEqual(Object.keys(maturity.MATURITY_LABELS), [
    'modulos_con_verificada',
    'decisiones_vigentes',
    'documentos',
    'grafo',
    'mapa_bd',
    'sin_pendientes',
  ]);
  assert.equal(maturity.pointValue({ clave: 'modulos_con_verificada', valor: 3, total: 4 }), '3 de 4');
  assert.equal(maturity.pointValue({ clave: 'sin_pendientes', valor: 0 }), 'ninguna');
  assert.equal(maturity.pointValue({ clave: 'sin_pendientes', valor: 5 }), '5 pendiente(s)');
  const note = 'Se reemplaza por el sistema nuevo de ventas.';
  assert.match(maturity.closingProblem({ retirado: false, bloqueos: [{ id: 'X' }], pasos: [] }, note) ?? '', /pendiente/);
  assert.match(maturity.closingProblem({ retirado: false, bloqueos: [], pasos: [] }, 'corta') ?? '', /20 caracteres/);
  assert.match(maturity.closingProblem({ retirado: true, bloqueos: [], pasos: [] }, note) ?? '', /ya está retirado/);
  assert.equal(maturity.closingProblem({ retirado: false, bloqueos: [], pasos: [] }, note), undefined);
  assert.match(await source('pages/ProjectDetailPage.js'), /Cerrar el proyecto/);
  assert.match(await source('pages/ConsultPage.js'), /De un proyecto retirado/);
});

test('Entradas: la ayuda explica las vistas guardadas y cómo publicar una, la vista guarda solo los filtros puestos y el lote arma su pedido (SC-2026-066, criterio 5)', async () => {
  const help = await webModule<{ helpFor(path: string): string[] | undefined }>('core/help.js');
  const steps = (help.helpFor('/entradas') ?? []).join(' ');
  assert.match(steps, /Guardar esta vista/);
  assert.match(steps, /publicar una para todo el equipo/);
  assert.ok((help.helpFor('/entradas') ?? []).length <= 5);
  const views = await webModule<{
    viewFilters(filters: Record<string, string>): Record<string, string>;
    batchRequest(ids: string[], change: { kind: string; value: string }, dryRun: boolean): Record<string, unknown>;
    BATCH_MAX: number;
  }>('core/entry-views.js');
  assert.deepEqual(views.viewFilters({ proyecto: 'ERP', tipo: '', orden: 'antiguos', autor: ' ' }), { proyecto: 'ERP', orden: 'antiguos' });
  assert.deepEqual(views.batchRequest(['A', 'B'], { kind: 'modulo', value: ' MOD-ERP-BAN ' }, true), {
    ids: ['A', 'B'],
    cambio: { modulo: 'MOD-ERP-BAN' },
    simular: true,
  });
  assert.deepEqual(views.batchRequest(['A'], { kind: 'tags_quitar', value: 'cobranza' }, false), { ids: ['A'], cambio: { tags_quitar: ['cobranza'] } });
  assert.deepEqual(views.batchRequest(['A'], { kind: 'archivar', value: '' }, false).cambio, { estado: 'archivado' });
  assert.equal(
    (
      views.batchRequest(
        Array.from({ length: 250 }, (_, index) => String(index)),
        { kind: 'modulo', value: 'M' },
        false,
      ).ids as string[]
    ).length,
    views.BATCH_MAX,
  );
  assert.match(await source('pages/EntriesPage.js'), /<\$\{SavedViews\}/);
  assert.match(await source('components/organisms/EntryViews.js'), /Elegir todas las de esta página/);
});

test('Base de datos: la simulación dice qué entradas tocan las tablas que cambian, el resumen trae la última importación, Salud el mapa viejo y la entrada su marca (SC-2026-067)', async () => {
  const database = await webModule<{ affectedTable(item: Record<string, unknown>): string }>('core/database.js');
  assert.equal(
    database.affectedTable({ tabla: 'TBL-ERP-EMPRESAS', cambio: 'cambiada', columnas: { agregadas: ['ruc'], cambiadas: ['nombre'], quitadas: [] } }),
    'TBL-ERP-EMPRESAS (cambiada: agrega ruc; cambia nombre)',
  );
  assert.equal(database.affectedTable({ tabla: 'TBL-ERP-VIEJA', cambio: 'obsoleta' }), 'TBL-ERP-VIEJA (queda obsoleta)');
  assert.match(await source('pages/ProjectDatabaseTab.js'), /preview\?\.afectadas\?\.length/);
  assert.match(await source('pages/ProjectDatabaseTab.js'), /Última importación'/);
  assert.match(await source('pages/EntryDetailPage.js'), /Su tabla cambió el/);
  assert.match(await source('components/organisms/VerificationQueueTable.js'), /row\.tabla_cambiada/);
  assert.match(await source('core/dashboard.js'), /status\?\.mapas_viejos/);
});

test('Documentos: «Solo los vencidos» va en la dirección, la tabla dice dónde coincidió la búsqueda y un PDF se abre con «Ver» (SC-2026-068)', async () => {
  const page = await webModule<{
    documentsPath(filters: DocumentFilters, offset: number): string;
    documentFiltersFrom(params: Record<string, string>): DocumentFilters | undefined;
    NO_DOCUMENT_FILTERS: DocumentFilters;
  }>('pages/DocumentsPage.js');
  const none = page.NO_DOCUMENT_FILTERS;
  assert.equal(page.documentsPath({ ...none, vencidos: '1' }, 0), '/documents?limit=50&orden=reciente&vencidos=1');
  assert.deepEqual(page.documentFiltersFrom({ vencidos: '1' }), { ...none, vencidos: '1' }, 'una dirección copiada trae el filtro');
  assert.equal(page.documentFiltersFrom({ vencidos: 'si' }), undefined, 'un valor que la API rechazaría no entra');
  const listed = await callApi('GET', page.documentsPath({ ...none, vencidos: '1' }, 0));
  assert.equal(listed.status, 200, JSON.stringify(listed.body));
  const documents = await webModule<{ previewPath(id: string): string }>('core/documents.js');
  assert.equal(documents.previewPath('DOC-ERP-0001'), '/documents/DOC-ERP-0001/vista');
  assert.match(await source('components/organisms/DocumentTable.js'), /row\.coincide_en === 'archivo'/);
  assert.match(await source('pages/DocumentDetailPage.js'), /previewPath\(id\)/);
  assert.match(await source('pages/DocumentDetailPage.js'), /type: 'application\/pdf'/);
});

test('Integraciones: la página asigna o descarta cada una entre las personas del proyecto, Salud y Inicio llevan a ella y Mi cuenta muestra los borradores (SC-2026-060)', async () => {
  const page = await webModule<{
    integrationPath(merge: string, step: 'asignar' | 'descartar'): string;
    ownersFor(accounts: Array<{ user: string; name: string; active: boolean; projects: string[] }>, project: string): Array<{ user: string }>;
  }>('pages/IntegrationsPage.js');
  const merge = 'a'.repeat(40);
  assert.equal(page.integrationPath(merge, 'asignar'), `/integrations/${merge}/asignar`);
  const accounts = [
    { user: 'ana', name: 'Ana', active: true, projects: ['ERP'] },
    { user: 'beto', name: 'Beto', active: false, projects: ['ERP'] },
    { user: 'caro', name: 'Caro', active: true, projects: ['*'] },
    { user: 'dani', name: 'Dani', active: true, projects: ['CRM'] },
  ];
  assert.deepEqual(
    page.ownersFor(accounts, 'ERP').map((one) => one.user),
    ['ana', 'caro'],
    'activas y del proyecto',
  );
  const listed = await callApi('GET', '/integrations');
  assert.equal(listed.status, 200, JSON.stringify(listed.body));
  assert.deepEqual((listed.body.data as { sin_entrada: unknown[] }).sin_entrada, []);
  assert.equal((await callApi('POST', page.integrationPath(merge, 'descartar'), {})).status, 404, 'lo que no espera dueño');
  assert.match(await source('core/health.js'), /'integraciones_sin_entrada'/);
  assert.match(await source('core/dashboard.js'), /status\?\.borradores_por_completar/);
  assert.match(await source('pages/AccountPage.js'), /Borradores para completar/);
  assert.match(await source('routes.js'), /pattern: '\/integraciones'/);
});
