import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { HINTS as CLI_HINTS } from '../src/cli/texts.ts';
import { HINTS as MCP_HINTS } from '../src/mcp/texts.ts';
import { SUGGESTIONS } from '../src/service/errors.ts';

const SERVICE_DIR = new URL('../src/service/', import.meta.url);
const TOOLS = [
  'search_knowledge',
  'list_entries',
  'get_entry',
  'get_project',
  'get_related',
  'get_change_history',
  'validate_entry',
  'create_entry',
  'update_entry',
  'propose_change',
  'review_proposal',
  'audit_vault',
  'restore_version',
];
/** A tool, an agent-only parameter, a CLI command or a CLI option. */
const CHANNEL_WORDS = new RegExp(`\\b(${TOOLS.join('|')}|allow_similar)\\b|tipo_cambio=|\\bkb (init|doc|usuarios|proyecto|modulo|validar|serve)\\b|(^|\\s)--[a-z]`);

/** The message of every `new KbError(CODE, message…)` in the service, as written in the source. */
async function serviceMessages(): Promise<Array<{ file: string; message: string }>> {
  const messages: Array<{ file: string; message: string }> = [];
  for (const file of (await readdir(SERVICE_DIR)).filter((name) => name.endsWith('.ts'))) {
    const source = await readFile(new URL(file, SERVICE_DIR), 'utf8');
    for (const match of source.matchAll(/new KbError\(\s*'[A-Z_]+',\s*(['`])((?:\\.|(?!\1).)*)\1/gs)) messages.push({ file, message: match[2]! });
  }
  return messages;
}

test('los mensajes del servicio describen el hecho: no nombran herramientas MCP ni comandos u opciones de la CLI', async () => {
  const messages = await serviceMessages();
  assert.ok(messages.length > 40, `se esperaban los mensajes del servicio, se encontraron ${messages.length}`);
  const offending = messages.filter(({ message }) => CHANNEL_WORDS.test(message));
  assert.deepEqual(offending, []);
});

test('cada sugerencia del servicio tiene una pista en algún canal', () => {
  const missing = SUGGESTIONS.filter((suggestion) => !MCP_HINTS[suggestion] && !CLI_HINTS[suggestion]);
  assert.deepEqual(missing, []);
});

test('las pistas de MCP nombran herramientas que existen y las de la CLI, comandos u opciones', () => {
  for (const hint of Object.values(MCP_HINTS)) assert.ok(TOOLS.some((tool) => hint.includes(tool)), hint);
  for (const hint of Object.values(CLI_HINTS)) assert.match(hint, /"kb [a-z]+|--[a-z]+/, hint);
});
