import assert from 'node:assert/strict';
import { test } from 'node:test';
import { accountLock, addressLimited, attemptedName, strongestLock } from '../src/access/attempts.ts';
import { PasswordBusyError, PasswordHasher, passwordProblem, SCRYPT_PARAMS, temporaryPassword } from '../src/access/passwords.ts';

/** Cheap parameters: these tests check the logic, not the cost. */
const FAST = { N: 2 ** 10, r: 8, p: 1, keylen: 64 };
const NOW = new Date('2026-11-13T15:00:00Z');
const minutesAgo = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000);

test('la política pide largo y nada adivinable, sin reglas de composición', () => {
  assert.equal(passwordProblem('caballo correcto batería grapa', 'vastudillo'), undefined);
  assert.equal(passwordProblem('mi gato duerme 3 veces', 'vastudillo'), undefined);
  assert.equal(passwordProblem('x'.repeat(5) + 'abcdefgh', 'vastudillo'), undefined, '13 caracteres variados alcanzan');

  assert.equal(passwordProblem('corta-1234a', 'vastudillo'), 'la contraseña debe tener al menos 12 caracteres');
  assert.equal(
    passwordProblem('añoñañoñaño'.normalize('NFD'), 'vastudillo'),
    'la contraseña debe tener al menos 12 caracteres',
    'se cuentan caracteres, no códigos',
  );
  assert.equal(passwordProblem('una frase de doce', 'vastudillo', 20), 'la contraseña debe tener al menos 20 caracteres');
  assert.equal(passwordProblem('abcdefghijk'.repeat(11) + 'lmnopqrst', 'vastudillo'), 'la contraseña puede tener hasta 128 caracteres');
  assert.equal(passwordProblem(`${'abcdefghijk'.repeat(11)}lmnopqr`, 'vastudillo'), undefined, '128 se admiten');

  assert.equal(passwordProblem('soy VAstudillo de verdad', 'vastudillo'), 'la contraseña no puede contener el nombre de usuario');
  assert.equal(passwordProblem('aaaaaaaaaaaaaaaa', 'vastudillo'), 'la contraseña repite muy pocos caracteres distintos');
  assert.equal(passwordProblem('abababababababab', 'vastudillo'), 'la contraseña repite muy pocos caracteres distintos');
  for (const sequence of ['123456789012', 'qwertyuiopas', 'onmlkjihgfed', '0987654321098'])
    assert.equal(passwordProblem(sequence, 'vastudillo'), 'la contraseña es una secuencia de teclas o de números', sequence);
  for (const common of ['Viamatica2026!', 'Password1234!!', '2026-contraseña', 'Murano  2026..', '1q2w3e4r5t6y'])
    assert.equal(passwordProblem(common, 'vastudillo'), 'la contraseña está entre las más usadas: elija otra', common);
});

test('la contraseña temporal es legible, se puede usar y no se repite', () => {
  const seen = new Set<string>();
  for (let index = 0; index < 20; index++) {
    const password = temporaryPassword();
    assert.match(password, /^[a-km-zA-HJ-NP-Z2-9]{4}(-[a-km-zA-HJ-NP-Z2-9]{4}){3}$/);
    assert.equal(passwordProblem(password, 'vastudillo'), undefined);
    seen.add(password);
  }
  assert.equal(seen.size, 20);
});

test('el hash acepta la contraseña, en cualquier forma Unicode, y rechaza otra o una cuenta sin contraseña', async () => {
  const hasher = new PasswordHasher(4, FAST);
  const stored = await hasher.hash('café con leche y medialunas');
  assert.deepEqual([stored.algorithm, stored.params, stored.salt.length, stored.hash.length], ['scrypt', FAST, 16, 64]);
  assert.equal(await hasher.verify('café con leche y medialunas', stored), true);
  assert.equal(await hasher.verify('café con leche y medialunas'.normalize('NFD'), stored), true);
  assert.equal(await hasher.verify('cafe con leche y medialunas', stored), false);
  assert.equal(await hasher.verify('café con leche y medialunas', undefined), false);
  const again = await hasher.hash('café con leche y medialunas');
  assert.notDeepEqual(again.salt, stored.salt, 'cada hash con su sal');

  assert.equal(hasher.needsRehash(stored), false);
  assert.equal(new PasswordHasher().needsRehash(stored), true, 'con otros parámetros se vuelve a calcular');
  for (const changed of [{ N: 2 ** 11 }, { r: 4 }, { p: 2 }, { keylen: 32 }]) {
    assert.equal(new PasswordHasher(4, { ...FAST, ...changed }).needsRehash(stored), true, JSON.stringify(changed));
  }
  assert.deepEqual(SCRYPT_PARAMS, { N: 2 ** 15, r: 8, p: 3, keylen: 64 });
  const real = new PasswordHasher();
  assert.equal(await real.verify('una frase larga de verdad', await real.hash('una frase larga de verdad')), true, 'los parámetros reales caben en la memoria');
});

