import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, readdir, readFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { UserStore } from '../src/access/users.ts';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { USER_NAME } from '../src/knowledge/ids.ts';
import { ADMIN, createFixture, type Fixture } from './helpers.ts';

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
  modules = (await readdir(WEB, { recursive: true })).map((name) => name.replaceAll('\\', '/')).filter((name) => name.endsWith('.js'));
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

test('el servidor sirve la página, sus estilos y cada destino del import map como JavaScript', async () => {
  const page = await fetch(`${panel}/admin/`);
  assert.equal(page.status, 200);
  const html = await page.text();
  const importMap = JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(html)![1]!).imports as Record<string, string>;
  for (const [specifier, target] of Object.entries(importMap)) {
    const response = await fetch(new URL(target, `${panel}/admin/`));
    assert.equal(response.status, 200, `${specifier} → ${target}`);
    assert.match(response.headers.get('content-type') ?? '', /javascript/, specifier);
  }
  for (const [, href] of html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) {
    assert.equal((await fetch(new URL(href!, `${panel}/admin/`))).status, 200, href);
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
    resolveRoute(path: string): { page: unknown; params: Record<string, string> } | undefined;
    ROUTES: Array<{ pattern: string; label?: string }>;
  }>('routes.js');
  const { UserCreatePage } = await webModule<{ UserCreatePage: unknown }>('pages/UserCreatePage.js');
  const { UserDetailPage } = await webModule<{ UserDetailPage: unknown }>('pages/UserDetailPage.js');
  assert.equal(resolveRoute('/usuarios/nuevo')?.page, UserCreatePage);
  assert.deepEqual([resolveRoute('/usuarios/ana.perez')?.page, resolveRoute('/usuarios/ana.perez')?.params], [UserDetailPage, { user: 'ana.perez' }]);
  assert.equal(resolveRoute('/no-existe'), undefined);
  assert.deepEqual(
    ROUTES.filter((route) => route.label).map((route) => route.label),
    ['Inicio', 'Usuarios', 'Auditoría', 'Salud'],
  );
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
  const empty = users.userValues();
  assert.deepEqual([empty.rol, empty.todos, empty.dias], ['', true, '180'], 'el rol se elige; todos los proyectos y 180 días, como en la CLI');
  const creating: UserCheck = { mode: 'create', roles: ROLES, initial: empty, today: '2026-10-30', latest: '2036-10-27', self: false };
  const valid = { ...empty, usuario: 'ana.perez', nombre: 'Ana Pérez', email: 'ana@test.local', rol: 'contribuidor' };
  assert.deepEqual(users.validateUser(valid, creating), {});
  const wrong = users.validateUser({ ...valid, usuario: 'Ana', nombre: 'A<', email: 'ana', rol: '', todos: false, dias: '3651' }, creating);
  assert.deepEqual(Object.keys(wrong).sort(), ['dias', 'email', 'nombre', 'proyectos', 'rol', 'usuario']);
  assert.ok(users.validateUser({ ...valid, dias: '1.5' }, creating).dias, 'los días son enteros');
  assert.ok(users.validateUser({ ...valid, nombre: 'Ana\tPérez' }, creating).nombre, 'sin caracteres de control, como en el servidor');
  assert.ok(users.validateUser({ ...valid, usuario: 'nuevo' }, creating).usuario, '«nuevo» es la página del alta');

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
  const editing: UserCheck = { mode: 'edit', roles: ROLES, initial: current, today: '2026-10-30', latest: '2036-10-27', self: false };
  assert.deepEqual(users.validateUser({ ...current, nombre: 'Ana María' }, editing), {}, 'un usuario vencido se puede renombrar sin tocar el vencimiento');
  assert.deepEqual(Object.keys(users.validateUser({ ...current, vence: '2026-10-29' }, editing)), ['vence'], 'una fecha nueva no puede haber pasado');
  assert.deepEqual(users.validateUser({ ...current, vence: '2026-10-30' }, editing), {}, 'hoy sí: vence al terminar el día');
  assert.deepEqual(users.validateUser({ ...current, vence: '2036-10-27' }, editing), {});
  assert.deepEqual(Object.keys(users.validateUser({ ...current, vence: '2036-10-28' }, editing)), ['vence'], 'ni pasar del tope con que se emite un token');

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
  assert.equal((await callApi('POST', '/users', { usuario: 'clave', nombre: 'Usuario Clave', email: 'clave@test.local', rol: 'lector' })).status, 201);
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
  const { eventsPath, monthSpan } = await webModule<{
    eventsPath(month: string, filters: { user: string; tool: string; result: string }, offset: number): string;
    monthSpan(month: string): { from: string; to: string } | undefined;
  }>('pages/AuditPage.js');
  const month = new Date().toISOString().slice(0, 7);
  for (const missing of ['no-existe-1', 'no-existe-2']) assert.equal((await callApi('GET', `/users/${missing}`)).status, 404);

  assert.equal(eventsPath(month, { user: '', tool: ' ver_usuario ', result: '' }, 0), `/audit/events?month=${month}&limit=50&tool=ver_usuario`);
  const failed = await callApi('GET', eventsPath(month, { user: 'jefa', tool: 'ver_usuario', result: 'error' }, 0));
  const found = failed.body.data as { total: number; registros: Array<{ user: string; tool: string; result: string }> };
  assert.ok(found.total >= 2, JSON.stringify(failed.body));
  assert.ok(found.registros.every((record) => record.user === 'jefa' && record.tool === 'ver_usuario' && record.result === 'error'));

  const first = (await callApi('GET', eventsPath(month, { user: '', tool: '', result: '' }, 0))).body.data as { registros: Array<{ hash: string }> };
  const second = (await callApi('GET', eventsPath(month, { user: '', tool: '', result: '' }, 1))).body.data as { registros: Array<{ hash: string }> };
  assert.equal(second.registros[0]?.hash, first.registros[1]?.hash);

  const span = monthSpan('2026-10');
  if (span) assert.deepEqual(span, { from: '2026-10-01T00:00:00.000Z', to: '2026-11-01T00:00:00.000Z' }, 'el mes de la auditoría es el mes UTC');
  assert.equal(monthSpan('nada'), undefined);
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
  };
  assert.equal(problemCount(report), 5, 'el contenido duplicado es un aviso, como en kb validar');
  const checks = Object.fromEntries(healthChecks(report).map((check) => [check.key, check]));
  assert.deepEqual([checks['contenido_duplicado']!.kind, checks['contenido_duplicado']!.count], ['warning', 1]);
  assert.deepEqual([checks['propuestas_pendientes']!.kind, checks['propuestas_pendientes']!.count], ['pending', 2]);
  assert.deepEqual([checks['pendientes_de_verificacion']!.kind, checks['pendientes_de_verificacion']!.count], ['pending', 4]);
  assert.deepEqual(checks['ids_duplicados']!.findings, [{ refs: ['MOD-ERP-CXC'], paths: ['a.md', 'b copia.md'] }]);
  assert.deepEqual(checks['metadatos']!.findings, [{ refs: ['DEC-ERP-20261030-CD34'], detail: 'estado: valor inválido' }]);
});
