import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Role } from '../src/access/roles.ts';
import type { PublicUser } from '../src/access/users.ts';
import { claimedUser, cliOperator, firstAdmin, needsFirstAdmin } from '../src/cli/identity.ts';

function user(name: string, role: Role, overrides: Partial<PublicUser> = {}): PublicUser {
  return {
    user: name,
    name: `Nombre de ${name}`,
    email: `${name}@test.local`,
    role,
    projects: ['*'],
    created: '2026-01-01T00:00:00.000Z',
    expires: '2027-01-01T00:00:00.000Z',
    active: true,
    ...overrides,
  };
}

function store(...users: PublicUser[]) {
  return { list: () => users };
}

test('el usuario de la CLI sale de --usuario, después de KB_USER y por último de la cuenta del sistema, en minúsculas', () => {
  assert.deepEqual(claimedUser({ option: 'Ana', variable: 'beto', account: 'caro' }), { user: 'ana', origin: 'la opción --usuario' });
  assert.deepEqual(claimedUser({ option: '  ', variable: ' Beto ', account: 'caro' }), { user: 'beto', origin: 'la variable KB_USER' });
  assert.deepEqual(claimedUser({ variable: '', account: 'VAstudillo' }), { user: 'vastudillo', origin: 'la cuenta del sistema operativo' });
  assert.equal(claimedUser({}), undefined);
});

test('la CLI actúa como el administrador activo indicado, con sus datos, aunque su token haya vencido', () => {
  const users = store(user('vastudillo', 'admin', { expires: '2020-01-01T00:00:00.000Z', projects: ['ERP'] }));
  const operator = cliOperator(users, { account: 'vastudillo' });
  assert.deepEqual([operator.user, operator.name, operator.email, operator.role], ['vastudillo', 'Nombre de vastudillo', 'vastudillo@test.local', 'admin']);
  assert.deepEqual([operator.authenticated, operator.client, operator.agent], [true, 'cli', false]);
  assert.deepEqual(operator.projects, new Set(['ERP']));
});

test('la CLI nunca adivina: rechaza a un usuario desconocido, revocado o sin rol de administrador y dice de dónde salió el nombre', () => {
  const users = store(user('jefa', 'admin'), user('ana', 'contribuidor'), user('beto', 'admin', { active: false }));
  assert.throws(() => cliOperator(users, { account: 'nadie' }), /"nadie", tomado de la cuenta del sistema operativo, no está registrado/);
  assert.throws(() => cliOperator(users, { variable: 'beto' }), /"beto", tomado de la variable KB_USER, está revocado/);
  assert.throws(() => cliOperator(users, { option: 'ana' }), /"ana", tomado de la opción --usuario, tiene el rol "contribuidor"/);
  assert.throws(() => cliOperator(users, {}), /No se pudo saber quién ejecuta el comando/);
  assert.equal(cliOperator(users, { option: 'jefa', account: 'nadie' }).user, 'jefa');
});

test('sin ningún administrador activo solo se puede crear el primero: debe ser admin y su alta queda como no autenticada', () => {
  assert.equal(needsFirstAdmin(store()), true);
  assert.equal(needsFirstAdmin(store(user('beto', 'admin', { active: false }), user('ana', 'revisor'))), true);
  assert.equal(needsFirstAdmin(store(user('jefa', 'admin'))), false);
  assert.throws(() => cliOperator(store(user('ana', 'revisor')), { account: 'ana' }), /Todavía no hay ningún administrador/);

  assert.throws(() => firstAdmin({ user: 'ana', name: 'Ana Pérez', email: 'ana@test.local', role: 'contribuidor' }), /debe crearse con --rol admin/);
  const first = firstAdmin({ user: 'vastudillo', name: 'Victor Astudillo', email: 'vastudillo@test.local', role: 'admin' });
  assert.deepEqual(
    [first.user, first.name, first.role, first.authenticated, first.client, first.agent],
    ['vastudillo', 'Victor Astudillo', 'admin', false, 'cli', false],
  );
});
