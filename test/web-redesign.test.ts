import assert from 'node:assert/strict';
import test from 'node:test';

/**
 * SC-2026-042, the redesign received on 2026-12-23: what it adds to the panel's logic. The user a new person would
 * get from their name; the filters of Usuarios and Proyectos; the projects pinned to the menu; the forms of «Crear»;
 * the choice among many written to narrow; the classes of the values the policy takes as no style; and that what the
 * server does not keep yet (SC-2026-049) is never sent.
 */
const WEB = new URL('../web/', import.meta.url);
const load = async <T>(file: string): Promise<T> => (await import(new URL(file, WEB).href)) as T;

test('el usuario de una persona nueva sale de su nombre: la inicial y el primer apellido, sin tildes (SC-2026-042)', async () => {
  const { suggestUser } = await load<{ suggestUser(name: string): string }>('core/users.js');
  assert.equal(suggestUser('Victor Astudillo'), 'vastudillo');
  assert.equal(suggestUser('José María Pérez López'), 'jperez', 'con dos apellidos, el primero');
  assert.equal(suggestUser('  Ñandú  Muñoz '), 'nmunoz', 'sin tildes ni eñes, en minúsculas');
  assert.equal(suggestUser('Ana'), 'ana', 'una sola palabra es ella misma');
  assert.equal(suggestUser(''), '');
});

test('Usuarios se filtra por el texto en el usuario, el nombre o el correo, y por el rol (SC-2026-042)', async () => {
  const { filterUsers } = await load<{
    filterUsers<U extends { user: string; name: string; email: string; role: string }>(users: U[], filter: { text: string; role: string }): U[];
  }>('core/users.js');
  const users = [
    { user: 'ana', name: 'Ana Pérez', email: 'ana@empresa.com', role: 'revisor' },
    { user: 'beto', name: 'Beto Gil', email: 'bgil@empresa.com', role: 'lector' },
    { user: 'ci', name: 'Integración', email: 'ci@empresa.com', role: 'contribuidor' },
  ];
  const users_ = (text: string, role = '') => filterUsers(users, { text, role }).map((one) => one.user);
  assert.deepEqual(users_(''), ['ana', 'beto', 'ci']);
  assert.deepEqual(users_('perez'), ['ana'], 'sin tildes');
  assert.deepEqual(users_('BGIL'), ['beto'], 'en el correo, sin mayúsculas');
  assert.deepEqual(users_('integracion'), ['ci'], 'en el nombre');
  assert.deepEqual(users_('', 'lector'), ['beto'], 'por el rol');
  assert.deepEqual(users_('ana', 'lector'), [], 'los dos a la vez');
});

test('Proyectos se filtra por familia, y el texto busca también en la familia (SC-2026-042)', async () => {
  const { filterProjects } = await load<{
    filterProjects(projects: Array<Record<string, unknown>>, filter: { tab: string; text: string; familia?: string }): Array<{ codigo: string }>;
  }>('core/projects.js');
  const projects = [
    { codigo: 'ERP', titulo: 'Sistema contable', familia: 'murano', pendientes_de_verificacion: 0 },
    { codigo: 'CRM', titulo: 'Clientes', familia: 'comercial', pendientes_de_verificacion: 2 },
    { codigo: 'WEB', titulo: 'Portal', pendientes_de_verificacion: 0 },
  ];
  const codes = (filter: { text?: string; familia?: string }) => filterProjects(projects, { tab: 'todos', text: '', ...filter }).map((one) => one.codigo);
  assert.deepEqual(codes({}), ['ERP', 'CRM', 'WEB']);
  assert.deepEqual(codes({ familia: 'murano' }), ['ERP'], 'la familia elegida');
  assert.deepEqual(codes({ text: 'comer' }), ['CRM'], 'el texto encuentra la familia');
  assert.deepEqual(codes({ text: 'contable', familia: 'comercial' }), [], 'los dos a la vez');
});

test('los proyectos fijados en el menú: lo guardado se revisa, el último va primero, se quita fijándolo de nuevo, hasta doce (SC-2026-042)', async () => {
  const { pinnedFrom, preferences, togglePinned, MAX_PINNED } = await load<{
    pinnedFrom(kept: unknown): Array<{ codigo: string; titulo: string; familia?: string }>;
    preferences: { get(): { pinned: Array<{ codigo: string }>; folded: boolean } };
    togglePinned(project: { codigo: string; titulo: string; familia?: string }): void;
    MAX_PINNED: number;
  }>('core/preferences.js');
  assert.deepEqual(pinnedFrom('no es una lista'), []);
  assert.deepEqual(
    pinnedFrom([
      { codigo: 'ERP', titulo: 'Contable', familia: '' },
      { codigo: 7 },
      null,
      { codigo: 'CRM', titulo: 'Clientes', familia: 'comercial', otra: 'cosa' },
    ]),
    [
      { codigo: 'ERP', titulo: 'Contable' },
      { codigo: 'CRM', titulo: 'Clientes', familia: 'comercial' },
    ],
    'lo que el navegador guardó puede ser cualquier cosa: queda lo que parece un proyecto, con lo suyo',
  );
  assert.equal(pinnedFrom(Array.from({ length: 20 }, (_, n) => ({ codigo: `P${n}`, titulo: 'x' }))).length, MAX_PINNED);
  assert.equal(MAX_PINNED, 12);

  const codes = () => preferences.get().pinned.map((one) => one.codigo);
  const start = codes();
  togglePinned({ codigo: 'AAA', titulo: 'Primero' });
  togglePinned({ codigo: 'BBB', titulo: 'Segundo' });
  assert.deepEqual(codes().slice(0, 2), ['BBB', 'AAA'], 'el último fijado va primero');
  togglePinned({ codigo: 'AAA', titulo: 'Primero' });
  assert.deepEqual(codes().slice(0, 1), ['BBB'], 'fijarlo de nuevo lo quita');
  assert.ok(!codes().includes('AAA'));
  for (let n = 0; n < 15; n++) togglePinned({ codigo: `Z${n}`, titulo: 'x' });
  assert.equal(codes().length, MAX_PINNED, 'el más viejo se va cuando llega otro');
  assert.ok(start.length <= MAX_PINNED);
});

