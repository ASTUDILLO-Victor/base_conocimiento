/**
 * A server for the supervisor's tests (SC-2026-023): it takes the channel as `kb serve` does (`connectSupervisor`), and
 * instead of the vault and the ports it writes what it saw in its folder (`$KB_PRUEBA`) and takes orders from a file.
 *
 * - `kb.config.json` with `"romper": true` ends it before it is ready, as the password `clave-mala` of the database
 *   does; with `"colgar": true` it never says so.
 * - It writes `entorno-<pid>.json` (whether its environment carries the secrets), `arranque-<pid>.json` (the secrets it
 *   received and why it started) and, when told to stop, `salida-<pid>.txt`.
 * - It prints a line with the password of the database, which the supervisor's lines must hide.
 * - Orders in `orden.json`: `reiniciar`, `estado` (answer in `estado.json`) and `secreto` (answer in `secreto.json`).
 */
import { existsSync } from 'node:fs';
import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { connectSupervisor } from '../../src/supervisor/link.ts';

const folder = process.env['KB_PRUEBA'] ?? '.';
const write = (name: string, value: unknown) => writeFile(path.join(folder, name), JSON.stringify(value), 'utf8');

await write(`entorno-${process.pid}.json`, {
  KB_DB_PASSWORD: process.env['KB_DB_PASSWORD'] ?? null,
  KB_RESPALDO_CLAVE: process.env['KB_RESPALDO_CLAVE'] ?? null,
  KB_SUPERVISADO: process.env['KB_SUPERVISADO'] ?? null,
});
const supervised = await connectSupervisor({ timeoutMs: 10_000 });
if (!supervised) {
  console.error('sin supervisor');
  process.exit(3);
}
await write(`arranque-${process.pid}.json`, { secretos: supervised.secrets, causa: supervised.link.startCause ?? null });
console.log(`conectando a la base con la clave ${supervised.secrets.db ?? '(ninguna)'}`);

const config = JSON.parse(await readFile(path.join(folder, 'kb.config.json'), 'utf8').catch(() => '{}')) as { romper?: boolean; colgar?: boolean };
if (supervised.secrets.db === 'clave-mala') {
  console.error('la base de cuentas rechazó la contraseña');
  process.exit(1);
}
if (config.romper) {
  console.error('kb.config.json: clave desconocida "romper"');
  process.exit(1);
}

const orders = path.join(folder, 'orden.json');
const poll = setInterval(async () => {
  if (!existsSync(orders)) return;
  const order = JSON.parse(await readFile(orders, 'utf8')) as { accion: string; nombre?: 'db' | 'respaldo'; valor?: string };
  await rm(orders, { force: true });
  if (order.accion === 'reiniciar') supervised.link.restart('pedido en la prueba');
  if (order.accion === 'estado') await write('estado.json', await supervised.link.status());
  if (order.accion === 'secreto') {
    await supervised.link.saveSecret(order.nombre ?? 'db', order.valor ?? '').then(
      () => write('secreto.json', { ok: true }),
      (error: Error) => write('secreto.json', { ok: false, error: error.message }),
    );
  }
}, 50);

supervised.onStop(async () => {
  clearInterval(poll);
  await writeFile(path.join(folder, `salida-${process.pid}.txt`), 'detenido en orden', 'utf8');
  supervised.close();
  process.exit(0);
});
if (!config.colgar) supervised.ready();
