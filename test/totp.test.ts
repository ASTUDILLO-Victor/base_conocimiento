import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { KEY_FILE, SecretBox, SecretBoxError } from '../src/access/crypto-box.ts';
import { base32Decode, base32Encode, hotp, matchingStep, otpauthUri, totpAt, totpStep } from '../src/access/totp.ts';

/** The key of the RFC test vectors: "12345678901234567890" in ASCII. */
const RFC_SECRET = Buffer.from('12345678901234567890', 'ascii');

test('base32 como lo piden las apps: los vectores del RFC 4648, y al leer no importan espacios, guiones, relleno ni mayúsculas', () => {
  const vectors: Array<[string, string]> = [
    ['', ''],
    ['f', 'MY'],
    ['fo', 'MZXQ'],
    ['foo', 'MZXW6'],
    ['foob', 'MZXW6YQ'],
    ['fooba', 'MZXW6YTB'],
    ['foobar', 'MZXW6YTBOI'],
  ];
  for (const [plain, encoded] of vectors) {
    assert.equal(base32Encode(Buffer.from(plain)), encoded, plain);
    assert.equal(base32Decode(encoded).toString(), plain, encoded);
  }
  assert.equal(base32Decode('mzxw 6ytb-oi==').toString(), 'foobar');
  assert.throws(() => base32Decode('MZXW1'), /carácter inválido en la clave base32: 1/);
  const secret = Buffer.from('0123456789abcdefghij');
  assert.deepEqual(base32Decode(base32Encode(secret)), secret);
});

test('HOTP y TOTP dan los códigos de los vectores del RFC 4226 y del RFC 6238', () => {
  const hotpVectors = ['755224', '287082', '359152', '969429', '338314', '254676', '287922', '162583', '399871', '520489'];
  for (const [counter, code] of hotpVectors.entries()) assert.equal(hotp(RFC_SECRET, counter), code, `contador ${counter}`);
  const totpVectors: Array<[number, string]> = [
    [59, '94287082'],
    [1111111109, '07081804'],
    [1111111111, '14050471'],
    [1234567890, '89005924'],
    [2000000000, '69279037'],
    [20000000000, '65353130'],
  ];
  for (const [seconds, code] of totpVectors) assert.equal(totpAt(RFC_SECRET, new Date(seconds * 1000), 8), code, `t = ${seconds}`);
  assert.equal(totpStep(new Date(59_000)), 1);
  assert.equal(totpStep(new Date(60_000)), 2);
});

test('un código vale en su paso y en el de al lado, no más lejos, y nunca dos veces', () => {
  const at = new Date('2026-11-13T15:00:10Z');
  const step = totpStep(at);
  const code = (offset: number) => hotp(RFC_SECRET, step + offset);
  assert.equal(matchingStep(RFC_SECRET, code(0), at), step);
  assert.equal(matchingStep(RFC_SECRET, code(-1), at), step - 1, 'el reloj del teléfono atrasa unos segundos');
  assert.equal(matchingStep(RFC_SECRET, code(1), at), step + 1, 'o adelanta');
  assert.equal(matchingStep(RFC_SECRET, code(-2), at), undefined);
  assert.equal(matchingStep(RFC_SECRET, code(2), at), undefined);
  assert.equal(matchingStep(RFC_SECRET, `${code(0).slice(0, 3)} ${code(0).slice(3)}`, at), step, 'con un espacio en el medio, como lo muestra la app');
  assert.equal(matchingStep(RFC_SECRET, code(0), at, step), undefined, 'ya usado');
  assert.equal(matchingStep(RFC_SECRET, code(0), at, step - 1), step, 'el anterior usado no lo impide');
  assert.equal(matchingStep(RFC_SECRET, code(-1), at, step - 1), undefined, 'uno viejo ya usado tampoco vuelve');
  assert.equal(matchingStep(RFC_SECRET, '12345', at), undefined);
  assert.equal(matchingStep(RFC_SECRET, 'abcdef', at), undefined);
});

test('el enlace otpauth lleva la clave, el emisor y la cuenta, con espacios como %20', () => {
  assert.equal(
    otpauthUri(Buffer.from('foobar'), 'vastudillo'),
    'otpauth://totp/KB%20Viamatica%3Avastudillo?secret=MZXW6YTBOI&issuer=KB%20Viamatica&algorithm=SHA1&digits=6&period=30',
  );
});

test('la clave del servidor se crea una vez, cifra con la cuenta autenticada y detecta cualquier alteración', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'kb-clave-'));
  try {
    const [first, second] = await Promise.all([SecretBox.open(dir), SecretBox.open(dir)]);
    assert.equal((await readFile(path.join(dir, KEY_FILE))).length, 32);
    const secret = Buffer.from('un secreto de veinte');
    const sealed = first.seal(secret, 'usuario:jagurto');
    assert.deepEqual(second.open(sealed, 'usuario:jagurto'), secret, 'dos procesos que la crean a la vez quedan con la misma');
    assert.deepEqual((await SecretBox.open(dir)).open(sealed, 'usuario:jagurto'), secret, 'y la próxima vez se lee la misma');
    assert.notDeepEqual(first.seal(secret, 'usuario:jagurto').iv, sealed.iv, 'cada sellado con su iv');

    assert.throws(() => first.open(sealed, 'usuario:otro'), SecretBoxError, 'el secreto de una cuenta no abre en otra');
    const tampered = { ...sealed, ciphertext: Buffer.from(sealed.ciphertext) };
    tampered.ciphertext[0]! ^= 1;
    assert.throws(() => first.open(tampered, 'usuario:jagurto'), /no se puede descifrar con la clave de este servidor/);

    assert.deepEqual(first.mac('abcd-efgh'), second.mac('abcd-efgh'));
    const other = await mkdtemp(path.join(os.tmpdir(), 'kb-clave-'));
    try {
      const foreign = await SecretBox.open(other);
      assert.notDeepEqual(foreign.mac('abcd-efgh'), first.mac('abcd-efgh'), 'otra clave, otra firma');
      assert.throws(() => foreign.open(sealed, 'usuario:jagurto'), SecretBoxError, 'con otra clave.key no se abre');
      await writeFile(path.join(other, KEY_FILE), Buffer.alloc(16));
      await assert.rejects(SecretBox.open(other), /clave\.key está dañada: debe tener 32 bytes y tiene 16/);
    } finally {
      await rm(other, { recursive: true, force: true });
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