test('«Crear» ofrece los formularios que el rol alcanza (SC-2026-042)', async () => {
  const { createsFor } = await load<{ createsFor(role: string, wholeServer?: boolean): Array<{ path: string; label: string }> }>('routes.js');
  assert.deepEqual(
    createsFor('admin').map((one) => one.path),
    ['/entradas/nueva', '/documentos/nuevo', '/proyectos/nuevo', '/usuarios/nuevo'],
  );
  assert.deepEqual(
    createsFor('revisor').map((one) => one.label),
    ['Nueva entrada'],
  );
  assert.deepEqual(createsFor('lector'), [], 'quien solo lee no crea');
});

test('una elección entre muchas se escribe: quedan las opciones con cada palabra, sin tildes; desde 13, el campo se escribe (SC-2026-042)', async () => {
  const { matchingOptions } = await load<{ matchingOptions(options: Array<{ value: string; label: string }>, text: string): Array<{ value: string }> }>(
    'components/atoms/Combobox.js',
  );
  const options = [
    { value: 'ERP', label: 'ERP · Sistema contable' },
    { value: 'CRM', label: 'CRM · Gestión de clientes' },
    { value: 'WEB', label: 'WEB · Portal público' },
  ];
  const values = (text: string) => matchingOptions(options, text).map((one) => one.value);
  assert.deepEqual(values(''), ['ERP', 'CRM', 'WEB']);
  assert.deepEqual(values('gestion'), ['CRM'], 'sin tildes');
  assert.deepEqual(values('portal web'), ['WEB'], 'cada palabra, en cualquier orden');
  assert.deepEqual(values('portal erp'), [], 'todas las palabras');

  const { Select } = await load<{ Select(props: Record<string, unknown>): { type: unknown } }>('components/atoms/Select.js');
  const { Combobox } = await load<{ Combobox: unknown }>('components/atoms/Combobox.js');
  const many = Array.from({ length: 13 }, (_, n) => ({ value: `v${n}`, label: `Opción ${n}` }));
  const select = (count: number) => Select({ id: 'x', value: '', onChange: () => {}, options: many.slice(0, count) }).type;
  assert.equal(select(12), 'select', 'hasta 12, la lista del navegador');
  assert.equal(select(13), Combobox, 'desde 13, se escribe para acotar');
});

test('una tabla se ordena desde su cabecera: el texto como lo ordena una persona, los números por su valor, y al revés (SC-2026-042)', async () => {
  const { compareBy } = await load<{ compareBy<T>(by: (row: T) => string | number, down: boolean): (a: T, b: T) => number }>(
    'components/organisms/DataTable.js',
  );
  const names = ['Proyecto 10', 'Árbol', 'proyecto 9', 'Base'];
  assert.deepEqual(
    [...names].sort(compareBy((name: string) => name, false)),
    ['Árbol', 'Base', 'proyecto 9', 'Proyecto 10'],
    'sin tildes ni mayúsculas, y 9 antes que 10',
  );
  assert.deepEqual([...names].sort(compareBy((name: string) => name, true)), ['Proyecto 10', 'proyecto 9', 'Base', 'Árbol'], 'de la última a la primera');
  assert.deepEqual([3, 25, 100].sort(compareBy((n: number) => n, true)), [100, 25, 3], 'los números, por su valor');
});

test('lo que la política no deja como estilo va como clase escrita entera: el orden de una fila y el alto de una barra (SC-2026-042)', async () => {
  const { orderClass, heightClass } = await load<{ orderClass(index: number): string; heightClass(percent: number): string }>('core/style-steps.js');
  assert.equal(orderClass(0), '[--orden:0]');
  assert.equal(orderClass(3), '[--orden:3]');
  assert.equal(orderClass(40), '[--orden:15]', 'pasado 16, el último');
  assert.equal(orderClass(-2), '[--orden:0]');
  assert.equal(heightClass(0), 'h-[0%]');
  assert.equal(heightClass(42.4), 'h-[42%]', 'redondeado a un porcentaje entero');
  assert.equal(heightClass(42.5), 'h-[43%]');
  assert.equal(heightClass(130), 'h-[100%]');
  assert.equal(heightClass(-5), 'h-[0%]');
});

