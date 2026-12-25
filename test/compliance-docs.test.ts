import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { ADMIN_ONLY_PERSON_FIELDS, PERSON_FIELDS } from '../src/access/users.ts';

/** The documents the standard WEB-ENG-STD-001 asks for in writing (SC-2026-047), checked against the code they describe. */
const INVENTORY = new URL('../docs/07-cumplimiento/datos-personales.md', import.meta.url);
const SCRIPT = new URL('../docs/sql/kb_usuarios-v2.sql', import.meta.url);

test('el inventario de datos personales nombra el teléfono, el cargo y el área, y cada columna de usuario_datos (SC-2026-049, criterio 7)', async () => {
  const inventory = await readFile(INVENTORY, 'utf8');
  for (const label of ['**Teléfono**', '**Cargo**', '**Área**']) assert.ok(inventory.includes(label), `${label} en el inventario`);
  for (const field of ADMIN_ONLY_PERSON_FIELDS) {
    assert.match(inventory, new RegExp(`usuario_datos\\.${field}\`[^\n]*Solo un administrador`), `${field}: dónde vive y que solo lo ve un administrador`);
  }
  const table = /CREATE TABLE IF NOT EXISTS usuario_datos \(([\s\S]*?)\) ENGINE/.exec((await readFile(SCRIPT, 'utf8')).replaceAll('\r\n', '\n'))?.[1] ?? '';
  const columns = [...table.matchAll(/^\s{2}(\w+) /gm)].map(([, name]) => name).filter((name) => name !== 'usuario_id' && name !== 'CONSTRAINT');
  assert.deepEqual([...columns].sort(), [...PERSON_FIELDS].sort(), 'la tabla guarda exactamente los datos de la persona');
  for (const column of columns) assert.ok(inventory.includes(`usuario_datos.${column}`) || inventory.includes(`\`${column}\``), `${column} en el inventario`);
});