test('más verificaciones simultáneas que el límite se rechazan al instante, también las de cuentas que no existen', async () => {
  const hasher = new PasswordHasher(1, FAST);
  const stored = await hasher.hash('una contraseña cualquiera');
  const first = hasher.verify('intento uno de muchos', undefined);
  await assert.rejects(hasher.verify('intento dos de muchos', stored), PasswordBusyError, 'una cuenta inexistente también ocupa su lugar');
  await assert.rejects(hasher.hash('otra contraseña larga'), /demasiadas contraseñas en verificación/);
  assert.equal(await first, false);
  assert.equal(await hasher.verify('una contraseña cualquiera', stored), true, 'al terminar, se libera el lugar');
});

test('el bloqueo crece con los fallos seguidos del día desde una dirección (1, 5 y 15 minutos) y a los 50 queda para el administrador (SC-2026-016)', () => {
  const HERE = '10.1.2.3';
  const failures = (count: number, minutes = 0, address = HERE) => Array.from({ length: count }, (_, index) => ({ at: minutesAgo(minutes + index), address }));
  assert.equal(accountLock([], NOW, HERE), undefined);
  assert.equal(accountLock(failures(4), NOW, HERE), undefined);
  assert.deepEqual(accountLock(failures(5), NOW, HERE), { until: new Date(NOW.getTime() + 60_000), address: HERE });
  assert.equal(accountLock(failures(5, 2), NOW, HERE), undefined, 'pasado el minuto se puede volver a intentar');
  assert.deepEqual(accountLock(failures(10, 2), NOW, HERE), { until: minutesAgo(-3), address: HERE }, 'a los 10, cinco minutos');
  assert.deepEqual(accountLock(failures(20, 10), NOW, HERE), { until: minutesAgo(-5), address: HERE }, 'a los 20, quince minutos');
  assert.equal(accountLock(failures(20, 16), NOW, HERE), undefined, 'nunca más de quince');
  assert.equal(accountLock([...failures(4), ...failures(30, 25 * 60)], NOW, HERE), undefined, 'los de hace más de un día no suman al tiempo de espera');
  assert.deepEqual(
    accountLock(failures(50, 3 * 24 * 60), NOW, HERE),
    { address: HERE },
    'a los 50 seguidos, aunque sean viejos, solo el administrador la abre',
  );

  assert.equal(addressLimited(29), false);
  assert.equal(addressLimited(30), true);
  assert.equal(attemptedName('  VAstudillo '), 'vastudillo');
  assert.equal(attemptedName('x'.repeat(80)).length, 64);
});

test('50 fallos desde una dirección no bloquean el ingreso del mismo usuario desde otra: cada dirección cuenta los suyos (SC-2026-016)', () => {
  const at = (minutes: number, address: string) => ({ at: minutesAgo(minutes), address });
  const attacker = Array.from({ length: 50 }, (_, index) => at(index, '192.168.7.66'));
  const own = [at(1, '10.1.2.3'), at(2, '10.1.2.3')];
  const failures = [...attacker, ...own];
  assert.deepEqual(accountLock(failures, NOW, '192.168.7.66'), { address: '192.168.7.66' }, 'desde la que falló, solo el administrador la abre');
  assert.equal(accountLock(failures, NOW, '10.1.2.3'), undefined, 'desde otra, el usuario entra');
  assert.equal(accountLock(failures, NOW, '10.9.9.9'), undefined);
  assert.deepEqual(strongestLock(failures, NOW), { address: '192.168.7.66' }, 'la cuenta muestra el bloqueo más fuerte, con su dirección');
  const timed = [...Array.from({ length: 5 }, (_, index) => at(index, 'a')), ...Array.from({ length: 10 }, (_, index) => at(index, 'b'))];
  assert.deepEqual(strongestLock(timed, NOW), { until: minutesAgo(-5), address: 'b' }, 'entre esperas, la más larga');
  assert.equal(accountLock([at(0, 'x'.repeat(60))], NOW, 'x'.repeat(60)), undefined);
  assert.deepEqual(
    accountLock(
      Array.from({ length: 5 }, (_, index) => at(index, 'x'.repeat(45))),
      NOW,
      'x'.repeat(60),
    ),
    { until: new Date(NOW.getTime() + 60_000), address: 'x'.repeat(45) },
    'la dirección se compara como la guarda la base: hasta 45 caracteres',
  );
});