test('lo que agrega el rediseño se envía desde SC-2026-049, solo lo elegido: un usuario nuevo y un documento; la confidencialidad, nunca', async () => {
  const { toNewUser, userValues } = await load<{
    toNewUser(values: Record<string, unknown>): Record<string, unknown>;
    userValues(): Record<string, unknown>;
  }>('core/users.js');
  const body = toNewUser({
    ...userValues(),
    usuario: 'ana',
    nombre: 'Ana',
    email: 'ana@empresa.com',
    rol: 'lector',
    dias: '30',
    telefono: '099',
    area: 'Soporte',
  });
  assert.deepEqual(body['datos'], { telefono: '099', area: 'Soporte' }, 'lo elegido, y el vínculo por omisión no viaja');
  for (const key of ['telefono', 'area', 'solicitud']) assert.ok(!(key in body), `${key} va dentro de datos, o no va`);
  const plain = toNewUser({ ...userValues(), usuario: 'ana', nombre: 'Ana', email: 'ana@empresa.com', rol: 'lector', dias: '30' });
  assert.ok(!('datos' in plain), 'sin datos de la persona, el alta va como antes');
  const { registerPath } = await load<{ registerPath(values: Record<string, unknown>, fileName: string): string }>('core/documents.js');
  const query = new URL(
    registerPath(
      {
        proyecto: 'ERP',
        modulo: '',
        titulo: 'Manual',
        resumen: '',
        version: '1',
        fecha: '',
        clase: 'manual',
        responsable: '',
        revisar_el: '2027-01-31',
        confidencialidad: 'restringida',
      },
      'm.pdf',
    ),
    'http://x/',
  ).searchParams;
  assert.deepEqual([query.get('clase'), query.get('revisar_el')], ['manual', '2027-01-31']);
  for (const key of ['confidencialidad', 'responsable']) assert.ok(!query.has(key), `sin ${key}: la confidencialidad cambia solo con una propuesta`);
});

test('el panel aplica las reglas de los datos de la persona y filtra por área y criticidad (SC-2026-049)', async () => {
  type Values = Record<string, unknown>;
  const users = await load<{
    userValues(user?: Values): Values;
    validateUser(values: Values, check: Values): Record<string, string | undefined>;
    toUserPatch(values: Values, user: Values): Values;
    filterUsers(list: Values[], filter: Values): Values[];
  }>('core/users.js');
  const values = { ...users.userValues(), usuario: 'pasante', nombre: 'Pedro Pasante', email: 'p@empresa.com', rol: 'lector', proyectos: ['ERP'], dias: '90' };
  const check = { mode: 'create', roles: ['lector'], initial: users.userValues(), today: '2027-01-01', latest: '2028-01-01', self: false };
  assert.match(users.validateUser({ ...values, vinculo: 'temporal' }, check).fin_acceso ?? '', /hasta cuándo trabaja/);
  assert.match(users.validateUser({ ...values, vinculo: 'temporal', fin_acceso: '2027-01-10' }, check).dias ?? '', /ponga 10 días o menos/);
  assert.equal(users.validateUser({ ...values, vinculo: 'temporal', fin_acceso: '2027-01-10', dias: '10' }, check).dias, undefined);
  assert.match(users.validateUser({ ...values, telefono: 'llamar' }, check).telefono ?? '', /solo números/);

  const user = {
    user: 'ana',
    name: 'Ana',
    email: 'a@empresa.com',
    role: 'lector',
    projects: ['ERP'],
    expires: '2027-06-01T12:00:00.000Z',
    datos: { area: 'Soporte', cargo: 'Analista' },
  };
  assert.deepEqual(
    users.toUserPatch({ ...users.userValues(user), area: 'Calidad', cargo: '' }, user),
    { datos: { cargo: '', area: 'Calidad' } },
    'solo lo cambiado; vacío lo quita',
  );
  assert.deepEqual(
    users.filterUsers([user, { ...user, user: 'beto', datos: { area: 'Calidad' } }], { text: '', role: '', area: 'Calidad' }).map((one) => one['user']),
    ['beto'],
  );

  const { filterProjects } = await load<{ filterProjects(list: Values[], filter: Values): Values[] }>('core/projects.js');
  const projects = [
    { codigo: 'ERP', titulo: 'ERP', area: 'Soporte', criticidad: 'alta', pendientes_de_verificacion: 0 },
    { codigo: 'CRM', titulo: 'CRM', area: 'Producto', criticidad: 'baja', pendientes_de_verificacion: 0 },
  ];
  assert.deepEqual(
    filterProjects(projects, { tab: 'todos', text: '', area: 'Soporte' }).map((one) => one['codigo']),
    ['ERP'],
  );
  assert.deepEqual(
    filterProjects(projects, { tab: 'todos', text: '', criticidad: 'baja' }).map((one) => one['codigo']),
    ['CRM'],
  );
});
