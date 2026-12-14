import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { auditCatalog, CHANNELS, OPERATIONS, operationLabel } from '../src/service/audit-catalog.ts';
import { PROCESS_ACTIONS } from '../src/service/builder-process.ts';

/** Every TypeScript file of the server, with its text. */
async function sources(): Promise<Array<{ file: string; text: string }>> {
  const root = fileURLToPath(new URL('../src', import.meta.url));
  const files = (await readdir(root, { recursive: true })).filter((name) => name.endsWith('.ts'));
  return Promise.all(files.map(async (file) => ({ file, text: await readFile(path.join(root, file), 'utf8') })));
}

const literals = (text: string) => [...text.matchAll(/'([a-z_]+)'/g)].map((match) => match[1]!);

/**
 * The operations that leave an audit line, read from the code: the name each use case gives `trackOperation` (a
 * literal, either side of a choice, or one of the builder's actions), and the `tool` of the lines written by hand
 * (sign-ins, OAuth, the scheduler, the backups and the changes of the configuration).
 */
function operationsIn(text: string): string[] {
  const names: string[] = [];
  for (const match of text.matchAll(/trackOperation(?:<[^>]*>)?\(\s*[\w.]+,\s*[\w.]+,\s*([^,]+?),\s*(?:'(?:read|audited|write)'|[\w.]+ \?)/g)) {
    const name = match[1]!;
    // The one name built from a variable: «Encender», «Detener» or «Reiniciar» the builder.
    if (name.startsWith('`') && name.endsWith('_constructor`')) names.push(...PROCESS_ACTIONS.map((action) => `${action}_constructor`));
    else names.push(...literals(name));
  }
  for (const match of text.matchAll(/\btool: '([a-z_]+)'/g)) names.push(match[1]!);
  for (const match of text.matchAll(/auditEnd\(ctx, '([a-z_]+)'/g)) names.push(match[1]!);
  for (const match of text.matchAll(/applyConfigChanges\([^;]*?'([a-z_]+)'\)/g)) names.push(match[1]!);
  return names;
}

/** The channels a request comes from, read from the code: what each audit line names as `client`. */
function channelsIn(text: string): string[] {
  const names: string[] = [];
  for (const match of text.matchAll(/\bclient: '([a-z]+)'/g)) names.push(match[1]!);
  for (const match of text.matchAll(/requestContext\('([a-z]+)'\)/g)) names.push(match[1]!);
  for (const match of text.matchAll(/const client = '([a-z]+)'/g)) names.push(match[1]!);
  for (const match of text.matchAll(/BUILDER_CLIENT = '([a-z]+)'/g)) names.push(match[1]!);
  return names;
}

test('cada operación que deja una línea en la auditoría tiene su nombre legible, cada canal también, y el catálogo no nombra lo que no existe (SC-2026-032)', async () => {
  const code = await sources();
  const operations = new Set(code.flatMap(({ text }) => operationsIn(text)));
  const channels = new Set(code.filter(({ file }) => !file.includes('audit-catalog')).flatMap(({ text }) => channelsIn(text)));
  assert.ok(operations.size > 100, `se leyeron ${operations.size} operaciones: la lectura del código dejó de encontrarlas`);
  assert.deepEqual(
    [...operations].filter((name) => !(name in OPERATIONS)),
    [],
    'operaciones sin nombre en src/service/audit-catalog.ts',
  );
  assert.deepEqual(
    Object.keys(OPERATIONS).filter((name) => !operations.has(name)),
    [],
    'nombres del catálogo que el código no registra',
  );
  assert.deepEqual(
    [...channels].filter((name) => !(name in CHANNELS)),
    [],
    'canales sin nombre',
  );
  assert.ok(
    ['api', 'oauth', 'cuenta'].every((name) => name in CHANNELS),
    'los tres que el panel no ofrecía',
  );

  const labels = auditCatalog().operaciones.map((item) => item.etiqueta);
  assert.equal(new Set(labels).size, labels.length, 'dos operaciones con el mismo nombre no se distinguen en el filtro');
  assert.equal(operationLabel('verificar_entrada'), 'Dio un veredicto sobre una entrada');
  assert.equal(operationLabel('una_que_no_existe'), 'una_que_no_existe', 'una sin nombre se muestra por el suyo');
});
