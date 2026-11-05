import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { BackupCipher, CipherError, ENCRYPTED_SUFFIX, passphraseFromEnvironment } from '../src/backup/cifrado.ts';

const HEADER = 4 + 16 + 12;
const TAG = 16;

async function exists(file: string): Promise<boolean> {
  return stat(file).then(
    () => true,
    () => false,
  );
}

test('cifrar y descifrar devuelve los mismos bytes para 3 MB, un archivo vacío y uno de un byte; una sal por respaldo y un iv por archivo', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-cifrado-'));
  try {
    const passphrase = 'clave de prueba con Ñ y tildes áéí';
    const cipher = new BackupCipher(passphrase);
    const samples: Array<[string, Buffer]> = [
      ['grande.bin', randomBytes(3 * 1024 * 1024)],
      ['vacio.bin', Buffer.alloc(0)],
      ['uno.bin', Buffer.from([7])],
    ];
    for (const [name, bytes] of samples) {
      const clear = path.join(root, name);
      const sealed = `${clear}${ENCRYPTED_SUFFIX}`;
      await writeFile(clear, bytes);
      await cipher.encrypt(clear, sealed);
      const stored = await readFile(sealed);
      assert.equal(stored.length, HEADER + bytes.length + TAG, name);
      assert.equal(stored.subarray(0, 4).toString('ascii'), 'KBR1');
      if (bytes.length >= 64) assert.equal(stored.indexOf(bytes.subarray(0, 64)), -1, 'el contenido en claro no aparece en el archivo cifrado');
      const back = path.join(root, `${name}.back`);
      await new BackupCipher(passphrase).decrypt(sealed, back);
      assert.ok((await readFile(back)).equals(bytes), name);
    }
    const one = await readFile(path.join(root, `uno.bin${ENCRYPTED_SUFFIX}`));
    const empty = await readFile(path.join(root, `vacio.bin${ENCRYPTED_SUFFIX}`));
    assert.ok(one.subarray(4, 20).equals(empty.subarray(4, 20)), 'los archivos de un mismo respaldo comparten la sal: la clave se deriva una vez');
    assert.ok(!one.subarray(20, 32).equals(empty.subarray(20, 32)), 'cada archivo lleva su propio iv');
    assert.ok(
      !one.subarray(4, 20).equals((await readFile(path.join(root, `grande.bin${ENCRYPTED_SUFFIX}`))).subarray(32, 48)),
      'la sal no se repite dentro del contenido',
    );

    // The same passphrase typed in another Unicode form (NFD) opens the file.
    await new BackupCipher(passphrase.normalize('NFD')).decrypt(path.join(root, `uno.bin${ENCRYPTED_SUFFIX}`), path.join(root, 'nfd.back'));
    assert.ok((await readFile(path.join(root, 'nfd.back'))).equals(Buffer.from([7])));
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('clave incorrecta, byte alterado, archivo cortado o archivo ajeno: CipherError y ningún archivo de salida a medias', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'kb-cifrado-'));
  try {
    const clear = path.join(root, 'datos.bin');
    const content = randomBytes(100_000);
    await writeFile(clear, content);
    const sealed = `${clear}${ENCRYPTED_SUFFIX}`;
    await new BackupCipher('la clave correcta').encrypt(clear, sealed);
    const bytes = await readFile(sealed);
    const target = path.join(root, 'salida.bin');

    const rejects = async (file: string, passphrase: string, message: RegExp) => {
      await assert.rejects(new BackupCipher(passphrase).decrypt(file, target), (error: unknown) => error instanceof CipherError && message.test(error.message));
      assert.equal(await exists(target), false, `${path.basename(file)}: no queda archivo de salida`);
    };
    await rejects(sealed, 'otra clave', /la clave no corresponde o el archivo fue alterado/);

    const body = Buffer.from(bytes);
    body[HEADER + 50_000]! ^= 0xff;
    await writeFile(path.join(root, 'cuerpo.enc'), body);
    await rejects(path.join(root, 'cuerpo.enc'), 'la clave correcta', /alterado/);

    const tag = Buffer.from(bytes);
    tag[bytes.length - 1]! ^= 0x01;
    await writeFile(path.join(root, 'etiqueta.enc'), tag);
    await rejects(path.join(root, 'etiqueta.enc'), 'la clave correcta', /alterado/);

    await writeFile(path.join(root, 'cortado.enc'), bytes.subarray(0, HEADER + 8));
    await rejects(path.join(root, 'cortado.enc'), 'la clave correcta', /cortado/);
    await writeFile(path.join(root, 'cabecera.enc'), bytes.subarray(0, 10));
    await rejects(path.join(root, 'cabecera.enc'), 'la clave correcta', /cortado/);

    await writeFile(path.join(root, 'ajeno.enc'), Buffer.concat([Buffer.from('PK\u0003\u0004', 'latin1'), randomBytes(200)]));
    await rejects(path.join(root, 'ajeno.enc'), 'la clave correcta', /no es un archivo cifrado/);

    await new BackupCipher('la clave correcta').decrypt(sealed, target);
    assert.ok((await readFile(target)).equals(content), 'el archivo íntegro sigue abriendo con la clave correcta');
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
});

test('la clave sale solo del entorno: ausente o vacía significa respaldo sin cifrar', () => {
  assert.equal(passphraseFromEnvironment({}), undefined);
  assert.equal(passphraseFromEnvironment({ KB_RESPALDO_CLAVE: '' }), undefined);
  assert.equal(passphraseFromEnvironment({ KB_RESPALDO_CLAVE: 'abc' }), 'abc');
});
