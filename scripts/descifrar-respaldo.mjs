// Abre un archivo cifrado por «kb respaldo» sin el resto de kb-mcp: solo hace falta Node.
//
// Sirve para el caso en que se perdió la máquina del servidor: el código de kb-mcp viaja dentro del
// respaldo (codigo.bundle.enc) y sin el código no hay «kb restaurar». Con este archivo se abre el
// código, se clona y recién entonces se restaura lo demás (docs/06-relevo.md).
//
// Uso:
//   set KB_RESPALDO_CLAVE=<la clave del respaldo>        (PowerShell: $env:KB_RESPALDO_CLAVE = '…')
//   node descifrar.mjs codigo.bundle.enc                 deja codigo.bundle al lado
//   node descifrar.mjs <archivo.enc> <destino>           o en el destino que se indique
//
// La clave se toma de la variable de entorno, nunca de la línea de comandos: ahí quedaría en el
// historial. Formato del archivo (src/backup/cifrado.ts): «KBR1», sal (16 bytes), iv (12), el contenido
// cifrado y la etiqueta GCM (16); la clave es scrypt(clave en NFC, sal), AES-256-GCM.

import { createDecipheriv, scryptSync } from 'node:crypto';
import { closeSync, createReadStream, createWriteStream, existsSync, openSync, readSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { pipeline } from 'node:stream/promises';

const VARIABLE = 'KB_RESPALDO_CLAVE';
const SUFFIX = '.enc';
const MAGIC = 'KBR1';
const SALT_BYTES = 16;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const HEADER_BYTES = MAGIC.length + SALT_BYTES + IV_BYTES;
const SCRYPT = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function stop(message, code = 1) {
  console.error(message);
  process.exit(code);
}

const [source, given] = process.argv.slice(2);
const passphrase = process.env[VARIABLE];
if (!source) stop(`Uso: node descifrar.mjs <archivo${SUFFIX}> [destino], con la clave en la variable ${VARIABLE}`, 2);
if (!passphrase) stop(`Defina la variable ${VARIABLE} con la clave del respaldo`, 2);
if (!given && !source.endsWith(SUFFIX)) stop(`${source} no termina en ${SUFFIX}: indique el destino`, 2);
const target = given ?? source.slice(0, -SUFFIX.length);
if (!existsSync(source)) stop(`No existe ${source}`);
if (existsSync(target)) stop(`Ya existe ${target}: bórrelo o indique otro destino`);

const size = statSync(source).size;
if (size < HEADER_BYTES + TAG_BYTES) stop(`${source}: el archivo cifrado está cortado`);
const header = Buffer.alloc(HEADER_BYTES);
const tag = Buffer.alloc(TAG_BYTES);
const descriptor = openSync(source, 'r');
try {
  readSync(descriptor, header, 0, HEADER_BYTES, 0);
  readSync(descriptor, tag, 0, TAG_BYTES, size - TAG_BYTES);
} finally {
  closeSync(descriptor);
}
if (header.subarray(0, MAGIC.length).toString('ascii') !== MAGIC) stop(`${source} no es un archivo cifrado por kb respaldo`);

const salt = header.subarray(MAGIC.length, MAGIC.length + SALT_BYTES);
const iv = header.subarray(MAGIC.length + SALT_BYTES);
const decipher = createDecipheriv('aes-256-gcm', scryptSync(passphrase.normalize('NFC'), salt, 32, SCRYPT), iv);
decipher.setAuthTag(tag);
try {
  if (size === HEADER_BYTES + TAG_BYTES) {
    decipher.final();
    writeFileSync(target, '', { flag: 'wx' });
  } else {
    await pipeline(createReadStream(source, { start: HEADER_BYTES, end: size - TAG_BYTES - 1 }), decipher, createWriteStream(target, { flags: 'wx' }));
  }
} catch {
  // GCM no distingue una clave equivocada de un byte cambiado: en los dos casos la etiqueta no cierra.
  rmSync(target, { force: true });
  stop(`${source}: la clave no corresponde o el archivo fue alterado`);
}
console.log(`${target}: ${statSync(target).size} bytes`);
